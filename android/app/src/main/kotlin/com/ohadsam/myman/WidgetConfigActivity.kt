package com.ohadsam.myman

import android.app.Activity
import android.appwidget.AppWidgetManager
import android.content.Intent
import android.os.Bundle

/**
 * Shown by Android when a widget is added (and when it is reconfigured): confirms the widget at once with the default look, then opens
 * myMan on the widget manager for that widget, where design, size, group and title are chosen.
 */
class WidgetConfigActivity : Activity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val id = intent.getIntExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, AppWidgetManager.INVALID_APPWIDGET_ID)
        val ours = AppWidgetManager.getInstance(this).getAppWidgetIds(android.content.ComponentName(this, MyManWidget::class.java))
        if (id == AppWidgetManager.INVALID_APPWIDGET_ID || id !in ours) { setResult(RESULT_CANCELED); finish(); return }
        MyManWidget.refresh(this, id)
        setResult(RESULT_OK, Intent().putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, id))
        startActivity(Intent(this, MainActivity::class.java).putExtra(MainActivity.EXTRA_WIDGET, id).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP))
        finish()
    }
}
