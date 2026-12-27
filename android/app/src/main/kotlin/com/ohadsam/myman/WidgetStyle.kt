package com.ohadsam.myman

/** Pure (JVM-testable) description of a widget's look and the rules for accepting a configuration. Mirrors web/js/widgetThemes.js. */
object WidgetStyle {
    /** Colours are ARGB ints; null = follow the phone's day/night resources ("auto"). */
    data class Theme(val id: String, val ink: Int?, val muted: Int?, val accent: Int?, val tabs: String)

    val THEMES = listOf(
        Theme("auto", null, null, null, "auto"),
        Theme("light", 0xFF1B1F3B.toInt(), 0xFF565A78.toInt(), 0xFFC8412F.toInt(), "light"),
        Theme("dark", 0xFFF2F3FA.toInt(), 0xFFB5B9D6.toInt(), 0xFFFF8573.toInt(), "dark"),
        Theme("sunset", 0xFFFFFFFF.toInt(), 0xFFFFE9E0.toInt(), 0xFFFFFFFF.toInt(), "dark"),
        Theme("ocean", 0xFFFFFFFF.toInt(), 0xFFE3F6FA.toInt(), 0xFFFFFFFF.toInt(), "dark"),
        Theme("forest", 0xFFF1FBF4.toInt(), 0xFFBFE3CC.toInt(), 0xFFFFD166.toInt(), "dark"),
        Theme("glass", 0xFFFFFFFF.toInt(), 0xFFE0E3F5.toInt(), 0xFFFF8573.toInt(), "dark"),
    )
    val THEME_IDS = THEMES.map { it.id }
    const val SIZE_COMFORTABLE = "comfortable"; const val SIZE_COMPACT = "compact"
    const val MAX_TITLE = 20

    /** [color] = "#RRGGBB" for an own background colour (overrides the theme's background), or "". */
    data class Config(val theme: String, val size: String, val pinned: String, val title: String, val mode: String, val color: String = "")
    val DEFAULT = Config("auto", SIZE_COMFORTABLE, "", "", WidgetPrefs.MODE_TABS)
    /** The first look of a freshly added widget, by the provider it came from: the small and wide widgets start compact, in folders (one list, no tab row). */
    fun defaultsFor(kind: String): Config = when (kind) { KIND_SMALL, KIND_WIDE -> Config("auto", SIZE_COMPACT, "", "", WidgetPrefs.MODE_FOLDERS); else -> DEFAULT }
    const val KIND_LARGE = "large"; const val KIND_SMALL = "small"; const val KIND_WIDE = "wide"
    val KINDS = listOf(KIND_LARGE, KIND_SMALL, KIND_WIDE)

    fun theme(id: String): Theme = THEMES.firstOrNull { it.id == id } ?: THEMES[0]

    /** Never trusts its input: unknown values fall back to the defaults, the title is stripped of control characters and capped. */
    fun sanitize(theme: String?, size: String?, pinned: String?, title: String?, mode: String?, groupIds: Set<String>, color: String? = null): Config = Config(
        theme = if (theme in THEME_IDS) theme!! else DEFAULT.theme,
        size = if (size == SIZE_COMPACT) SIZE_COMPACT else SIZE_COMFORTABLE,
        pinned = if (pinned != null && pinned in groupIds) pinned else "",
        title = (title ?: "").filter { !it.isISOControl() }.trim().take(MAX_TITLE),
        mode = if (mode == WidgetPrefs.MODE_FOLDERS) WidgetPrefs.MODE_FOLDERS else WidgetPrefs.MODE_TABS,
        color = normColor(color),
    )

    private val HEX = Regex("^#[0-9A-Fa-f]{6}$")
    /** "#RRGGBB" upper-cased, or "" when it is not exactly that. Mirrors normColor in web/js/widgetThemes.js. */
    fun normColor(c: String?): String = c?.trim()?.takeIf { HEX.matches(it) }?.uppercase() ?: ""

    /** Colours that stay readable on an own background: dark text on a light colour, light text on a dark one (threshold 0.6 on 0.299R+0.587G+0.114B). Mirrors customLook in widgetThemes.js. */
    data class Look(val dark: Boolean, val ink: Int, val muted: Int, val accent: Int)
    fun lookFor(hex: String): Look {
        val v = hex.removePrefix("#").toInt(16); val r = (v shr 16) and 255; val g = (v shr 8) and 255; val b = v and 255
        val light = (0.299 * r + 0.587 * g + 0.114 * b) / 255.0 > 0.6
        return if (light) Look(false, 0xFF1B1F3B.toInt(), 0xFF565A78.toInt(), 0xFFC8412F.toInt()) else Look(true, 0xFFFFFFFF.toInt(), 0xFFE3E6F5.toInt(), 0xFFFFFFFF.toInt())
    }
    /** On a background picture the text is always light (the picture is darkened for it). */
    val PICTURE_LOOK = Look(true, 0xFFFFFFFF.toInt(), 0xFFE3E6F5.toInt(), 0xFFFFFFFF.toInt())
}
