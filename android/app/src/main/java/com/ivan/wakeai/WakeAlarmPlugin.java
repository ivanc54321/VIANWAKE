package com.ivan.wakeai;

import android.Manifest;
import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.media.AudioAttributes;
import android.net.Uri;
import android.os.Build;
import android.os.PowerManager;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.os.VibratorManager;
import android.provider.Settings;

import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

@CapacitorPlugin(name = "WakeAlarm")
public class WakeAlarmPlugin extends Plugin {
    private static final int REQ_POST_NOTIFICATIONS = 4201;
    private static final int REQ_RECORD_AUDIO = 4202;
    private static WakeAlarmPlugin activeInstance;

    @Override
    public void load() {
        super.load();
        activeInstance = this;
    }

    public static void notifyAlarmFiredIfActive(String alarmId) {
        if (activeInstance != null) {
            JSObject data = new JSObject();
            if (alarmId != null) {
                data.put("alarmId", alarmId);
            }
            activeInstance.notifyListeners("alarmFired", data);
        }
    }

    @PluginMethod
    public void syncAlarms(PluginCall call) {
        JSArray alarmsArr = call.getArray("alarms");
        JSONArray stored = new JSONArray();
        if (alarmsArr != null) {
            for (int i = 0; i < alarmsArr.length(); i++) {
                try {
                    JSONObject src = alarmsArr.getJSONObject(i);
                    JSONObject item = new JSONObject();
                    item.put("id", src.optString("id", "alarm_" + i));
                    item.put("enabled", src.optBoolean("enabled", false));
                    item.put("hour", src.optInt("hour", 7));
                    item.put("minute", src.optInt("minute", 0));
                    item.put("title", src.optString("title", "VIANWAKE Alarm"));
                    item.put("vibrate", src.optBoolean("vibrate", true));

                    int daysMask = 0;
                    JSONArray days = src.optJSONArray("days");
                    if (days != null) {
                        for (int d = 0; d < days.length(); d++) {
                            int dayVal = days.optInt(d, -1);
                            if (dayVal >= 0 && dayVal <= 6) {
                                daysMask |= (1 << dayVal);
                            }
                        }
                    } else {
                        daysMask = src.optInt("daysMask", 0);
                    }
                    item.put("daysMask", daysMask);
                    stored.put(item);
                } catch (JSONException ignored) {}
            }
        }

        AlarmStorage.saveAlarmsJson(getContext(), stored.toString());
        AlarmScheduler.ScheduleResult res = AlarmScheduler.scheduleNextWithDetails(getContext());

        JSObject ret = new JSObject();
        ret.put("scheduled", res.nextTriggerAt > 0L);
        ret.put("nextTriggerAt", res.nextTriggerAt);
        if (res.nextAlarmId != null) {
            ret.put("nextAlarmId", res.nextAlarmId);
        }
        ret.put("canScheduleExact", AlarmScheduler.canScheduleExactAlarms(getContext()));
        call.resolve(ret);
    }

    @PluginMethod
    public void scheduleAlarm(PluginCall call) {
        boolean enabled = Boolean.TRUE.equals(call.getBoolean("enabled", false));
        int hour = call.getInt("hour", 7);
        int minute = call.getInt("minute", 0);
        JSArray daysArr = call.getArray("days");

        int daysMask = 0;
        if (daysArr != null) {
            for (int i = 0; i < daysArr.length(); i++) {
                try {
                    int day = daysArr.getInt(i);
                    if (day >= 0 && day <= 6) {
                        daysMask |= (1 << day);
                    }
                } catch (JSONException ignored) {}
            }
        }

        JSONArray single = new JSONArray();
        try {
            JSONObject obj = new JSONObject();
            obj.put("id", "default");
            obj.put("enabled", enabled);
            obj.put("hour", hour);
            obj.put("minute", minute);
            obj.put("daysMask", daysMask);
            obj.put("title", "VIANWAKE Alarm");
            single.put(obj);
        } catch (JSONException ignored) {}

        AlarmStorage.saveAlarmsJson(getContext(), single.toString());
        AlarmStorage.saveConfig(getContext(), enabled, hour, minute, daysMask);
        long nextTriggerAt = enabled ? AlarmScheduler.scheduleNext(getContext()) : -1L;
        if (!enabled) {
            AlarmScheduler.cancel(getContext());
        }

        JSObject ret = new JSObject();
        ret.put("scheduled", nextTriggerAt > 0L);
        ret.put("nextTriggerAt", nextTriggerAt);
        ret.put("canScheduleExact", AlarmScheduler.canScheduleExactAlarms(getContext()));
        call.resolve(ret);
    }

    @PluginMethod
    public void cancelAlarm(PluginCall call) {
        AlarmStorage.saveAlarmsJson(getContext(), "[]");
        AlarmStorage.saveConfig(
            getContext(),
            false,
            AlarmStorage.getHour(getContext()),
            AlarmStorage.getMinute(getContext()),
            AlarmStorage.getDaysMask(getContext())
        );
        AlarmScheduler.cancel(getContext());
        AlarmReceiver.clearNotification(getContext());
        call.resolve();
    }

    @PluginMethod
    public void consumePendingTrigger(PluginCall call) {
        String alarmId = AlarmStorage.consumePendingTriggerId(getContext());
        JSObject ret = new JSObject();
        ret.put("triggered", alarmId != null);
        if (alarmId != null && !alarmId.isEmpty()) {
            ret.put("alarmId", alarmId);
        }
        call.resolve(ret);
    }

    @PluginMethod
    public void setMorningRecordingConfig(PluginCall call) {
        boolean enabled = Boolean.TRUE.equals(call.getBoolean("enabled", true));
        String url = call.getString("url", AlarmStorage.DEFAULT_MORNING_RECORDING_URL);
        AlarmStorage.saveMorningRecordingConfig(getContext(), enabled, url);
        // Re-arm alarm + 05:50 prefetch with the new config.
        AlarmScheduler.scheduleNext(getContext());
        JSObject ret = new JSObject();
        ret.put("enabled", AlarmStorage.isMorningRecordingEnabled(getContext()));
        ret.put("url", AlarmStorage.getMorningRecordingUrl(getContext()));
        call.resolve(ret);
    }

    @PluginMethod
    public void getMorningRecordingConfig(PluginCall call) {
        JSObject ret = new JSObject();
        ret.put("enabled", AlarmStorage.isMorningRecordingEnabled(getContext()));
        ret.put("url", AlarmStorage.getMorningRecordingUrl(getContext()));
        call.resolve(ret);
    }

    @PluginMethod
    public void playMorningRecording(PluginCall call) {
        MorningRecordingService.start(getContext(), MorningRecordingService.ACTION_PLAY);
        call.resolve();
    }

    @PluginMethod
    public void prefetchMorningRecording(PluginCall call) {
        MorningRecordingService.start(getContext(), MorningRecordingService.ACTION_PREFETCH);
        call.resolve();
    }

    @PluginMethod
    public void stopMorningRecording(PluginCall call) {
        MorningRecordingService.start(getContext(), MorningRecordingService.ACTION_STOP);
        call.resolve();
    }

    @PluginMethod
    public void clearNotification(PluginCall call) {
        AlarmReceiver.clearNotification(getContext());
        call.resolve();
    }

    @PluginMethod
    public void startVibration(PluginCall call) {
        Vibrator vibrator = getVibrator();
        if (vibrator != null && vibrator.hasVibrator()) {
            long[] pattern = new long[]{0, 500, 300, 500, 800};
            AudioAttributes attrs = new AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_ALARM)
                .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                .build();
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                vibrator.vibrate(VibrationEffect.createWaveform(pattern, 0), attrs);
            } else {
                vibrator.vibrate(pattern, 0);
            }
        }
        call.resolve();
    }

    @PluginMethod
    public void stopVibration(PluginCall call) {
        Vibrator vibrator = getVibrator();
        if (vibrator != null) {
            vibrator.cancel();
        }
        call.resolve();
    }

    private Vibrator getVibrator() {
        Context ctx = getContext();
        if (ctx == null) return null;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            VibratorManager vm = (VibratorManager) ctx.getSystemService(Context.VIBRATOR_MANAGER_SERVICE);
            return vm != null ? vm.getDefaultVibrator() : null;
        }
        return (Vibrator) ctx.getSystemService(Context.VIBRATOR_SERVICE);
    }

    @PluginMethod
    public void getPermissionStatus(PluginCall call) {
        Context ctx = getContext();
        boolean canExact = AlarmScheduler.canScheduleExactAlarms(ctx);
        boolean hasNotifications = true;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            hasNotifications = ContextCompat.checkSelfPermission(ctx, Manifest.permission.POST_NOTIFICATIONS)
                == PackageManager.PERMISSION_GRANTED;
        }
        boolean ignoringBattery = true;
        PowerManager pm = (PowerManager) ctx.getSystemService(Context.POWER_SERVICE);
        if (pm != null && Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            ignoringBattery = pm.isIgnoringBatteryOptimizations(ctx.getPackageName());
        }

        JSObject ret = new JSObject();
        ret.put("canScheduleExact", canExact);
        ret.put("hasNotifications", hasNotifications);
        ret.put("ignoringBatteryOptimizations", ignoringBattery);
        call.resolve(ret);
    }

    @PluginMethod
    public void openBatterySettings(PluginCall call) {
        Activity activity = getActivity();
        if (activity != null) {
            try {
                Intent intent = new Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS);
                activity.startActivity(intent);
            } catch (Exception e) {
                Intent fallback = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS);
                fallback.setData(Uri.parse("package:" + activity.getPackageName()));
                activity.startActivity(fallback);
            }
        }
        call.resolve();
    }

    @PluginMethod
    public void ensurePermissions(PluginCall call) {
        Activity activity = getActivity();
        if (activity != null && Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            if (ContextCompat.checkSelfPermission(activity, Manifest.permission.POST_NOTIFICATIONS)
                != PackageManager.PERMISSION_GRANTED) {
                ActivityCompat.requestPermissions(
                    activity,
                    new String[]{ Manifest.permission.POST_NOTIFICATIONS },
                    REQ_POST_NOTIFICATIONS
                );
            }
        }

        boolean canExact = AlarmScheduler.canScheduleExactAlarms(getContext());
        if (!canExact && activity != null && Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            Intent intent = new Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM);
            intent.setData(Uri.parse("package:" + activity.getPackageName()));
            activity.startActivity(intent);
        }

        JSObject ret = new JSObject();
        ret.put("canScheduleExact", canExact);
        call.resolve(ret);
    }

    @PluginMethod
    public void requestMicPermission(PluginCall call) {
        Activity activity = getActivity();
        boolean granted = true;
        if (activity != null) {
            granted = ContextCompat.checkSelfPermission(activity, Manifest.permission.RECORD_AUDIO)
                == PackageManager.PERMISSION_GRANTED;
            if (!granted) {
                ActivityCompat.requestPermissions(
                    activity,
                    new String[]{ Manifest.permission.RECORD_AUDIO },
                    REQ_RECORD_AUDIO
                );
            }
        }
        JSObject ret = new JSObject();
        ret.put("granted", granted);
        call.resolve(ret);
    }
}
