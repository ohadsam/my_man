package com.ohadsam.myman

/** Understands short typed or spoken commands in Hebrew and English: "תתקשר למשה", "call Moshe", "whatsapp Dana", "שלח הודעה לדנה". Pure (JVM-testable). */
data class Command(val action: String?, val query: String)
data class Match(val person: Person, val score: Int)

object VoiceCommand {
    // Order = priority: specific phrases first ("whatsapp call" before "whatsapp" before "call").
    private val VERBS: List<Pair<String, List<String>>> = listOf(
        "whatsappVideo" to listOf("שיחת וידאו", "וידאו", "video call", "video", "facetime"),
        "whatsappCall" to listOf("שיחת וואטסאפ", "שיחת ווטסאפ", "whatsapp call", "whats app call"),
        "whatsapp" to listOf("וואטסאפ", "ווטסאפ", "וואצאפ", "whatsapp", "whats app"),
        "email" to listOf("אימייל", "מייל", "e-mail", "email", "mail"),
        "sms" to listOf("הודעת טקסט", "הודעה", "סמס", "sms", "text", "message"),
        "call" to listOf("תתקשר", "להתקשר", "התקשר", "תחייג", "חייג", "שיחה", "call", "phone", "dial", "ring"),
    )
    private val FILLER = setOf("ל", "אל", "את", "עם", "ב", "על", "של", "שלח", "שלחי", "תשלח", "בבקשה", "to", "a", "the", "with", "for", "send", "please", "my", "on", "via", "in")

    fun norm(s: String): String = s.lowercase()
        .filter { it.code !in 0x0591..0x05C7 }
        .map { if (it.isLetterOrDigit() || it == ' ' || it == '-') it else ' ' }.joinToString("")
        .replace(Regex("\\s+"), " ").trim()

    fun parse(text: String): Command {
        var rest = " " + norm(text) + " "
        var action: String? = null
        loop@ for ((a, phrases) in VERBS) for (p in phrases.sortedByDescending { it.length }) {
            val needle = norm(p)
            if (rest.contains(needle)) { action = a; rest = rest.replace(needle, " "); break@loop }
        }
        val allVerbWords = VERBS.flatMap { it.second }.flatMap { norm(it).split(" ") }.toSet()
        val tokens = rest.split(" ").filter { it.isNotEmpty() && it !in FILLER && it !in allVerbWords }
        return Command(action, tokens.joinToString(" "))
    }

    private fun variants(q: String): List<String> {
        val out = mutableListOf(q)
        val first = q.firstOrNull()
        if (first != null && first in "לבוה" && q.length > 2) out.add(q.substring(1))   // "למשה" -> "משה"
        return out
    }

    private fun score(name: String, q: String): Int {
        if (name == q) return 100
        val words = name.split(" ")
        return when {
            name.startsWith(q) -> 85
            words.any { it.startsWith(q) } -> 70
            name.contains(q) -> 50
            q.length >= 4 && words.any { it.length >= 4 && editDistance(it, q) <= 1 } -> 30
            else -> 0
        }
    }

    /** People whose name matches the query, best first. */
    fun match(people: List<Person>, query: String): List<Match> {
        val vs = variants(norm(query)).filter { it.isNotEmpty() }
        if (vs.isEmpty()) return emptyList()
        return people.map { p -> Match(p, vs.maxOf { score(norm(p.name), it) }) }.filter { it.score > 0 }.sortedByDescending { it.score }
    }

    /** Simple Levenshtein distance (names are short). */
    fun editDistance(a: String, b: String): Int {
        var prev = IntArray(b.length + 1) { it }
        for (i in 1..a.length) {
            val cur = IntArray(b.length + 1); cur[0] = i
            for (j in 1..b.length) cur[j] = minOf(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + if (a[i - 1] == b[j - 1]) 0 else 1)
            prev = cur
        }
        return prev[b.length]
    }
}
