package com.ohadsam.myman

import org.json.JSONArray
import org.json.JSONObject

data class Group(val id: String, val name: String, val color: String)
data class Person(
    val id: String, val name: String, val group: String, val action: String, val avatar: String,
    val contactKey: String, val phones: List<String>, val emails: List<String>, val drive: Boolean = false, val ring: String = "", val quiet: Boolean = false, val region: String = ActionLinks.DEFAULT_REGION,
    val morning: String = "", val evening: String = "",   // optional different action by time of day (see ActionLogic.actionAt)
)
data class AppState(val groups: List<Group>, val people: List<Person>, val cars: List<CarLogic.Car> = emptyList(), val emergencyId: String = "")

/** Reads the same JSON the web UI saves. Tolerant: anything malformed yields an empty state, never a crash. */
object StateParser {
    private val ID = Regex("^[A-Za-z0-9_-]{1,80}$")

    fun parse(json: String?): AppState {
        if (json.isNullOrBlank()) return AppState(emptyList(), emptyList())
        return try {
            val root = JSONObject(json)
            val groups = root.optJSONArray("groups").objects().mapNotNull {
                val id = it.optString("id"); if (!ID.matches(id)) null else Group(id, it.optString("name"), it.optString("color", "coral"))
            }
            val region = ActionLinks.cleanRegion(root.optJSONObject("settings")?.optString("region"))
            val ids = groups.map { it.id }.toSet()
            val people = root.optJSONArray("people").objects().mapNotNull {
                val id = it.optString("id"); val name = it.optString("name")
                if (!ID.matches(id) || name.isBlank()) null else Person(
                    id, name, it.optString("group").takeIf { g -> g in ids } ?: groups.firstOrNull()?.id ?: "",
                    it.optString("action", "call"), it.optString("avatar", "adult-neutral"), it.optString("contactKey"),
                    it.optJSONArray("phones").strings(), it.optJSONArray("emails").strings(), it.optBoolean("drive", false), it.optString("ring"), it.optBoolean("quiet", false), region,
                    morning = it.optString("morning"), evening = it.optString("evening"),
                )
            }
            val cars = root.optJSONArray("cars").objects().mapNotNull {
                val id = it.optString("id"); val name = it.optString("name").trim()
                if (!ID.matches(id) || name.isEmpty()) null else {
                    val d = it.optJSONObject("device")
                    CarLogic.Car(id, name.take(40), it.optString("icon", "🚗"), CarLogic.normAddress(d?.optString("a")), (d?.optString("n") ?: "").trim().take(40), it.optBoolean("notify", true))
                }
            }.take(10)
            val emergency = root.optJSONObject("settings")?.optString("emergency").orEmpty().takeIf { id -> people.any { it.id == id } } ?: ""
            AppState(groups, people, cars, emergency)
        } catch (e: Exception) { AppState(emptyList(), emptyList()) }
    }

    /** Returns the JSON with one person's default action changed (all other fields untouched), or null if it cannot be applied. */
    fun withDefaultAction(json: String, personId: String, action: String): String? {
        if (action !in ActionLinks.ACTIONS) return null
        return try {
            val root = JSONObject(json); val arr = root.optJSONArray("people") ?: return null
            for (i in 0 until arr.length()) {
                val p = arr.getJSONObject(i)
                if (p.optString("id") == personId) { p.put("action", action); return root.toString() }
            }
            null
        } catch (e: Exception) { null }
    }

    private fun JSONArray?.objects(): List<JSONObject> = if (this == null) emptyList() else (0 until length()).mapNotNull { optJSONObject(it) }
    private fun JSONArray?.strings(): List<String> = if (this == null) emptyList() else (0 until length()).map { optString(it) }.filter { it.isNotEmpty() }
}
