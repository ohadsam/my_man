package com.ohadsam.myman

import org.json.JSONObject

/** Pure rules for "add this widget to the home screen" requests (no Android classes, so JVM tests cover them). */
object PinLogic {
    val KINDS = listOf("large", "small", "wide", "person", "stack", "missed", "emergency")
    /** The look chosen in the app is applied to the widget that the launcher adds next, if it arrives within this time. */
    const val FRESH_MS = 10 * 60_000L
    private const val MAX_JSON = 2_000

    fun isKind(kind: String) = kind in KINDS
    fun isFresh(askedAt: Long, now: Long) = now - askedAt in 0..FRESH_MS
    /** Only the look fields survive; anything else, a non-object or an oversized text becomes "" (= no preset look). */
    fun cleanConfig(json: String): String {
        if (json.isEmpty() || json.length > MAX_JSON) return ""
        return try {
            val o = JSONObject(json); val out = JSONObject()
            for (k in listOf("theme", "size", "pinned", "title", "mode", "color")) if (o.has(k)) out.put(k, o.optString(k))
            if (out.length() == 0) "" else out.toString()
        } catch (e: Exception) { "" }
    }
}
