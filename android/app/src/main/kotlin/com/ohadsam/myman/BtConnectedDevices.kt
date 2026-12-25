package com.ohadsam.myman

import android.bluetooth.BluetoothAdapter
import android.bluetooth.BluetoothProfile
import android.content.Context
import java.util.concurrent.CountDownLatch
import java.util.concurrent.TimeUnit

/**
 * Names of the classic audio devices (A2DP/HFP - the car case) connected right now, asked from the Bluetooth profile services directly (the poll
 * that backs up a missed broadcast; same technique as the owner's findMyCar). NEVER call on the main thread: the callbacks arrive on it.
 * Returns null when unknown (no adapter, permission, a service did not answer) - different from an empty set, which means "nothing connected".
 */
object BtConnectedDevices {
    fun labels(context: Context, timeoutMs: Long = 1500): Set<String>? {
        val adapter = @Suppress("DEPRECATION") BluetoothAdapter.getDefaultAdapter() ?: return null
        val enabled = try { adapter.isEnabled } catch (e: SecurityException) { return null }
        if (!enabled) return emptySet()
        val labels = mutableSetOf<String>(); val profiles = intArrayOf(BluetoothProfile.A2DP, BluetoothProfile.HEADSET)
        val latch = CountDownLatch(profiles.size); var answered = 0
        for (profile in profiles) {
            val ok = try {
                adapter.getProfileProxy(context, object : BluetoothProfile.ServiceListener {
                    override fun onServiceConnected(p: Int, proxy: BluetoothProfile) {
                        try { proxy.connectedDevices.forEach { d -> (try { d.name } catch (e: SecurityException) { null })?.let { synchronized(labels) { labels.add(it) } } }; synchronized(labels) { answered++ } } catch (e: SecurityException) { }
                        try { adapter.closeProfileProxy(p, proxy) } catch (e: Exception) { }
                        latch.countDown()
                    }
                    override fun onServiceDisconnected(p: Int) { latch.countDown() }
                }, profile)
            } catch (e: SecurityException) { false }
            if (!ok) latch.countDown()
        }
        val complete = try { latch.await(timeoutMs, TimeUnit.MILLISECONDS) } catch (e: InterruptedException) { false }
        return synchronized(labels) { if (complete && answered == profiles.size) labels.toSet() else null }
    }
}
