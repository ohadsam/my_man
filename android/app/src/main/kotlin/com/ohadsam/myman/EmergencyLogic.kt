package com.ohadsam.myman

import java.net.URLEncoder
import java.util.Locale

/** Pure helpers for the emergency button: the location link and the message text for SMS / WhatsApp. Nothing here sends anything; the person presses "send". */
object EmergencyLogic {
    fun validPosition(lat: Double, lng: Double) = !lat.isNaN() && !lng.isNaN() && lat in -90.0..90.0 && lng in -180.0..180.0 && !(lat == 0.0 && lng == 0.0)

    fun mapsLink(lat: Double, lng: Double): String? =
        if (validPosition(lat, lng)) "https://maps.google.com/?q=" + String.format(Locale.US, "%.5f,%.5f", lat, lng) else null

    /** [template] has one %s for the link; without a position the no-location text is used as is. */
    fun body(withLocation: String, withoutLocation: String, link: String?): String = if (link == null) withoutLocation else String.format(withLocation, link)

    /** Adds the text to an sms: or wa.me link built by ActionLinks. Other kinds (call, e-mail) get no text. */
    fun withText(uri: String?, action: String, text: String): String? {
        if (uri == null) return null
        val enc = URLEncoder.encode(text, "UTF-8").replace("+", "%20")
        return when (action) { "sms" -> "$uri?body=$enc"; "whatsapp" -> "$uri?text=$enc"; else -> null }
    }
}
