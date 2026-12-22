package com.ohadsam.myman

import android.app.Activity
import android.app.AlertDialog
import android.content.ActivityNotFoundException
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.view.Gravity
import android.view.ViewGroup
import android.widget.Button
import android.widget.CheckBox
import android.widget.LinearLayout

/**
 * Invisible trampoline for widget taps: op=run opens the person's default action, op=toggle folds a folder,
 * op=menu shows the burger menu (pick an action now, optionally make it the default). Translucent, finishes immediately unless it shows the menu.
 */
class ActionActivity : Activity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val op = intent.getStringExtra(EXTRA_OP); val id = intent.getStringExtra(EXTRA_ID) ?: ""
        val widgetId = intent.getIntExtra(EXTRA_WIDGET, 0)
        val state = StateParser.parse(SecureStore(this).load())
        val person = state.people.firstOrNull { it.id == id }
        when (op) {
            "run" -> { person?.let { open(it.action, it) }; finish() }
            "toggle" -> { WidgetPrefs(this).toggleCollapsed(widgetId, id); MyManWidget.refresh(this, widgetId); finish() }
            "menu" -> if (person != null) showMenu(person) else finish()
            else -> finish()
        }
    }

    private fun open(action: String, p: Person) {
        val uri = ActionLinks.uriFor(action, p.phones, p.emails) ?: return
        try { startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(uri)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)) } catch (e: ActivityNotFoundException) { /* no app for it */ }
    }

    private fun showMenu(p: Person) {
        val makeDefault = CheckBox(this).apply { setText(R.string.menu_make_default); minHeight = dp(48); textSize = 16f }
        val box = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setPadding(dp(20), dp(8), dp(20), 0); addView(makeDefault) }
        val available = ActionLinks.available(p)
        for (action in available) {
            box.addView(Button(this).apply {
                text = ActionLabels.label(this@ActionActivity, action); gravity = Gravity.CENTER; minHeight = dp(56)
                if (action == p.action) { isSelected = true; setTypeface(typeface, android.graphics.Typeface.BOLD) }
                setOnClickListener {
                    if (makeDefault.isChecked) saveDefault(p, action)
                    open(action, p); finish()
                }
            }, LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT).apply { topMargin = dp(8) })
        }
        AlertDialog.Builder(this).setTitle(p.name).setView(box).setNegativeButton(R.string.menu_close) { _, _ -> finish() }
            .setOnCancelListener { finish() }.show()
    }

    private fun saveDefault(p: Person, action: String) {
        val store = SecureStore(this); val json = store.load() ?: return
        StateParser.withDefaultAction(json, p.id, action)?.let { store.save(it); MyManWidget.refreshAll(this) }
    }

    private fun dp(v: Int) = (v * resources.displayMetrics.density).toInt()

    companion object { const val EXTRA_OP = "op"; const val EXTRA_ID = "id"; const val EXTRA_WIDGET = "widget" }
}
