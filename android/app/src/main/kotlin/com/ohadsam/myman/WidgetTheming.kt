package com.ohadsam.myman

import android.content.Context

/** Android side of WidgetStyle: resolves a theme to concrete colours and drawables. */
class WidgetTheming(ctx: Context, themeId: String, color: String = "", hasPicture: Boolean = false) {
    private val t = WidgetStyle.theme(themeId)
    /** An own colour or a background picture replaces the theme's colours with ones that stay readable on it. */
    private val own: WidgetStyle.Look? = if (hasPicture) WidgetStyle.PICTURE_LOOK else color.takeIf { it.isNotEmpty() }?.let { WidgetStyle.lookFor(it) }
    val ink: Int = own?.ink ?: t.ink ?: ctx.getColor(R.color.widget_ink)
    val muted: Int = own?.muted ?: t.muted ?: ctx.getColor(R.color.widget_muted)
    val accent: Int = own?.accent ?: t.accent ?: ctx.getColor(R.color.widget_accent)
    val background: Int = when (t.id) {
        "light" -> R.drawable.widget_bg_light; "dark" -> R.drawable.widget_bg_dark; "sunset" -> R.drawable.widget_bg_sunset
        "ocean" -> R.drawable.widget_bg_ocean; "forest" -> R.drawable.widget_bg_forest; "glass" -> R.drawable.widget_bg_glass
        else -> R.drawable.widget_bg
    }
    private val tabs: String = own?.let { if (it.dark) "dark" else "light" } ?: t.tabs
    val tabOn: Int = when (tabs) { "light" -> R.drawable.tab_on_light; "dark" -> R.drawable.tab_on_dark; else -> R.drawable.tab_on }
    val tabOff: Int = when (tabs) { "light" -> R.drawable.tab_off_light; "dark" -> R.drawable.tab_off_dark; else -> R.drawable.tab_off }
    /** On gradient/dark themes the active tab is white text; on light/auto themes it uses the group colour. */
    val tabTextIsGroupColour: Boolean = own?.let { !it.dark } ?: (t.tabs != "dark" || t.id == "dark")
}
