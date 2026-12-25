package com.ohadsam.myman

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.PorterDuff
import android.graphics.PorterDuffXfermode
import android.graphics.RectF
import android.net.Uri
import java.io.File

/** Pure geometry for the background picture (JVM-testable). */
object PictureMath {
    const val W = 480; const val H = 640; const val MAX_SIDE = 4096; const val MAX_PIXELS = 40_000_000L

    /** Largest centred rectangle (x, y, w, h) of the source with the target's aspect ratio. */
    fun cropRect(w: Int, h: Int, tw: Int = W, th: Int = H): IntArray {
        if (w * th > h * tw) { val cw = h * tw / th; return intArrayOf((w - cw) / 2, 0, cw, h) }
        val ch = w * th / tw; return intArrayOf(0, (h - ch) / 2, w, ch)
    }
    /** Power-of-two decode scale so the decoded picture is at least [target] on its short side but never huge. */
    fun sampleSize(w: Int, h: Int, target: Int = 720): Int { var s = 1; while (minOf(w, h) / (s * 2) >= target) s *= 2; return s }
    fun acceptable(w: Int, h: Int) = w > 0 && h > 0 && w <= MAX_SIDE * 4 && h <= MAX_SIDE * 4 && w.toLong() * h <= MAX_PIXELS
}

/** The widget's own background: a picture the person chose (copied small into the app) or a plain colour, drawn with rounded corners. */
object WidgetImages {
    private fun dir(ctx: Context) = File(ctx.filesDir, "widgetbg").apply { mkdirs() }
    private fun file(ctx: Context, id: Int) = File(dir(ctx), "$id.webp")
    fun has(ctx: Context, id: Int) = file(ctx, id).isFile
    fun delete(ctx: Context, id: Int) { file(ctx, id).delete() }

    /** Reads the picture the person picked (read-only, via the system picker), centre-crops it to the widget's shape and stores a small copy. */
    fun import(ctx: Context, id: Int, uri: Uri): Boolean = try {
        val bounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }
        ctx.contentResolver.openInputStream(uri)?.use { BitmapFactory.decodeStream(it, null, bounds) }
        if (!PictureMath.acceptable(bounds.outWidth, bounds.outHeight)) false else {
            val opts = BitmapFactory.Options().apply { inSampleSize = PictureMath.sampleSize(bounds.outWidth, bounds.outHeight) }
            val src = ctx.contentResolver.openInputStream(uri)?.use { BitmapFactory.decodeStream(it, null, opts) }
            if (src == null) false else {
                val r = PictureMath.cropRect(src.width, src.height)
                val cropped = Bitmap.createBitmap(src, r[0], r[1], r[2], r[3]); val out = Bitmap.createScaledBitmap(cropped, PictureMath.W, PictureMath.H, true)
                file(ctx, id).outputStream().use { @Suppress("DEPRECATION") out.compress(Bitmap.CompressFormat.WEBP, 80, it) }; true
            }
        }
    } catch (e: Exception) { false } catch (e: OutOfMemoryError) { false }

    /** Ready for RemoteViews: the stored picture darkened a little (so white text reads) with rounded corners; null if none. */
    fun picture(ctx: Context, id: Int): Bitmap? {
        if (!has(ctx, id)) return null
        val src = BitmapFactory.decodeFile(file(ctx, id).path) ?: return null
        return rounded(src) { c, rect -> c.drawRect(rect, Paint().apply { color = Color.argb(105, 0, 0, 0) }) }
    }
    /** A plain-colour background with rounded corners (a bitmap, because RemoteViews cannot tint a shape on older Android). */
    fun solid(color: Int): Bitmap = rounded(null) { c, rect -> c.drawRect(rect, Paint().apply { this.color = color }) }

    private fun rounded(src: Bitmap?, overlay: (Canvas, RectF) -> Unit): Bitmap {
        val w = src?.width ?: PictureMath.W; val h = src?.height ?: PictureMath.H
        val out = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888); val c = Canvas(out); val rect = RectF(0f, 0f, w.toFloat(), h.toFloat())
        val layer = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888); val lc = Canvas(layer)
        src?.let { lc.drawBitmap(it, 0f, 0f, null) }; overlay(lc, rect)
        val p = Paint(Paint.ANTI_ALIAS_FLAG); c.drawRoundRect(rect, 48f, 48f, p)
        p.xfermode = PorterDuffXfermode(PorterDuff.Mode.SRC_IN); c.drawBitmap(layer, 0f, 0f, p)
        return out
    }
}
