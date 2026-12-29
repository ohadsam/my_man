package com.ohadsam.myman

import android.Manifest
import android.content.Context
import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Canvas
import android.graphics.Paint
import android.graphics.PorterDuff
import android.graphics.PorterDuffXfermode
import android.net.Uri
import android.provider.ContactsContract

/** Round bitmaps for the widget: the contact's photo when there is one, else the chosen avatar from the bundled web assets. */
object AvatarBitmaps {
    private const val SIZE = 96
    private val SAFE = Regex("^[a-z0-9-]{1,40}$")
    private val rings = HashMap<String, Bitmap?>()   // at most 8 small bitmaps, reused for every row of every refresh

    fun forPerson(ctx: Context, p: Person): Bitmap? {
        val photo = if (p.contactKey.isNotEmpty()) contactPhoto(ctx, p.contactKey) else null
        val src = photo ?: avatar(ctx, p.avatar) ?: return null
        val ring = if (p.ring.isNotEmpty()) synchronized(rings) { rings.getOrPut(p.ring) { asset(ctx, "art/rings/${p.ring}.webp", p.ring) } } else null
        return if (ring == null) round(src) else withRing(src, ring)
    }

    /** One big round face for the one-person widget: the contact's photo when there is one, else the character in the given expression (neutral/blink/smile/oh), else the still picture. */
    fun face(ctx: Context, p: Person, state: String, size: Int = 192): Bitmap? {
        val photo = if (p.contactKey.isNotEmpty()) contactPhoto(ctx, p.contactKey) else null
        val src = photo ?: (if (SAFE.matches(p.avatar) && state in FACES) asset(ctx, "art/expr/${p.avatar}-$state.webp", p.avatar) else null) ?: avatar(ctx, p.avatar) ?: return null
        return round(src, size)
    }
    private val FACES = setOf("neutral", "blink", "smile", "oh")

    /** Photo or character inside the supplied profile ring: the picture fills the ring's clear hole (66% of the canvas), the ring sits on top. */
    private fun withRing(src: Bitmap, ring: Bitmap): Bitmap {
        val inner = round(src, (SIZE * 0.66f).toInt())
        val out = Bitmap.createBitmap(SIZE, SIZE, Bitmap.Config.ARGB_8888)
        val c = Canvas(out); val off = (SIZE - inner.width) / 2f
        c.drawBitmap(inner, off, off, null)
        c.drawBitmap(Bitmap.createScaledBitmap(ring, SIZE, SIZE, true), 0f, 0f, null)
        return out
    }

    private fun asset(ctx: Context, path: String, id: String): Bitmap? {
        if (!SAFE.matches(id)) return null
        return try { ctx.assets.open(path).use { BitmapFactory.decodeStream(it) } } catch (e: Exception) { null }
    }

    private fun avatar(ctx: Context, id: String): Bitmap? {
        if (!SAFE.matches(id)) return null
        return try { ctx.assets.open("art/avatars/$id.webp").use { BitmapFactory.decodeStream(it) } } catch (e: Exception) { null }
    }

    private fun contactPhoto(ctx: Context, key: String): Bitmap? {
        if (ctx.checkSelfPermission(Manifest.permission.READ_CONTACTS) != PackageManager.PERMISSION_GRANTED || key.length > 200) return null
        return try {
            val uri = Uri.withAppendedPath(ContactsContract.Contacts.CONTENT_LOOKUP_URI, Uri.encode(key))
            val thumb = ctx.contentResolver.query(uri, arrayOf(ContactsContract.Contacts.PHOTO_THUMBNAIL_URI), null, null, null)?.use { c ->
                if (c.moveToFirst()) c.getString(0) else null
            } ?: return null
            ctx.contentResolver.openInputStream(Uri.parse(thumb))?.use { BitmapFactory.decodeStream(it) }
        } catch (e: Exception) { null }
    }

    private fun round(src: Bitmap, size: Int = SIZE): Bitmap {
        val out = Bitmap.createBitmap(size, size, Bitmap.Config.ARGB_8888)
        val c = Canvas(out); val paint = Paint(Paint.ANTI_ALIAS_FLAG)
        c.drawCircle(size / 2f, size / 2f, size / 2f, paint)
        paint.xfermode = PorterDuffXfermode(PorterDuff.Mode.SRC_IN)
        c.drawBitmap(Bitmap.createScaledBitmap(src, size, size, true), 0f, 0f, paint)
        return out
    }
}
