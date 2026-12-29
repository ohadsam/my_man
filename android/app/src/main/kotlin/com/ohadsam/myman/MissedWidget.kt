package com.ohadsam.myman

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.view.View
import android.widget.RemoteViews

/** "Who waited for me": up to three people with missed calls, one tap calls back. Needs the call and message indicators switched on in MyMan; says so when they are not. */
class MissedWidget : AppWidgetProvider() {
    override fun onUpdate(context: Context, manager: AppWidgetManager, ids: IntArray) { ids.forEach { draw(context, manager, it) } }

    companion object {
        private val ROWS = intArrayOf(R.id.m0, R.id.m1, R.id.m2)
        private val FACES = intArrayOf(R.id.m0_face, R.id.m1_face, R.id.m2_face)
        private val NAMES = intArrayOf(R.id.m0_name, R.id.m1_name, R.id.m2_name)
        private val COUNTS = intArrayOf(R.id.m0_count, R.id.m1_count, R.id.m2_count)

        fun refreshAll(context: Context) {
            val mgr = AppWidgetManager.getInstance(context)
            mgr.getAppWidgetIds(ComponentName(context, MissedWidget::class.java)).forEach { draw(context, mgr, it) }
        }

        fun draw(context: Context, manager: AppWidgetManager, id: Int) {
            val state = StateParser.parse(SecureStore(context).load())
            val on = Indicators.Settings(context).enabled && Indicators.Settings(context).flag("calls") && Indicators.hasCallLog(context)
            val list = if (on) IndicatorLogic.missedList(state.people, Indicators.snapshot(context, state.people)) else emptyList()
            val views = RemoteViews(context.packageName, R.layout.widget_missed)
            views.setOnClickPendingIntent(R.id.m_title, PendingIntent.getActivity(context, 91, Intent(context, MainActivity::class.java), PendingIntent.FLAG_IMMUTABLE))
            views.setTextViewText(R.id.m_empty, context.getString(if (!on) R.string.missed_off else R.string.missed_none))
            views.setViewVisibility(R.id.m_empty, if (list.isEmpty()) View.VISIBLE else View.GONE)
            ROWS.forEachIndexed { slot, row ->
                val item = list.getOrNull(slot)
                if (item == null) { views.setViewVisibility(row, View.GONE); return@forEachIndexed }
                val (p, n) = item
                views.setViewVisibility(row, View.VISIBLE)
                views.setTextViewText(NAMES[slot], p.name); views.setTextViewText(COUNTS[slot], context.resources.getQuantityString(R.plurals.missed_calls, n, n))
                AvatarBitmaps.face(context, p, "oh", 96)?.let { views.setImageViewBitmap(FACES[slot], it) }
                views.setContentDescription(row, context.getString(R.string.missed_cd, p.name, n))
                val tap = Intent(context, ActionActivity::class.java).putExtra(ActionActivity.EXTRA_OP, "callback").putExtra(ActionActivity.EXTRA_ID, p.id).setData(Uri.parse("myman://missed/$id/$slot"))
                views.setOnClickPendingIntent(row, PendingIntent.getActivity(context, 200 + id * 3 + slot, tap, PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT))
            }
            manager.updateAppWidget(id, views)
        }
    }
}
