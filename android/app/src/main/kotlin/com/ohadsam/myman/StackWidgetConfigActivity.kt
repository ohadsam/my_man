package com.ohadsam.myman

import android.app.Activity
import android.app.AlertDialog
import android.appwidget.AppWidgetManager
import android.content.Intent
import android.os.Bundle

/** Shown when a stack widget is added: everyone, or one folder. Cancelling removes the widget (standard behaviour for a configure screen). */
class StackWidgetConfigActivity : Activity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setResult(RESULT_CANCELED)
        val widgetId = intent?.extras?.getInt(AppWidgetManager.EXTRA_APPWIDGET_ID, AppWidgetManager.INVALID_APPWIDGET_ID) ?: AppWidgetManager.INVALID_APPWIDGET_ID
        if (widgetId == AppWidgetManager.INVALID_APPWIDGET_ID) { finish(); return }
        val groups = StateParser.parse(SecureStore(this).load()).groups
        val names = (listOf(getString(R.string.stack_all)) + groups.map { it.name }).toTypedArray()
        AlertDialog.Builder(this).setTitle(R.string.stack_pick)
            .setItems(names) { _, i ->
                StackWidget.choose(this, widgetId, if (i == 0) "" else groups[i - 1].id)
                StackWidget.draw(this, AppWidgetManager.getInstance(this), widgetId)
                AppWidgetManager.getInstance(this).notifyAppWidgetViewDataChanged(widgetId, R.id.stack)
                setResult(RESULT_OK, Intent().putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, widgetId)); finish()
            }
            .setNegativeButton(R.string.menu_close) { _, _ -> finish() }.setOnCancelListener { finish() }.show()
    }
}
