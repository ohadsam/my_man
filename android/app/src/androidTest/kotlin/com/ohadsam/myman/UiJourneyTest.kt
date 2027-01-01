package com.ohadsam.myman

import android.appwidget.AppWidgetManager
import android.content.Context
import android.content.Intent
import android.content.pm.ShortcutManager
import android.view.View
import android.view.ViewGroup
import android.webkit.WebView
import androidx.test.core.app.ActivityScenario
import androidx.test.ext.junit.runners.AndroidJUnit4
import androidx.test.platform.app.InstrumentationRegistry
import androidx.test.uiautomator.UiDevice
import java.util.concurrent.CountDownLatch
import java.util.concurrent.TimeUnit
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

/**
 * Runs on a real emulator in CI (.github/workflows/ui-tests.yml): the installed app, its real WebView and the launcher-facing parts.
 * Screenshots are taken with screencap into /sdcard/Download/myman-journey; the workflow pulls them and uploads the "ui-screenshots" artifact.
 */
@RunWith(AndroidJUnit4::class)
class UiJourneyTest {
    private val inst = InstrumentationRegistry.getInstrumentation()
    private val ctx: Context = inst.targetContext
    private val device = UiDevice.getInstance(inst)

    private fun webOf(a: MainActivity): WebView {
        fun find(v: View): WebView? = if (v is WebView) v else if (v is ViewGroup) (0 until v.childCount).firstNotNullOfOrNull { find(v.getChildAt(it)) } else null
        return requireNotNull(find(a.window.decorView)) { "no WebView in the activity" }
    }
    /** Runs a JavaScript expression in the page and returns its JSON result (waits for the answer). */
    private fun js(a: MainActivity, code: String): String {
        var out = ""; val latch = CountDownLatch(1)
        a.runOnUiThread { webOf(a).evaluateJavascript(code) { out = it ?: ""; latch.countDown() } }
        assertTrue("page did not answer: $code", latch.await(10, TimeUnit.SECONDS)); return out
    }
    private fun waitFor(a: MainActivity, cond: String, what: String) {
        val end = System.currentTimeMillis() + 20_000
        while (System.currentTimeMillis() < end) { if (js(a, "(function(){try{return !!($cond)}catch(e){return false}})()") == "true") return; Thread.sleep(250) }
        throw AssertionError("timed out waiting for: $what")
    }
    private fun shot(name: String) {
        device.executeShellCommand("mkdir -p /sdcard/Download/myman-journey")
        device.executeShellCommand("screencap -p /sdcard/Download/myman-journey/$name.png")      // as the shell user, so the file can be pulled after the app is uninstalled
    }
    private fun launch(route: String? = null): ActivityScenario<MainActivity> {
        val i = Intent(ctx, MainActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK); if (route != null) i.putExtra(MainActivity.EXTRA_ROUTE, route)
        return ActivityScenario.launch(i)
    }

    @Test fun everyWidgetKindIsOfferedToTheLauncher() {
        val names = AppWidgetManager.getInstance(ctx).installedProviders.filter { it.provider.packageName == ctx.packageName }.map { it.provider.className.substringAfterLast('.') }
        listOf("MyManWidget", "MyManWidgetSmall", "MyManWidgetWide", "PersonWidget", "StackWidget", "MissedWidget", "EmergencyWidget").forEach { assertTrue("$it is registered (have $names)", names.any { n -> n.startsWith(it) }) }
    }

    @Test fun longPressShortcutsExist() {
        val ids = ctx.getSystemService(ShortcutManager::class.java).manifestShortcuts.map { it.id }
        listOf("widgets", "add", "driving").forEach { assertTrue("shortcut $it (have $ids)", it in ids) }
    }

    @Test fun appOpensOnPeopleWithTheBottomBar() {
        launch().use { s -> s.onActivity { } ; val a = current(s)
            waitFor(a, "document.querySelector('.bottomnav') && document.querySelector('#screen')", "the app shell")
            assertEquals("\"people\"", js(a, "document.querySelector('#screen').dataset.route")); shot("01-people") }
    }

    @Test fun widgetShortcutOpensTheWidgetsScreenWithPreviews() {
        launch("widgets").use { s -> val a = current(s)
            waitFor(a, "document.querySelector('#screen[data-route=widgets] .pv-stage .wprev2')", "the widgets screen with a live preview")
            assertEquals("7", js(a, "document.querySelectorAll('.wizard .kind').length"))
            js(a, "document.querySelectorAll('.wizard .kind')[4].click()"); waitFor(a, "document.querySelector('.pv-stage .wprev2')", "preview after choosing another kind"); shot("02-widgets") }
    }

    @Test fun addShortcutOpensTheAddPersonSheet() {
        launch("add").use { s -> val a = current(s); waitFor(a, "document.querySelector('dialog[open]')", "the add-person sheet"); shot("03-add") }
    }

    @Test fun everyScreenOpensFromTheBottomBarAndSearchWorks() {
        launch().use { s -> val a = current(s); waitFor(a, "document.querySelector('.bottomnav')", "the app shell")
            js(a, "localStorage.setItem('myman.welcome','1'); document.querySelectorAll('dialog[open]').forEach(function(d){d.close()})")   // a fresh install shows the first-run welcome sheet
            for (r in listOf("widgets", "settings", "people")) { js(a, "document.querySelector('.nav-item[data-route=$r]').click()"); waitFor(a, "document.querySelector('#screen[data-route=$r]')", "screen $r"); shot("04-$r") }
            js(a, "document.querySelector('.appbar-btn').click()"); waitFor(a, "document.querySelector('dialog[open] input[type=search]')", "the search sheet"); shot("05-search")
            assertEquals("true", js(a, "window.__myManBack()")); waitFor(a, "!document.querySelector('dialog[open] input[type=search]')", "back closes the search sheet") }
    }

    private fun current(s: ActivityScenario<MainActivity>): MainActivity { var a: MainActivity? = null; s.onActivity { a = it }; return requireNotNull(a) }
}
