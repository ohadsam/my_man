package com.ohadsam.myman

import android.graphics.Color

object WidgetColors {
    fun group(name: String): Int = when (name) {
        "violet" -> Color.parseColor("#7B61FF"); "teal" -> Color.parseColor("#1FB5A8"); "amber" -> Color.parseColor("#E0A21A")
        "green" -> Color.parseColor("#2BB673"); "ink" -> Color.parseColor("#6B7090"); else -> Color.parseColor("#FF6B57")
    }
}
