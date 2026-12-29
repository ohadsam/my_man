package com.ohadsam.myman

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.widget.RemoteViews

/**
 * One person, one big face, one tap: the face is the character's expression (surprised when something waits for you, calm otherwise) or the contact's photo;
 * a tap runs the person's action for this time of day. The person is chosen when the widget is added (PersonWidgetConfigActivity).
 */
class PersonWidget : AppWidgetProvider() {
    override fun onUpdate(context: Context, manager: AppWidgetManager, ids: IntArray) { ids.forEach { draw(context, manager, it) } }
    override fun onDeleted(context: Context, ids: IntArray) { val sp = prefs(context).edit(); ids.forEach { sp.remove("p$it") }; sp.apply() }

    companion object {
        private fun prefs(c: Context) = c.getSharedPreferences("personwidget", Context.MODE_PRIVATE)
        fun personId(c: Context, widgetId: Int): String = prefs(c).getString("p$widgetId", "") ?: ""
        fun choose(c: Context, widgetId: Int, personId: String) { prefs(c).edit().putString("p$widgetId", personId).apply() }

        fun refreshAll(context: Context) {
            val mgr = AppWidgetManager.getInstance(context)
            mgr.getAppWidgetIds(ComponentName(context, PersonWidget::class.java)).forEach { draw(context, mgr, it) }
        }

        fun draw(context: Context, manager: AppWidgetManager, id: Int) {
            val state = StateParser.parse(SecureStore(context).load())
            val person = state.people.firstOrNull { it.id == personId(context, id) }
            val views = RemoteViews(context.packageName, R.layout.widget_one)
            if (person == null) {      // not chosen yet, or the person was removed: a tap opens MyMan
                views.setTextViewText(R.id.one_name, context.getString(R.string.emergency_choose)); views.setTextViewText(R.id.one_action, "")
                views.setImageViewResource(R.id.one_face, R.mipmap.ic_launcher)
                views.setContentDescription(R.id.one_root, context.getString(R.string.emergency_choose))
                views.setOnClickPendingIntent(R.id.one_root, PendingIntent.getActivity(context, 90, Intent(context, MainActivity::class.java), PendingIntent.FLAG_IMMUTABLE))
                manager.updateAppWidget(id, views); return
            }
            val c = Indicators.snapshot(context, state.people)[person.id]
            val action = ActionLogic.actionNow(person)
            AvatarBitmaps.face(context, person, IndicatorLogic.faceFor(c?.total ?: 0, person.quiet))?.let { views.setImageViewBitmap(R.id.one_face, it) }
            views.setTextViewText(R.id.one_name, person.name)
            views.setTextViewText(R.id.one_action, ActionLabels.label(context, action) + (c?.let { "  " + ActionLabels.counts(it) } ?: ""))
            views.setContentDescription(R.id.one_root, person.name + ": " + ActionLabels.label(context, action) + (c?.let { ". " + ActionLabels.countsSpoken(context, it) } ?: ""))
            val tap = Intent(context, ActionActivity::class.java).putExtra(ActionActivity.EXTRA_OP, "run").putExtra(ActionActivity.EXTRA_ID, person.id).setData(Uri.parse("myman://one/$id"))
            views.setOnClickPendingIntent(R.id.one_root, PendingIntent.getActivity(context, 100 + id, tap, PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT))
            manager.updateAppWidget(id, views)
        }
    }
}
