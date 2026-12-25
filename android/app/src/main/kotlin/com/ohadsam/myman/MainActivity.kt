package com.ohadsam.myman

import android.annotation.SuppressLint
import android.app.Activity
import android.os.Bundle
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.webkit.WebViewAssetLoader

/** Hosts the offline management UI (web/ copied into assets) on an in-app origin. No network, no file access. */
class MainActivity : Activity() {
    private var bridge: NativeBridge? = null
    /** Widget id this launch is configuring (from WidgetConfigActivity), or -1; handed to the web UI once. */
    var pendingWidget = -1

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        pendingWidget = intent.getIntExtra(EXTRA_WIDGET, -1)
        val loader = WebViewAssetLoader.Builder()
            .setDomain("appassets.androidplatform.net")
            .addPathHandler("/", WebViewAssetLoader.AssetsPathHandler(this)).build()
        val web = WebView(this)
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
        setContentView(web)
        bridge?.autoCheckIfDue()
        web.loadUrl("https://appassets.androidplatform.net/index.html")
    }

    override fun onResume() { super.onResume(); bridge?.onResume() }

    override fun onRequestPermissionsResult(requestCode: Int, permissions: Array<out String>, grantResults: IntArray) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults)
        if (requestCode == NativeBridge.REQ_CALLLOG) bridge?.onCallLogResult()
        if (requestCode == NativeBridge.REQ_CONTACTS) bridge?.onPermissionResult(grantResults.firstOrNull() == android.content.pm.PackageManager.PERMISSION_GRANTED)
    }

    companion object { const val EXTRA_WIDGET = "widgetId" }
}
