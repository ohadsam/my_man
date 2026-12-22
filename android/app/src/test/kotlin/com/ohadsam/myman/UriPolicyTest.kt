package com.ohadsam.myman

import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class UriPolicyTest {
    @Test fun allowsTheFiveActionLinks() {
        for (u in listOf("tel:0501234567", "sms:+972501234567", "smsto:050", "mailto:a@b.co", "https://wa.me/972501234567")) assertTrue(u, UriPolicy.isAllowed(u))
    }
    @Test fun blocksEverythingElse() {
        for (u in listOf("", "tel:", "http://wa.me/1", "https://evil.example/", "javascript:alert(1)", "file:///data/data/x", "content://contacts/1", "intent://x#Intent;end", "tel:05 0", "tel:050\n123", "https://wa.me.evil.com/1x".replace("wa.me.", "wa-me.")))
            assertFalse(u, UriPolicy.isAllowed(u))
        assertFalse(UriPolicy.isAllowed("tel:" + "1".repeat(600)))
    }
}
