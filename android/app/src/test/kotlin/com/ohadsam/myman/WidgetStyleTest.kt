package com.ohadsam.myman

import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class WidgetStyleTest {
    private val groups = setOf("fam", "work")

    @Test fun keepsGoodValues() {
        val c = WidgetStyle.sanitize("ocean", "compact", "work", "  המשפחה שלי ", "folders", groups)
        assertEquals(WidgetStyle.Config("ocean", "compact", "work", "המשפחה שלי", "folders"), c)
    }
    @Test fun unknownValuesFallBackToDefaults() {
        val c = WidgetStyle.sanitize("neon-pink", "huge", "ghost", null, "weird", groups)
        assertEquals(WidgetStyle.DEFAULT, c)
        assertEquals(WidgetStyle.DEFAULT, WidgetStyle.sanitize(null, null, null, null, null, emptySet()))
    }
    @Test fun titleIsCappedAndCleaned() {
        val c = WidgetStyle.sanitize("light", "comfortable", "", "a\u0000b\nc" + "x".repeat(50), "tabs", groups)
        assertTrue(c.title.length <= WidgetStyle.MAX_TITLE); assertTrue(c.title.none { it.isISOControl() })
    }
    @Test fun everyThemeResolves() {
        assertEquals(7, WidgetStyle.THEMES.size); assertEquals(WidgetStyle.THEMES.size, WidgetStyle.THEME_IDS.toSet().size)
        assertEquals("auto", WidgetStyle.theme("nope").id)
    }

    @Test fun ownColourIsStrictHexAndUppercased() {
        assertEquals("#2F6FED", WidgetStyle.normColor(" #2f6fed ")); listOf("", "red", "#12345", "#GGGGGG", "#1234567").forEach { assertEquals(it, "", WidgetStyle.normColor(it)) }; assertEquals("", WidgetStyle.normColor(null))
        assertEquals("#2F6FED", WidgetStyle.sanitize("auto", "comfortable", "", "", "tabs", emptySet(), "#2f6fed").color); assertEquals("", WidgetStyle.sanitize("auto", "comfortable", "", "", "tabs", emptySet(), "x").color)
    }
    @Test fun textStaysReadableOnAnOwnColour() {
        val light = WidgetStyle.lookFor("#FFFFFF"); assertEquals(false, light.dark); assertEquals(0xFF1B1F3B.toInt(), light.ink)
        val dark = WidgetStyle.lookFor("#102030"); assertEquals(true, dark.dark); assertEquals(0xFFFFFFFF.toInt(), dark.ink)
        assertEquals(false, WidgetStyle.lookFor("#FFD166").dark); assertEquals(true, WidgetStyle.lookFor("#C8412F").dark); assertEquals(true, WidgetStyle.lookFor("#999999").dark); assertEquals(false, WidgetStyle.lookFor("#AAAAAA").dark)
    }
}
