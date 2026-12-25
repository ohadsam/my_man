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
}
