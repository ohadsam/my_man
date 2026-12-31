package com.ohadsam.myman

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class UpdateLogicTest {
    private val ok = "https://github.com/ohadsam/my_man/releases/download/build-16/"
    private fun release(name: String = "v0.7.0 (build 16)", apk: String = ok + "myman.apk", sha: String = ok + "myman.apk.sha256") =
        """{"name":"$name","assets":[{"name":"myman.apk","browser_download_url":"$apk"},{"name":"myman.apk.sha256","browser_download_url":"$sha"}]}"""

    @Test fun comparesVersions() {
        assertTrue(UpdateLogic.isNewer("0.7.1", "0.7.0")); assertTrue(UpdateLogic.isNewer("0.10.0", "0.9.5")); assertTrue(UpdateLogic.isNewer("1.0.0", "0.99.99"))
        assertFalse(UpdateLogic.isNewer("0.7.0", "0.7.0")); assertFalse(UpdateLogic.isNewer("0.6.9", "0.7.0")); assertFalse(UpdateLogic.isNewer("junk", "0.7.0"))
    }
    @Test fun readsAReleaseFromOurRepoOnly() {
        val info = UpdateLogic.parseRelease(release()); assertNotNull(info); assertEquals("0.7.0", info!!.version); assertEquals(ok + "myman.apk", info.apkUrl)
        assertNull(UpdateLogic.parseRelease(release(apk = "https://evil.example/myman.apk")))
        assertNull(UpdateLogic.parseRelease(release()  , "myman-full.apk"))   // the full build only follows its own file
        assertNull(UpdateLogic.parseRelease(release(sha = "http://github.com/ohadsam/my_man/releases/download/x/myman.apk.sha256")))
        assertNull(UpdateLogic.parseRelease(release(name = "no version here"))); assertNull(UpdateLogic.parseRelease("not json")); assertNull(UpdateLogic.parseRelease("{}"))
    }
    @Test fun readsTheShaFile() {
        val h = "a".repeat(64)
        assertEquals(h, UpdateLogic.parseSha("${h.uppercase()}  dist/myman.apk\n")); assertNull(UpdateLogic.parseSha("abc")); assertNull(UpdateLogic.parseSha("g".repeat(64)))
    }
}
