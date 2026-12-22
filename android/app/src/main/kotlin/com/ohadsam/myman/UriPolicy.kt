package com.ohadsam.myman

/** The only links the web UI may ask the phone to open: dialer, SMS, e-mail and WhatsApp chat. Pure (JVM-testable). */
object UriPolicy {
    private val prefixes = listOf("tel:", "sms:", "smsto:", "mailto:", "https://wa.me/")
    fun isAllowed(uri: String): Boolean {
        if (uri.length > 500 || uri.any { it.code < 32 || it.code == 127 || it.isWhitespace() }) return false
        return prefixes.any { uri.startsWith(it, ignoreCase = false) && uri.length > it.length }
    }
}
