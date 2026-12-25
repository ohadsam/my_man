package com.ohadsam.myman

/** Mirror of web/js/actions.js: which links a person's actions open. Pure (JVM-testable). */
object ActionLinks {
    val ACTIONS = listOf("call", "whatsapp", "whatsappCall", "whatsappVideo", "sms", "email")
    const val DEFAULT_REGION = "972"

    fun waNumber(phone: String, region: String = DEFAULT_REGION): String {
        val d = phone.filter { it.isDigit() }
        if (d.isEmpty()) return ""
        if (phone.trim().startsWith("+")) return d
        if (d.startsWith("00")) return d.substring(2)
        return if (d.startsWith("0")) region + d.substring(1) else d
    }

    private fun clean(phone: String) = phone.filter { it.isDigit() || it == '+' || it == '*' || it == '#' }

    /** 1-4 digits, no leading zero; anything else means the default. Mirrors sanitizeRegion in model.js. */
    fun cleanRegion(v: String?): String = (v ?: "").filter { it.isDigit() }.trimStart('0').take(4).ifEmpty { DEFAULT_REGION }

    fun uriFor(action: String, phones: List<String>, emails: List<String>, region: String = DEFAULT_REGION): String? {
        val phone = clean(phones.firstOrNull() ?: ""); val mail = emails.firstOrNull() ?: ""
        val uri = when (action) {
            "call" -> if (phone.isNotEmpty()) "tel:$phone" else null
            "sms" -> if (phone.isNotEmpty()) "sms:$phone" else null
            "email" -> if (mail.isNotEmpty()) "mailto:$mail" else null
            "whatsapp", "whatsappCall", "whatsappVideo" -> waNumber(phone, region).let { if (it.isNotEmpty()) "https://wa.me/$it" else null }
            else -> null
        }
        return uri?.takeIf { UriPolicy.isAllowed(it) }
    }

    fun available(p: Person): List<String> = ACTIONS.filter { uriFor(it, p.phones, p.emails, p.region) != null }
}
