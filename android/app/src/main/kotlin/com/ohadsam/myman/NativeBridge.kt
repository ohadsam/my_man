package com.ohadsam.myman

import android.Manifest
import android.content.ActivityNotFoundException
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.provider.ContactsContract
import android.util.Base64
import android.webkit.JavascriptInterface
import android.webkit.WebView
import org.json.JSONArray
import org.json.JSONObject

/** The ONLY door between the web UI and the phone. Every input is validated and size-capped. */
class NativeBridge(private val activity: MainActivity, private val web: WebView) {
    private val store = SecureStore(activity)

    @JavascriptInterface fun loadState(): String = store.load() ?: ""

    @JavascriptInterface fun saveState(json: String): Boolean {
        if (json.length > MAX_STATE) return false
        return try { store.save(json); MyManWidget.refreshAll(activity); EmergencyWidget.refreshAll(activity); QuickDial.sync(activity); CarWatch.sync(activity); true } catch (e: Exception) { false }
    }

    /** Opens dialer/SMS/e-mail/WhatsApp chat. Never places a call by itself (tel: only opens the dialer). */
    @JavascriptInterface fun openUri(uri: String): Boolean {
        if (!UriPolicy.isAllowed(uri)) return false
        activity.runOnUiThread {
            try { activity.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(uri)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)) }
            catch (e: ActivityNotFoundException) { /* nothing installed that handles it */ }
        }
        return true
    }

    /** Opens the share sheet with a text (used for the encrypted backup). Capped well under the binder limit. */
    @JavascriptInterface fun shareText(text: String): Boolean {
        if (text.isEmpty() || text.length > MAX_SHARE) return false
        activity.runOnUiThread {
            val send = Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, text)
            try { activity.startActivity(Intent.createChooser(send, null)) } catch (e: ActivityNotFoundException) { /* no share target */ }
        }
        return true
    }

    /** Lookup key of the device contact that owns this phone number, or "" (used to re-link photos after importing a backup). */
    @JavascriptInterface fun findContactKey(phone: String): String {
        if (!hasContacts() || phone.isEmpty() || phone.length > 30) return ""
        return try {
            val uri = Uri.withAppendedPath(ContactsContract.PhoneLookup.CONTENT_FILTER_URI, Uri.encode(phone))
            activity.contentResolver.query(uri, arrayOf(ContactsContract.PhoneLookup.LOOKUP_KEY), null, null, null)?.use { c ->
                if (c.moveToFirst()) c.getString(0) ?: "" else ""
            } ?: ""
        } catch (e: Exception) { "" }
    }

    /** Opens the large, voice-first driving screen. */
    @JavascriptInterface fun openDriving() { activity.runOnUiThread { activity.startActivity(Intent(activity, DrivingActivity::class.java)) } }

    // ---- updates (opt-in network use: only api.github.com / github.com releases of this app) ----
    private val updater = Updater(activity)
    private val prefs = activity.getSharedPreferences("settings", android.content.Context.MODE_PRIVATE)
    @Volatile private var latest: UpdateInfo? = null
    @Volatile private var busy = false

    @JavascriptInterface fun appVersion(): String = updater.installedVersion()
    @JavascriptInterface fun autoCheck(): Boolean = prefs.getBoolean("autoCheck", true)
    @JavascriptInterface fun setAutoCheck(on: Boolean) { prefs.edit().putBoolean("autoCheck", on).apply() }

    private fun emit(json: JSONObject) { web.post { web.evaluateJavascript("window.__myManEvent&&window.__myManEvent('update'," + json.toString() + ")", null) } }

    /** Looks for a newer release in the background; the answer arrives as an 'update' event: state latest | available | error. */
    @JavascriptInterface fun checkUpdate() {
        if (busy) return; busy = true
        Thread {
            try {
                prefs.edit().putLong("lastCheck", System.currentTimeMillis()).apply()
                val info = updater.fetchLatest()
                if (info == null) emit(JSONObject().put("state", "error").put("reason", "network"))
                else if (UpdateLogic.isNewer(info.version, updater.installedVersion())) { latest = info; emit(JSONObject().put("state", "available").put("version", info.version)) }
                else emit(JSONObject().put("state", "latest").put("version", info.version))
            } finally { busy = false }
        }.start()
    }

    /** Daily automatic check (if switched on); called when the app opens. */
    fun autoCheckIfDue() { if (autoCheck() && System.currentTimeMillis() - prefs.getLong("lastCheck", 0) > 24L * 3600 * 1000) checkUpdate() }

    /** Downloads, verifies and installs the update found by checkUpdate(). */
    @JavascriptInterface fun installUpdate() {
        val info = latest ?: return
        if (busy) return
        if (!activity.packageManager.canRequestPackageInstalls()) {
            emit(JSONObject().put("state", "permission"))
            activity.runOnUiThread { activity.startActivity(Intent(android.provider.Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + activity.packageName)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)) }
            return
        }
        busy = true
        Thread {
            try {
                val apk = updater.download(info) { pct -> emit(JSONObject().put("state", "downloading").put("pct", pct)) }
                updater.install(apk); emit(JSONObject().put("state", "installing"))
            } catch (e: Updater.Failure) { emit(JSONObject().put("state", "error").put("reason", e.reason))
            } catch (e: Exception) { emit(JSONObject().put("state", "error").put("reason", "network"))
            } finally { busy = false }
        }.start()
    }

    // ---- indicators (missed calls / SMS / WhatsApp counts; opt-in) ----
    @JavascriptInterface fun indicatorSettings(): String = Indicators.Settings(activity).toJson().toString()
    @JavascriptInterface fun setIndicatorSettings(json: String): Boolean {
        if (json.length > 500) return false
        return try { Indicators.Settings(activity).update(JSONObject(json)); MyManWidget.refreshAll(activity); true } catch (e: Exception) { false }
    }
    /** {personId: {calls, sms, wa}} for people that have something to show. */
    @JavascriptInterface fun indicators(): String {
        val people = StateParser.parse(store.load()).people; val o = JSONObject()
        Indicators.snapshot(activity, people).forEach { (id, c) -> o.put(id, JSONObject().put("calls", c.calls).put("sms", c.sms).put("wa", c.wa)) }
        return o.toString()
    }
    /** personId -> epoch ms of the last call with them (any kind), for the "not spoken for X days" card. Empty without the call-log permission. */
    @JavascriptInterface fun lastContacts(): String {
        val o = JSONObject(); Indicators.lastContacts(activity, StateParser.parse(SecureStore(activity).load()).people).forEach { (id, t) -> o.put(id, t) }
        return o.toString()
    }
    @JavascriptInterface fun clearIndicators() { Indicators.clear(activity); MyManWidget.refreshAll(activity) }
    /** Which permissions are granted: contacts, callLog, notifications (listener access), install (unknown apps), bluetooth, postNotifications, battery (free to run in the background) and carWatch (the car watcher is running). */
    @JavascriptInterface fun permissions(): String {
        fun granted(p: String) = activity.checkSelfPermission(p) == PackageManager.PERMISSION_GRANTED
        val pm = activity.getSystemService(android.content.Context.POWER_SERVICE) as android.os.PowerManager
        return JSONObject().put("contacts", granted(Manifest.permission.READ_CONTACTS)).put("callLog", Indicators.hasCallLog(activity)).put("messages", Indicators.hasMessageCounts(activity)).put("notifications", Indicators.hasNotificationAccess(activity))
            .put("install", activity.packageManager.canRequestPackageInstalls()).put("bluetooth", btGranted())
            .put("postNotifications", Build.VERSION.SDK_INT < 33 || granted(Manifest.permission.POST_NOTIFICATIONS))
            .put("location", granted(Manifest.permission.ACCESS_COARSE_LOCATION) || granted(Manifest.permission.ACCESS_FINE_LOCATION)).put("battery", pm.isIgnoringBatteryOptimizations(activity.packageName)).put("carWatch", CarWatch.running(activity)).toString()
    }
    @JavascriptInterface fun requestCallLog() { activity.runOnUiThread { activity.requestPermissions(arrayOf(Manifest.permission.READ_CALL_LOG), REQ_CALLLOG) } }
    @JavascriptInterface fun openNotificationAccess() { activity.runOnUiThread { activity.startActivity(Intent(android.provider.Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)) } }
    fun onCallLogResult() { MyManWidget.refreshAll(activity); web.post { web.evaluateJavascript("window.__myManEvent&&window.__myManEvent('permissions',null)", null) } }

    // ---- cars (Bluetooth): the cars themselves live in the saved state; this lists the phone's paired devices and keeps the watcher in step ----
    private fun btGranted() = CarWatch.btGranted(activity)
    /** {granted, devices:[{a,n}]} - the paired Bluetooth devices to link a car to. */
    @JavascriptInterface fun pairedDevices(): String {
        val devices = JSONArray()
        if (btGranted()) try {
            @Suppress("DEPRECATION") val adapter = android.bluetooth.BluetoothAdapter.getDefaultAdapter()
            adapter?.bondedDevices?.take(50)?.forEach { devices.put(JSONObject().put("a", it.address).put("n", it.name.orEmpty().filter { c -> !c.isISOControl() }.take(40))) }
        } catch (e: SecurityException) { }
        return JSONObject().put("granted", btGranted()).put("devices", devices).toString()
    }

    // ---- permissions: one place that asks for, and sends the person to change, every permission ----
    /** Runtime permissions the web UI may ask for, by short name. Anything else is refused. */
    private fun runtimePerm(name: String): List<String>? = when (name) {
        "contacts" -> listOf(Manifest.permission.READ_CONTACTS)
        "callLog" -> listOf(Manifest.permission.READ_CALL_LOG)
        "bluetooth" -> if (Build.VERSION.SDK_INT >= 31) listOf(Manifest.permission.BLUETOOTH_CONNECT) else emptyList()
        "notifications" -> if (Build.VERSION.SDK_INT >= 33) listOf(Manifest.permission.POST_NOTIFICATIONS) else emptyList()
        "location" -> listOf(Manifest.permission.ACCESS_COARSE_LOCATION, Manifest.permission.ACCESS_FINE_LOCATION)
        else -> null
    }
    /** Shows the system dialog; after "don't ask again" Android shows nothing, so the screen also offers the app's settings page. */
    @JavascriptInterface fun requestPermission(name: String): Boolean {
        val list = runtimePerm(name) ?: return false
        if (list.isNotEmpty()) activity.runOnUiThread { activity.requestPermissions(list.toTypedArray(), REQ_PERM) }
        return true
    }
    private fun open(intent: Intent): Boolean = try { activity.startActivity(intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); true } catch (e: Exception) { false }
    private fun appUri() = Uri.parse("package:" + activity.packageName)
    /** The system page of this app (Permissions, Notifications, Battery...): where any permission can be changed. */
    @JavascriptInterface fun openAppSettings(): Boolean = open(Intent(android.provider.Settings.ACTION_APPLICATION_DETAILS_SETTINGS, appUri()))
    @JavascriptInterface fun openInstallSettings(): Boolean = open(Intent(android.provider.Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, appUri()))
    @JavascriptInterface fun openBatterySettings(): Boolean = open(Intent(android.provider.Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS))
    @JavascriptInterface fun openNotificationSettings(): Boolean = open(Intent(android.provider.Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(android.provider.Settings.EXTRA_APP_PACKAGE, activity.packageName))

    // ---- app lock (the phone's own unlock) ----
    /** {available: the phone has a secure screen lock, enabled}. */
    @JavascriptInterface fun lockStatus(): String = JSONObject().put("available", activity.lock.deviceSecure).put("enabled", activity.lock.enabled).toString()
    /** Turning it ON first proves the person can unlock (system confirm screen); turning it OFF is immediate. */
    @JavascriptInterface fun setLock(on: Boolean): Boolean {
        if (!on) { activity.lock.enabled = false; return true }
        if (!activity.lock.deviceSecure) return false
        activity.runOnUiThread { activity.lock.ask(MainActivity.REQ_LOCK_ENABLE) }; return true
    }
    fun onLockResult(ok: Boolean) { if (ok) { activity.lock.enabled = true; activity.lock.onUnlocked() }; web.post { web.evaluateJavascript("window.__myManEvent&&window.__myManEvent('permissions',null)", null) } }

    // ---- widget manager ----
    private fun widgetIds(): List<Int> = MyManWidget.allIds(activity).sorted()

    /** The widgets currently on the home screen with their look: [{id,theme,size,pinned,title,mode}]. */
    @JavascriptInterface fun widgets(): String {
        val prefs = WidgetPrefs(activity); val arr = JSONArray()
        widgetIds().forEach { id -> val c = prefs.config(id)
            arr.put(JSONObject().put("id", id).put("theme", c.theme).put("size", c.size).put("pinned", c.pinned).put("title", c.title).put("mode", c.mode).put("color", c.color).put("picture", WidgetImages.has(activity, id))) }
        return arr.toString()
    }

    private var pickFor = -1
    /** Opens the system picture chooser (no storage permission: the system hands us just the one picture). */
    @JavascriptInterface fun pickWidgetPicture(id: Int): Boolean {
        if (id !in widgetIds()) return false
        pickFor = id
        activity.runOnUiThread { try { @Suppress("DEPRECATION") activity.startActivityForResult(Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("image/*"), MainActivity.REQ_PICTURE) } catch (e: Exception) { pickFor = -1 } }
        return true
    }
    @JavascriptInterface fun removeWidgetPicture(id: Int): Boolean { if (id !in widgetIds()) return false; WidgetImages.delete(activity, id); MyManWidget.refresh(activity, id); return true }
    fun onPictureChosen(uri: Uri?) {
        val id = pickFor; pickFor = -1
        if (uri == null || id !in widgetIds()) return
        Thread { val ok = WidgetImages.import(activity, id, uri); if (ok) MyManWidget.refresh(activity, id)
            web.post { web.evaluateJavascript("window.__myManEvent&&window.__myManEvent('widgets'," + ok + ")", null) } }.start()
    }

    /** Saves one widget's look. Only ids of existing widgets are accepted; every field is validated by WidgetStyle.sanitize. */
    @JavascriptInterface fun saveWidget(id: Int, json: String): Boolean {
        if (json.length > 2_000 || id !in widgetIds()) return false
        return WidgetPinning.applyConfig(activity, id, json)
    }

    // ---- backup to a file (the system file picker lists Google Drive when it is installed; MyMan has no Google account or network code of its own) ----
    private var pendingBackup: String? = null
    /** Opens "save as" with the encrypted backup text. Only text that looks like a MyMan backup is accepted. */
    @JavascriptInterface fun saveBackupFile(text: String): Boolean {
        if (!BackupFileLogic.validText(text)) return false
        pendingBackup = text
        val name = BackupFileLogic.fileName(java.time.LocalDate.now().toString())
        activity.runOnUiThread { try { @Suppress("DEPRECATION") activity.startActivityForResult(Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("application/octet-stream").putExtra(Intent.EXTRA_TITLE, name), MainActivity.REQ_BACKUP_SAVE) } catch (e: Exception) { pendingBackup = null } }
        return true
    }
    @JavascriptInterface fun pickBackupFile(): Boolean {
        activity.runOnUiThread { try { @Suppress("DEPRECATION") activity.startActivityForResult(Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"), MainActivity.REQ_BACKUP_OPEN) } catch (e: Exception) { } }
        return true
    }
    fun onBackupSaved(uri: Uri?) {
        val text = pendingBackup; pendingBackup = null
        if (uri == null || text == null) return
        Thread {
            val ok = try { activity.contentResolver.openOutputStream(uri, "wt")?.use { it.write(text.toByteArray(Charsets.US_ASCII)) } != null } catch (e: Exception) { false }
            web.post { web.evaluateJavascript("window.__myManEvent&&window.__myManEvent('backupSaved'," + ok + ")", null) }
        }.start()
    }
    private fun readCapped(input: java.io.InputStream, max: Int): ByteArray {
        val out = java.io.ByteArrayOutputStream(); val buf = ByteArray(8192)
        while (out.size() <= max) { val n = input.read(buf); if (n <= 0) break; out.write(buf, 0, n) }
        return out.toByteArray()
    }
    fun onBackupPicked(uri: Uri?) {
        if (uri == null) return
        Thread {
            val text = try { activity.contentResolver.openInputStream(uri)?.use { readCapped(it, BackupFileLogic.MAX_BYTES + 1) }?.toString(Charsets.US_ASCII)?.trim() } catch (e: Exception) { null }
            val ok = text != null && BackupFileLogic.validText(text)
            web.post { web.evaluateJavascript("window.__myManEvent&&window.__myManEvent('backupFile'," + (if (ok) JSONObject.quote(text) else "null") + ")", null) }
        }.start()
    }

    @JavascriptInterface fun canPinWidget(): Boolean = android.appwidget.AppWidgetManager.getInstance(activity).isRequestPinAppWidgetSupported
    /**
     * Asks the launcher to add another widget (the person confirms in the system dialog) and remembers the look chosen in the app for it.
     * Returns "requested", "unsupported" or "error"; the page then watches widgetCount() and the 'widgetPinned' event.
     */
    @JavascriptInterface fun pinWidget(kind: String, cfgJson: String): String {
        if (!PinLogic.isKind(kind)) return "error"
        var result = "error"; val latch = java.util.concurrent.CountDownLatch(1)
        activity.runOnUiThread { try { result = WidgetPinning.request(activity, kind, cfgJson) } finally { latch.countDown() } }
        latch.await(3, java.util.concurrent.TimeUnit.SECONDS); return result
    }
    /** How many MyMan widgets (of any kind) are on the home screen now. */
    @JavascriptInterface fun widgetCount(): Int = WidgetPinning.totalCount(activity)
    /** Where this launch wants to go ("widgets", "add", ""): set by the launcher shortcuts; returned once. */
    @JavascriptInterface fun launchRoute(): String { val v = activity.pendingRoute; activity.pendingRoute = ""; return v }
    /** Tells the page something happened (name + a JSON value). */
    fun emitEvent(name: String, valueJson: String) { web.post { web.evaluateJavascript("window.__myManEvent&&window.__myManEvent(" + JSONObject.quote(name) + "," + valueJson + ")", null) } }
    /** Back button: the page closes its top sheet or goes to the People screen; true = handled. */
    fun askBack(onResult: (Boolean) -> Unit) { web.post { web.evaluateJavascript("window.__myManBack?window.__myManBack():false") { onResult(it == "true") } } }
    /** The widget this launch is configuring (-1 = none); returned once. */
    @JavascriptInterface fun pendingWidget(): Int { val v = activity.pendingWidget; activity.pendingWidget = -1; return v }

    @JavascriptInterface fun hasContacts(): Boolean =
        activity.checkSelfPermission(Manifest.permission.READ_CONTACTS) == PackageManager.PERMISSION_GRANTED

    /** Asks for the contacts permission (only when the person taps "add from contacts"); the answer arrives as window.__myManEvent('contacts', granted). */
    @JavascriptInterface fun requestContacts() {
        activity.runOnUiThread { activity.requestPermissions(arrayOf(Manifest.permission.READ_CONTACTS), REQ_CONTACTS) }
    }

    /** The widget may have changed the state while the app was in the background: tell the page to re-read it. */
    fun onResume() { web.post { web.evaluateJavascript("window.__myManEvent&&window.__myManEvent('resume',true)", null) } }

    fun onPermissionResult(granted: Boolean) {
        web.post { web.evaluateJavascript("window.__myManEvent&&window.__myManEvent('contacts',$granted)", null) }
    }

    /** [{key,name,phones[],emails[]}] for contacts whose name contains the query (max 30). */
    @JavascriptInterface fun searchContacts(query: String): String {
        val out = JSONArray()
        if (!hasContacts()) return out.toString()
        val q = query.trim().take(60)
        val r = activity.contentResolver
        r.query(
            ContactsContract.Contacts.CONTENT_URI,
            arrayOf(ContactsContract.Contacts._ID, ContactsContract.Contacts.LOOKUP_KEY, ContactsContract.Contacts.DISPLAY_NAME_PRIMARY),
            "${ContactsContract.Contacts.DISPLAY_NAME_PRIMARY} LIKE ?", arrayOf("%$q%"),
            "${ContactsContract.Contacts.DISPLAY_NAME_PRIMARY} COLLATE LOCALIZED ASC"
        )?.use { c ->
            while (c.moveToNext() && out.length() < MAX_RESULTS) {
                val id = c.getLong(0)
                out.put(JSONObject().put("key", c.getString(1) ?: "").put("name", c.getString(2) ?: "")
                    .put("phones", column(ContactsContract.CommonDataKinds.Phone.CONTENT_URI, ContactsContract.CommonDataKinds.Phone.CONTACT_ID, ContactsContract.CommonDataKinds.Phone.NUMBER, id))
                    .put("emails", column(ContactsContract.CommonDataKinds.Email.CONTENT_URI, ContactsContract.CommonDataKinds.Email.CONTACT_ID, ContactsContract.CommonDataKinds.Email.ADDRESS, id)))
            }
        }
        return out.toString()
    }

    private fun column(uri: Uri, idCol: String, valueCol: String, id: Long): JSONArray {
        val arr = JSONArray()
        activity.contentResolver.query(uri, arrayOf(valueCol), "$idCol = ?", arrayOf(id.toString()), null)?.use { c ->
            while (c.moveToNext() && arr.length() < 5) c.getString(0)?.let { arr.put(it) }
        }
        return arr
    }

    /** Small contact photo as a data URI, or "" when the contact has none. */
    @JavascriptInterface fun contactPhoto(lookupKey: String): String {
        if (!hasContacts() || lookupKey.isEmpty() || lookupKey.length > 200) return ""
        val uri = Uri.withAppendedPath(ContactsContract.Contacts.CONTENT_LOOKUP_URI, Uri.encode(lookupKey))
        val thumb = activity.contentResolver.query(uri, arrayOf(ContactsContract.Contacts.PHOTO_THUMBNAIL_URI), null, null, null)?.use { c ->
            if (c.moveToFirst()) c.getString(0) else null
        } ?: return ""
        return try {
            val bytes = activity.contentResolver.openInputStream(Uri.parse(thumb))?.use { it.readBytes() } ?: return ""
            if (bytes.size > MAX_PHOTO) "" else "data:image/jpeg;base64," + Base64.encodeToString(bytes, Base64.NO_WRAP)
        } catch (e: Exception) { "" }
    }

    companion object {
        const val REQ_CONTACTS = 7
        const val REQ_CALLLOG = 8
        const val REQ_PERM = 9
        private const val MAX_STATE = 2_000_000
        private const val MAX_SHARE = 400_000
        private const val MAX_RESULTS = 30
        private const val MAX_PHOTO = 150_000
    }
}
