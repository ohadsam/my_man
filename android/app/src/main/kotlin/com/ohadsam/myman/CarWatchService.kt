package com.ohadsam.myman

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.bluetooth.BluetoothDevice
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.pm.PackageManager
import android.content.pm.ServiceInfo
import android.os.Build
import android.os.Handler
import android.os.IBinder
import android.os.Looper

/**
 * Watches for the saved cars' Bluetooth connecting, and offers driving mode with one tap (a notification: Android 10+ forbids opening a screen
 * from the background). Built like the owner's findMyCar app, which proved it: a foreground service with a DYNAMIC receiver registered
 * RECEIVER_EXPORTED (the system's Bluetooth app is not uid SYSTEM, so NOT_EXPORTED silently drops ACL broadcasts), plus a poll of the connected
 * audio profiles as a safety net for a broadcast that never arrives. Runs only while at least one car has a linked device and the permission is granted.
 */
class CarWatchService : Service() {
    private val handler = Handler(Looper.getMainLooper())
    private var receiver: BroadcastReceiver? = null
    private var known: Set<String>? = null                 // device names connected at the last poll (null = unknown)
    private val lastNotified = HashMap<String, Long>()

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onCreate() {
        super.onCreate()
        val nm = getSystemService(NotificationManager::class.java)
        nm.createNotificationChannel(NotificationChannel(CH_WATCH, getString(R.string.car_watch_channel), NotificationManager.IMPORTANCE_MIN))
        nm.createNotificationChannel(NotificationChannel(CH_CAR, getString(R.string.car_channel), NotificationManager.IMPORTANCE_HIGH))
        val n = Notification.Builder(this, CH_WATCH).setSmallIcon(R.mipmap.ic_launcher).setContentTitle(getString(R.string.car_watch_title)).setOngoing(true).build()
        val btOk = Build.VERSION.SDK_INT < 31 || checkSelfPermission(android.Manifest.permission.BLUETOOTH_CONNECT) == PackageManager.PERMISSION_GRANTED
        try {
            if (Build.VERSION.SDK_INT >= 29) startForeground(ID_WATCH, n, if (btOk) ServiceInfo.FOREGROUND_SERVICE_TYPE_CONNECTED_DEVICE else ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE)
            else startForeground(ID_WATCH, n)
        } catch (e: Exception) { stopSelf(); return }
        val r = object : BroadcastReceiver() {
            override fun onReceive(c: Context, i: Intent) {
                if (i.action != BluetoothDevice.ACTION_ACL_CONNECTED) return
                val d: BluetoothDevice? = if (Build.VERSION.SDK_INT >= 33) i.getParcelableExtra(BluetoothDevice.EXTRA_DEVICE, BluetoothDevice::class.java)
                    else @Suppress("DEPRECATION") i.getParcelableExtra(BluetoothDevice.EXTRA_DEVICE)
                val addr = try { d?.address } catch (e: SecurityException) { null }
                val name = try { d?.name } catch (e: SecurityException) { null }
                onConnected(addr, name)
            }
        }
        val filter = IntentFilter(BluetoothDevice.ACTION_ACL_CONNECTED)    // protected broadcast: only the system can send it, so exported is safe
        if (Build.VERSION.SDK_INT >= 33) registerReceiver(r, filter, Context.RECEIVER_EXPORTED) else registerReceiver(r, filter)
        receiver = r
        handler.postDelayed(poll, POLL_MS)
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int = START_STICKY

    override fun onDestroy() { handler.removeCallbacksAndMessages(null); receiver?.let { try { unregisterReceiver(it) } catch (e: IllegalArgumentException) { } }; super.onDestroy() }

    private val poll = object : Runnable {
        override fun run() {
            Thread {
                val now = BtConnectedDevices.labels(this@CarWatchService)           // never on the main thread
                handler.post {
                    val before = known
                    if (now != null) { if (before != null) (now - before).forEach { onConnected(null, it) }; known = now }
                    handler.postDelayed(this, POLL_MS)
                }
            }.start()
        }
    }

    private fun onConnected(address: String?, deviceName: String?) {
        val cars = StateParser.parse(SecureStore(this).load()).cars
        val car = CarLogic.match(cars, address, deviceName) ?: return
        val now = System.currentTimeMillis()
        if (!CarLogic.shouldNotify(car, lastNotified[car.id] ?: 0L, now)) return
        lastNotified[car.id] = now
        if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) return
        val open = PendingIntent.getActivity(this, 0, Intent(this, DrivingActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
        getSystemService(NotificationManager::class.java).notify(ID_CAR, Notification.Builder(this, CH_CAR).setSmallIcon(R.mipmap.ic_launcher)
            .setContentTitle(getString(R.string.car_notif_title, car.icon + " " + car.name)).setContentText(getString(R.string.car_notif_text))
            .setContentIntent(open).setAutoCancel(true).setCategory(Notification.CATEGORY_NAVIGATION).build())
    }

    private companion object { const val CH_WATCH = "carwatch"; const val CH_CAR = "car"; const val ID_WATCH = 4241; const val ID_CAR = 4242; const val POLL_MS = 60_000L }
}

/** Starts or stops [CarWatchService] to match the saved cars and the permission. Called when the app opens, when state is saved, after boot and after an update. */
object CarWatch {
    fun sync(ctx: Context) {
        val want = CarLogic.watched(StateParser.parse(SecureStore(ctx).load()).cars).isNotEmpty() && btGranted(ctx)
        val i = Intent(ctx, CarWatchService::class.java)
        try { if (want) ctx.startForegroundService(i) else ctx.stopService(i) } catch (e: Exception) { /* background start not allowed right now: the next app open retries */ }
    }
    fun btGranted(ctx: Context) = Build.VERSION.SDK_INT < 31 || ctx.checkSelfPermission(android.Manifest.permission.BLUETOOTH_CONNECT) == PackageManager.PERMISSION_GRANTED
    fun running(ctx: Context): Boolean = @Suppress("DEPRECATION") (ctx.getSystemService(Context.ACTIVITY_SERVICE) as android.app.ActivityManager).getRunningServices(100).any { it.service.className == CarWatchService::class.java.name }
}

/** After a reboot or an app update the watcher must come back by itself (the process was killed). Both are protected system broadcasts. */
class CarBootReceiver : BroadcastReceiver() {
    override fun onReceive(ctx: Context, intent: Intent) { if (intent.action == Intent.ACTION_BOOT_COMPLETED || intent.action == Intent.ACTION_MY_PACKAGE_REPLACED) CarWatch.sync(ctx) }
}
