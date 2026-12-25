package com.ohadsam.myman

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class IndicatorLogicTest {
    private fun p(id: String, name: String, vararg phones: String) = Person(id, name, "g", "call", "cat", "", phones.toList(), emptyList())
    private val people = listOf(p("a", "משה כהן", "050-123 4567"), p("b", "Dana Levi", "+972 54 987 6543"), p("c", "No Phone"))

    @Test fun phoneNumbersMatchAcrossFormats() {
        assertEquals("a", IndicatorLogic.matchNumber(people, "+972501234567")?.id)
        assertEquals("b", IndicatorLogic.matchNumber(people, "0549876543")?.id)
        assertNull(IndicatorLogic.matchNumber(people, "123")); assertNull(IndicatorLogic.matchNumber(people, null)); assertNull(IndicatorLogic.matchNumber(people, "0500000000"))
    }
    @Test fun notificationTitleMatchesByNameOrNumberButNotGroups() {
        assertEquals("a", IndicatorLogic.matchPerson(people, "משה  כהן")?.id)
        assertEquals("b", IndicatorLogic.matchPerson(people, "dana levi")?.id)
        assertEquals("a", IndicatorLogic.matchPerson(people, "+972 50-123-4567")?.id)
        assertNull(IndicatorLogic.matchPerson(people, "Family group: Dana Levi")); assertNull(IndicatorLogic.matchPerson(people, "")); assertNull(IndicatorLogic.matchPerson(people, null))
        assertNull(IndicatorLogic.matchPerson(emptyList(), "Dana Levi"))
    }
    @Test fun niqqudAndPunctuationAreIgnored() { assertEquals(IndicatorLogic.normName("מֹשֶׁה כֹּהֵן!"), IndicatorLogic.normName("משה כהן")) }
    @Test fun knowsWhichAppsCount() {
        assertEquals("wa", IndicatorLogic.sourceOf("com.whatsapp")); assertEquals("wa", IndicatorLogic.sourceOf("com.whatsapp.w4b"))
        assertEquals("sms", IndicatorLogic.sourceOf("com.google.android.apps.messaging")); assertNull(IndicatorLogic.sourceOf("com.evil.app"))
        assertTrue(IndicatorLogic.isDialer("com.google.android.dialer"))
    }
    @Test fun messageCountIsAtLeastOneAndUsesTheBestHint() {
        assertEquals(1, IndicatorLogic.messageCount(0, 0, 0)); assertEquals(3, IndicatorLogic.messageCount(3, 0, 1)); assertEquals(5, IndicatorLogic.messageCount(0, 5, 2))
    }
    @Test fun countsAdd() { assertEquals(Counts(2, 1, 3), Counts(1, 1, 0) + Counts(1, 0, 3)); assertEquals(6, Counts(2, 1, 3).total) }
}
