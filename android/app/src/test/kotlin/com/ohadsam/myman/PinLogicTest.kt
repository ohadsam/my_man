package com.ohadsam.myman

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test
import org.json.JSONObject

class PinLogicTest {
    @Test fun knownKindsOnly() { PinLogic.KINDS.forEach { assertTrue(it, PinLogic.isKind(it)) }; assertFalse(PinLogic.isKind("")); assertFalse(PinLogic.isKind("evil")); assertFalse(PinLogic.isKind("LARGE")) }
    @Test fun freshnessWindow() {
        assertTrue(PinLogic.isFresh(1_000, 1_000)); assertTrue(PinLogic.isFresh(1_000, 1_000 + PinLogic.FRESH_MS))
        assertFalse(PinLogic.isFresh(1_000, 1_001 + PinLogic.FRESH_MS)); assertFalse("a clock that went backwards is not fresh", PinLogic.isFresh(5_000, 1_000))
    }
    @Test fun configKeepsOnlyTheLookFields() {
        val c = JSONObject(PinLogic.cleanConfig("""{"theme":"dark","size":"compact","pinned":"g1","title":"Hi","mode":"tabs","color":"#112233","evil":"x","nested":{"a":1}}"""))
        assertEquals(listOf("color", "mode", "pinned", "size", "theme", "title"), c.keys().asSequence().toList().sorted()); assertEquals("dark", c.getString("theme"))
    }
    @Test fun badConfigBecomesEmpty() {
        assertEquals("", PinLogic.cleanConfig("")); assertEquals("", PinLogic.cleanConfig("not json")); assertEquals("", PinLogic.cleanConfig("[1,2]")); assertEquals("", PinLogic.cleanConfig("{}"))
        assertEquals("", PinLogic.cleanConfig("""{"evil":1}""")); assertEquals("", PinLogic.cleanConfig("{\"title\":\"" + "x".repeat(3000) + "\"}"))
    }
}
