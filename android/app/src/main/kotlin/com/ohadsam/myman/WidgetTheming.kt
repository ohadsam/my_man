package com.ohadsam.myman

import android.content.Context

/** Android side of WidgetStyle: resolves a theme to concrete colours and drawables. */
class WidgetTheming(ctx: Context, themeId: String) {
    private val t = WidgetStyle.theme(themeId)
    val ink: Int = t.ink ?: ctx.getColor(R.color.widget_ink)
    val muted: Int = t.muted ?: ctx.getColor(R.color.widget_muted)
    val accent: Int = t.accent ?: ctx.getColor(R.color.widget_accent)
    val background: Int = when (t.id) {
        "light" -> R.drawable.widget_bg_light; "dark" -> R.drawable.widget_bg_dark; "sunset" -> R.drawable.widget_bg_sunset
        "ocean" -> R.drawable.widget_bg_ocean; "forest" -> R.drawable.widget_bg_forest; "glass" -> R.drawable.widget_bg_glass
        else -> R.drawable.widget_bg
    }
    val tabOn: Int = when (t.tabs) { "light" -> R.drawable.tab_on_light; "dark" -> R.drawable.tab_on_dark; else -> R.drawable.tab_on }
    val tabOff: Int = when (t.tabs) { "light" -> R.drawable.tab_off_light; "dark" -> R.drawable.tab_off_dark; else -> R.drawable.tab_off }
    /** On gradient/dark themes the active tab is white text; on light/auto themes it uses the group colour. */
    val tabTextIsGroupColour: Boolean = t.tabs != "dark" || t.id == "dark"
}
