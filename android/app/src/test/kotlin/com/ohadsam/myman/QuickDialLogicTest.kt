package com.ohadsam.myman

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class QuickDialLogicTest {
    private fun p(id: String, phone: String? = "0501234567", drive: Boolean = false, action: String = "call") =
        Person(id, id, "g", action, "a", "", listOfNotNull(phone), emptyList(), drive)
    @Test fun drivingPeopleFirstThenOthersMaxFour() {
        val ids = QuickDialLogic.pick(listOf(p("a"), p("b"), p("c", drive = true), p("d"), p("e"), p("f"))).map { it.id }
        assertEquals(listOf("c", "a", "b", "d"), ids)
    }
    @Test fun peopleWithoutDataForTheirActionAreSkipped() = assertEquals(listOf("b"), QuickDialLogic.pick(listOf(p("a", phone = null), p("b"))).map { it.id })
    @Test fun lastActionRoundTripsAndRejectsJunk() {
        assertEquals("p1" to "whatsapp", LastAction.decode(LastAction.encode("p1", "whatsapp")))
        assertNull(LastAction.decode(null)); assertNull(LastAction.decode("p1|rm -rf")); assertNull(LastAction.decode("../x|call")); assertNull(LastAction.decode("a|b|c"))
    }
    @Test fun backupFileRules() {
        assertEquals("myman-backup-2027-01-02.myman", BackupFileLogic.fileName("2027-01-02")); assertEquals("myman-backup-.myman", BackupFileLogic.fileName("../.."))
        assertTrue(BackupFileLogic.validText("MYMAN1:abc=")); assertFalse(BackupFileLogic.validText("hello")); assertFalse(BackupFileLogic.validText("MYMAN1:\u0000")); assertFalse(BackupFileLogic.validText("MYMAN1:שלום"))
    }
}
