package com.ohadsam.myman

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import org.json.JSONObject

/** Asks the launcher to add a widget, remembers the look chosen in the app for it, and applies that look when the widget arrives. */
object WidgetPinning {
    const val ACTION = "com.ohadsam.myman.WIDGET_PINNED"
    private fun prefs(c: Context) = c.getSharedPreferences("pinning", Context.MODE_PRIVATE)

    fun providerFor(kind: String): Class<out AppWidgetProvider>? = MyManWidget.PROVIDERS[kind] ?: when (kind) {
        "person" -> PersonWidget::class.java; "missed" -> MissedWidget::class.java; "stack" -> StackWidget::class.java; "emergency" -> EmergencyWidget::class.java; else -> null }

    /** Every MyMan widget on the home screen, of every kind. */
    fun totalCount(c: Context): Int { val m = AppWidgetManager.getInstance(c); return PinLogic.KINDS.mapNotNull { providerFor(it) }.distinct().sumOf { m.getAppWidgetIds(ComponentName(c, it)).size } }

    /** "requested" (the launcher shows its own confirmation), "unsupported" (this launcher cannot be asked) or "error". */
    fun request(c: Context, kind: String, cfgJson: String): String {
        val mgr = AppWidgetManager.getInstance(c); if (!mgr.isRequestPinAppWidgetSupported) return "unsupported"
        val provider = providerFor(kind) ?: return "error"
        prefs(c).edit().putString("kind", kind).putString("cfg", PinLogic.cleanConfig(cfgJson)).putLong("at", System.currentTimeMillis()).apply()
        val done = PendingIntent.getBroadcast(c, 77, Intent(c, WidgetPinnedReceiver::class.java).setAction(ACTION), PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_MUTABLE)
        return try { if (mgr.requestPinAppWidget(ComponentName(c, provider), null, done)) "requested" else "error" } catch (e: Exception) { "error" }
    }

    /** The look asked for by the last request of this kind, once (fresh ones only); "" when there is none. */
    fun takePending(c: Context, kind: String, now: Long = System.currentTimeMillis()): String {
        val p = prefs(c); val cfg = p.getString("cfg", "") ?: ""
        val ok = p.getString("kind", "") == kind && cfg.isNotEmpty() && PinLogic.isFresh(p.getLong("at", 0), now)
        if (ok) p.edit().remove("cfg").apply()
        return if (ok) cfg else ""
    }

    /** Applies a look (theme, size, group, title, mode, colour) to a list widget; the same checks as saveWidget. */
    fun applyConfig(c: Context, id: Int, json: String): Boolean = try {
        val o = JSONObject(json); val groups = StateParser.parse(SecureStore(c).load()).groups.map { it.id }.toSet()
        WidgetPrefs(c).setConfig(id, WidgetStyle.sanitize(o.optString("theme"), o.optString("size"), o.optString("pinned"), o.optString("title"), o.optString("mode"), groups, o.optString("color")))
        MyManWidget.refresh(c, id); true
    } catch (e: Exception) { false }
}
