package com.ohadsam.myman

/** Which people get a launcher shortcut (long-press the app icon): the ones marked for driving first, then the first people, at most [MAX]. Pure. */
object QuickDialLogic {
    const val MAX = 4
    fun pick(people: List<Person>): List<Person> {
        val callable = people.filter { ActionLinks.uriFor(it.action, it.phones, it.emails, it.region) != null }
        return (callable.filter { it.drive } + callable.filter { !it.drive }).take(MAX)
    }
}

/** The last thing done from driving mode ("again: call Home"), stored as "personId|action". Pure parsing, never trusts the stored text. */
object LastAction {
    private val ID = Regex("^[A-Za-z0-9_-]{1,80}$")
    fun encode(personId: String, action: String) = "$personId|$action"
    fun decode(raw: String?): Pair<String, String>? {
        val parts = (raw ?: return null).split("|"); if (parts.size != 2) return null
        return if (ID.matches(parts[0]) && parts[1] in ActionLinks.ACTIONS) parts[0] to parts[1] else null
    }
}

/** Backup-to-file helpers (the encrypted text saved through the system file picker, which can be Google Drive). */
object BackupFileLogic {
    const val MAX_BYTES = 3_000_000
    const val PREFIX = "MYMAN1:"
    fun fileName(isoDate: String) = "myman-backup-" + isoDate.filter { it.isDigit() || it == '-' }.take(10) + ".myman"
    fun validText(text: String) = text.startsWith(PREFIX) && text.length <= MAX_BYTES && text.none { it.code > 127 || it.isISOControl() && it != '\n' && it != '\r' }
}
