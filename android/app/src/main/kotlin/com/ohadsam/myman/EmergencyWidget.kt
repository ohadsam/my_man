package com.ohadsam.myman

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.widget.RemoteViews

/** A big red button for the home screen: opens the emergency sheet for the contact chosen in MyMan's settings (or opens MyMan to choose one). */
class EmergencyWidget : AppWidgetProvider() {
    override fun onUpdate(context: Context, manager: AppWidgetManager, ids: IntArray) { ids.forEach { draw(context, manager, it) } }

    companion object {
        fun refreshAll(context: Context) {
            val mgr = AppWidgetManager.getInstance(context)
            mgr.getAppWidgetIds(ComponentName(context, EmergencyWidget::class.java)).forEach { draw(context, mgr, it) }
        }

        fun draw(context: Context, manager: AppWidgetManager, id: Int) {
            val state = StateParser.parse(SecureStore(context).load())
            val person = state.people.firstOrNull { it.id == state.emergencyId }
            val views = RemoteViews(context.packageName, R.layout.widget_emergency)
            views.setTextViewText(R.id.emg_name, person?.name ?: context.getString(R.string.emergency_choose))
            views.setContentDescription(R.id.emg_root, if (person != null) context.getString(R.string.emergency_cd, person.name) else context.getString(R.string.emergency_choose))
            val target = Intent(context, if (person != null) EmergencyActivity::class.java else MainActivity::class.java)
            views.setOnClickPendingIntent(R.id.emg_root, PendingIntent.getActivity(context, 70, target, PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT))
            manager.updateAppWidget(id, views)
        }
    }
}
