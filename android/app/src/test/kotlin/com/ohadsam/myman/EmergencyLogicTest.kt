package com.ohadsam.myman

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class EmergencyLogicTest {
    @Test fun linkHasFivePlacesAndDotDecimal() = assertEquals("https://maps.google.com/?q=32.08530,34.78180", EmergencyLogic.mapsLink(32.0853, 34.7818))
    @Test fun noPositionNoLink() { assertNull(EmergencyLogic.mapsLink(Double.NaN, 1.0)); assertNull(EmergencyLogic.mapsLink(91.0, 0.0)); assertNull(EmergencyLogic.mapsLink(0.0, 0.0)) }
    @Test fun bodyUsesTheRightText() { assertEquals("help https://x", EmergencyLogic.body("help %s", "help", "https://x")); assertEquals("help", EmergencyLogic.body("help %s", "help", null)) }
    @Test fun textIsAddedOnlyToSmsAndWhatsapp() {
        assertEquals("sms:0501234567?body=a%20b%26c", EmergencyLogic.withText("sms:0501234567", "sms", "a b&c"))
        assertEquals("https://wa.me/972501234567?text=%D7%A9", EmergencyLogic.withText("https://wa.me/972501234567", "whatsapp", "ש"))
        assertNull(EmergencyLogic.withText("tel:1", "call", "x")); assertNull(EmergencyLogic.withText(null, "sms", "x"))
    }
}
