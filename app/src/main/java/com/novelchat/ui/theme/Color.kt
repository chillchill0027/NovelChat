package com.novelchat.ui.theme

import androidx.compose.runtime.Composable
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.ReadOnlyComposable
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.graphics.Color

// =============================================================================
// Dynamic Semantic Color System — Powered by LocalNovelColors
// Supports 5 curated themes + Google Chrome-style Custom Seed Color Studio.
// =============================================================================

@Immutable
data class AppearanceController(
    val onUpdate: (AppearancePreferences) -> Unit = {},
    val onOpenSheet: () -> Unit = {}
)

val LocalNovelColors = staticCompositionLocalOf { MidnightInkColors }
val LocalAppearancePreferences = staticCompositionLocalOf { AppearancePreferences() }
val LocalAppearanceController = staticCompositionLocalOf { AppearanceController() }

// Surface elevation ladder (tonal depth replaces harsh borders)
val ObsidianCanvas: Color
    @Composable @ReadOnlyComposable get() = LocalNovelColors.current.canvas
val SurfaceLowest: Color
    @Composable @ReadOnlyComposable get() = LocalNovelColors.current.surfaceLowest
val SurfaceLow: Color
    @Composable @ReadOnlyComposable get() = LocalNovelColors.current.surfaceLow
val SurfaceBase: Color
    @Composable @ReadOnlyComposable get() = LocalNovelColors.current.surfaceBase
val SurfaceHigh: Color
    @Composable @ReadOnlyComposable get() = LocalNovelColors.current.surfaceHigh
val SurfaceHighest: Color
    @Composable @ReadOnlyComposable get() = LocalNovelColors.current.surfaceHighest

// Brand & editorial accents (tonal pairs)
val AmberPrimary: Color
    @Composable @ReadOnlyComposable get() = LocalNovelColors.current.primary
val OnAmberPrimary: Color
    @Composable @ReadOnlyComposable get() = LocalNovelColors.current.onPrimary
val AmberContainer: Color
    @Composable @ReadOnlyComposable get() = LocalNovelColors.current.primaryContainer
val OnAmberContainer: Color
    @Composable @ReadOnlyComposable get() = LocalNovelColors.current.onPrimaryContainer

val MistSecondary: Color
    @Composable @ReadOnlyComposable get() = LocalNovelColors.current.secondary
val OnMistSecondary: Color
    @Composable @ReadOnlyComposable get() = LocalNovelColors.current.onSecondary
val MistContainer: Color
    @Composable @ReadOnlyComposable get() = LocalNovelColors.current.secondaryContainer
val OnMistContainer: Color
    @Composable @ReadOnlyComposable get() = LocalNovelColors.current.onSecondaryContainer

val SageTertiary: Color
    @Composable @ReadOnlyComposable get() = LocalNovelColors.current.tertiary
val OnSageTertiary: Color
    @Composable @ReadOnlyComposable get() = LocalNovelColors.current.onTertiary
val SageContainer: Color
    @Composable @ReadOnlyComposable get() = LocalNovelColors.current.tertiaryContainer
val OnSageContainer: Color
    @Composable @ReadOnlyComposable get() = LocalNovelColors.current.onTertiaryContainer

// Ink / Typography hierarchy
val InkPrimary: Color
    @Composable @ReadOnlyComposable get() = LocalNovelColors.current.inkPrimary
val InkSecondary: Color
    @Composable @ReadOnlyComposable get() = LocalNovelColors.current.inkSecondary
val InkMuted: Color
    @Composable @ReadOnlyComposable get() = LocalNovelColors.current.inkMuted
val Hairline: Color
    @Composable @ReadOnlyComposable get() = LocalNovelColors.current.hairline

// Chat reading surfaces
val UserBubbleBg: Color
    @Composable @ReadOnlyComposable get() = LocalNovelColors.current.userBubble
val UserBubbleBorder: Color
    @Composable @ReadOnlyComposable get() = LocalNovelColors.current.userBubbleBorder
val ProseAccentBar: Color
    @Composable @ReadOnlyComposable get() = LocalNovelColors.current.proseRule

// Semantic status colors (calibrated for both Light & Dark themes)
val CvGreen: Color
    @Composable @ReadOnlyComposable get() = LocalNovelColors.current.cvGreen
val CvYellow: Color
    @Composable @ReadOnlyComposable get() = LocalNovelColors.current.cvYellow
val CvOrange: Color
    @Composable @ReadOnlyComposable get() = LocalNovelColors.current.cvOrange
val CvRed: Color
    @Composable @ReadOnlyComposable get() = LocalNovelColors.current.cvRed
val ErrorContainer: Color
    @Composable @ReadOnlyComposable get() = LocalNovelColors.current.errorContainer
val OnErrorContainer: Color
    @Composable @ReadOnlyComposable get() = LocalNovelColors.current.onErrorContainer

// Rank / Rarity accents
val RarityCommon: Color
    @Composable @ReadOnlyComposable get() = LocalNovelColors.current.rarityCommon
val RarityRare: Color
    @Composable @ReadOnlyComposable get() = LocalNovelColors.current.rarityRare
val RarityEpic: Color
    @Composable @ReadOnlyComposable get() = LocalNovelColors.current.rarityEpic
val RarityLegendary: Color
    @Composable @ReadOnlyComposable get() = LocalNovelColors.current.rarityLegendary

// Directional indicator colors
val BarPositive: Color
    @Composable @ReadOnlyComposable get() = LocalNovelColors.current.cvGreen
val BarNegative: Color
    @Composable @ReadOnlyComposable get() = LocalNovelColors.current.cvRed
val BarNeutral: Color
    @Composable @ReadOnlyComposable get() = LocalNovelColors.current.barNeutral

// Deterministic avatar tonal pairs (bg, fg) for character & story monograms
val AvatarPalettes: List<Pair<Color, Color>>
    @Composable @ReadOnlyComposable get() = LocalNovelColors.current.avatars

@Composable
@ReadOnlyComposable
fun avatarPaletteFor(seed: String): Pair<Color, Color> {
    val palettes = LocalNovelColors.current.avatars
    if (seed.isBlank()) return palettes.first()
    val idx = (seed.hashCode() and 0x7fffffff) % palettes.size
    return palettes[idx]
}

// =============================================================================
// Legacy token aliases (kept for compatibility across modules)
// =============================================================================
val PrimaryPink: Color
    @Composable @ReadOnlyComposable get() = AmberPrimary
val PrimaryPurple: Color
    @Composable @ReadOnlyComposable get() = MistSecondary
val DarkBg: Color
    @Composable @ReadOnlyComposable get() = ObsidianCanvas
val PanelBg: Color
    @Composable @ReadOnlyComposable get() = SurfaceBase
val SurfaceLight: Color
    @Composable @ReadOnlyComposable get() = SurfaceHigh
val DimText: Color
    @Composable @ReadOnlyComposable get() = InkSecondary
val BrightText: Color
    @Composable @ReadOnlyComposable get() = InkPrimary
val NeonCyan: Color
    @Composable @ReadOnlyComposable get() = SageTertiary
val UserActionBg: Color
    @Composable @ReadOnlyComposable get() = UserBubbleBg
val ContextBg: Color
    @Composable @ReadOnlyComposable get() = SurfaceLow
val OutlineSoft: Color
    @Composable @ReadOnlyComposable get() = Hairline
val GoldColor: Color
    @Composable @ReadOnlyComposable get() = AmberPrimary
val AccentRed: Color
    @Composable @ReadOnlyComposable get() = CvRed
