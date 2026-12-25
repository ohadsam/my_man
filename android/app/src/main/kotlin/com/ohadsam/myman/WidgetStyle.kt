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

    data class Config(val theme: String, val size: String, val pinned: String, val title: String, val mode: String)
    val DEFAULT = Config("auto", SIZE_COMFORTABLE, "", "", WidgetPrefs.MODE_TABS)

    fun theme(id: String): Theme = THEMES.firstOrNull { it.id == id } ?: THEMES[0]

    /** Never trusts its input: unknown values fall back to the defaults, the title is stripped of control characters and capped. */
    fun sanitize(theme: String?, size: String?, pinned: String?, title: String?, mode: String?, groupIds: Set<String>): Config = Config(
        theme = if (theme in THEME_IDS) theme!! else DEFAULT.theme,
        size = if (size == SIZE_COMPACT) SIZE_COMPACT else SIZE_COMFORTABLE,
        pinned = if (pinned != null && pinned in groupIds) pinned else "",
        title = (title ?: "").filter { !it.isISOControl() }.trim().take(MAX_TITLE),
        mode = if (mode == WidgetPrefs.MODE_FOLDERS) WidgetPrefs.MODE_FOLDERS else WidgetPrefs.MODE_TABS,
    )
}
