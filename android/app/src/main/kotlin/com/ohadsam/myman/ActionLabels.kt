package com.ohadsam.myman

import android.content.Context

object ActionLabels {
    fun label(ctx: Context, action: String): String = ctx.getString(when (action) {
        "whatsapp" -> R.string.action_whatsapp; "whatsappCall" -> R.string.action_whatsappCall; "whatsappVideo" -> R.string.action_whatsappVideo
        "sms" -> R.string.action_sms; "email" -> R.string.action_email; else -> R.string.action_call
    })

    /** Short glyph line for the widget: only the non-zero kinds, e.g. "📞2 ✉1". */
    fun counts(c: Counts): String = listOfNotNull(c.calls.takeIf { it > 0 }?.let { "📞$it" }, c.sms.takeIf { it > 0 }?.let { "✉$it" }, c.wa.takeIf { it > 0 }?.let { "🟢$it" }).joinToString(" ")
    /** Screen-reader text for the same counts. */
    fun countsSpoken(ctx: Context, c: Counts): String = ctx.getString(R.string.cd_counts, c.calls, c.sms, c.wa)
}
