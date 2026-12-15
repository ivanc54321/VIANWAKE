package com.ivan.wakeai;

import android.app.KeyguardManager;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.os.Bundle;
import android.view.WindowManager;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(WakeAlarmPlugin.class);
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        handleAlarmIntent(getIntent());
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        handleAlarmIntent(intent);
    }

    private void handleAlarmIntent(Intent intent) {
        if (intent == null || !intent.getBooleanExtra(AlarmReceiver.EXTRA_ALARM_TRIGGERED, false)) {
            return;
        }

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O_MR1) {
            setShowWhenLocked(true);
            setTurnScreenOn(true);
            // Do NOT requestDismissKeyguard: on a secured lock screen that
            // brings up the password prompt, which cut off the morning
            // recording on 15 Dec 2026. The alarm screen shows over the
            // lock screen and the recording plays without unlocking.
        }
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);

        String alarmId = intent.getStringExtra(AlarmReceiver.EXTRA_ALARM_ID);
        AlarmStorage.setPendingTrigger(this, true, alarmId);
        WakeAlarmPlugin.notifyAlarmFiredIfActive(alarmId);
    }
}
