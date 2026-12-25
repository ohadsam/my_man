package com.ohadsam.myman

/** Which Bluetooth device means "I am in this car". Pure (JVM-testable). */
object CarLogic {
    const val QUIET_MS = 120_000L          // the same car never notifies twice within 2 minutes (Bluetooth links flap)
    private val MAC = Regex("^([0-9A-F]{2}:){5}[0-9A-F]{2}$")
    data class Car(val id: String, val name: String, val icon: String, val address: String, val device: String, val notify: Boolean)

    fun normAddress(a: String?): String = a?.trim()?.uppercase()?.takeIf { MAC.matches(it) } ?: ""

    /** The car a connected device belongs to: by address, else (no address saved, e.g. after a restore on a new phone) by device name. */
    fun match(cars: List<Car>, address: String?, deviceName: String?): Car? {
        val a = normAddress(address); val n = (deviceName ?: "").trim()
        return cars.firstOrNull { it.address.isNotEmpty() && it.address == a }
            ?: cars.firstOrNull { it.address.isEmpty() && it.device.isNotEmpty() && it.device == n }
    }

    fun shouldNotify(car: Car, lastMs: Long, now: Long) = car.notify && (lastMs == 0L || now - lastMs >= QUIET_MS)

    /** Cars that have a linked device: the watcher runs only when there is at least one. */
    fun watched(cars: List<Car>) = cars.filter { it.address.isNotEmpty() || it.device.isNotEmpty() }
}
