package com.ohadsam.myman

import android.service.notification.NotificationListenerService
import android.service.notification.StatusBarNotification

/**
 * Notification access, used ONLY to count messages per person (WhatsApp / SMS apps) and to notice that the dialer posted something (re-read the call log).
 * It reads sender and count, never message text; nothing is stored beyond the counts, nothing leaves the device. Does nothing unless the indicators switch is on.
 */
class NotificationWatcher : NotificationListenerService() {
    override fun onListenerConnected() { recompute(forceRefresh = true) }
    override fun onNotificationPosted(sbn: StatusBarNotification) = react(sbn)
    override fun onNotificationRemoved(sbn: StatusBarNotification) = react(sbn)

    private fun react(sbn: StatusBarNotification) {
        if (IndicatorLogic.sourceOf(sbn.packageName) != null) recompute(forceRefresh = false)
        else if (IndicatorLogic.isDialer(sbn.packageName)) recompute(forceRefresh = true)   // the call log may have changed
    }

    /** Redraws the widgets only when a count changed (or the call log may have), so a chatty group does not make them flicker or drain the battery. */
    private fun recompute(forceRefresh: Boolean) {
        if (!Indicators.Settings(this).enabled) return
        try {
            val people = StateParser.parse(SecureStore(this).load()).people
            val changed = Indicators.updateFromNotifications(this, activeNotifications ?: emptyArray(), people)
            if (changed || forceRefresh) MyManWidget.refreshAll(this)
        } catch (e: Exception) { /* never crash the listener */ }
    }
}
