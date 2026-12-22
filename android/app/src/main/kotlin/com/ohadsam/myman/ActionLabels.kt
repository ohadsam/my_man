package com.ohadsam.myman

import android.content.Context

object ActionLabels {
    fun label(ctx: Context, action: String): String = ctx.getString(when (action) {
        "whatsapp" -> R.string.action_whatsapp; "whatsappCall" -> R.string.action_whatsappCall; "whatsappVideo" -> R.string.action_whatsappVideo
        "sms" -> R.string.action_sms; "email" -> R.string.action_email; else -> R.string.action_call
    })
}
