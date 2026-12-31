package com.ohadsam.myman

import org.json.JSONObject

data class UpdateInfo(val version: String, val apkUrl: String, val shaUrl: String)

/** Pure parts of the updater (JVM-testable): version comparison, reading the GitHub release JSON, reading the .sha256 file. */
object UpdateLogic {
    const val ALLOWED_PREFIX = "https://github.com/ohadsam/my_man/releases/download/"
    private val VER = Regex("""v?(\d{1,4})\.(\d{1,4})\.(\d{1,4})""")

    fun parseVersion(s: String): List<Int>? = VER.find(s)?.destructured?.toList()?.map { it.toInt() }

    fun isNewer(remote: String, local: String): Boolean {
        val r = parseVersion(remote) ?: return false; val l = parseVersion(local) ?: return false
        for (i in 0 until 3) if (r[i] != l[i]) return r[i] > l[i]
        return false
    }

    /** Accepts only assets served from this app's own GitHub releases. */
    fun parseRelease(json: String, apkName: String = "myman.apk"): UpdateInfo? = try {
        val root = JSONObject(json)
        val version = parseVersion(root.optString("name"))?.joinToString(".")
        val assets = root.optJSONArray("assets")
        var apk = ""; var sha = ""
        if (assets != null) for (i in 0 until assets.length()) {
            val a = assets.optJSONObject(i) ?: continue
            val url = a.optString("browser_download_url")
            if (!url.startsWith(ALLOWED_PREFIX)) continue
            when (a.optString("name")) { apkName -> apk = url; "$apkName.sha256" -> sha = url }
        }
        if (version == null || apk.isEmpty() || sha.isEmpty()) null else UpdateInfo(version, apk, sha)
    } catch (e: Exception) { null }

    /** First 64-hex token of a `sha256sum` file, lower-cased. */
    fun parseSha(text: String): String? = Regex("""\b([0-9a-fA-F]{64})\b""").find(text)?.groupValues?.get(1)?.lowercase()
}
