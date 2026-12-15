package com.ivan.wakeai;

import android.content.Context;
import android.content.SharedPreferences;

public final class AlarmStorage {
    private static final String PREFS_NAME = "wakeai_alarm_prefs";
    private static final String KEY_ENABLED = "enabled";
    private static final String KEY_HOUR = "hour";
    private static final String KEY_MINUTE = "minute";
    private static final String KEY_DAYS_MASK = "days_mask";
    private static final String KEY_ALARMS_JSON = "alarms_json";
    private static final String KEY_PENDING_TRIGGER = "pending_trigger";
    private static final String KEY_TRIGGERED_ALARM_ID = "triggered_alarm_id";
    private static final String KEY_MORNING_RECORDING_ENABLED = "morning_recording_enabled";
    private static final String KEY_MORNING_RECORDING_URL = "morning_recording_url";
    public static final String DEFAULT_MORNING_RECORDING_URL =
        "https://raw.githubusercontent.com/ivanc54321/VIANWAKE/main/morning/today.enc";

    private AlarmStorage() {}

    private static SharedPreferences prefs(Context context) {
        return context.getApplicationContext().getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
    }

    public static void saveConfig(Context context, boolean enabled, int hour, int minute, int daysMask) {
        prefs(context).edit()
            .putBoolean(KEY_ENABLED, enabled)
            .putInt(KEY_HOUR, hour)
            .putInt(KEY_MINUTE, minute)
            .putInt(KEY_DAYS_MASK, daysMask)
            .apply();
    }

    public static void saveAlarmsJson(Context context, String alarmsJson) {
        prefs(context).edit()
            .putString(KEY_ALARMS_JSON, alarmsJson == null ? "[]" : alarmsJson)
            .apply();
    }

    public static String getAlarmsJson(Context context) {
        return prefs(context).getString(KEY_ALARMS_JSON, null);
    }

    public static boolean isEnabled(Context context) {
        return prefs(context).getBoolean(KEY_ENABLED, false);
    }

    public static int getHour(Context context) {
        return prefs(context).getInt(KEY_HOUR, 7);
    }

    public static int getMinute(Context context) {
        return prefs(context).getInt(KEY_MINUTE, 0);
    }

    public static int getDaysMask(Context context) {
        return prefs(context).getInt(KEY_DAYS_MASK, 0b0111110);
    }

    public static void setPendingTrigger(Context context, boolean pending) {
        setPendingTrigger(context, pending, null);
    }

    public static void setPendingTrigger(Context context, boolean pending, String alarmId) {
        SharedPreferences.Editor ed = prefs(context).edit().putBoolean(KEY_PENDING_TRIGGER, pending);
        if (pending && alarmId != null && !alarmId.isEmpty()) {
            ed.putString(KEY_TRIGGERED_ALARM_ID, alarmId);
        } else if (!pending) {
            ed.remove(KEY_TRIGGERED_ALARM_ID);
        }
        ed.apply();
    }

    public static boolean consumePendingTrigger(Context context) {
        SharedPreferences p = prefs(context);
        boolean pending = p.getBoolean(KEY_PENDING_TRIGGER, false);
        if (pending) {
            p.edit().putBoolean(KEY_PENDING_TRIGGER, false).remove(KEY_TRIGGERED_ALARM_ID).apply();
        }
        return pending;
    }

    /** Muse daily recording mode: ON by default. */
    public static boolean isMorningRecordingEnabled(Context context) {
        return prefs(context).getBoolean(KEY_MORNING_RECORDING_ENABLED, true);
    }

    public static String getMorningRecordingUrl(Context context) {
        String url = prefs(context).getString(KEY_MORNING_RECORDING_URL, DEFAULT_MORNING_RECORDING_URL);
        return (url == null || url.trim().isEmpty()) ? DEFAULT_MORNING_RECORDING_URL : url.trim();
    }

    public static void saveMorningRecordingConfig(Context context, boolean enabled, String url) {
        prefs(context).edit()
            .putBoolean(KEY_MORNING_RECORDING_ENABLED, enabled)
            .putString(KEY_MORNING_RECORDING_URL,
                (url == null || url.trim().isEmpty()) ? DEFAULT_MORNING_RECORDING_URL : url.trim())
            .apply();
    }

    public static String consumePendingTriggerId(Context context) {
        SharedPreferences p = prefs(context);
        boolean pending = p.getBoolean(KEY_PENDING_TRIGGER, false);
        String id = p.getString(KEY_TRIGGERED_ALARM_ID, null);
        if (pending) {
            p.edit().putBoolean(KEY_PENDING_TRIGGER, false).remove(KEY_TRIGGERED_ALARM_ID).apply();
            return id != null ? id : "";
        }
        return null;
    }
}
