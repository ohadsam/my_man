package com.ohadsam.myman

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class CarLogicTest {
    @Test fun addressIsNormalisedAndValidated() { assertEquals("AA:BB:CC:DD:EE:FF", CarLogic.normAddress(" aa:bb:cc:dd:ee:ff ")); assertNull(CarLogic.normAddress("nope")); assertNull(CarLogic.normAddress(null)); assertNull(CarLogic.normAddress("AA:BB:CC:DD:EE")) }
    @Test fun sanitizeDropsBadDuplicatesAndCaps() {
        val many = (0 until 15).map { CarLogic.Car("AA:BB:CC:DD:EE:%02X".format(it), "c$it") }
        assertEquals(CarLogic.MAX, CarLogic.sanitize(many).size)
        assertEquals(1, CarLogic.sanitize(listOf(CarLogic.Car("aa:bb:cc:dd:ee:ff", "A"), CarLogic.Car("AA:BB:CC:DD:EE:FF", "B"), CarLogic.Car("x", "C"))).size)
    }
    @Test fun nameIsCleaned() = assertEquals("Mazda", CarLogic.cleanName("  Maz\u0000da\n "))
    @Test fun jsonRoundTripAndGarbage() {
        val cars = listOf(CarLogic.Car("AA:BB:CC:DD:EE:FF", "Mazda"), CarLogic.Car("11:22:33:44:55:66", "Kia"))
        assertEquals(cars, CarLogic.parse(CarLogic.toJson(cars))); assertTrue(CarLogic.parse("not json").isEmpty()); assertTrue(CarLogic.parse(null).isEmpty())
    }
    @Test fun isCarMatchesIgnoringCase() { val cars = listOf(CarLogic.Car("AA:BB:CC:DD:EE:FF", "")); assertTrue(CarLogic.isCar(cars, "aa:bb:cc:dd:ee:ff")); assertFalse(CarLogic.isCar(cars, "11:22:33:44:55:66")); assertFalse(CarLogic.isCar(cars, null)) }
}
