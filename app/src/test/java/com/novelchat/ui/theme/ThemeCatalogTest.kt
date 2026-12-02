package com.novelchat.ui.theme

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class ThemeCatalogTest {
    @Test
    fun curatedPresetsAndChromeSeedsMatchSpec() {
        assertEquals(5, CuratedThemePresets.size)
        assertEquals(
            listOf(
                ThemePresetId.MIDNIGHT_INK,
                ThemePresetId.WARM_PAPER,
                ThemePresetId.GOOGLE_DAYLIGHT,
                ThemePresetId.FOREST_SLATE,
                ThemePresetId.CINNABAR_SCROLL
            ),
            CuratedThemePresets.map { it.id }
        )
        assertEquals(12, ChromeCustomSeeds.size)
    }

    @Test
    fun hexNormalizationHandlesThreeAndSixDigitInputs() {
        assertEquals("#AABBCC", ThemeColorMath.normalizeHexColor("#abc"))
        assertEquals("#1A73E8", ThemeColorMath.normalizeHexColor("1a73e8"))
        assertEquals("#1A73E8", ThemeColorMath.normalizeHexColor("invalid"))
    }

    @Test
    fun customPaletteDerivesDistinctAccessibleLightAndDarkSchemes() {
        val dark = deriveCustomPalette("#6750A4", isDark = true)
        val light = deriveCustomPalette("#6750A4", isDark = false)

        assertTrue(dark.isDark)
        assertFalse(light.isDark)
        assertNotEquals(dark.canvas, light.canvas)
        assertNotEquals(dark.primary, light.primary)
        assertEquals(6, dark.avatars.size)
        assertEquals(6, light.avatars.size)

        val systemLight = resolveNovelColors(
            AppearancePreferences(
                preset = ThemePresetId.CUSTOM,
                customSeedHex = "#00897B",
                customMode = CustomThemeMode.SYSTEM
            ),
            systemIsDark = false
        )
        assertFalse(systemLight.isDark)
        assertEquals(ThemePresetId.CUSTOM, systemLight.id)
    }
}
