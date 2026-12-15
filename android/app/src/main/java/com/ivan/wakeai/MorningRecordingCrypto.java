package com.ivan.wakeai;

import javax.crypto.Cipher;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;

/**
 * Decrypts the daily Muse morning recording.
 * Format: 12-byte random IV followed by AES-GCM ciphertext (128-bit tag).
 * The key is embedded so only this app can play the published file; this
 * protects against public-link listening, not against someone extracting
 * the key from the APK.
 */
final class MorningRecordingCrypto {
    private static final String KEY_HEX = "c7230fda08457f11" + "a6669dffac8f13a8" + "b91e9c393a003ff2" + "2f5c0a9e86a07175";

    private MorningRecordingCrypto() {}

    static byte[] decrypt(byte[] ivAndCiphertext) throws Exception {
        if (ivAndCiphertext == null || ivAndCiphertext.length <= 12) {
            throw new IllegalArgumentException("Encrypted recording too short");
        }
        byte[] iv = new byte[12];
        System.arraycopy(ivAndCiphertext, 0, iv, 0, 12);
        Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
        cipher.init(Cipher.DECRYPT_MODE,
            new SecretKeySpec(hexToBytes(KEY_HEX), "AES"),
            new GCMParameterSpec(128, iv));
        return cipher.doFinal(ivAndCiphertext, 12, ivAndCiphertext.length - 12);
    }

    private static byte[] hexToBytes(String hex) {
        byte[] out = new byte[hex.length() / 2];
        for (int i = 0; i < out.length; i++) {
            out[i] = (byte) Integer.parseInt(hex.substring(i * 2, i * 2 + 2), 16);
        }
        return out;
    }
}
