package com.ohadsam.myman

import android.content.Context
import android.content.Intent
import android.content.pm.ShortcutInfo
import android.content.pm.ShortcutManager
import android.graphics.drawable.Icon

/** Long-press the MyMan icon on the home screen: one shortcut per favourite (up to four) that runs the person's default action at once. */
object QuickDial {
    fun sync(ctx: Context) {
        try {
            val sm = ctx.getSystemService(ShortcutManager::class.java) ?: return
            val people = QuickDialLogic.pick(StateParser.parse(SecureStore(ctx).load()).people)
            val shortcuts = people.map { p ->
                val intent = Intent(ctx, ActionActivity::class.java).setAction(Intent.ACTION_VIEW).putExtra(ActionActivity.EXTRA_OP, "run").putExtra(ActionActivity.EXTRA_ID, p.id)
                ShortcutInfo.Builder(ctx, "dial-" + p.id).setShortLabel(p.name.take(20)).setLongLabel(ctx.getString(R.string.shortcut_long, p.name + " - " + ActionLabels.label(ctx, p.action)))
                    .apply { AvatarBitmaps.forPerson(ctx, p)?.let { setIcon(Icon.createWithBitmap(it)) } }.setIntent(intent).build()
            }
            sm.dynamicShortcuts = shortcuts
        } catch (e: Exception) { /* shortcuts are a convenience: never break saving */ }
    }
}
