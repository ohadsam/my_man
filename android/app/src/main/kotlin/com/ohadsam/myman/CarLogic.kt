package com.ohadsam.myman

import org.json.JSONArray
import org.json.JSONObject

/** Which Bluetooth devices count as "my car". Pure (JVM-testable): address validation, cap, JSON round trip. */
object CarLogic {
    const val MAX = 10
    private val MAC = Regex("^([0-9A-F]{2}:){5}[0-9A-F]{2}$")
    data class Car(val address: String, val name: String)

    fun normAddress(a: String?): String? = a?.trim()?.uppercase()?.takeIf { MAC.matches(it) }
    fun cleanName(n: String?): String = (n ?: "").filter { !it.isISOControl() }.trim().take(40)

    /** Keeps valid, distinct cars only (at most [MAX]). */
    fun sanitize(input: List<Car>): List<Car> {
        val seen = HashSet<String>(); val out = ArrayList<Car>()
        for (c in input) { val a = normAddress(c.address) ?: continue; if (out.size >= MAX || !seen.add(a)) continue; out.add(Car(a, cleanName(c.name))) }
        return out
    }
    fun isCar(cars: List<Car>, address: String?): Boolean { val a = normAddress(address) ?: return false; return cars.any { it.address == a } }

    fun parse(json: String?): List<Car> = try {
        val arr = JSONArray(json ?: "[]"); sanitize((0 until arr.length()).mapNotNull { arr.optJSONObject(it) }.map { Car(it.optString("a"), it.optString("n")) })
    } catch (e: Exception) { emptyList() }
    fun toJson(cars: List<Car>): String = JSONArray(sanitize(cars).map { JSONObject().put("a", it.address).put("n", it.name) }).toString()
}
