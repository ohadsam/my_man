package com.ohadsam.myman

import android.Manifest
import android.annotation.SuppressLint
import android.app.Activity
import android.content.ActivityNotFoundException
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.location.LocationManager
import android.net.Uri
import android.os.Bundle
import android.view.Gravity
import android.view.ViewGroup
import android.widget.Button
import android.widget.LinearLayout
import android.widget.TextView

/**
 * The emergency sheet: three big buttons for the chosen contact - call, send my location by SMS, send it on WhatsApp. Nothing is sent by itself:
 * the message opens in the messaging app and the person presses send. Location is optional (last known position, only if the person allowed it).
 */
class EmergencyActivity : Activity() {
    private var person: Person? = null
    private var pendingAction: String? = null

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val state = StateParser.parse(SecureStore(this).load())
        val p = state.people.firstOrNull { it.id == state.emergencyId }
        if (p == null) { startActivity(Intent(this, MainActivity::class.java)); finish(); return }
        person = p
        val box = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setPadding(dp(20), dp(16), dp(20), dp(12)) }
        box.addView(TextView(this).apply { text = getString(R.string.emergency_title) + ": " + p.name; textSize = 22f; setTypeface(typeface, android.graphics.Typeface.BOLD); gravity = Gravity.CENTER })
        fun big(label: String, onClick: () -> Unit) = box.addView(Button(this).apply { text = label; textSize = 18f; isAllCaps = false; minHeight = dp(64); setOnClickListener { onClick() } },
            LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT).apply { topMargin = dp(10) })
        if (ActionLinks.uriFor("call", p.phones, p.emails, p.region) != null) big(getString(R.string.emergency_call, p.name)) { ActionRunner.open(this, "call", p); finish() }
        if (ActionLinks.uriFor("sms", p.phones, p.emails, p.region) != null) big(getString(R.string.emergency_sms)) { sendLocation("sms") }
        if (ActionLinks.uriFor("whatsapp", p.phones, p.emails, p.region) != null) big(getString(R.string.emergency_wa)) { sendLocation("whatsapp") }
        big(getString(R.string.menu_close)) { finish() }
        setContentView(box)
    }

    private fun hasLocationPermission() = checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED ||
        checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED

    private fun sendLocation(action: String) {
        if (hasLocationPermission()) { compose(action); return }
        pendingAction = action
        requestPermissions(arrayOf(Manifest.permission.ACCESS_COARSE_LOCATION, Manifest.permission.ACCESS_FINE_LOCATION), REQ_LOC)
    }

    @Deprecated("Framework callback")
    override fun onRequestPermissionsResult(requestCode: Int, permissions: Array<out String>, grantResults: IntArray) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults)
        if (requestCode == REQ_LOC) pendingAction?.let { compose(it) }      // granted or not: the message is still prepared (without a location if refused)
        pendingAction = null
    }

    @SuppressLint("MissingPermission")
    private fun lastKnown(): android.location.Location? {
        if (!hasLocationPermission()) return null
        val lm = getSystemService(Context.LOCATION_SERVICE) as LocationManager
        return try { lm.getProviders(true).mapNotNull { try { lm.getLastKnownLocation(it) } catch (e: SecurityException) { null } }.maxByOrNull { it.time } } catch (e: Exception) { null }
    }

    private fun compose(action: String) {
        val p = person ?: return
        val loc = lastKnown()
        val text = EmergencyLogic.body(getString(R.string.emergency_text_loc, "%s"), getString(R.string.emergency_text_noloc), loc?.let { EmergencyLogic.mapsLink(it.latitude, it.longitude) })
        val uri = EmergencyLogic.withText(ActionLinks.uriFor(action, p.phones, p.emails, p.region), action, text) ?: return
        try { startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(uri)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)) } catch (e: ActivityNotFoundException) { /* no app for it */ }
        finish()
    }

    private fun dp(v: Int) = (v * resources.displayMetrics.density).toInt()
    private companion object { const val REQ_LOC = 61 }
}
