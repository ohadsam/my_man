package com.ohadsam.myman

import org.junit.Assert.assertArrayEquals
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class PictureMathTest {
    @Test fun wideSourceIsCroppedAtTheSides() = assertArrayEquals(intArrayOf(500, 0, 750, 1000), PictureMath.cropRect(1750, 1000))
    @Test fun tallSourceIsCroppedTopAndBottom() = assertArrayEquals(intArrayOf(0, 200, 600, 800), PictureMath.cropRect(600, 1200))
    @Test fun rightShapeIsKept() = assertArrayEquals(intArrayOf(0, 0, 480, 640), PictureMath.cropRect(480, 640))
    @Test fun decodeScaleStaysAboveTheTarget() { assertEquals(1, PictureMath.sampleSize(800, 1000)); assertEquals(2, PictureMath.sampleSize(1500, 3000)); assertEquals(4, PictureMath.sampleSize(3000, 4000)) }
    @Test fun hugeOrBrokenPicturesAreRefused() { assertTrue(PictureMath.acceptable(4000, 3000)); assertFalse(PictureMath.acceptable(0, 100)); assertFalse(PictureMath.acceptable(20000, 20000)); assertFalse(PictureMath.acceptable(-1, 5)) }
}
