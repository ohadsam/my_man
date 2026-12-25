package com.ohadsam.myman

import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.bluetooth.BluetoothDevice
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.os.Build

/**
 * A chosen car's Bluetooth connected: offer driving mode. Android 10+ does not let an app open a screen by itself from the background,
 * so this is a notification the person taps (one tap), never an automatic launch.
 */
class CarReceiver : BroadcastReceiver() {
    override fun onReceive(ctx: Context, intent: Intent) {
        if (intent.action != BluetoothDevice.ACTION_ACL_CONNECTED) return
        val device: BluetoothDevice? = if (Build.VERSION.SDK_INT >= 33) intent.getParcelableExtra(BluetoothDevice.EXTRA_DEVICE, BluetoothDevice::class.java)
            else @Suppress("DEPRECATION") intent.getParcelableExtra(BluetoothDevice.EXTRA_DEVICE)
        val address = try { device?.address } catch (e: SecurityException) { null }
        if (!CarLogic.isCar(Cars.load(ctx), address)) return
        if (Build.VERSION.SDK_INT >= 33 && ctx.checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS) != android.content.pm.PackageManager.PERMISSION_GRANTED) return
        val nm = ctx.getSystemService(NotificationManager::class.java)
        nm.createNotificationChannel(NotificationChannel(CHANNEL, ctx.getString(R.string.car_channel), NotificationManager.IMPORTANCE_HIGH))
        val open = PendingIntent.getActivity(ctx, 0, Intent(ctx, DrivingActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
        nm.notify(ID, android.app.Notification.Builder(ctx, CHANNEL).setSmallIcon(R.mipmap.ic_launcher).setContentTitle(ctx.getString(R.string.car_notif_title))
            .setContentText(ctx.getString(R.string.car_notif_text)).setContentIntent(open).setAutoCancel(true).setCategory(android.app.Notification.CATEGORY_NAVIGATION).build())
    }
    private companion object { const val CHANNEL = "car"; const val ID = 4242 }
}

/** The person's chosen cars (per phone, not part of the backup: addresses are device-specific). */
object Cars {
    fun load(ctx: Context): List<CarLogic.Car> = CarLogic.parse(ctx.getSharedPreferences("cars", Context.MODE_PRIVATE).getString("list", "[]"))
    fun save(ctx: Context, cars: List<CarLogic.Car>) { ctx.getSharedPreferences("cars", Context.MODE_PRIVATE).edit().putString("list", CarLogic.toJson(cars)).apply() }
}
