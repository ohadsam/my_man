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

        override fun onCreate() {}
        override fun onDestroy() {}

        override fun onDataSetChanged() {
            val state = StateParser.parse(SecureStore(ctx).load()); val prefs = WidgetPrefs(ctx)
            items = if (prefs.mode(widgetId) == WidgetPrefs.MODE_TABS) {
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
        override fun getViewTypeCount() = 2
        override fun hasStableIds() = false
        override fun getItemId(position: Int) = position.toLong()
        override fun getLoadingView(): RemoteViews? = null

        override fun getViewAt(position: Int): RemoteViews {
            return when (val item = items.getOrNull(position)) {
                is Item.Header -> RemoteViews(ctx.packageName, R.layout.widget_group).apply {
                    setTextViewText(R.id.gname, item.group.name); setTextViewText(R.id.gcount, item.count.toString())
                    setTextViewText(R.id.chevron, if (item.collapsed) "▸" else "▾")
                    setTextColor(R.id.dot, WidgetColors.group(item.group.color))
                    setOnClickFillInIntent(R.id.grow, Intent().putExtra(ActionActivity.EXTRA_OP, "toggle").putExtra(ActionActivity.EXTRA_ID, item.group.id))
                }
                is Item.Row -> RemoteViews(ctx.packageName, R.layout.widget_person).apply {
                    val p = item.person
                    setTextViewText(R.id.name, p.name); setTextViewText(R.id.action, ActionLabels.label(ctx, p.action))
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
