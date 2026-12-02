package com.novelchat.ui.theme

import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.ColorScheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Shapes
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp

private fun NovelColors.toMaterialColorScheme(): ColorScheme = if (isDark) {
    darkColorScheme(
        primary = primary,
        onPrimary = onPrimary,
        primaryContainer = primaryContainer,
        onPrimaryContainer = onPrimaryContainer,
        secondary = secondary,
        onSecondary = onSecondary,
        secondaryContainer = secondaryContainer,
        onSecondaryContainer = onSecondaryContainer,
        tertiary = tertiary,
        onTertiary = onTertiary,
        tertiaryContainer = tertiaryContainer,
        onTertiaryContainer = onTertiaryContainer,
        background = canvas,
        onBackground = inkPrimary,
        surface = surfaceBase,
        onSurface = inkPrimary,
        surfaceVariant = surfaceHigh,
        onSurfaceVariant = inkSecondary,
        surfaceContainerLowest = surfaceLowest,
        surfaceContainerLow = surfaceLow,
        surfaceContainer = surfaceBase,
        surfaceContainerHigh = surfaceHigh,
        surfaceContainerHighest = surfaceHighest,
        outline = inkMuted,
        outlineVariant = hairline,
        error = cvRed,
        onError = onPrimary,
        errorContainer = errorContainer,
        onErrorContainer = onErrorContainer
    )
} else {
    lightColorScheme(
        primary = primary,
        onPrimary = onPrimary,
        primaryContainer = primaryContainer,
        onPrimaryContainer = onPrimaryContainer,
        secondary = secondary,
        onSecondary = onSecondary,
        secondaryContainer = secondaryContainer,
        onSecondaryContainer = onSecondaryContainer,
        tertiary = tertiary,
        onTertiary = onTertiary,
        tertiaryContainer = tertiaryContainer,
        onTertiaryContainer = onTertiaryContainer,
        background = canvas,
        onBackground = inkPrimary,
        surface = surfaceBase,
        onSurface = inkPrimary,
        surfaceVariant = surfaceHigh,
        onSurfaceVariant = inkSecondary,
        surfaceContainerLowest = surfaceLowest,
        surfaceContainerLow = surfaceLow,
        surfaceContainer = surfaceBase,
        surfaceContainerHigh = surfaceHigh,
        surfaceContainerHighest = surfaceHighest,
        outline = inkMuted,
        outlineVariant = hairline,
        error = cvRed,
        onError = Color.White,
        errorContainer = errorContainer,
        onErrorContainer = onErrorContainer
    )
}

@Composable
private fun animateNovelColors(target: NovelColors): NovelColors {
    val spec = tween<Color>(durationMillis = 180)
    return NovelColors(
        id = target.id,
        isDark = target.isDark,
        canvas = animateColorAsState(target.canvas, spec, label = "canvas").value,
        surfaceLowest = animateColorAsState(target.surfaceLowest, spec, label = "surfaceLowest").value,
        surfaceLow = animateColorAsState(target.surfaceLow, spec, label = "surfaceLow").value,
        surfaceBase = animateColorAsState(target.surfaceBase, spec, label = "surfaceBase").value,
        surfaceHigh = animateColorAsState(target.surfaceHigh, spec, label = "surfaceHigh").value,
        surfaceHighest = animateColorAsState(target.surfaceHighest, spec, label = "surfaceHighest").value,
        primary = animateColorAsState(target.primary, spec, label = "primary").value,
        onPrimary = animateColorAsState(target.onPrimary, spec, label = "onPrimary").value,
        primaryContainer = animateColorAsState(target.primaryContainer, spec, label = "primaryContainer").value,
        onPrimaryContainer = animateColorAsState(target.onPrimaryContainer, spec, label = "onPrimaryContainer").value,
        secondary = animateColorAsState(target.secondary, spec, label = "secondary").value,
        onSecondary = animateColorAsState(target.onSecondary, spec, label = "onSecondary").value,
        secondaryContainer = animateColorAsState(target.secondaryContainer, spec, label = "secondaryContainer").value,
        onSecondaryContainer = animateColorAsState(target.onSecondaryContainer, spec, label = "onSecondaryContainer").value,
        tertiary = animateColorAsState(target.tertiary, spec, label = "tertiary").value,
        onTertiary = animateColorAsState(target.onTertiary, spec, label = "onTertiary").value,
        tertiaryContainer = animateColorAsState(target.tertiaryContainer, spec, label = "tertiaryContainer").value,
        onTertiaryContainer = animateColorAsState(target.onTertiaryContainer, spec, label = "onTertiaryContainer").value,
        inkPrimary = animateColorAsState(target.inkPrimary, spec, label = "inkPrimary").value,
        inkSecondary = animateColorAsState(target.inkSecondary, spec, label = "inkSecondary").value,
        inkMuted = animateColorAsState(target.inkMuted, spec, label = "inkMuted").value,
        hairline = animateColorAsState(target.hairline, spec, label = "hairline").value,
        userBubble = animateColorAsState(target.userBubble, spec, label = "userBubble").value,
        userBubbleBorder = animateColorAsState(target.userBubbleBorder, spec, label = "userBubbleBorder").value,
        proseRule = animateColorAsState(target.proseRule, spec, label = "proseRule").value,
        cvGreen = target.cvGreen,
        cvYellow = target.cvYellow,
        cvOrange = target.cvOrange,
        cvRed = target.cvRed,
        errorContainer = target.errorContainer,
        onErrorContainer = target.onErrorContainer,
        rarityCommon = target.rarityCommon,
        rarityRare = target.rarityRare,
        rarityEpic = target.rarityEpic,
        rarityLegendary = target.rarityLegendary,
        barNeutral = target.barNeutral,
        avatars = target.avatars
    )
}

private val NovelChatShapes = Shapes(
    extraSmall = RoundedCornerShape(8.dp),
    small = RoundedCornerShape(12.dp),
    medium = RoundedCornerShape(16.dp),
    large = RoundedCornerShape(22.dp),
    extraLarge = RoundedCornerShape(28.dp)
)

@Composable
fun NovelChatTheme(
    appearance: AppearancePreferences = AppearancePreferences(),
    appearanceController: AppearanceController = AppearanceController(),
    content: @Composable () -> Unit
) {
    val systemDark = isSystemInDarkTheme()
    val targetColors = resolveNovelColors(appearance, systemDark)
    val animatedColors = animateNovelColors(targetColors)

    CompositionLocalProvider(
        LocalNovelColors provides animatedColors,
        LocalAppearancePreferences provides appearance,
        LocalAppearanceController provides appearanceController
    ) {
        MaterialTheme(
            colorScheme = animatedColors.toMaterialColorScheme(),
            typography = NovelChatTypography,
            shapes = NovelChatShapes,
            content = content
        )
    }
}
