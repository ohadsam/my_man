package com.ohadsam.myman

import android.app.Activity
import android.content.ActivityNotFoundException
import android.content.Intent
import android.os.Bundle
import android.speech.RecognizerIntent
import android.text.Editable
import android.text.TextWatcher
import android.view.inputmethod.EditorInfo
import android.view.ViewGroup
import android.widget.Button
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.TextView
import android.widget.Toast
import java.util.Locale

/**
 * Search / voice dialog opened from the widget. Type or speak "call Moshe" / "תתקשר למשה": the best match runs at once when it is clear,
 * otherwise the matches are listed. Voice uses the system recognizer (it may use an online service; nothing is sent by this app itself).
 */
class SearchActivity : Activity() {
    private lateinit var state: AppState
    private lateinit var results: LinearLayout
    private lateinit var input: EditText

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        state = StateParser.parse(SecureStore(this).load())
        input = EditText(this).apply { hint = getString(R.string.search_hint); setSingleLine(); imeOptions = EditorInfo.IME_ACTION_GO; minHeight = dp(52) }
        val mic = Button(this).apply { text = getString(R.string.speak); minHeight = dp(52); setOnClickListener { listen() } }
        val top = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            addView(input, LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f)); addView(mic)
        }
        results = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
        val root = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setPadding(dp(16), dp(16), dp(16), dp(16)); addView(top); addView(results) }
        setContentView(root)
        input.addTextChangedListener(object : TextWatcher {
            override fun afterTextChanged(s: Editable?) { showMatches(VoiceCommand.parse(s?.toString() ?: "")) }
            override fun beforeTextChanged(s: CharSequence?, a: Int, b: Int, c: Int) {}
            override fun onTextChanged(s: CharSequence?, a: Int, b: Int, c: Int) {}
        })
        input.setOnEditorActionListener { _, _, _ -> execute(input.text.toString()); true }
    }

    private fun listen() {
        val i = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH)
            .putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
            .putExtra(RecognizerIntent.EXTRA_LANGUAGE, Locale.getDefault().toLanguageTag())
            .putExtra(RecognizerIntent.EXTRA_PROMPT, getString(R.string.search_hint))
        try { startActivityForResult(i, REQ_SPEECH) } catch (e: ActivityNotFoundException) { Toast.makeText(this, R.string.no_speech, Toast.LENGTH_LONG).show() }
    }

    @Deprecated("Framework callback for the system speech dialog")
    override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        super.onActivityResult(requestCode, resultCode, data)
        if (requestCode != REQ_SPEECH || resultCode != RESULT_OK) return
        val said = data?.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS)?.firstOrNull() ?: return
        input.setText(said); execute(said)
    }

    private fun showMatches(cmd: Command) {
        results.removeAllViews()
        for (m in VoiceCommand.match(state.people, cmd.query).take(6)) {
            val action = cmd.action?.takeIf { ActionLinks.uriFor(it, m.person.phones, m.person.emails, m.person.region) != null } ?: m.person.action
            results.addView(Button(this).apply {
                text = m.person.name + "  ·  " + ActionLabels.label(this@SearchActivity, action); minHeight = dp(56)
                setOnClickListener { run(m.person, action) }
            }, LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT).apply { topMargin = dp(8) })
        }
        if (results.childCount == 0 && cmd.query.isNotEmpty()) results.addView(TextView(this).apply { text = getString(R.string.no_match); setPadding(0, dp(16), 0, 0) })
    }

    /** Runs the best match when it is clear (one match, or a clearly better top score); otherwise the list stays for the person to choose. */
    private fun execute(text: String) {
        val cmd = VoiceCommand.parse(text); val ms = VoiceCommand.match(state.people, cmd.query)
        val best = ms.firstOrNull() ?: return showMatches(cmd)
        val clear = ms.size == 1 || best.score >= ms[1].score + 15
        if (!clear) return showMatches(cmd)
        val action = cmd.action?.takeIf { ActionLinks.uriFor(it, best.person.phones, best.person.emails, best.person.region) != null } ?: best.person.action
        run(best.person, action)
    }

    private fun run(p: Person, action: String) { if (ActionRunner.open(this, action, p)) finish() else Toast.makeText(this, R.string.no_match, Toast.LENGTH_SHORT).show() }

    private fun dp(v: Int) = (v * resources.displayMetrics.density).toInt()

    private companion object { const val REQ_SPEECH = 21 }
}
