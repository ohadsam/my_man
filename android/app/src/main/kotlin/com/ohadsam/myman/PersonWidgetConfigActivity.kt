package com.ohadsam.myman

import android.app.Activity
import android.app.AlertDialog
import android.appwidget.AppWidgetManager
import android.content.Intent
import android.os.Bundle
import android.widget.Toast

/** Shown when a one-person widget is added: pick who it is for. Cancelling removes the widget (standard behaviour for a configure screen). */
class PersonWidgetConfigActivity : Activity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setResult(RESULT_CANCELED)
        val widgetId = intent?.extras?.getInt(AppWidgetManager.EXTRA_APPWIDGET_ID, AppWidgetManager.INVALID_APPWIDGET_ID) ?: AppWidgetManager.INVALID_APPWIDGET_ID
        if (widgetId == AppWidgetManager.INVALID_APPWIDGET_ID) { finish(); return }
        val people = StateParser.parse(SecureStore(this).load()).people
        if (people.isEmpty()) { Toast.makeText(this, R.string.one_none, Toast.LENGTH_LONG).show(); finish(); return }
        AlertDialog.Builder(this).setTitle(R.string.one_pick)
            .setItems(people.map { it.name }.toTypedArray()) { _, i ->
                PersonWidget.choose(this, widgetId, people[i].id)
                PersonWidget.draw(this, AppWidgetManager.getInstance(this), widgetId)
                setResult(RESULT_OK, Intent().putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, widgetId)); finish()
            }
            .setNegativeButton(R.string.menu_close) { _, _ -> finish() }.setOnCancelListener { finish() }.show()
    }
}
