package com.ivan.wakeai;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.util.Log;

/**
 * Fires shortly before the alarm (05:50 for a 06:00 alarm) so today's
 * encrypted Muse recording is fetched, decrypted and cached before 06:00,
 * ready to autoplay the moment the alarm fires.
 */
public class MorningPrefetchReceiver extends BroadcastReceiver {
    public static final String ACTION_PREFETCH = "com.ivan.wakeai.ACTION_MORNING_PREFETCH";

    @Override
    public void onReceive(Context context, Intent intent) {
        Log.i("MorningPrefetch", "Prefetching today's morning recording");
        if (AlarmStorage.isMorningRecordingEnabled(context)) {
            MorningRecordingService.start(context, MorningRecordingService.ACTION_PREFETCH);
        }
        // Keep the prefetch chain armed for the next alarm.
        AlarmScheduler.scheduleNext(context);
    }
}
