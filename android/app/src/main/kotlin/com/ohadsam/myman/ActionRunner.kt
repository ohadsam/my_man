package com.ohadsam.myman

import android.app.Activity
import android.content.ActivityNotFoundException
import android.content.Intent
import android.net.Uri

object ActionRunner {
    /** Opens the person's action link (dialer, SMS, e-mail, WhatsApp chat). Returns false if the person has no data for it or nothing can handle it. */
    fun open(ctx: Activity, action: String, p: Person): Boolean {
        val uri = ActionLinks.uriFor(action, p.phones, p.emails, p.region) ?: return false
        return try { ctx.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(uri)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); true } catch (e: ActivityNotFoundException) { false }
    }
}
