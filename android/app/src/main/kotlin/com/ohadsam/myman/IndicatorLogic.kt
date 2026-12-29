package com.ohadsam.myman

import java.text.Normalizer

data class Counts(val calls: Int = 0, val sms: Int = 0, val wa: Int = 0) {
    val total get() = calls + sms + wa
    operator fun plus(o: Counts) = Counts(calls + o.calls, sms + o.sms, wa + o.wa)
}

/** Pure (JVM-testable) rules for the missed-call / message indicators: which app a notification belongs to and which person it is about. */
object IndicatorLogic {
    const val SRC_WA = "wa"; const val SRC_SMS = "sms"
    private val WA = setOf("com.whatsapp", "com.whatsapp.w4b")
    private val SMS = setOf("com.google.android.apps.messaging", "com.samsung.android.messaging", "com.android.mms", "com.android.messaging", "com.oneplus.mms", "com.miui.mms", "com.coloros.mms")
    /** Dialer packages: their notifications mean the call log may have changed, so the widget should re-read it. */
    private val DIALERS = setOf("com.google.android.dialer", "com.samsung.android.dialer", "com.android.dialer", "com.android.server.telecom", "com.oneplus.dialer", "com.miui.dialer")

    fun sourceOf(pkg: String): String? = when (pkg) { in WA -> SRC_WA; in SMS -> SRC_SMS; else -> null }
    fun isDialer(pkg: String) = pkg in DIALERS

    /** Last 9 digits of a phone number (so +972501234567, 0501234567 and 050-123 4567 are the same); empty when there are too few digits. */
    fun last9(s: String?): String { val d = (s ?: "").filter { it.isDigit() }; return if (d.length < 7) "" else d.takeLast(9) }

    /** Lower-case, no niqqud/punctuation, single spaces: so "משה  כהן" matches "משה כהן". */
    fun normName(s: String?): String = Normalizer.normalize(s ?: "", Normalizer.Form.NFD)
        .filter { Character.getType(it) != Character.NON_SPACING_MARK.toInt() && (it.isLetterOrDigit() || it.isWhitespace()) }
        .lowercase().trim().split(Regex("\\s+")).joinToString(" ")

    /** How many messages one notification stands for: the largest of its own hints, never less than 1. */
    fun messageCount(textLines: Int, number: Int, messages: Int): Int = maxOf(1, textLines, number, messages)

    /** The person a notification title is about: by phone number when the title is one, else by exact (normalised) name. Group chats do not match. */
    fun matchPerson(people: List<Person>, title: String?): Person? {
        if (title.isNullOrBlank() || people.isEmpty()) return null
        val digits = last9(title)
        if (digits.isNotEmpty() && title.count { it.isLetter() } == 0) return people.firstOrNull { p -> p.phones.any { last9(it) == digits } }
        val n = normName(title); if (n.isEmpty()) return null
        return people.firstOrNull { normName(it.name) == n }
    }

    /** The face a one-person widget shows: surprised when something waits (and the person is not muted), else calm. Same rule as the app (mood.js). */
    fun faceFor(total: Int, quiet: Boolean): String = if (!quiet && total > 0) "oh" else "neutral"

    /** Up to [max] people with missed calls, most missed first (ties keep the saved order). Muted people are left out. */
    fun missedList(people: List<Person>, counts: Map<String, Counts>, max: Int = 3): List<Pair<Person, Int>> =
        people.filter { !it.quiet }.mapNotNull { p -> counts[p.id]?.calls?.takeIf { it > 0 }?.let { p to it } }.sortedByDescending { it.second }.take(max)

    /** Date of the newest call (any kind) per person, from call-log rows given newest first; people never called are absent. */
    fun lastContacts(rows: List<Pair<String?, Long>>, people: List<Person>): Map<String, Long> {
        val out = LinkedHashMap<String, Long>()
        for ((number, date) in rows) { val p = matchNumber(people, number) ?: continue; if (p.id !in out) out[p.id] = date }
        return out
    }

    /** Person for a call-log number. */
    fun matchNumber(people: List<Person>, number: String?): Person? {
        val d = last9(number); if (d.isEmpty()) return null
        return people.firstOrNull { p -> p.phones.any { last9(it) == d } }
    }
}
