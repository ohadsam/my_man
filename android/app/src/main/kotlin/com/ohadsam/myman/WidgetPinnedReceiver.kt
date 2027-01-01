package com.ohadsam.myman

import android.appwidget.AppWidgetManager
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

/** The launcher calls this after it added the widget we asked for: apply the look chosen in the app, then tell the page (if it is open). */
class WidgetPinnedReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        val id = intent.getIntExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, AppWidgetManager.INVALID_APPWIDGET_ID)
        if (id != AppWidgetManager.INVALID_APPWIDGET_ID && id in MyManWidget.allIds(context)) {
            val cfg = WidgetPinning.takePending(context, MyManWidget.kindOfId(context, id)); if (cfg.isNotEmpty()) WidgetPinning.applyConfig(context, id, cfg)
        }
        MainActivity.instance?.get()?.notifyEvent("widgetPinned", "true")
    }
}
