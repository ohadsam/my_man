package com.ohadsam.myman

/** When the app asks for the phone's own unlock (fingerprint, face, PIN, pattern) again. Pure (JVM-testable). */
object LockPolicy {
    const val GRACE_MS = 30_000L   // leaving for a moment (e.g. to the dialer) does not lock

    /** [leftAt] = when the screen last went to the background, or 0 if the app was never left. */
    fun mustAsk(enabled: Boolean, deviceSecure: Boolean, unlocked: Boolean, leftAt: Long, now: Long): Boolean {
        if (!enabled || !deviceSecure) return false      // no secure screen lock on the phone = nothing to ask with
        if (!unlocked) return true
        return leftAt > 0 && now - leftAt > GRACE_MS
    }
}
