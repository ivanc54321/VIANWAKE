package com.ivan.wakeai;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.media.MediaPlayer;
import android.media.audiofx.LoudnessEnhancer;
import android.os.Build;
import android.os.IBinder;
import android.os.PowerManager;
import android.util.Log;

import androidx.core.app.NotificationCompat;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.file.Files;

/**
 * Plays Ivan's daily Muse morning recording (voice over music) automatically
 * when the native alarm fires. The recording is published encrypted
 * (AES-GCM, IV + ciphertext); this service fetches it before/at the alarm,
 * decrypts it into app-private storage, caches the last good copy, and
 * falls back to the cached or bundled recording if the fetch fails.
 */
public class MorningRecordingService extends Service {
    private static final String TAG = "MorningRecording";
    public static final String ACTION_PLAY = "com.ivan.wakeai.ACTION_MORNING_PLAY";
    public static final String ACTION_PREFETCH = "com.ivan.wakeai.ACTION_MORNING_PREFETCH";
    public static final String ACTION_STOP = "com.ivan.wakeai.ACTION_MORNING_STOP";
    private static final String CHANNEL_ID = "wakeai_morning_recording";
    private static final int NOTIFICATION_ID = 4102;
    private static final int MAX_BYTES = 20 * 1024 * 1024;

    private MediaPlayer player;
    private LoudnessEnhancer loudnessEnhancer;
    private AudioFocusRequest audioFocusRequest;
    private int previousAlarmVolume = -1;
    private PowerManager.WakeLock wakeLock;
    private volatile boolean stopping = false;

    public static void start(Context context, String action) {
        Intent intent = new Intent(context, MorningRecordingService.class);
        intent.setAction(action);
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                context.startForegroundService(intent);
            } else {
                context.startService(intent);
            }
        } catch (Exception e) {
            Log.w(TAG, "Could not start MorningRecordingService", e);
        }
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        String action = intent != null ? intent.getAction() : ACTION_PLAY;
        if (ACTION_STOP.equals(action)) {
            stopping = true;
            stopPlayback();
            restoreAlarmVolume();
            stopForeground(true);
            stopSelf();
            return START_NOT_STICKY;
        }

        startForegroundWithNotification();
        acquireWakeLock();

        final boolean play = !ACTION_PREFETCH.equals(action);
        if (play) {
            // Play immediately: never wait on the network at alarm time.
            // A competing alarm being dismissed can steal audio focus, so
            // playback also retries below if it does not start.
            File cached = cacheFile();
            if (cached.exists() && cached.length() > 0) {
                playFile(cached);
            } else {
                playBundledAsset();
            }
            // Retry once after 4s if the player is not actually playing
            // (e.g. audio focus was taken by another alarm at 6am).
            new Thread(() -> {
                try { Thread.sleep(4000); } catch (InterruptedException ignored) {}
                if (!stopping && (player == null || !isPlayingSafe())) {
                    Log.w(TAG, "Playback not running after 4s, retrying bundled fallback");
                    playBundledAsset();
                }
            }, "morning-recording-retry").start();
        }
        new Thread(() -> {
            boolean fresh = false;
            try {
                fresh = fetchAndCache();
            } catch (Exception e) {
                Log.w(TAG, "Fetch/decrypt failed, cache/bundled fallback already playing", e);
            }
            if (!play) {
                Log.i(TAG, "Prefetch done, fresh=" + fresh);
                releaseWakeLock();
                stopForeground(true);
                stopSelf();
            }
        }, "morning-recording").start();

        return START_STICKY;
    }

    private boolean isPlayingSafe() {
        try { return player != null && player.isPlaying(); }
        catch (Exception e) { return false; }
    }

    private File cacheFile() {
        File dir = new File(getFilesDir(), "morning");
        if (!dir.exists()) dir.mkdirs();
        return new File(dir, "today.mp3");
    }

    /** Fetches the encrypted recording, decrypts it, caches it. Returns true on success. */
    private boolean fetchAndCache() throws Exception {
        String url = AlarmStorage.getMorningRecordingUrl(this);
        HttpURLConnection conn = (HttpURLConnection) new URL(url).openConnection();
        conn.setConnectTimeout(8000);
        conn.setReadTimeout(15000);
        conn.setUseCaches(false);
        conn.setRequestProperty("Cache-Control", "no-cache");
        int code = conn.getResponseCode();
        if (code != HttpURLConnection.HTTP_OK) {
            throw new IllegalStateException("HTTP " + code + " fetching morning recording");
        }
        byte[] encrypted;
        try (InputStream in = conn.getInputStream();
             ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            byte[] buf = new byte[16384];
            int n;
            while ((n = in.read(buf)) != -1) {
                out.write(buf, 0, n);
                if (out.size() > MAX_BYTES) throw new IllegalStateException("Recording too large");
            }
            encrypted = out.toByteArray();
        } finally {
            conn.disconnect();
        }
        byte[] plain = MorningRecordingCrypto.decrypt(encrypted);
        if (plain.length < 1024) throw new IllegalStateException("Decrypted recording too small");
        File tmp = new File(cacheFile().getParentFile(), "today.mp3.tmp");
        try (FileOutputStream fos = new FileOutputStream(tmp)) {
            fos.write(plain);
        }
        // Atomic-ish replace so a half-written file never becomes the cache.
        if (!tmp.renameTo(cacheFile())) {
            Files.copy(tmp.toPath(), cacheFile().toPath(),
                java.nio.file.StandardCopyOption.REPLACE_EXISTING);
            tmp.delete();
        }
        Log.i(TAG, "Fetched and cached fresh morning recording (" + plain.length + " bytes)");
        return true;
    }

    private void playFile(File file) {
        try {
            stopPlayback();
            player = new MediaPlayer();
            player.setAudioAttributes(alarmAudioAttributes());
            player.setDataSource(file.getAbsolutePath());
            player.setWakeMode(getApplicationContext(), PowerManager.PARTIAL_WAKE_LOCK);
            player.setOnCompletionListener(mp -> finishPlayback());
            player.setOnErrorListener((mp, what, extra) -> {
                Log.w(TAG, "MediaPlayer error " + what + "/" + extra + ", trying bundled fallback");
                playBundledAsset();
                return true;
            });
            maximiseAlarmVolume();
            player.setVolume(1.0f, 1.0f);
            player.prepare();
            attachLoudnessEnhancer();
            player.start();
            Log.i(TAG, "Autoplaying morning recording: " + file.getName());
        } catch (Exception e) {
            Log.w(TAG, "Could not play cached recording, trying bundled fallback", e);
            playBundledAsset();
        }
    }

    private void playBundledAsset() {
        try {
            stopPlayback();
            android.content.res.AssetFileDescriptor afd =
                getAssets().openFd("morning_fallback.mp3");
            player = new MediaPlayer();
            player.setAudioAttributes(alarmAudioAttributes());
            player.setDataSource(afd.getFileDescriptor(), afd.getStartOffset(), afd.getLength());
            player.setWakeMode(getApplicationContext(), PowerManager.PARTIAL_WAKE_LOCK);
            player.setOnCompletionListener(mp -> finishPlayback());
            maximiseAlarmVolume();
            player.setVolume(1.0f, 1.0f);
            player.prepare();
            attachLoudnessEnhancer();
            player.start();
            afd.close();
            Log.i(TAG, "Autoplaying bundled fallback morning recording");
        } catch (Exception e) {
            Log.e(TAG, "Bundled fallback playback failed", e);
            finishPlayback();
        }
    }

    /**
     * Ivan wants playback as loud as possible: force the alarm stream to
     * maximum (remembering the previous level to restore afterwards) and
     * take audio focus so nothing ducks the recording. The player itself
     * already uses USAGE_ALARM, so it follows the alarm stream volume.
     */
    private void maximiseAlarmVolume() {
        try {
            AudioManager am = (AudioManager) getSystemService(Context.AUDIO_SERVICE);
            if (am == null) return;
            int max = am.getStreamMaxVolume(AudioManager.STREAM_ALARM);
            int current = am.getStreamVolume(AudioManager.STREAM_ALARM);
            if (previousAlarmVolume < 0) previousAlarmVolume = current;
            Log.i(TAG, "Alarm stream volume " + current + "/" + max + " -> max");
            am.setStreamVolume(AudioManager.STREAM_ALARM, max, 0);
            if (audioFocusRequest == null) {
                audioFocusRequest = new AudioFocusRequest.Builder(
                        AudioManager.AUDIOFOCUS_GAIN_TRANSIENT)
                    .setAudioAttributes(alarmAudioAttributes())
                    .setWillPauseWhenDucked(false)
                    .build();
            }
            am.requestAudioFocus(audioFocusRequest);
        } catch (Exception e) {
            // e.g. Do Not Disturb policy may block volume changes; playback
            // still proceeds at whatever the alarm stream is set to.
            Log.w(TAG, "Could not maximise alarm volume", e);
        }
    }

    private void restoreAlarmVolume() {
        try {
            AudioManager am = (AudioManager) getSystemService(Context.AUDIO_SERVICE);
            if (am == null) return;
            if (audioFocusRequest != null) {
                am.abandonAudioFocusRequest(audioFocusRequest);
                audioFocusRequest = null;
            }
            if (previousAlarmVolume >= 0) {
                am.setStreamVolume(AudioManager.STREAM_ALARM, previousAlarmVolume, 0);
                previousAlarmVolume = -1;
            }
        } catch (Exception ignored) {}
    }

    /** Extra loudness on top of max stream volume; enhancer has a limiter. */
    private void attachLoudnessEnhancer() {
        try {
            releaseLoudnessEnhancer();
            loudnessEnhancer = new LoudnessEnhancer(player.getAudioSessionId());
            loudnessEnhancer.setTargetGain(700); // millibels = +7 dB
            loudnessEnhancer.setEnabled(true);
        } catch (Exception e) {
            Log.w(TAG, "LoudnessEnhancer unavailable", e);
            loudnessEnhancer = null;
        }
    }

    private void releaseLoudnessEnhancer() {
        if (loudnessEnhancer != null) {
            try { loudnessEnhancer.setEnabled(false); } catch (Exception ignored) {}
            try { loudnessEnhancer.release(); } catch (Exception ignored) {}
            loudnessEnhancer = null;
        }
    }

    private AudioAttributes alarmAudioAttributes() {
        return new AudioAttributes.Builder()
            .setUsage(AudioAttributes.USAGE_ALARM)
            .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
            .build();
    }

    private void finishPlayback() {
        stopPlayback();
        restoreAlarmVolume();
        releaseWakeLock();
        stopForeground(true);
        stopSelf();
    }

    private void stopPlayback() {
        releaseLoudnessEnhancer();
        if (player != null) {
            try { player.stop(); } catch (Exception ignored) {}
            try { player.release(); } catch (Exception ignored) {}
            player = null;
        }
    }

    private void acquireWakeLock() {
        try {
            PowerManager pm = (PowerManager) getSystemService(Context.POWER_SERVICE);
            if (pm != null && (wakeLock == null || !wakeLock.isHeld())) {
                wakeLock = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "wakeai:MorningRecording");
                wakeLock.acquire(5 * 60_000L);
            }
        } catch (Exception ignored) {}
    }

    private void releaseWakeLock() {
        try {
            if (wakeLock != null && wakeLock.isHeld()) wakeLock.release();
        } catch (Exception ignored) {}
        wakeLock = null;
    }

    private void startForegroundWithNotification() {
        NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm != null && Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel channel = new NotificationChannel(
                CHANNEL_ID, "VIANWAKE Morning Recording", NotificationManager.IMPORTANCE_LOW);
            channel.setDescription("Plays your customised morning rundown");
            nm.createNotificationChannel(channel);
        }
        Intent launch = new Intent(this, MainActivity.class);
        launch.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        PendingIntent pi = PendingIntent.getActivity(this, NOTIFICATION_ID, launch,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Notification notification = new NotificationCompat.Builder(this, CHANNEL_ID)
            .setSmallIcon(R.mipmap.ic_launcher)
            .setContentTitle("VIANWAKE — Morning rundown")
            .setContentText("Playing your customised morning recording")
            .setCategory(NotificationCompat.CATEGORY_ALARM)
            .setContentIntent(pi)
            .setOngoing(true)
            .build();
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                startForeground(NOTIFICATION_ID, notification,
                    ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
            } else {
                startForeground(NOTIFICATION_ID, notification);
            }
        } catch (Exception e) {
            Log.w(TAG, "startForeground failed", e);
            try { startForeground(NOTIFICATION_ID, notification); } catch (Exception ignored) {}
        }
    }

    @Override
    public void onDestroy() {
        stopPlayback();
        restoreAlarmVolume();
        releaseWakeLock();
        super.onDestroy();
    }
}
