package com.ohadsam.myman

import android.app.Application
import android.appwidget.AppWidgetManager
import android.content.Context
import android.content.Intent
import android.view.View
import android.view.ViewGroup
import android.widget.FrameLayout
import android.widget.TextView
import javax.crypto.KeyGenerator
import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.RuntimeEnvironment
import org.robolectric.Shadows.shadowOf
import org.robolectric.annotation.Config

/**
 * Runs the real widget code on the JVM: every layout inflates, every look/size/mode/pinned combination draws, rows show names, actions,
 * indicators and the right row layout. Cannot prove how it LOOKS on a phone (gradients, spacing) - only that it builds and behaves.
 */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [34])
class WidgetRobolectricTest {
    private lateinit var ctx: Context
    private lateinit var mgr: AppWidgetManager

    private val state = """{"v":1,"groups":[{"id":"fam","name":"משפחה","color":"coral"},{"id":"wrk","name":"עבודה","color":"teal"}],
      "people":[{"id":"p1","name":"משה כהן","group":"fam","action":"whatsapp","avatar":"mum-tote","ring":"neon","phones":["0501234567"]},
                {"id":"p2","name":"Dana","group":"fam","action":"call","avatar":"nope","phones":["0549876543"]},
                {"id":"p3","name":"Boss","group":"wrk","action":"sms","avatar":"mum-tote","phones":["0521112222"],"quiet":true}]}"""

    @Before fun setUp() {
        SecureStore.testKey = KeyGenerator.getInstance("AES").apply { init(256) }.generateKey()
        ctx = RuntimeEnvironment.getApplication() as Application; mgr = AppWidgetManager.getInstance(ctx)
        SecureStore(ctx).save(state)
    }
    @After fun tearDown() { SecureStore.testKey = null }

    private fun apply(rv: android.widget.RemoteViews): View = rv.apply(ctx, FrameLayout(ctx))
    private fun texts(v: View): List<String> = if (v is TextView) listOf(v.text.toString()) else if (v is ViewGroup) (0 until v.childCount).flatMap { texts(v.getChildAt(it)) } else emptyList()
    private fun widget(): Int = shadowOf(mgr).createWidget(MyManWidget::class.java, R.layout.widget)
    private fun drawn(id: Int): View { MyManWidget.update(ctx, mgr, id); return shadowOf(mgr).getViewFor(id) }
    private fun factory(id: Int): android.widget.RemoteViewsService.RemoteViewsFactory {
        val svc = org.robolectric.Robolectric.buildService(WidgetService::class.java).create().get()
        val f = svc.onGetViewFactory(Intent().putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, id)); f.onDataSetChanged(); return f
    }
    private fun rows(id: Int): List<View> { val f = factory(id); return (0 until f.count).map { apply(f.getViewAt(it)) } }

    @Test fun everyLayoutInflates() {
        listOf(R.layout.widget, R.layout.widget_person, R.layout.widget_person_compact, R.layout.widget_group, R.layout.widget_one, R.layout.widget_missed, R.layout.widget_stack, R.layout.widget_stack_item).forEach { assertNotNull(apply(android.widget.RemoteViews(ctx.packageName, it))) }
    }

    @Test fun stackWidgetShowsEveryoneOrOneFolderWithNames() {
        val svc = org.robolectric.Robolectric.buildService(StackService::class.java).create().get()
        fun names(widgetId: Int): List<String> {
            val f = svc.onGetViewFactory(Intent().putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, widgetId)); f.onDataSetChanged()
            return (0 until f.count).flatMap { texts(apply(f.getViewAt(it))) }.filter { it == "משה כהן" || it == "Dana" || it == "Boss" }
        }
        StackWidget.choose(ctx, 5, ""); assertEquals(listOf("משה כהן", "Dana", "Boss"), names(5))
        StackWidget.choose(ctx, 6, "wrk"); assertEquals(listOf("Boss"), names(6))
        val id = shadowOf(mgr).createWidget(StackWidget::class.java, R.layout.widget_stack); StackWidget.draw(ctx, mgr, id)   // the provider itself draws without errors
        assertNotNull(shadowOf(mgr).getViewFor(id))
    }

    @Test fun addingAWidgetAsksTheLauncherAndRemembersTheLookOnce() {
        val before = WidgetPinning.totalCount(ctx)
        assertEquals("unsupported", WidgetPinning.request(ctx, "large", "{}"))                       // a launcher that cannot be asked
        shadowOf(mgr).setRequestPinAppWidgetSupported(true)
        assertEquals("error", WidgetPinning.request(ctx, "nonsense", "{}"))
        assertEquals("requested", WidgetPinning.request(ctx, "wide", "{\"theme\":\"ocean\",\"evil\":1}"))
        assertEquals("", WidgetPinning.takePending(ctx, "large"))                                      // another kind does not get it
        assertEquals("{\"theme\":\"ocean\"}", WidgetPinning.takePending(ctx, "wide"))
        assertEquals("", WidgetPinning.takePending(ctx, "wide"))                                       // applied once
        PinLogic.KINDS.forEach { assertNotNull(it, WidgetPinning.providerFor(it)) }; assertNull(WidgetPinning.providerFor("x"))
        assertEquals("requesting does not add anything by itself", before, WidgetPinning.totalCount(ctx))
    }

    @Test fun everyLookSizeAndModeDraws() {
        for (theme in WidgetStyle.THEME_IDS) for (size in listOf("comfortable", "compact")) for (mode in listOf("tabs", "folders")) for (pin in listOf("", "wrk")) {
            val id = widget(); WidgetPrefs(ctx).setConfig(id, WidgetStyle.Config(theme, size, pin, "Fam", mode))
            val v = drawn(id); assertNotNull("$theme/$size/$mode/$pin", v)
            assertTrue("title shows the custom title ($theme)", texts(v).contains("Fam"))
        }
    }

    @Test fun defaultTitleIsTheAppName() { val id = widget(); assertTrue(texts(drawn(id)).contains(ctx.getString(R.string.app_name))) }

    @Test fun modeSwitchIsHiddenWhenPinnedToOneGroup() {
        val id = widget(); WidgetPrefs(ctx).setConfig(id, WidgetStyle.DEFAULT.copy(pinned = "fam"))
        assertEquals(View.GONE, drawn(id).findViewById<View>(R.id.mode).visibility); assertEquals(View.GONE, drawn(id).findViewById<View>(R.id.tabs).visibility)
        WidgetPrefs(ctx).setConfig(id, WidgetStyle.DEFAULT)
        assertEquals(View.VISIBLE, drawn(id).findViewById<View>(R.id.mode).visibility); assertEquals(View.VISIBLE, drawn(id).findViewById<View>(R.id.tabs).visibility)
    }

    @Test fun tabsModeListsTheSelectedGroupOnly() {
        val id = widget(); WidgetPrefs(ctx).setConfig(id, WidgetStyle.DEFAULT)
        val all = rows(id).flatMap { texts(it) }; assertTrue(all.contains("משה כהן")); assertTrue(all.contains("Dana")); assertTrue(!all.contains("Boss"))
        WidgetPrefs(ctx).setSelected(id, 1); assertTrue(rows(id).flatMap { texts(it) }.contains("Boss"))
    }

    @Test fun foldersModeShowsHeadersAndCollapses() {
        val id = widget(); WidgetPrefs(ctx).setConfig(id, WidgetStyle.DEFAULT.copy(mode = "folders"))
        assertEquals(5, factory(id).count)                                   // 2 headers + 3 people
        WidgetPrefs(ctx).toggleCollapsed(id, "fam"); assertEquals(3, factory(id).count)   // fam collapsed: header, wrk header, Boss
    }

    @Test fun pinnedGroupShowsOnlyItsPeople() {
        val id = widget(); WidgetPrefs(ctx).setConfig(id, WidgetStyle.DEFAULT.copy(pinned = "wrk")); assertEquals(1, factory(id).count)
    }

    @Test fun compactSizeUsesTheCompactRowLayout() {
        val id = widget(); WidgetPrefs(ctx).setConfig(id, WidgetStyle.DEFAULT.copy(size = "compact"))
        assertEquals(R.layout.widget_person_compact, factory(id).getViewAt(0).layoutId)
        WidgetPrefs(ctx).setConfig(id, WidgetStyle.DEFAULT); assertEquals(R.layout.widget_person, factory(id).getViewAt(0).layoutId)
    }

    @Test fun rowShowsNameAndDefaultActionAndUnknownAvatarDoesNotCrash() {
        val id = widget(); val first = texts(rows(id)[0]).joinToString("|"); assertTrue(first, first.contains("משה כהן")); assertTrue(first, first.contains(ctx.getString(R.string.action_whatsapp)))
        assertTrue(texts(rows(id)[1]).contains("Dana"))
    }

    @Test fun indicatorsAreOffByDefaultThenShowNumberLineAndSparkle() {
        val id = widget(); val prefs = ctx.getSharedPreferences("indicators", Context.MODE_PRIVATE)
        prefs.edit().putString("messages", """{"p1":[1,3],"p3":[5,0]}""").apply()
        assertEquals(View.GONE, rows(id)[0].findViewById<View>(R.id.badge).visibility)                       // master switch off
        Indicators.Settings(ctx).enabled = true
        val row = rows(id)[0]; assertEquals(View.VISIBLE, row.findViewById<View>(R.id.badge).visibility)
        assertEquals("4", (row.findViewById<TextView>(R.id.badge)).text.toString()); assertEquals(View.VISIBLE, row.findViewById<View>(R.id.spark).visibility)
        assertTrue(texts(row).joinToString().contains("✉1") && texts(row).joinToString().contains("🟢3"))
        assertEquals(View.GONE, rows(id)[1].findViewById<View>(R.id.badge).visibility)                       // Dana has nothing
        Indicators.Settings(ctx).set("number", false); Indicators.Settings(ctx).set("sparkle", false)
        assertEquals(View.GONE, rows(id)[0].findViewById<View>(R.id.badge).visibility); assertEquals(View.GONE, rows(id)[0].findViewById<View>(R.id.spark).visibility)
        Indicators.Settings(ctx).set("wa", false); assertTrue(!texts(rows(id)[0]).joinToString().contains("🟢"))
    }

    @Test fun peopleMarkedQuietNeverShowIndicators() {
        val id = widget(); ctx.getSharedPreferences("indicators", Context.MODE_PRIVATE).edit().putString("messages", """{"p3":[5,0]}""").apply()
        Indicators.Settings(ctx).enabled = true; WidgetPrefs(ctx).setConfig(id, WidgetStyle.DEFAULT.copy(pinned = "wrk"))
        assertEquals(View.GONE, rows(id)[0].findViewById<View>(R.id.badge).visibility)
    }

    @Test fun deletedWidgetForgetsItsSettings() {
        val id = widget(); val p = WidgetPrefs(ctx); p.setConfig(id, WidgetStyle.DEFAULT.copy(theme = "ocean", title = "X")); MyManWidget().onDeleted(ctx, intArrayOf(id))
        assertEquals("auto", p.theme(id)); assertEquals("", p.title(id))
    }

    @Test fun ownColourShowsTheBackgroundBitmapAndAThemeDoesNot() {
        val id = widget(); WidgetPrefs(ctx).setConfig(id, WidgetStyle.DEFAULT.copy(color = "#2F6FED"))
        assertEquals(View.VISIBLE, drawn(id).findViewById<View>(R.id.bg).visibility)
        val plain = widget(); WidgetPrefs(ctx).setConfig(plain, WidgetStyle.DEFAULT.copy(theme = "ocean")); assertEquals(View.GONE, drawn(plain).findViewById<View>(R.id.bg).visibility)
    }
    @Test fun ownColourAndPictureRowsDraw() {
        val id = widget(); WidgetPrefs(ctx).setConfig(id, WidgetStyle.DEFAULT.copy(color = "#FFFFFF", size = "compact")); assertTrue(rows(id).isNotEmpty()); assertTrue(drawn(id) != null)
        WidgetPrefs(ctx).setConfig(id, WidgetStyle.DEFAULT.copy(color = "#102030")); assertTrue(rows(id).isNotEmpty())
        val f = java.io.File(ctx.filesDir, "widgetbg").apply { mkdirs() }; java.io.File(f, "$id.webp").writeBytes(java.io.ByteArrayOutputStream().also { android.graphics.Bitmap.createBitmap(48, 64, android.graphics.Bitmap.Config.ARGB_8888).compress(android.graphics.Bitmap.CompressFormat.PNG, 100, it) }.toByteArray())
        assertTrue(WidgetImages.has(ctx, id)); assertEquals(View.VISIBLE, drawn(id).findViewById<View>(R.id.bg).visibility); assertTrue(rows(id).isNotEmpty())
        MyManWidget().onDeleted(ctx, intArrayOf(id)); assertTrue(!WidgetImages.has(ctx, id))
    }

    @Test fun smallAndWideWidgetsAreCountedAndStartCompactInFolders() {
        for (cls in listOf(MyManWidgetSmall::class.java, MyManWidgetWide::class.java)) {
            val id = shadowOf(mgr).createWidget(cls, R.layout.widget)
            MyManWidget.update(ctx, mgr, id); assertNotNull(shadowOf(mgr).getViewFor(id))
            assertTrue(id in MyManWidget.allIds(ctx))
            val kind = MyManWidget.kindForClass(cls.name); val c = WidgetStyle.defaultsFor(kind)
            assertEquals(WidgetStyle.SIZE_COMPACT, c.size); assertEquals(WidgetPrefs.MODE_FOLDERS, c.mode)
        }
        assertEquals(WidgetStyle.KIND_LARGE, MyManWidget.kindForClass(MyManWidget::class.java.name)); assertEquals(WidgetStyle.KIND_LARGE, MyManWidget.kindForClass(null))
        assertEquals(WidgetStyle.DEFAULT, WidgetStyle.defaultsFor(WidgetStyle.KIND_LARGE))
    }

    @Test fun emergencyWidgetShowsTheChosenPersonOrAskToChoose() {
        val id = shadowOf(mgr).createWidget(EmergencyWidget::class.java, R.layout.widget_emergency)
        EmergencyWidget.draw(ctx, mgr, id); assertTrue(texts(shadowOf(mgr).getViewFor(id)).contains(ctx.getString(R.string.emergency_choose)))
        SecureStore(ctx).save(state.replace("\"people\"", "\"settings\":{\"emergency\":\"p2\"},\"people\""))
        EmergencyWidget.draw(ctx, mgr, id); assertTrue(texts(shadowOf(mgr).getViewFor(id)).contains("Dana"))
    }
}
