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
    fun forget(id: Int) = sp.edit().remove("mode$id").remove("sel$id").remove("col$id").apply()

    companion object { const val MODE_TABS = "tabs"; const val MODE_FOLDERS = "folders" }
}
