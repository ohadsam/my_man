package com.ohadsam.myman

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.widget.RemoteViews

/** The home-screen widget: header (open app, tabs/folders switch), optional tab row, and a scrolling list of people. */
class MyManWidget : AppWidgetProvider() {
    override fun onUpdate(context: Context, manager: AppWidgetManager, ids: IntArray) { ids.forEach { update(context, manager, it) } }

    override fun onDeleted(context: Context, ids: IntArray) { val prefs = WidgetPrefs(context); ids.forEach { prefs.forget(it) } }

    override fun onReceive(context: Context, intent: Intent) {
        super.onReceive(context, intent)
        if (intent.action != CMD) return
        val id = intent.getIntExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, AppWidgetManager.INVALID_APPWIDGET_ID)
        if (id == AppWidgetManager.INVALID_APPWIDGET_ID) return
        val prefs = WidgetPrefs(context)
        when (intent.getStringExtra(EXTRA_CMD)) {
            "mode" -> prefs.setMode(id, if (prefs.mode(id) == WidgetPrefs.MODE_TABS) WidgetPrefs.MODE_FOLDERS else WidgetPrefs.MODE_TABS)
            "tab" -> prefs.setSelected(id, intent.getIntExtra(EXTRA_INDEX, 0))
        }
        refresh(context, id)
    }

    companion object {
        const val CMD = "com.ohadsam.myman.WIDGET_CMD"
        private const val EXTRA_CMD = "cmd"
        private const val EXTRA_INDEX = "index"
        private val TAB_IDS = intArrayOf(R.id.tab0, R.id.tab1, R.id.tab2, R.id.tab3, R.id.tab4)

        /** Re-reads the data and redraws every widget (called after the app saved or an action changed the state). */
        fun refreshAll(context: Context) {
            val mgr = AppWidgetManager.getInstance(context)
            mgr.getAppWidgetIds(ComponentName(context, MyManWidget::class.java)).forEach { refresh(context, it) }
        }

        fun refresh(context: Context, id: Int) {
            val mgr = AppWidgetManager.getInstance(context)
            update(context, mgr, id)
            mgr.notifyAppWidgetViewDataChanged(id, R.id.list)
        }

        private fun command(context: Context, id: Int, cmd: String, index: Int, requestCode: Int): PendingIntent {
            val i = Intent(context, MyManWidget::class.java).setAction(CMD)
                .putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, id).putExtra(EXTRA_CMD, cmd).putExtra(EXTRA_INDEX, index)
            return PendingIntent.getBroadcast(context, requestCode, i, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
        }

        fun update(context: Context, manager: AppWidgetManager, id: Int) {
            val prefs = WidgetPrefs(context); val state = StateParser.parse(SecureStore(context).load())
            val tabsMode = prefs.mode(id) == WidgetPrefs.MODE_TABS
            val views = RemoteViews(context.packageName, R.layout.widget)

            views.setOnClickPendingIntent(R.id.title, PendingIntent.getActivity(context, 0, Intent(context, MainActivity::class.java), PendingIntent.FLAG_IMMUTABLE))
            views.setContentDescription(R.id.search, context.getString(R.string.cd_search))
            views.setOnClickPendingIntent(R.id.search, PendingIntent.getActivity(context, 1, Intent(context, SearchActivity::class.java), PendingIntent.FLAG_IMMUTABLE))
            views.setContentDescription(R.id.drive, context.getString(R.string.cd_drive))
            views.setOnClickPendingIntent(R.id.drive, PendingIntent.getActivity(context, 2, Intent(context, DrivingActivity::class.java), PendingIntent.FLAG_IMMUTABLE))
            views.setTextViewText(R.id.mode, context.getString(if (tabsMode) R.string.mode_folders_label else R.string.mode_tabs_label))
            views.setContentDescription(R.id.mode, context.getString(R.string.cd_mode))
            views.setOnClickPendingIntent(R.id.mode, command(context, id, "mode", 0, id * 10))

            views.setViewVisibility(R.id.tabs, if (tabsMode && state.groups.size > 1) android.view.View.VISIBLE else android.view.View.GONE)
            val selected = prefs.selected(id).coerceIn(0, maxOf(0, state.groups.size - 1))
            val first = (selected - 2).coerceIn(0, maxOf(0, state.groups.size - TAB_IDS.size))
            TAB_IDS.forEachIndexed { slot, viewId ->
                val index = first + slot; val group = state.groups.getOrNull(index)
                if (group == null) { views.setViewVisibility(viewId, android.view.View.GONE); return@forEachIndexed }
                views.setViewVisibility(viewId, android.view.View.VISIBLE)
                views.setTextViewText(viewId, group.name)
                val on = index == selected
                views.setInt(viewId, "setBackgroundResource", if (on) R.drawable.tab_on else R.drawable.tab_off)
                views.setTextColor(viewId, if (on) WidgetColors.group(group.color) else context.getColor(R.color.widget_muted))
                views.setOnClickPendingIntent(viewId, command(context, id, "tab", index, id * 10 + 1 + slot))
            }

            val svc = Intent(context, WidgetService::class.java).putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, id)
            svc.data = Uri.parse("myman://widget/$id")
            views.setRemoteAdapter(R.id.list, svc)
            views.setEmptyView(R.id.list, R.id.empty)
            val template = Intent(context, ActionActivity::class.java).putExtra(ActionActivity.EXTRA_WIDGET, id)
            views.setPendingIntentTemplate(R.id.list, PendingIntent.getActivity(context, id, template, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_MUTABLE))
            manager.updateAppWidget(id, views)
        }
    }
}
