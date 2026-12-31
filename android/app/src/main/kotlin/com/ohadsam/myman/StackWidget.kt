package com.ohadsam.myman

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.widget.RemoteViews

/** A stack of faces you swipe through (everyone or one folder); a tap on the top card runs that person's action for this time of day. Chosen when added (StackWidgetConfigActivity). */
class StackWidget : AppWidgetProvider() {
    override fun onUpdate(context: Context, manager: AppWidgetManager, ids: IntArray) { ids.forEach { draw(context, manager, it) } }
    override fun onDeleted(context: Context, ids: IntArray) { val sp = prefs(context).edit(); ids.forEach { sp.remove("g$it") }; sp.apply() }

    companion object {
        private fun prefs(c: Context) = c.getSharedPreferences("stackwidget", Context.MODE_PRIVATE)
        fun group(c: Context, widgetId: Int): String = prefs(c).getString("g$widgetId", "") ?: ""
        fun choose(c: Context, widgetId: Int, groupId: String) { prefs(c).edit().putString("g$widgetId", groupId).apply() }

        fun refreshAll(context: Context) {
            val mgr = AppWidgetManager.getInstance(context); val ids = mgr.getAppWidgetIds(ComponentName(context, StackWidget::class.java))
            ids.forEach { draw(context, mgr, it) }; if (ids.isNotEmpty()) mgr.notifyAppWidgetViewDataChanged(ids, R.id.stack)
        }

        fun draw(context: Context, manager: AppWidgetManager, id: Int) {
            val views = RemoteViews(context.packageName, R.layout.widget_stack)
            val svc = Intent(context, StackService::class.java).putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, id).setData(Uri.parse("myman://stack/$id"))
            views.setRemoteAdapter(R.id.stack, svc); views.setEmptyView(R.id.stack, R.id.stack_empty)
            views.setOnClickPendingIntent(R.id.stack_empty, PendingIntent.getActivity(context, 92, Intent(context, MainActivity::class.java), PendingIntent.FLAG_IMMUTABLE))
            val template = Intent(context, ActionActivity::class.java).putExtra(ActionActivity.EXTRA_WIDGET, id)
            views.setPendingIntentTemplate(R.id.stack, PendingIntent.getActivity(context, 300 + id, template, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_MUTABLE))
            manager.updateAppWidget(id, views)
        }
    }
}
