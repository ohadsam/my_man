package com.ohadsam.myman

import android.Manifest
import android.content.Context
import android.content.pm.PackageManager
import android.provider.CallLog
import android.service.notification.StatusBarNotification
import org.json.JSONObject

/**
 * Per-person missed-call / SMS / WhatsApp counts. Opt-in, off by default. Only COUNTS are kept: message text and numbers are never stored,
 * logged or sent anywhere. Missed calls come from the call log (READ_CALL_LOG), messages from notifications (notification access).
 */
object Indicators {
    class Settings(ctx: Context) {
        private val sp = ctx.getSharedPreferences("indicators", Context.MODE_PRIVATE)
        var enabled: Boolean get() = sp.getBoolean("enabled", false); set(v) { sp.edit().putBoolean("enabled", v).apply() }
        fun flag(k: String, def: Boolean = true) = sp.getBoolean(k, def)
        fun set(k: String, v: Boolean) = sp.edit().putBoolean(k, v).apply()
        fun toJson(): JSONObject = JSONObject().put("enabled", enabled).apply { KEYS.forEach { put(it, flag(it)) } }
        fun update(o: JSONObject) { if (o.has("enabled")) enabled = o.optBoolean("enabled"); KEYS.forEach { if (o.has(it)) set(it, o.optBoolean(it)) } }
        companion object { val KEYS = listOf("calls", "sms", "wa", "number", "sparkle") }
    }

    private const val FLAG_GROUP_SUMMARY = 0x200   // Notification.FLAG_GROUP_SUMMARY

    fun hasCallLog(ctx: Context) = ctx.checkSelfPermission(Manifest.permission.READ_CALL_LOG) == PackageManager.PERMISSION_GRANTED
    /** True only in the full build (the notification listener is declared there). The standard build counts missed calls only. */
    fun hasMessageCounts(ctx: Context) = try { ctx.packageManager.getServiceInfo(android.content.ComponentName(ctx, NotificationWatcher::class.java), 0); true } catch (e: Exception) { false }
    fun hasNotificationAccess(ctx: Context) = android.provider.Settings.Secure.getString(ctx.contentResolver, "enabled_notification_listeners")?.contains(ctx.packageName) == true

    /** Counts for every person that has any, honouring the switches. Cheap enough for a widget refresh (one call-log query + a small prefs read). */
    fun snapshot(ctx: Context, people: List<Person>): Map<String, Counts> {
        val s = Settings(ctx); if (!s.enabled) return emptyMap()
        val out = HashMap<String, Counts>()
        val visible = people.filter { !it.quiet }
        if (s.flag("calls") && hasCallLog(ctx)) missedCalls(ctx, visible).forEach { (id, n) -> out.merge(id, Counts(calls = n), Counts::plus) }
        val msg = storedMessages(ctx)
        visible.forEach { p -> msg[p.id]?.let { (sms, wa) -> out.merge(p.id, Counts(sms = if (s.flag("sms")) sms else 0, wa = if (s.flag("wa")) wa else 0), Counts::plus) } }
        return out.filterValues { it.total > 0 }
    }

    /** When each person was last called or called us (newest call of any kind). Only dates are read; numbers never leave this function. Needs READ_CALL_LOG. */
    fun lastContacts(ctx: Context, people: List<Person>): Map<String, Long> {
        if (!hasCallLog(ctx)) return emptyMap()
        return try {
            val rows = ArrayList<Pair<String?, Long>>()
            ctx.contentResolver.query(CallLog.Calls.CONTENT_URI, arrayOf(CallLog.Calls.NUMBER, CallLog.Calls.DATE), null, null, "${CallLog.Calls.DATE} DESC LIMIT 600")?.use { c ->
                while (c.moveToNext()) rows.add(c.getString(0) to c.getLong(1))
            }
            IndicatorLogic.lastContacts(rows, people.filter { !it.quiet })
        } catch (e: Exception) { emptyMap() }
    }

    private fun missedCalls(ctx: Context, people: List<Person>): Map<String, Int> = try {
        val counts = HashMap<String, Int>()
        ctx.contentResolver.query(CallLog.Calls.CONTENT_URI, arrayOf(CallLog.Calls.NUMBER), "${CallLog.Calls.TYPE}=? AND ${CallLog.Calls.NEW}=1",
            arrayOf(CallLog.Calls.MISSED_TYPE.toString()), "${CallLog.Calls.DATE} DESC LIMIT 200")?.use { c ->
            while (c.moveToNext()) IndicatorLogic.matchNumber(people, c.getString(0))?.let { counts.merge(it.id, 1, Int::plus) }
        }
        counts
    } catch (e: Exception) { emptyMap() }

    // ---- messages: derived from the notifications currently showing, stored as personId -> [sms, wa] ----
    private fun storedMessages(ctx: Context): Map<String, Pair<Int, Int>> = try {
        val o = JSONObject(ctx.getSharedPreferences("indicators", Context.MODE_PRIVATE).getString("messages", "{}") ?: "{}")
        o.keys().asSequence().associateWith { k -> val a = o.getJSONArray(k); Pair(a.optInt(0), a.optInt(1)) }
    } catch (e: Exception) { emptyMap() }

    /** Recomputes the message counts from the notifications now on screen; true when they changed. */
    fun updateFromNotifications(ctx: Context, active: Array<StatusBarNotification>, people: List<Person>): Boolean {
        val acc = HashMap<String, IntArray>()
        for (n in active) {
            val src = IndicatorLogic.sourceOf(n.packageName) ?: continue
            val note = n.notification
            if (note.flags and FLAG_GROUP_SUMMARY != 0) continue
            val ex = note.extras
            @Suppress("DEPRECATION") val messages = ex.getParcelableArray("android.messages")?.size ?: 0
            val count = IndicatorLogic.messageCount(ex.getCharSequenceArray("android.textLines")?.size ?: 0, note.number, messages)
            val person = IndicatorLogic.matchPerson(people, ex.getCharSequence("android.title")?.toString()) ?: continue
            val slot = acc.getOrPut(person.id) { IntArray(2) }; slot[if (src == IndicatorLogic.SRC_SMS) 0 else 1] += count
        }
        val json = JSONObject().also { o -> acc.forEach { (id, v) -> o.put(id, org.json.JSONArray().put(v[0]).put(v[1])) } }.toString()
        val sp = ctx.getSharedPreferences("indicators", Context.MODE_PRIVATE)
        if (sp.getString("messages", "{}") == json) return false
        sp.edit().putString("messages", json).apply(); return true
    }

    fun clear(ctx: Context) { ctx.getSharedPreferences("indicators", Context.MODE_PRIVATE).edit().remove("messages").apply() }
}
