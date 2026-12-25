package com.ohadsam.myman

import android.content.Context
import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import java.io.File
import java.security.KeyStore
import javax.crypto.Cipher
import javax.crypto.KeyGenerator
import javax.crypto.SecretKey
import javax.crypto.spec.GCMParameterSpec

/** App state encrypted at rest with an AES-256-GCM key that never leaves the Android Keystore. File: filesDir/state.enc = iv(12) + ciphertext. */
class SecureStore(context: Context) {
    private val file = File(context.filesDir, "state.enc")
    private val tmp = File(context.filesDir, "state.enc.tmp")

    private fun key(): SecretKey {
        testKey?.let { return it }
        val ks = KeyStore.getInstance("AndroidKeyStore").apply { load(null) }
        (ks.getKey(ALIAS, null) as? SecretKey)?.let { return it }
        val gen = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, "AndroidKeyStore")
        gen.init(
            KeyGenParameterSpec.Builder(ALIAS, KeyProperties.PURPOSE_ENCRYPT or KeyProperties.PURPOSE_DECRYPT)
                .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
                .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
                .setKeySize(256).build()
        )
        return gen.generateKey()
    }

    @Synchronized
    fun save(json: String) {
        val c = Cipher.getInstance("AES/GCM/NoPadding")
        c.init(Cipher.ENCRYPT_MODE, key())
        tmp.writeBytes(c.iv + c.doFinal(json.toByteArray(Charsets.UTF_8)))
        if (!tmp.renameTo(file)) { file.delete(); tmp.renameTo(file) }
    }

    @Synchronized
    fun load(): String? {
        if (!file.exists()) return null
        return try {
            val raw = file.readBytes()
            val c = Cipher.getInstance("AES/GCM/NoPadding")
            c.init(Cipher.DECRYPT_MODE, key(), GCMParameterSpec(128, raw.copyOfRange(0, 12)))
            String(c.doFinal(raw.copyOfRange(12, raw.size)), Charsets.UTF_8)
        } catch (e: Exception) { null }
    }

    companion object {
        private const val ALIAS = "myman_state_key"
        /** Tests only: the JVM has no Android Keystore, so a plain AES key stands in for it. Always null in the app. */
        @JvmField @Volatile var testKey: SecretKey? = null
    }
}
