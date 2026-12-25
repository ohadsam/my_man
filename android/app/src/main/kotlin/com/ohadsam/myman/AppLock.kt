package com.ohadsam.myman

import android.app.Activity
import android.app.KeyguardManager
import android.content.Context
import android.content.Intent

/** The app lock: asks for the phone's own screen unlock before the management screen shows. The state file stays encrypted either way. */
class AppLock(private val activity: Activity) {
    private val prefs = activity.getSharedPreferences("security", Context.MODE_PRIVATE)
    private val km = activity.getSystemService(Context.KEYGUARD_SERVICE) as KeyguardManager
    private var unlocked = false
    private var leftAt = 0L

    val deviceSecure: Boolean get() = km.isDeviceSecure
    var enabled: Boolean
        get() = prefs.getBoolean("lock", false)
        set(v) { prefs.edit().putBoolean("lock", v).apply() }

    fun mustAsk(now: Long = System.currentTimeMillis()) = LockPolicy.mustAsk(enabled, deviceSecure, unlocked, leftAt, now)
    fun onLeave(now: Long = System.currentTimeMillis()) { if (unlocked) leftAt = now }
    fun onUnlocked() { unlocked = true; leftAt = 0 }

    /** The system's confirm screen, or null when the phone has no secure lock. */
    fun intent(title: String, text: String): Intent? = @Suppress("DEPRECATION") km.createConfirmDeviceCredentialIntent(title, text)

    fun ask(code: Int): Boolean {
        val i = intent(activity.getString(R.string.lock_title), activity.getString(R.string.lock_text)) ?: return false
        @Suppress("DEPRECATION") activity.startActivityForResult(i, code); return true
    }
}
