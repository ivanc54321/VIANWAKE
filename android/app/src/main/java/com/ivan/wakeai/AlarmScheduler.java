package com.ivan.wakeai;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.util.Log;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.Calendar;

public final class AlarmScheduler {
    private static final String TAG = "WakeAIAlarmScheduler";
    private static final int REQUEST_CODE_FIRE = 1001;
    private static final int REQUEST_CODE_SHOW = 1002;
    private static final int REQUEST_CODE_PREFETCH = 1003;
    private static final long PREFETCH_LEAD_MS = 10 * 60_000L;

    public static final class ScheduleResult {
        public final long nextTriggerAt;
        public final String nextAlarmId;

        public ScheduleResult(long nextTriggerAt, String nextAlarmId) {
            this.nextTriggerAt = nextTriggerAt;
            this.nextAlarmId = nextAlarmId;
        }
    }

    private AlarmScheduler() {}

    public static boolean canScheduleExactAlarms(Context context) {
        AlarmManager am = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return false;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            return am.canScheduleExactAlarms();
        }
        return true;
    }

    public static ScheduleResult scheduleNextWithDetails(Context context) {
        String alarmsJson = AlarmStorage.getAlarmsJson(context);
        long bestTriggerMillis = Long.MAX_VALUE;
        String bestAlarmId = null;
        String bestTitle = "VIANWAKE Alarm";

        if (alarmsJson != null && !alarmsJson.isEmpty()) {
            try {
                JSONArray arr = new JSONArray(alarmsJson);
                for (int i = 0; i < arr.length(); i++) {
                    JSONObject obj = arr.optJSONObject(i);
                    if (obj == null || !obj.optBoolean("enabled", false)) continue;
                    int daysMask = obj.optInt("daysMask", 0);
                    if (daysMask == 0) continue;
                    int hour = obj.optInt("hour", 7);
                    int minute = obj.optInt("minute", 0);
                    long t = computeNextTriggerMillis(hour, minute, daysMask);
                    if (t > 0L && t < bestTriggerMillis) {
                        bestTriggerMillis = t;
                        bestAlarmId = obj.optString("id", "");
                        bestTitle = obj.optString("title", "VIANWAKE Alarm");
                    }
                }
            } catch (Exception e) {
                Log.w(TAG, "Failed parsing alarms_json, falling back to legacy prefs", e);
            }
        } else if (AlarmStorage.isEnabled(context)) {
            int daysMask = AlarmStorage.getDaysMask(context);
            if (daysMask != 0) {
                long t = computeNextTriggerMillis(
                    AlarmStorage.getHour(context),
                    AlarmStorage.getMinute(context),
                    daysMask
                );
                if (t > 0L) {
                    bestTriggerMillis = t;
                    bestAlarmId = "legacy";
                }
            }
        }

        if (bestTriggerMillis == Long.MAX_VALUE || bestTriggerMillis <= 0L) {
            cancel(context);
            return new ScheduleResult(-1L, null);
        }

        AlarmManager am = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return new ScheduleResult(-1L, null);

        PendingIntent fireIntent = buildFirePendingIntent(context, bestAlarmId, bestTitle);
        PendingIntent showIntent = buildShowPendingIntent(context);

        try {
            AlarmManager.AlarmClockInfo info = new AlarmManager.AlarmClockInfo(bestTriggerMillis, showIntent);
            am.setAlarmClock(info, fireIntent);
            schedulePrefetch(context, am, bestTriggerMillis);
            Log.i(TAG, "Scheduled AlarmClock (" + bestAlarmId + ") for " + bestTriggerMillis);
            return new ScheduleResult(bestTriggerMillis, bestAlarmId);
        } catch (SecurityException se) {
            Log.w(TAG, "Exact alarm permission missing, falling back to setAndAllowWhileIdle", se);
            am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, bestTriggerMillis, fireIntent);
            schedulePrefetch(context, am, bestTriggerMillis);
            return new ScheduleResult(bestTriggerMillis, bestAlarmId);
        }
    }

    public static long scheduleNext(Context context) {
        return scheduleNextWithDetails(context).nextTriggerAt;
    }

    public static void cancel(Context context) {
        AlarmManager am = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (am != null) {
            am.cancel(buildFirePendingIntent(context, null, null));
            am.cancel(buildPrefetchPendingIntent(context));
        }
        Log.i(TAG, "Cancelled AlarmClock");
    }

    /** Fetch/decrypt/cache today's recording 10 minutes before the alarm. */
    private static void schedulePrefetch(Context context, AlarmManager am, long triggerMillis) {
        if (!AlarmStorage.isMorningRecordingEnabled(context)) return;
        long prefetchAt = triggerMillis - PREFETCH_LEAD_MS;
        if (prefetchAt <= System.currentTimeMillis() + 30_000L) return;
        try {
            am.setExactAndAllowWhileIdle(
                AlarmManager.RTC_WAKEUP, prefetchAt, buildPrefetchPendingIntent(context));
            Log.i(TAG, "Scheduled morning recording prefetch for " + prefetchAt);
        } catch (SecurityException se) {
            am.setAndAllowWhileIdle(
                AlarmManager.RTC_WAKEUP, prefetchAt, buildPrefetchPendingIntent(context));
        }
    }

    private static PendingIntent buildPrefetchPendingIntent(Context context) {
        Intent intent = new Intent(context, MorningPrefetchReceiver.class);
        intent.setAction(MorningPrefetchReceiver.ACTION_PREFETCH);
        return PendingIntent.getBroadcast(
            context,
            REQUEST_CODE_PREFETCH,
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
    }

    private static long computeNextTriggerMillis(int hour, int minute, int daysMask) {
        Calendar now = Calendar.getInstance();
        for (int offset = 0; offset <= 7; offset++) {
            Calendar candidate = (Calendar) now.clone();
            candidate.add(Calendar.DAY_OF_YEAR, offset);
            candidate.set(Calendar.HOUR_OF_DAY, hour);
            candidate.set(Calendar.MINUTE, minute);
            candidate.set(Calendar.SECOND, 0);
            candidate.set(Calendar.MILLISECOND, 0);

            if (candidate.getTimeInMillis() <= now.getTimeInMillis()) {
                continue;
            }

            int jsDay = candidate.get(Calendar.DAY_OF_WEEK) - 1;
            if ((daysMask & (1 << jsDay)) != 0) {
                return candidate.getTimeInMillis();
            }
        }
        return -1L;
    }

    private static PendingIntent buildFirePendingIntent(Context context, String alarmId, String title) {
        Intent intent = new Intent(context, AlarmReceiver.class);
        intent.setAction(AlarmReceiver.ACTION_ALARM_FIRE);
        if (alarmId != null) {
            intent.putExtra(AlarmReceiver.EXTRA_ALARM_ID, alarmId);
        }
        if (title != null) {
            intent.putExtra(AlarmReceiver.EXTRA_ALARM_TITLE, title);
        }
        return PendingIntent.getBroadcast(
            context,
            REQUEST_CODE_FIRE,
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
    }

    private static PendingIntent buildShowPendingIntent(Context context) {
        Intent intent = new Intent(context, MainActivity.class);
        intent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        return PendingIntent.getActivity(
            context,
            REQUEST_CODE_SHOW,
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
    }
}
