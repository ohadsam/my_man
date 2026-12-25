package com.ohadsam.myman

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class WidgetLogicTest {
    private val json = """{"v":1,"groups":[{"id":"g1","name":"Family","color":"coral"},{"id":"g2","name":"Work","color":"teal"}],
      "people":[{"id":"p1","name":"Moshe","group":"g1","action":"call","avatar":"cat","phones":["0501234567"],"emails":[]},
                {"id":"p2","name":"Dana","group":"zzz","action":"email","phones":[],"emails":["d@x.io"]},
                {"id":"bad id","name":"X"},{"id":"p3","name":""}]}"""

    @Test fun parsesTolerantly() {
        val s = StateParser.parse(json)
        assertEquals(listOf("Family", "Work"), s.groups.map { it.name })
        assertEquals(listOf("Moshe", "Dana"), s.people.map { it.name })
        assertEquals("g1", s.people[1].group)   // unknown group falls back to the first
    }
    @Test fun garbageGivesEmptyState() {
        for (bad in listOf(null, "", "not json", "[]", "{\"groups\":5}")) assertTrue(StateParser.parse(bad).people.isEmpty())
    }
    @Test fun changesOnlyTheDefaultAction() {
        val out = StateParser.withDefaultAction(json, "p1", "sms"); assertNotNull(out)
        assertEquals("sms", StateParser.parse(out).people[0].action); assertEquals("cat", StateParser.parse(out).people[0].avatar)
        assertNull(StateParser.withDefaultAction(json, "p1", "evil")); assertNull(StateParser.withDefaultAction(json, "nope", "sms")); assertNull(StateParser.withDefaultAction("x", "p1", "sms"))
    }
    @Test fun linksMatchTheWebVersion() {
        assertEquals("972501234567", ActionLinks.waNumber("050-123 4567")); assertEquals("14155550100", ActionLinks.waNumber("+1 (415) 555-0100"))
        assertEquals("447700900123", ActionLinks.waNumber("00447700900123"))
        assertEquals("tel:0501234567", ActionLinks.uriFor("call", listOf("050-123 4567"), emptyList()))
        assertEquals("https://wa.me/972501234567", ActionLinks.uriFor("whatsappVideo", listOf("0501234567"), emptyList()))
        assertEquals("mailto:a@b.co", ActionLinks.uriFor("email", emptyList(), listOf("a@b.co")))
        assertNull(ActionLinks.uriFor("call", emptyList(), emptyList())); assertNull(ActionLinks.uriFor("nope", listOf("1"), emptyList()))
    }
    @Test fun readsTheDrivingFlag() {
        val s = StateParser.parse("""{"groups":[{"id":"g","name":"G"}],"people":[{"id":"a","name":"A","drive":true},{"id":"b","name":"B"},{"id":"c","name":"C","drive":"yes"}]}""")
        assertEquals(listOf(true, false, false), s.people.map { it.drive })
    }
    @Test fun availableActionsFollowTheData() {
        val s = StateParser.parse(json)
        assertEquals(listOf("call", "whatsapp", "whatsappCall", "whatsappVideo", "sms"), ActionLinks.available(s.people[0]))
        assertEquals(listOf("email"), ActionLinks.available(s.people[1]))
    }

    @Test fun readsTheProfileRing() {
        val json = """{"groups":[{"id":"g","name":"F","color":"coral"}],"people":[{"id":"p1","name":"A","group":"g","avatar":"mum-tote","ring":"neon","phones":["0501234567"]},{"id":"p2","name":"B","group":"g","phones":[]}]}"""
        val s = StateParser.parse(json)
        assertEquals("neon", s.people[0].ring); assertEquals("", s.people[1].ring)
    }

    @Test fun regionComesFromSettingsAndChangesWhatsAppLinks() {
        val json = """{"settings":{"region":"+44"},"groups":[{"id":"g","name":"F","color":"coral"}],"people":[{"id":"p1","name":"A","group":"g","phones":["07700900123"]}]}"""
        val p = StateParser.parse(json).people[0]; assertEquals("44", p.region)
        assertEquals("https://wa.me/447700900123", ActionLinks.uriFor("whatsapp", p.phones, p.emails, p.region))
        assertEquals("https://wa.me/972501234567", ActionLinks.uriFor("whatsapp", listOf("0501234567"), emptyList()))
        assertEquals("972", ActionLinks.cleanRegion("abc")); assertEquals("1234", ActionLinks.cleanRegion("0123456")); assertEquals("972", StateParser.parse("{}").people.firstOrNull()?.region ?: "972")
    }
}
