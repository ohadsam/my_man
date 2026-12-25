package com.ohadsam.myman

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class CarLogicTest {
    private val mazda = CarLogic.Car("c1", "Mazda", "🚗", "AA:BB:CC:DD:EE:FF", "MAZDA-BT", true)
    private val kia = CarLogic.Car("c2", "Kia", "🚙", "", "KIA CONNECT", true)          // no address saved (restored on a new phone): matches by name

    @Test fun addressIsNormalised() { assertEquals("AA:BB:CC:DD:EE:FF", CarLogic.normAddress(" aa:bb:cc:dd:ee:ff ")); assertEquals("", CarLogic.normAddress("nope")); assertEquals("", CarLogic.normAddress(null)) }
    @Test fun matchesByAddressIgnoringCase() = assertEquals(mazda, CarLogic.match(listOf(mazda, kia), "aa:bb:cc:dd:ee:ff", "whatever"))
    @Test fun matchesByNameOnlyWhenNoAddressSaved() { assertEquals(kia, CarLogic.match(listOf(mazda, kia), null, "KIA CONNECT")); assertNull(CarLogic.match(listOf(mazda), null, "MAZDA-BT")) }
    @Test fun unknownDeviceMatchesNothing() { assertNull(CarLogic.match(listOf(mazda, kia), "11:22:33:44:55:66", "Headphones")); assertNull(CarLogic.match(emptyList(), "AA:BB:CC:DD:EE:FF", "x")) }
    @Test fun notifyOncePerTwoMinutesAndRespectsTheSwitch() {
        assertTrue(CarLogic.shouldNotify(mazda, 0, 5_000)); assertFalse(CarLogic.shouldNotify(mazda, 1_000, 60_000)); assertTrue(CarLogic.shouldNotify(mazda, 1_000, 1_000 + CarLogic.QUIET_MS))
        assertFalse(CarLogic.shouldNotify(mazda.copy(notify = false), 0, 5_000))
    }
    @Test fun watcherOnlyForCarsWithADevice() = assertEquals(listOf(mazda, kia), CarLogic.watched(listOf(mazda, kia, CarLogic.Car("c3", "No device", "🚗", "", "", true))))
    @Test fun stateParserReadsCars() {
        val json = """{"groups":[{"id":"g","name":"F","color":"coral"}],"people":[],"cars":[{"id":"c1","name":"Mazda","icon":"🚗","device":{"a":"aa:bb:cc:dd:ee:ff","n":"MAZDA-BT"},"notify":false},{"id":"bad id!","name":"x"},{"id":"c9","name":"  "}]}"""
        val cars = StateParser.parse(json).cars; assertEquals(1, cars.size); assertEquals("AA:BB:CC:DD:EE:FF", cars[0].address); assertFalse(cars[0].notify); assertEquals("MAZDA-BT", cars[0].device)
    }
}
