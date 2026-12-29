package com.ohadsam.myman

import android.appwidget.AppWidgetManager
import android.content.Context
import android.content.Intent
import android.widget.RemoteViews
import android.widget.RemoteViewsService

class WidgetService : RemoteViewsService() {
    override fun onGetViewFactory(intent: Intent): RemoteViewsFactory =
        Factory(applicationContext, intent.getIntExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, AppWidgetManager.INVALID_APPWIDGET_ID))

    private sealed class Item {
        data class Header(val group: Group, val count: Int, val collapsed: Boolean) : Item()
        data class Row(val person: Person) : Item()
    }

    private class Factory(private val ctx: Context, private val widgetId: Int) : RemoteViewsFactory {
        private var items: List<Item> = emptyList()
        private var look = WidgetTheming(ctx, WidgetStyle.DEFAULT.theme)
        private var compact = false
        private var counts: Map<String, Counts> = emptyMap()
        private var showNumber = true
        private var showSparkle = true

        override fun onCreate() {}
        override fun onDestroy() {}

        override fun onDataSetChanged() {
            val state = StateParser.parse(SecureStore(ctx).load()); val prefs = WidgetPrefs(ctx)
            val cfg = prefs.config(widgetId); look = WidgetTheming(ctx, cfg.theme, cfg.color, WidgetImages.has(ctx, widgetId)); compact = cfg.size == WidgetStyle.SIZE_COMPACT
            val pinned = state.groups.firstOrNull { it.id == cfg.pinned }
            counts = Indicators.snapshot(ctx, state.people); Indicators.Settings(ctx).let { showNumber = it.flag("number"); showSparkle = it.flag("sparkle") }
            items = if (pinned != null) state.people.filter { it.group == pinned.id }.map { Item.Row(it) }
            else if (cfg.mode == WidgetPrefs.MODE_TABS) {
                val g = state.groups.getOrNull(prefs.selected(widgetId).coerceIn(0, maxOf(0, state.groups.size - 1)))
                if (g == null) emptyList() else state.people.filter { it.group == g.id }.map { Item.Row(it) }
            } else {
                val collapsed = prefs.collapsed(widgetId)
                state.groups.flatMap { g ->
                    val members = state.people.filter { it.group == g.id }
                    if (members.isEmpty()) emptyList()
                    else listOf<Item>(Item.Header(g, members.size, g.id in collapsed)) + (if (g.id in collapsed) emptyList() else members.map { Item.Row(it) })
                }
            }
        }

        override fun getCount() = items.size
        override fun getViewTypeCount() = 3
        override fun hasStableIds() = false
        override fun getItemId(position: Int) = position.toLong()
        override fun getLoadingView(): RemoteViews? = null

        override fun getViewAt(position: Int): RemoteViews {
            return when (val item = items.getOrNull(position)) {
                is Item.Header -> RemoteViews(ctx.packageName, R.layout.widget_group).apply {
                    setTextViewText(R.id.gname, item.group.name); setTextViewText(R.id.gcount, item.count.toString())
                    setTextViewText(R.id.chevron, if (item.collapsed) "▸" else "▾")
                    setTextColor(R.id.dot, WidgetColors.group(item.group.color))
                    setTextColor(R.id.gname, look.ink); setTextColor(R.id.gcount, look.muted); setTextColor(R.id.chevron, look.ink)
                    setOnClickFillInIntent(R.id.grow, Intent().putExtra(ActionActivity.EXTRA_OP, "toggle").putExtra(ActionActivity.EXTRA_ID, item.group.id))
                }
                is Item.Row -> RemoteViews(ctx.packageName, if (compact) R.layout.widget_person_compact else R.layout.widget_person).apply {
                    val p = item.person
                    val c = counts[p.id]
                    setTextViewText(R.id.name, p.name); setTextViewText(R.id.action, ActionLabels.label(ctx, ActionLogic.actionNow(p)) + (c?.let { "  " + ActionLabels.counts(it) } ?: ""))
                    setViewVisibility(R.id.badge, if (c != null && showNumber) android.view.View.VISIBLE else android.view.View.GONE)
                    setViewVisibility(R.id.spark, if (c != null && showSparkle) android.view.View.VISIBLE else android.view.View.GONE)
                    if (c != null) { setTextViewText(R.id.badge, if (c.total > 99) "99+" else c.total.toString()); setContentDescription(R.id.avatar, ActionLabels.countsSpoken(ctx, c)) }
                    setTextColor(R.id.name, look.ink); setTextColor(R.id.action, look.muted); setTextColor(R.id.burger, look.ink)
                    AvatarBitmaps.forPerson(ctx, p)?.let { setImageViewBitmap(R.id.avatar, it) }
                    setContentDescription(R.id.burger, ctx.getString(R.string.cd_menu) + ": " + p.name)
                    setOnClickFillInIntent(R.id.row, Intent().putExtra(ActionActivity.EXTRA_OP, "run").putExtra(ActionActivity.EXTRA_ID, p.id))
                    setOnClickFillInIntent(R.id.burger, Intent().putExtra(ActionActivity.EXTRA_OP, "menu").putExtra(ActionActivity.EXTRA_ID, p.id))
                }
                null -> RemoteViews(ctx.packageName, R.layout.widget_group)
            }
        }
    }
}
