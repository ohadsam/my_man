package com.ohadsam.myman

import android.service.notification.NotificationListenerService
import android.service.notification.StatusBarNotification

/**
 * Notification access, used ONLY to count messages per person (WhatsApp / SMS apps) and to notice that the dialer posted something (re-read the call log).
 * It reads sender and count, never message text; nothing is stored beyond the counts, nothing leaves the device. Does nothing unless the indicators switch is on.
 */
class NotificationWatcher : NotificationListenerService() {
    override fun onListenerConnected() { recompute() }
    override fun onNotificationPosted(sbn: StatusBarNotification) { if (IndicatorLogic.sourceOf(sbn.packageName) != null || IndicatorLogic.isDialer(sbn.packageName)) recompute() }
    override fun onNotificationRemoved(sbn: StatusBarNotification) { if (IndicatorLogic.sourceOf(sbn.packageName) != null || IndicatorLogic.isDialer(sbn.packageName)) recompute() }

    private fun recompute() {
        if (!Indicators.Settings(this).enabled) return
        try {
            val people = StateParser.parse(SecureStore(this).load()).people
            Indicators.updateFromNotifications(this, activeNotifications ?: emptyArray(), people)
            MyManWidget.refreshAll(this)
        } catch (e: Exception) { /* never crash the listener */ }
    }
}
