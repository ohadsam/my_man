package com.ohadsam.myman

import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

/** Pure rules behind the time-of-day action, the one-person widget face, the "who waited" widget and the "not spoken for X days" card. */
class OneAndMissedLogicTest {
    private fun p(id: String, vararg phones: String, quiet: Boolean = false, morning: String = "", evening: String = "", emails: List<String> = emptyList()) =
        Person(id, "n$id", "g", "call", "cat", "", phones.toList(), emails, quiet = quiet, morning = morning, evening = evening)

    @Test fun usualActionWhenNothingIsSet() { listOf(0, 6, 12, 15, 20).forEach { assertEquals("call", ActionLogic.actionAt(p("a", "0501234567"), it)) } }
    @Test fun morningAndEveningOverridesApplyInTheirHours() {
        val x = p("a", "0501234567", morning = "whatsapp", evening = "sms")
        assertEquals("whatsapp", ActionLogic.actionAt(x, 5)); assertEquals("whatsapp", ActionLogic.actionAt(x, 11))
        assertEquals("call", ActionLogic.actionAt(x, 12)); assertEquals("call", ActionLogic.actionAt(x, 17))
        assertEquals("sms", ActionLogic.actionAt(x, 18)); assertEquals("sms", ActionLogic.actionAt(x, 23)); assertEquals("sms", ActionLogic.actionAt(x, 0)); assertEquals("sms", ActionLogic.actionAt(x, 4))
    }
    @Test fun anActionThePersonCannotDoIsIgnored() { assertEquals("call", ActionLogic.actionAt(p("a", "0501234567", morning = "email"), 8)) }

    @Test fun stackShowsEveryoneOrOneFolderCapped() {
        val ppl = (1..25).map { Person("p$it", "n$it", if (it % 2 == 0) "even" else "odd", "call", "cat", "", listOf("050"), emptyList()) }
        assertEquals(20, ActionLogic.stackPeople(ppl, "").size); assertEquals("p1", ActionLogic.stackPeople(ppl, "").first().id)
        assertEquals(13, ActionLogic.stackPeople(ppl, "odd").size)   // 13 odd people, all shown
        assertTrue(ActionLogic.stackPeople(ppl, "nope").isEmpty())
    }
    @Test fun faceIsSurprisedOnlyWhenSomethingWaitsAndNotMuted() {
        assertEquals("oh", IndicatorLogic.faceFor(2, false)); assertEquals("neutral", IndicatorLogic.faceFor(0, false)); assertEquals("neutral", IndicatorLogic.faceFor(5, true))
    }
    @Test fun missedListIsMostMissedFirstMaxThreeWithoutMuted() {
        val people = listOf(p("a", "1"), p("b", "2"), p("c", "3"), p("d", "4"), p("e", "5", quiet = true))
        val counts = mapOf("a" to Counts(calls = 1), "b" to Counts(calls = 4), "c" to Counts(sms = 3), "d" to Counts(calls = 2), "e" to Counts(calls = 9))
        assertEquals(listOf("b" to 4, "d" to 2, "a" to 1), IndicatorLogic.missedList(people, counts).map { it.first.id to it.second })
        assertTrue(IndicatorLogic.missedList(people, emptyMap()).isEmpty())
    }
    @Test fun lastContactIsTheNewestCallPerPerson() {
        val people = listOf(p("a", "050-123 4567"), p("b", "054 987 6543"))
        val rows = listOf<Pair<String?, Long>>("+972501234567" to 900L, "0549876543" to 800L, "0501234567" to 100L, "0521111111" to 700L, null to 50L)
        assertEquals(mapOf("a" to 900L, "b" to 800L), IndicatorLogic.lastContacts(rows, people))
    }
}
