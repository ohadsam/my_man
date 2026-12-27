package com.ohadsam.myman

import android.app.Activity
import android.content.ActivityNotFoundException
import android.content.Intent
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.BitmapDrawable
import android.graphics.drawable.GradientDrawable
import android.os.Bundle
import android.speech.RecognizerIntent
import android.view.Gravity
import android.view.ViewGroup
import android.view.WindowManager
import android.widget.Button
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import android.widget.Toast
import java.util.Locale

/**
 * Driving mode: a dark, high-contrast screen with one huge "speak" button and big buttons for the people marked "show in driving mode"
 * (the first few people when none is marked). One tap = that person's default action; voice runs "call Moshe" hands-free.
 * The screen stays on; nothing here needs typing or small targets.
 */
class DrivingActivity : Activity() {
    private lateinit var state: AppState
    private lateinit var content: LinearLayout
    private lateinit var title: TextView
    private lateinit var again: LinearLayout

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        state = StateParser.parse(SecureStore(this).load())

        title = TextView(this).apply { text = getString(R.string.driving_title); setTextColor(Color.WHITE); textSize = 22f; typeface = Typeface.DEFAULT_BOLD }
        val close = big(getString(R.string.close), Color.parseColor("#2A2F58"), 18f, 56).apply { setOnClickListener { finish() } }
        val top = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER_VERTICAL
            addView(title, LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f)); addView(close, LinearLayout.LayoutParams(dp(120), dp(56)))
        }
        val speak = big("🎤  " + getString(R.string.drive_speak), Color.parseColor("#C8412F"), 24f, 128).apply { setOnClickListener { listen() } }
        again = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
        content = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
        val scroll = ScrollView(this).apply { addView(content) }
        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL; setBackgroundColor(Color.parseColor("#0E1020")); setPadding(dp(16), dp(16), dp(16), dp(16))
            addView(top)
            addView(speak, LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, dp(128)).apply { topMargin = dp(12); bottomMargin = dp(12) })
            addView(again)
            addView(scroll, LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f))
        }
        setContentView(root)
        showPeople(chosen(), null)
        showAgain()
    }

    /** One big "again" button for the last thing done from this screen (the most common next tap). */
    private fun showAgain() {
        again.removeAllViews()
        val (id, action) = LastAction.decode(getSharedPreferences("driving", MODE_PRIVATE).getString("last", null)) ?: return
        val p = state.people.firstOrNull { it.id == id } ?: return
        if (ActionLinks.uriFor(action, p.phones, p.emails, p.region) == null) return
        val b = big(getString(R.string.drive_again, p.name, ActionLabels.label(this, action)), Color.parseColor("#1F6F4A"), 20f, 72).apply { setOnClickListener { launch(p, action) } }
        again.addView(b, LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, dp(72)).apply { bottomMargin = dp(12) })
    }

    private fun launch(p: Person, action: String): Boolean {
        val ok = ActionRunner.open(this, action, p)
        if (ok) { getSharedPreferences("driving", MODE_PRIVATE).edit().putString("last", LastAction.encode(p.id, action)).apply(); showAgain() }
        return ok
    }

    private fun chosen(): List<Person> {
        val flagged = state.people.filter { it.drive }
        return (if (flagged.isNotEmpty()) flagged else state.people).take(MAX_PEOPLE)
    }

    private fun big(label: String, color: Int, size: Float, minDp: Int) = Button(this).apply {
        text = label; textSize = size; setTextColor(Color.WHITE); isAllCaps = false; typeface = Typeface.DEFAULT_BOLD; minHeight = dp(minDp)
        background = GradientDrawable().apply { setColor(color); cornerRadius = dp(28).toFloat() }
    }

    /** Two big buttons per row. `heading` (e.g. "Which one?") replaces the title while an ambiguous voice result is shown. */
    private fun showPeople(people: List<Person>, heading: String?) {
        title.text = heading ?: getString(R.string.driving_title)
        content.removeAllViews()
        if (people.isEmpty()) { content.addView(TextView(this).apply { text = getString(R.string.drive_empty); setTextColor(Color.LTGRAY); textSize = 18f; setPadding(0, dp(24), 0, 0) }); return }
        for (pair in people.chunked(2)) {
            val row = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL }
            for (p in pair) row.addView(personButton(p), LinearLayout.LayoutParams(0, dp(120), 1f).apply { setMargins(dp(4), dp(4), dp(4), dp(4)) })
            if (pair.size == 1) row.addView(android.view.View(this), LinearLayout.LayoutParams(0, dp(120), 1f))
            content.addView(row)
        }
    }

    private fun personButton(p: Person): Button {
        val groupColor = WidgetColors.group(this.state.groups.firstOrNull { it.id == p.group }?.color ?: "coral")
        return big(p.name + "\n" + ActionLabels.label(this, p.action), Color.parseColor("#1D2140"), 22f, 120).apply {
        gravity = Gravity.CENTER; setPadding(dp(8), dp(8), dp(8), dp(8))
        background = GradientDrawable().apply { setColor(Color.parseColor("#1D2140")); cornerRadius = dp(28).toFloat(); setStroke(dp(3), groupColor) }
        AvatarBitmaps.forPerson(this@DrivingActivity, p)?.let { setCompoundDrawablesRelativeWithIntrinsicBounds(BitmapDrawable(resources, it).apply { setBounds(0, 0, dp(48), dp(48)) }, null, null, null) }
        setOnClickListener { if (!launch(p, p.action)) Toast.makeText(this@DrivingActivity, R.string.no_match, Toast.LENGTH_SHORT).show() }
        }
    }

    private fun listen() {
        val i = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH)
            .putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
            .putExtra(RecognizerIntent.EXTRA_LANGUAGE, Locale.getDefault().toLanguageTag())
            .putExtra(RecognizerIntent.EXTRA_PROMPT, getString(R.string.drive_speak))
        try { startActivityForResult(i, REQ_SPEECH) } catch (e: ActivityNotFoundException) { Toast.makeText(this, R.string.no_speech, Toast.LENGTH_LONG).show() }
    }

    @Deprecated("Framework callback for the system speech dialog")
    override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        super.onActivityResult(requestCode, resultCode, data)
        if (requestCode != REQ_SPEECH || resultCode != RESULT_OK) return
        val said = data?.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS)?.firstOrNull() ?: return
        val cmd = VoiceCommand.parse(said); val ms = VoiceCommand.match(state.people, cmd.query)
        val best = ms.firstOrNull()
        if (best == null) { Toast.makeText(this, R.string.no_match, Toast.LENGTH_SHORT).show(); return }
        if (ms.size == 1 || best.score >= ms[1].score + 15) {
            val action = cmd.action?.takeIf { ActionLinks.uriFor(it, best.person.phones, best.person.emails, best.person.region) != null } ?: best.person.action
            launch(best.person, action)
        } else showPeople(ms.take(4).map { it.person }, getString(R.string.drive_which))
    }

    private fun dp(v: Int) = (v * resources.displayMetrics.density).toInt()

    private companion object { const val REQ_SPEECH = 31; const val MAX_PEOPLE = 12 }
}
