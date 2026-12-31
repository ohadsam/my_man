package com.ohadsam.myman

import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.content.pm.PackageInstaller
import java.io.File
import java.net.HttpURLConnection
import java.net.URL
import java.security.MessageDigest

/**
 * Update check + download + install, all from this app's own GitHub releases. Runs only on request (or the optional daily check).
 * The download is verified against the published SHA-256 and installed by the system installer, which only accepts an APK signed with the same key.
 */
class Updater(private val ctx: Context) {
    class Failure(val reason: String) : Exception(reason)

    fun installedVersion(): String = ctx.packageManager.getPackageInfo(ctx.packageName, 0).versionName ?: "0.0.0"

    /** Latest release info, or null when it cannot be read. */
    fun fetchLatest(): UpdateInfo? = try {
        UpdateLogic.parseRelease(get("https://api.github.com/repos/ohadsam/my_man/releases/latest", 200_000).toString(Charsets.UTF_8), if (Indicators.hasMessageCounts(ctx)) "myman-full.apk" else "myman.apk")
    } catch (e: Exception) { null }

    fun download(info: UpdateInfo, onProgress: (Int) -> Unit): File {
        val expected = UpdateLogic.parseSha(get(info.shaUrl, 4_000).toString(Charsets.UTF_8)) ?: throw Failure("sha")
        val dir = File(ctx.cacheDir, "updates").apply { mkdirs() }
        val out = File(dir, "myman.apk")
        val digest = MessageDigest.getInstance("SHA-256")
        val c = open(info.apkUrl)
        try {
            val total = c.contentLengthLong; var done = 0L; var last = -1
            c.inputStream.use { input -> out.outputStream().use { o ->
                val buf = ByteArray(32 * 1024)
                while (true) {
                    val n = input.read(buf); if (n < 0) break
                    if (done + n > MAX_APK) throw Failure("size")
                    digest.update(buf, 0, n); o.write(buf, 0, n); done += n
                    if (total > 0) { val pct = (done * 100 / total).toInt(); if (pct != last) { last = pct; onProgress(pct) } }
                }
            } }
        } finally { c.disconnect() }
        val actual = digest.digest().joinToString("") { "%02x".format(it) }
        if (actual != expected) { out.delete(); throw Failure("sha") }
        return out
    }

    /** Hands the verified APK to the system installer (the person confirms; data is kept because the signing key is the same). */
    fun install(apk: File) {
        val installer = ctx.packageManager.packageInstaller
        val session = installer.createSession(PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL))
        installer.openSession(session).use { s ->
            apk.inputStream().use { input -> s.openWrite("myman.apk", 0, apk.length()).use { o -> input.copyTo(o); s.fsync(o) } }
            val cb = PendingIntent.getBroadcast(ctx, session, Intent(ctx, InstallResultReceiver::class.java), PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_MUTABLE)
            s.commit(cb.intentSender)
        }
    }

    private fun open(url: String): HttpURLConnection {
        if (!url.startsWith("https://")) throw Failure("url")
        val c = URL(url).openConnection() as HttpURLConnection
        c.connectTimeout = 10_000; c.readTimeout = 20_000; c.instanceFollowRedirects = true
        c.setRequestProperty("User-Agent", "MyMan-updater"); c.setRequestProperty("Accept", "application/vnd.github+json, application/octet-stream")
        if (c.responseCode != 200) { c.disconnect(); throw Failure("http") }
        return c
    }

    private fun get(url: String, max: Int): ByteArray {
        val c = open(url)
        try {
            c.inputStream.use { input ->
                val out = java.io.ByteArrayOutputStream(); val buf = ByteArray(8 * 1024)
                while (true) { val n = input.read(buf); if (n < 0) break; if (out.size() + n > max) throw Failure("size"); out.write(buf, 0, n) }
                return out.toByteArray()
            }
        } finally { c.disconnect() }
    }

    private companion object { const val MAX_APK = 80L * 1024 * 1024 }
}
