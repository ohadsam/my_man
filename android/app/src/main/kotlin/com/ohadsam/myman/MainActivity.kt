package com.ohadsam.myman

import android.annotation.SuppressLint
import android.app.Activity
import android.content.Intent
import android.os.Bundle
import android.view.Gravity
import android.view.View
import android.widget.Button
import android.widget.FrameLayout
import android.widget.TextView
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.webkit.WebViewAssetLoader

/** Hosts the offline management UI (web/ copied into assets) on an in-app origin. No network, no file access. */
class MainActivity : Activity() {
    private var bridge: NativeBridge? = null
    lateinit var lock: AppLock
    private var cover: View? = null
    private var web: WebView? = null
    /** Widget id this launch is configuring (from WidgetConfigActivity), or -1; handed to the web UI once. */
    var pendingWidget = -1
    /** "widgets" / "add" when a launcher shortcut opened the app (returned once to the page). */
    var pendingRoute = ""

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        pendingWidget = intent.getIntExtra(EXTRA_WIDGET, -1)
        pendingRoute = intent.getStringExtra(EXTRA_ROUTE) ?: ""
        instance = java.lang.ref.WeakReference(this)
        lock = AppLock(this)
        val loader = WebViewAssetLoader.Builder()
            .setDomain("appassets.androidplatform.net")
            .addPathHandler("/", WebViewAssetLoader.AssetsPathHandler(this)).build()
        val web = WebView(this); this.web = web
        web.settings.apply {
            javaScriptEnabled = true
            allowFileAccess = false
            allowContentAccess = false
            blockNetworkLoads = true   // the page can only ever load the bundled assets
            cacheMode = WebSettings.LOAD_NO_CACHE
        }
        web.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse? =
                loader.shouldInterceptRequest(request.url)
            override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest) = true
        }
        bridge = NativeBridge(this, web)
        web.addJavascriptInterface(bridge!!, "MyManNative")
        val root = FrameLayout(this); root.addView(web); cover = lockCover(); root.addView(cover); setContentView(root)
        if (lock.mustAsk()) showCover() else cover?.visibility = View.GONE
        bridge?.autoCheckIfDue()
        web.loadUrl("https://appassets.androidplatform.net/index.html")
    }

    /** Already open and a shortcut / widget-added screen asks for us again. */
    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent); setIntent(intent)
        val w = intent.getIntExtra(EXTRA_WIDGET, -1); if (w >= 0) { pendingWidget = w; notifyEvent("route", "\"widgets\"") }
        val r = intent.getStringExtra(EXTRA_ROUTE) ?: ""; if (r.isNotEmpty()) notifyEvent("route", org.json.JSONObject.quote(r))
    }
    fun notifyEvent(name: String, valueJson: String) { bridge?.emitEvent(name, valueJson) }
    @Suppress("DEPRECATION")
    override fun onBackPressed() { val b = bridge; if (b == null) super.onBackPressed() else b.askBack { handled -> if (!handled) runOnUiThread { super.onBackPressed() } } }
    override fun onDestroy() { if (instance?.get() === this) instance = null; super.onDestroy() }

    override fun onResume() { super.onResume(); syncSecureFlag(); CarWatch.sync(this); if (lock.mustAsk()) showCover(); bridge?.onResume() }
    /** While the lock is on, the recent-apps picture and screenshots show nothing of the app. */
    private fun syncSecureFlag() { if (lock.enabled && lock.deviceSecure) window.setFlags(android.view.WindowManager.LayoutParams.FLAG_SECURE, android.view.WindowManager.LayoutParams.FLAG_SECURE) else window.clearFlags(android.view.WindowManager.LayoutParams.FLAG_SECURE) }
    override fun onStop() { super.onStop(); lock.onLeave() }

    /** Plain full-screen cover (nothing of the app is visible, not even in the recent-apps picture) with one big button. */
    private fun lockCover(): View {
        val col = android.widget.LinearLayout(this).apply { orientation = android.widget.LinearLayout.VERTICAL; gravity = Gravity.CENTER; setBackgroundColor(0xFF1F2A44.toInt()); setPadding(48, 48, 48, 48); isClickable = true }
        col.addView(TextView(this).apply { text = getString(R.string.lock_title); textSize = 24f; setTextColor(0xFFFFFFFF.toInt()); gravity = Gravity.CENTER })
        col.addView(TextView(this).apply { text = getString(R.string.lock_text); textSize = 16f; setTextColor(0xFFDDE3F0.toInt()); gravity = Gravity.CENTER; setPadding(0, 16, 0, 32) })
        col.addView(Button(this).apply { text = getString(R.string.lock_unlock); minimumHeight = 160; setOnClickListener { ask() } })
        return col
    }
    private fun showCover() { cover?.visibility = View.VISIBLE; ask() }
    private fun ask() { if (!lock.ask(REQ_UNLOCK)) { lock.onUnlocked(); hideCover() } }
    private fun hideCover() { cover?.visibility = View.GONE }

    @Suppress("DEPRECATION")
    override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        super.onActivityResult(requestCode, resultCode, data)
        if (requestCode == REQ_UNLOCK && resultCode == RESULT_OK) { lock.onUnlocked(); hideCover() }
        if (requestCode == REQ_PICTURE) bridge?.onPictureChosen(if (resultCode == RESULT_OK) data?.data else null)
        if (requestCode == REQ_BACKUP_SAVE) bridge?.onBackupSaved(if (resultCode == RESULT_OK) data?.data else null)
        if (requestCode == REQ_BACKUP_OPEN) bridge?.onBackupPicked(if (resultCode == RESULT_OK) data?.data else null)
        if (requestCode == REQ_LOCK_ENABLE) bridge?.onLockResult(resultCode == RESULT_OK)
    }

    override fun onRequestPermissionsResult(requestCode: Int, permissions: Array<out String>, grantResults: IntArray) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults)
        if (requestCode == NativeBridge.REQ_CALLLOG || requestCode == NativeBridge.REQ_PERM) { bridge?.onCallLogResult(); CarWatch.sync(this) }
        if (requestCode == NativeBridge.REQ_CONTACTS) bridge?.onPermissionResult(grantResults.firstOrNull() == android.content.pm.PackageManager.PERMISSION_GRANTED)
    }

    companion object { var instance: java.lang.ref.WeakReference<MainActivity>? = null; const val EXTRA_ROUTE = "route"; const val EXTRA_WIDGET = "widgetId"; const val REQ_UNLOCK = 31; const val REQ_LOCK_ENABLE = 32; const val REQ_PICTURE = 33; const val REQ_BACKUP_SAVE = 34; const val REQ_BACKUP_OPEN = 35 }
}
