package com.ohadsam.myman

import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class LockPolicyTest {
    private val now = 1_000_000L
    @Test fun offOrNoDeviceLockNeverAsks() { assertFalse(LockPolicy.mustAsk(false, true, false, 0, now)); assertFalse(LockPolicy.mustAsk(true, false, false, 0, now)) }
    @Test fun firstOpenAsks() = assertTrue(LockPolicy.mustAsk(true, true, false, 0, now))
    @Test fun shortAbsenceDoesNotLock() = assertFalse(LockPolicy.mustAsk(true, true, true, now - 10_000, now))
    @Test fun longAbsenceLocksAgain() = assertTrue(LockPolicy.mustAsk(true, true, true, now - 31_000, now))
    @Test fun neverLeftStaysOpen() = assertFalse(LockPolicy.mustAsk(true, true, true, 0, now))
}
