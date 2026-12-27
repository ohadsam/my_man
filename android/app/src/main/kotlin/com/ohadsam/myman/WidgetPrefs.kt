package com.ohadsam.myman

import android.content.Context

/** Per-widget view settings (not sensitive): mode, selected tab, collapsed folders. */
class WidgetPrefs(context: Context) {
    private val sp = context.getSharedPreferences("widgets", Context.MODE_PRIVATE)

    fun mode(id: Int): String = sp.getString("mode$id", MODE_TABS) ?: MODE_TABS
    fun setMode(id: Int, mode: String) = sp.edit().putString("mode$id", mode).apply()
    fun selected(id: Int): Int = sp.getInt("sel$id", 0)
    fun setSelected(id: Int, index: Int) = sp.edit().putInt("sel$id", index).apply()
    fun collapsed(id: Int): Set<String> = sp.getStringSet("col$id", emptySet()) ?: emptySet()
    fun toggleCollapsed(id: Int, groupId: String) {
        val now = collapsed(id).toMutableSet(); if (!now.add(groupId)) now.remove(groupId)
        sp.edit().putStringSet("col$id", now).apply()
    }
    fun theme(id: Int): String = sp.getString("theme$id", WidgetStyle.DEFAULT.theme) ?: WidgetStyle.DEFAULT.theme
    fun size(id: Int): String = sp.getString("size$id", WidgetStyle.DEFAULT.size) ?: WidgetStyle.DEFAULT.size
    fun pinned(id: Int): String = sp.getString("pin$id", "") ?: ""
    fun title(id: Int): String = sp.getString("title$id", "") ?: ""
    fun color(id: Int): String = WidgetStyle.normColor(sp.getString("color$id", ""))
    fun has(id: Int): Boolean = sp.contains("theme$id")
    fun config(id: Int) = WidgetStyle.Config(theme(id), size(id), pinned(id), title(id), mode(id), color(id))
    fun setConfig(id: Int, c: WidgetStyle.Config) = sp.edit().putString("theme$id", c.theme).putString("size$id", c.size).putString("pin$id", c.pinned)
        .putString("title$id", c.title).putString("mode$id", c.mode).putString("color$id", c.color).apply()
    fun forget(id: Int) = sp.edit().remove("mode$id").remove("sel$id").remove("col$id").remove("theme$id").remove("size$id").remove("pin$id").remove("title$id").remove("color$id").apply()

    companion object { const val MODE_TABS = "tabs"; const val MODE_FOLDERS = "folders" }
}
