package com.ohadsam.myman

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class VoiceCommandTest {
    private fun p(id: String, name: String) = Person(id, name, "g", "call", "cat", "", listOf("0501234567"), emptyList())
    private val people = listOf(p("1", "משה כהן"), p("2", "Dana Levi"), p("3", "דנה אברהם"), p("4", "Moshe Katz"), p("5", "רינה"))

    @Test fun parsesHebrewVerbs() {
        assertEquals(Command("call", "משה"), VoiceCommand.parse("תתקשר למשה").let { it.copy(query = it.query.removePrefix("ל")) })
        assertEquals("call", VoiceCommand.parse("תתקשר לדנה").action)
        assertEquals("sms", VoiceCommand.parse("שלח הודעה לדנה").action)
        assertEquals("whatsappVideo", VoiceCommand.parse("שיחת וידאו עם אבי").action)
        assertEquals("whatsappCall", VoiceCommand.parse("שיחת וואטסאפ לרינה").action)
        assertEquals("whatsapp", VoiceCommand.parse("שלח הודעה בוואטסאפ לדנה").action)
        assertEquals("email", VoiceCommand.parse("שלח מייל לרינה").action)
    }
    @Test fun parsesEnglishVerbs() {
        assertEquals(Command("call", "moshe"), VoiceCommand.parse("Call Moshe"))
        assertEquals(Command("whatsapp", "dana"), VoiceCommand.parse("WhatsApp Dana"))
        assertEquals(Command("sms", "dana"), VoiceCommand.parse("send a text to Dana please"))
        assertEquals("whatsappVideo", VoiceCommand.parse("video call Avi").action)
        assertEquals(Command(null, "moshe"), VoiceCommand.parse("moshe"))
    }
    @Test fun stripsNiqqudAndPunctuation() { assertEquals("משה", VoiceCommand.norm("מֹשֶׁה!")) }
    @Test fun matchesNamesWithHebrewPrefixAndTypos() {
        assertEquals("1", VoiceCommand.match(people, VoiceCommand.parse("תתקשר למשה").query).first().person.id)
        assertEquals("3", VoiceCommand.match(people, VoiceCommand.parse("שלח הודעה לדנה").query).first().person.id)
        assertEquals("5", VoiceCommand.match(people, "ברינה").first().person.id)
        assertEquals("2", VoiceCommand.match(people, "danna").first().person.id)
        assertTrue(VoiceCommand.match(people, "zzzz").isEmpty()); assertTrue(VoiceCommand.match(people, "").isEmpty())
    }
    @Test fun ambiguousQueriesReturnSeveral() {
        val ms = VoiceCommand.match(people, "moshe"); assertEquals(setOf("4", "1").intersect(ms.map { it.person.id }.toSet()), setOf("4"))
        assertTrue(VoiceCommand.match(people, "ה").size >= 2)
    }
    @Test fun noActionForPlainName() { assertNull(VoiceCommand.parse("רינה").action) }
}
