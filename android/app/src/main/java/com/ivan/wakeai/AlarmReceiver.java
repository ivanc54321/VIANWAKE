package com.ivan.wakeai;

import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.os.PowerManager;
import android.util.Log;

import androidx.core.app.NotificationCompat;

public class AlarmReceiver extends BroadcastReceiver {
    private static final String TAG = "WakeAIAlarmReceiver";
    public static final String ACTION_ALARM_FIRE = "com.ivan.wakeai.ACTION_ALARM_FIRE";
    public static final String EXTRA_ALARM_TRIGGERED = "wakeai_alarm_triggered";
    public static final String EXTRA_ALARM_ID = "wakeai_alarm_id";
    public static final String EXTRA_ALARM_TITLE = "wakeai_alarm_title";
    public static final String CHANNEL_ID = "wakeai_alarm_channel";
    public static final int NOTIFICATION_ID = 4101;

    @Override
    public void onReceive(Context context, Intent intent) {
        if (intent == null) return;
        String action = intent.getAction();
        Log.i(TAG, "onReceive action=" + action);

        if (Intent.ACTION_BOOT_COMPLETED.equals(action)
            || Intent.ACTION_TIME_CHANGED.equals(action)
            || Intent.ACTION_TIMEZONE_CHANGED.equals(action)) {
            AlarmScheduler.scheduleNext(context);
            return;
        }

        if (!ACTION_ALARM_FIRE.equals(action)) {
            return;
        }

        String alarmId = intent.getStringExtra(EXTRA_ALARM_ID);
        String alarmTitle = intent.getStringExtra(EXTRA_ALARM_TITLE);
        if (alarmTitle == null || alarmTitle.trim().isEmpty()) {
            alarmTitle = "Wake Up";
        }

        PowerManager pm = (PowerManager) context.getSystemService(Context.POWER_SERVICE);
        PowerManager.WakeLock wakeLock = null;
        if (pm != null) {
            wakeLock = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "wakeai:AlarmWakeLock");
            wakeLock.acquire(60_000L);
        }

        try {
            AlarmStorage.setPendingTrigger(context, true, alarmId);
            AlarmScheduler.scheduleNext(context);

            Intent launchIntent = new Intent(context, MainActivity.class);
            launchIntent.putExtra(EXTRA_ALARM_TRIGGERED, true);
            if (alarmId != null) {
                launchIntent.putExtra(EXTRA_ALARM_ID, alarmId);
            }
            launchIntent.addFlags(
                Intent.FLAG_ACTIVITY_NEW_TASK
                | Intent.FLAG_ACTIVITY_SINGLE_TOP
                | Intent.FLAG_ACTIVITY_CLEAR_TOP
            );

            // Autoplay today's customised Muse recording (voice over music)
            // immediately, with nothing to press. The service fetches and
            // decrypts the fresh recording, falling back to cache/bundled.
            if (AlarmStorage.isMorningRecordingEnabled(context)) {
                MorningRecordingService.start(context, MorningRecordingService.ACTION_PLAY);
            }

            showFullScreenNotification(context, launchIntent, alarmTitle);

            try {
                context.startActivity(launchIntent);
            } catch (Exception e) {
                Log.w(TAG, "Direct startActivity blocked from background; full-screen notification will deliver it", e);
            }
        } finally {
            if (wakeLock != null && wakeLock.isHeld()) {
                wakeLock.release();
            }
        }
    }

    private void showFullScreenNotification(Context context, Intent launchIntent, String alarmTitle) {
        NotificationManager nm = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel channel = new NotificationChannel(
                CHANNEL_ID,
                "VIANWAKE Alarms",
                NotificationManager.IMPORTANCE_HIGH
            );
            channel.setDescription("Wakes the screen when a scheduled VIANWAKE alarm fires");
            channel.setLockscreenVisibility(NotificationCompat.VISIBILITY_PUBLIC);
            channel.enableVibration(true);
            nm.createNotificationChannel(channel);
        }

        PendingIntent fullScreenPi = PendingIntent.getActivity(
            context,
            NOTIFICATION_ID,
            launchIntent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );

        NotificationCompat.Builder builder = new NotificationCompat.Builder(context, CHANNEL_ID)
            .setSmallIcon(R.mipmap.ic_launcher)
            .setContentTitle("VIANWAKE — " + alarmTitle)
            .setContentText("Tap to open your wake-up screen")
            .setPriority(NotificationCompat.PRIORITY_MAX)
            .setCategory(NotificationCompat.CATEGORY_ALARM)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setAutoCancel(true)
            .setOngoing(true)
            .setContentIntent(fullScreenPi)
            .setFullScreenIntent(fullScreenPi, true);

        nm.notify(NOTIFICATION_ID, builder.build());
    }

    public static void clearNotification(Context context) {
        NotificationManager nm = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm != null) {
            nm.cancel(NOTIFICATION_ID);
        }
    }
}
