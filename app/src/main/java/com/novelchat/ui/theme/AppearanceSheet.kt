package com.novelchat.ui.theme

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.AutoAwesome
import androidx.compose.material.icons.outlined.Check
import androidx.compose.material.icons.outlined.DarkMode
import androidx.compose.material.icons.outlined.LightMode
import androidx.compose.material.icons.outlined.Palette
import androidx.compose.material.icons.outlined.SettingsBrightness
import androidx.compose.material.icons.outlined.TextFields
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Slider
import androidx.compose.material3.SliderDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

/**
 * Google Chrome-style 3-zone circular theme swatch:
 * Top half = canvas, bottom-left = primaryContainer, bottom-right = primary.
 */
@Composable
fun ChromeThemeSwatch(
    canvasColor: Color,
    containerColor: Color,
    primaryColor: Color,
    selected: Boolean,
    size: Dp = 44.dp,
    isRainbowCustom: Boolean = false,
    modifier: Modifier = Modifier
) {
    val activeRing = AmberPrimary
    val idleRing = Hairline
    val checkColor = OnAmberPrimary

    Box(
        modifier = modifier.size(size),
        contentAlignment = Alignment.Center
    ) {
        Canvas(modifier = Modifier.size(size)) {
            val strokePx = if (selected) 2.5.dp.toPx() else 1.2.dp.toPx()
            val inset = strokePx + 2.dp.toPx()
            val diameter = this.size.minDimension - inset * 2f
            val topLeft = Offset(inset, inset)
            val arcSize = Size(diameter, diameter)

            // Outer selection / rainbow ring
            if (isRainbowCustom && !selected) {
                drawCircle(
                    brush = Brush.sweepGradient(
                        listOf(
                            Color(0xFFEA4335),
                            Color(0xFFFBBC05),
                            Color(0xFF34A853),
                            Color(0xFF4285F4),
                            Color(0xFF9C27B0),
                            Color(0xFFEA4335)
                        )
                    ),
                    radius = this.size.minDimension / 2f - strokePx / 2f,
                    style = Stroke(width = 2.dp.toPx())
                )
            } else {
                drawCircle(
                    color = if (selected) activeRing else idleRing,
                    radius = this.size.minDimension / 2f - strokePx / 2f,
                    style = Stroke(width = strokePx)
                )
            }

            // Top semicircle: canvas
            drawArc(
                color = canvasColor,
                startAngle = 180f,
                sweepAngle = 180f,
                useCenter = true,
                topLeft = topLeft,
                size = arcSize
            )
            // Bottom-left quadrant: primaryContainer
            drawArc(
                color = containerColor,
                startAngle = 90f,
                sweepAngle = 90f,
                useCenter = true,
                topLeft = topLeft,
                size = arcSize
            )
            // Bottom-right quadrant: primary
            drawArc(
                color = primaryColor,
                startAngle = 0f,
                sweepAngle = 90f,
                useCenter = true,
                topLeft = topLeft,
                size = arcSize
            )
        }

        if (selected) {
            val badgeSize = if (size <= 30.dp) 13.dp else 18.dp
            val iconSize = if (size <= 30.dp) 9.dp else 12.dp
            Box(
                modifier = Modifier
                    .size(badgeSize)
                    .clip(CircleShape)
                    .background(activeRing),
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    imageVector = Icons.Outlined.Check,
                    contentDescription = null,
                    tint = checkColor,
                    modifier = Modifier.size(iconSize)
                )
            }
        }
    }
}

@Composable
fun AppearanceControls(
    appearance: AppearancePreferences,
    onUpdate: (AppearancePreferences) -> Unit,
    modifier: Modifier = Modifier
) {
    val activeColors = LocalNovelColors.current
    val customPreview = remember(appearance.customSeedHex, appearance.customMode, activeColors.isDark) {
        val dark = when (appearance.customMode) {
            CustomThemeMode.DARK -> true
            CustomThemeMode.LIGHT -> false
            CustomThemeMode.SYSTEM -> activeColors.isDark
        }
        deriveCustomPalette(appearance.customSeedHex, dark)
    }

    var hexDraft by remember(appearance.customSeedHex) {
        mutableStateOf(appearance.customSeedHex)
    }
    val initialHsl = remember(appearance.customSeedHex) {
        val (r, g, b) = ThemeColorMath.hexToRgb(appearance.customSeedHex)
        ThemeColorMath.rgbToHsl(r, g, b)
    }
    var sliderHue by remember { mutableFloatStateOf(initialHsl.first) }
    var sliderSat by remember { mutableFloatStateOf(initialHsl.second.coerceIn(12f, 92f)) }

    LaunchedEffect(appearance.customSeedHex) {
        val (r, g, b) = ThemeColorMath.hexToRgb(appearance.customSeedHex)
        val (h, s, _) = ThemeColorMath.rgbToHsl(r, g, b)
        sliderHue = h
        sliderSat = s.coerceIn(12f, 92f)
    }

    Column(
        modifier = modifier.fillMaxWidth(),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        // Section 1: 5 Curated Themes + Custom Color
        Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                Icon(
                    imageVector = Icons.Outlined.Palette,
                    contentDescription = null,
                    tint = AmberPrimary,
                    modifier = Modifier.size(15.dp)
                )
                Text(
                    text = "精选主题与自定配色",
                    color = InkSecondary,
                    fontSize = 12.sp,
                    fontWeight = FontWeight.SemiBold,
                    letterSpacing = 0.4.sp
                )
            }

            // Two 3-column rows: 5 curated themes + Custom
            val row1 = CuratedThemePresets.take(3)
            val row2 = CuratedThemePresets.drop(3)

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                row1.forEach { preset ->
                    ThemePresetTile(
                        name = preset.name,
                        tagline = preset.tagline,
                        canvasColor = preset.colors.canvas,
                        containerColor = preset.colors.primaryContainer,
                        primaryColor = preset.colors.primary,
                        selected = appearance.preset == preset.id,
                        onClick = { onUpdate(appearance.copy(preset = preset.id)) },
                        modifier = Modifier.weight(1f)
                    )
                }
            }

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                row2.forEach { preset ->
                    ThemePresetTile(
                        name = preset.name,
                        tagline = preset.tagline,
                        canvasColor = preset.colors.canvas,
                        containerColor = preset.colors.primaryContainer,
                        primaryColor = preset.colors.primary,
                        selected = appearance.preset == preset.id,
                        onClick = { onUpdate(appearance.copy(preset = preset.id)) },
                        modifier = Modifier.weight(1f)
                    )
                }
                ThemePresetTile(
                    name = "自定义色彩",
                    tagline = "像 Chrome 调色",
                    canvasColor = customPreview.canvas,
                    containerColor = customPreview.primaryContainer,
                    primaryColor = customPreview.primary,
                    selected = appearance.preset == ThemePresetId.CUSTOM,
                    isRainbowCustom = true,
                    onClick = { onUpdate(appearance.copy(preset = ThemePresetId.CUSTOM)) },
                    modifier = Modifier.weight(1f)
                )
            }
        }

        // Section 2: Google Chrome-style Custom Theme Studio
        AnimatedVisibility(
            visible = appearance.preset == ThemePresetId.CUSTOM,
            enter = fadeIn() + expandVertically(),
            exit = fadeOut() + shrinkVertically()
        ) {
            Surface(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(18.dp),
                color = SurfaceLow,
                border = BorderStroke(1.dp, Hairline.copy(alpha = 0.7f))
            ) {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(14.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            Icon(
                                imageVector = Icons.Outlined.AutoAwesome,
                                contentDescription = null,
                                tint = AmberPrimary,
                                modifier = Modifier.size(15.dp)
                            )
                            Text(
                                text = "自定义主题色",
                                color = InkPrimary,
                                fontSize = 14.sp,
                                fontWeight = FontWeight.SemiBold
                            )
                        }
                        Text(
                            text = appearance.customSeedHex,
                            color = InkSecondary,
                            fontSize = 12.sp,
                            fontFamily = FontFamily.Monospace
                        )
                    }

                    // Light / Dark / System segmented pill
                    SegmentedPillTrack {
                        CustomModeButton(
                            mode = CustomThemeMode.LIGHT,
                            icon = Icons.Outlined.LightMode,
                            selected = appearance.customMode == CustomThemeMode.LIGHT,
                            onClick = { onUpdate(appearance.copy(preset = ThemePresetId.CUSTOM, customMode = CustomThemeMode.LIGHT)) },
                            modifier = Modifier.weight(1f)
                        )
                        CustomModeButton(
                            mode = CustomThemeMode.DARK,
                            icon = Icons.Outlined.DarkMode,
                            selected = appearance.customMode == CustomThemeMode.DARK,
                            onClick = { onUpdate(appearance.copy(preset = ThemePresetId.CUSTOM, customMode = CustomThemeMode.DARK)) },
                            modifier = Modifier.weight(1f)
                        )
                        CustomModeButton(
                            mode = CustomThemeMode.SYSTEM,
                            icon = Icons.Outlined.SettingsBrightness,
                            selected = appearance.customMode == CustomThemeMode.SYSTEM,
                            onClick = { onUpdate(appearance.copy(preset = ThemePresetId.CUSTOM, customMode = CustomThemeMode.SYSTEM)) },
                            modifier = Modifier.weight(1f)
                        )
                    }

                    // 12 Chrome quick seed circles (2 rows of 6)
                    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        ChromeCustomSeeds.chunked(6).forEach { rowSeeds ->
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween
                            ) {
                                rowSeeds.forEach { seed ->
                                    val isSeedSelected =
                                        appearance.customSeedHex.equals(seed.hex, ignoreCase = true)
                                    val dotColor = remember(seed.hex) {
                                        ThemeColorMath.hexToColor(seed.hex)
                                    }
                                    Box(
                                        modifier = Modifier
                                            .size(38.dp)
                                            .clip(CircleShape)
                                            .border(
                                                width = if (isSeedSelected) 2.dp else 1.dp,
                                                color = if (isSeedSelected) InkPrimary else Hairline.copy(alpha = 0.5f),
                                                shape = CircleShape
                                            )
                                            .padding(3.dp)
                                            .clip(CircleShape)
                                            .background(dotColor)
                                            .clickable {
                                                hexDraft = seed.hex
                                                onUpdate(
                                                    appearance.copy(
                                                        preset = ThemePresetId.CUSTOM,
                                                        customSeedHex = seed.hex
                                                    )
                                                )
                                            },
                                        contentAlignment = Alignment.Center
                                    ) {
                                        if (isSeedSelected) {
                                            Icon(
                                                imageVector = Icons.Outlined.Check,
                                                contentDescription = seed.name,
                                                tint = Color.White,
                                                modifier = Modifier.size(16.dp)
                                            )
                                        }
                                    }
                                }
                            }
                        }
                    }

                    // Interactive Hue Spectrum Slider (thumb centered directly on rainbow track)
                    Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Text("色相光谱", color = InkSecondary, fontSize = 11.sp, fontWeight = FontWeight.Medium)
                            Text("${sliderHue.toInt()}°", color = InkMuted, fontSize = 11.sp, fontFamily = FontFamily.Monospace)
                        }
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(36.dp),
                            contentAlignment = Alignment.Center
                        ) {
                            Box(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(horizontal = 6.dp)
                                    .height(12.dp)
                                    .clip(CircleShape)
                                    .background(
                                        Brush.horizontalGradient(
                                            listOf(
                                                Color(0xFFE53935),
                                                Color(0xFFFB8C00),
                                                Color(0xFFFDD835),
                                                Color(0xFF43A047),
                                                Color(0xFF00ACC1),
                                                Color(0xFF1E88E5),
                                                Color(0xFF8E24AA),
                                                Color(0xFFE53935)
                                            )
                                        )
                                    )
                            )
                            Slider(
                                value = sliderHue,
                                onValueChange = { newHue ->
                                    sliderHue = newHue
                                    val nextHex = ThemeColorMath.hslToHex(newHue, sliderSat, 48f)
                                    hexDraft = nextHex
                                    onUpdate(
                                        appearance.copy(
                                            preset = ThemePresetId.CUSTOM,
                                            customSeedHex = nextHex
                                        )
                                    )
                                },
                                valueRange = 0f..359f,
                                colors = SliderDefaults.colors(
                                    thumbColor = ThemeColorMath.hexToColor(appearance.customSeedHex),
                                    activeTrackColor = Color.Transparent,
                                    inactiveTrackColor = Color.Transparent,
                                    activeTickColor = Color.Transparent,
                                    inactiveTickColor = Color.Transparent
                                ),
                                modifier = Modifier.fillMaxWidth()
                            )
                        }
                    }

                    // Saturation slider
                    Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Text("色彩饱和度", color = InkSecondary, fontSize = 11.sp, fontWeight = FontWeight.Medium)
                            Text("${sliderSat.toInt()}%", color = InkMuted, fontSize = 11.sp, fontFamily = FontFamily.Monospace)
                        }
                        Slider(
                            value = sliderSat,
                            onValueChange = { newSat ->
                                sliderSat = newSat
                                val nextHex = ThemeColorMath.hslToHex(sliderHue, newSat, 48f)
                                hexDraft = nextHex
                                onUpdate(
                                    appearance.copy(
                                        preset = ThemePresetId.CUSTOM,
                                        customSeedHex = nextHex
                                    )
                                )
                            },
                            valueRange = 6f..92f,
                            colors = SliderDefaults.colors(
                                thumbColor = AmberPrimary,
                                activeTrackColor = AmberPrimary,
                                inactiveTrackColor = SurfaceHigh
                            ),
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(30.dp)
                        )
                    }

                    // Hex manual input
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        Box(
                            modifier = Modifier
                                .size(32.dp)
                                .clip(RoundedCornerShape(10.dp))
                                .background(ThemeColorMath.hexToColor(appearance.customSeedHex))
                                .border(1.dp, Hairline, RoundedCornerShape(10.dp))
                        )
                        OutlinedTextField(
                            value = hexDraft,
                            onValueChange = { raw ->
                                val filtered = raw.take(7)
                                hexDraft = filtered
                                val clean = filtered.trim().removePrefix("#")
                                if (clean.length == 6 && clean.all { it in '0'..'9' || it in 'a'..'f' || it in 'A'..'F' }) {
                                    onUpdate(
                                        appearance.copy(
                                            preset = ThemePresetId.CUSTOM,
                                            customSeedHex = "#${clean.uppercase()}"
                                        )
                                    )
                                }
                            },
                            singleLine = true,
                            placeholder = { Text("#1A73E8", fontSize = 13.sp) },
                            shape = RoundedCornerShape(12.dp),
                            colors = novelTextFieldColors(containerColor = SurfaceBase),
                            modifier = Modifier.weight(1f)
                        )
                    }

                    // Live 5-tone palette bar
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        listOf(
                            "画布" to customPreview.canvas,
                            "卡片" to customPreview.surfaceBase,
                            "主色" to customPreview.primary,
                            "容器" to customPreview.primaryContainer,
                            "点缀" to customPreview.tertiary
                        ).forEach { (label, color) ->
                            Column(
                                modifier = Modifier.weight(1f),
                                horizontalAlignment = Alignment.CenterHorizontally,
                                verticalArrangement = Arrangement.spacedBy(3.dp)
                            ) {
                                Box(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .height(18.dp)
                                        .clip(RoundedCornerShape(6.dp))
                                        .background(color)
                                        .border(0.8.dp, Hairline.copy(alpha = 0.6f), RoundedCornerShape(6.dp))
                                )
                                Text(label, color = InkMuted, fontSize = 10.sp)
                            }
                        }
                    }
                }
            }
        }

        // Section 3: Apple Books-style Reading Typography
        Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                Icon(
                    imageVector = Icons.Outlined.TextFields,
                    contentDescription = null,
                    tint = AmberPrimary,
                    modifier = Modifier.size(15.dp)
                )
                Text(
                    text = "阅读排版（Apple Books 风格）",
                    color = InkSecondary,
                    fontSize = 12.sp,
                    fontWeight = FontWeight.SemiBold,
                    letterSpacing = 0.4.sp
                )
            }

            SegmentedPillTrack {
                ReadingFont.entries.forEach { font ->
                    SegmentedPillOption(
                        label = font.label,
                        selected = appearance.readingFont == font,
                        onClick = { onUpdate(appearance.copy(readingFont = font)) },
                        modifier = Modifier.weight(1f)
                    )
                }
            }

            SegmentedPillTrack {
                ReadingSize.entries.forEach { size ->
                    SegmentedPillOption(
                        label = size.label,
                        selected = appearance.readingSize == size,
                        onClick = { onUpdate(appearance.copy(readingSize = size)) },
                        modifier = Modifier.weight(1f)
                    )
                }
            }

            // Live Prose Preview Card
            Surface(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(16.dp),
                color = SurfaceLow,
                border = BorderStroke(1.dp, Hairline.copy(alpha = 0.65f))
            ) {
                Column(
                    modifier = Modifier.padding(horizontal = 14.dp, vertical = 12.dp),
                    verticalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text("阅读预览", color = InkMuted, fontSize = 11.sp, fontWeight = FontWeight.Medium)
                        Text(
                            text = "${appearance.readingFont.label} · ${appearance.readingSize.label}",
                            color = AmberPrimary,
                            fontSize = 11.sp,
                            fontWeight = FontWeight.Medium
                        )
                    }
                    Text(
                        text = "终南山松风猎猎，青石演武场上云雾初散。少年立于阶下，眉宇间却藏着几分不肯低头的倔强。",
                        color = InkPrimary,
                        fontFamily = appearance.readingFont.fontFamily,
                        fontSize = appearance.readingSize.phoneFontSize,
                        lineHeight = appearance.readingSize.phoneLineHeight
                    )
                }
            }
        }
    }
}

@Composable
private fun ThemePresetTile(
    name: String,
    tagline: String,
    canvasColor: Color,
    containerColor: Color,
    primaryColor: Color,
    selected: Boolean,
    isRainbowCustom: Boolean = false,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    Surface(
        modifier = modifier
            .clip(RoundedCornerShape(16.dp))
            .clickable(onClick = onClick),
        shape = RoundedCornerShape(16.dp),
        color = if (selected) AmberContainer.copy(alpha = 0.55f) else SurfaceLow,
        border = BorderStroke(
            width = if (selected) 1.5.dp else 1.dp,
            color = if (selected) AmberPrimary.copy(alpha = 0.85f) else Hairline.copy(alpha = 0.65f)
        )
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 8.dp, vertical = 10.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(6.dp)
        ) {
            ChromeThemeSwatch(
                canvasColor = canvasColor,
                containerColor = containerColor,
                primaryColor = primaryColor,
                selected = selected,
                size = 42.dp,
                isRainbowCustom = isRainbowCustom
            )
            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                Text(
                    text = name,
                    color = if (selected) InkPrimary else InkPrimary.copy(alpha = 0.9f),
                    fontSize = 12.sp,
                    fontWeight = if (selected) FontWeight.SemiBold else FontWeight.Medium,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
                Text(
                    text = tagline,
                    color = InkMuted,
                    fontSize = 10.sp,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
            }
        }
    }
}

@Composable
private fun CustomModeButton(
    mode: CustomThemeMode,
    icon: ImageVector,
    selected: Boolean,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    SegmentedPillOption(
        label = mode.label,
        selected = selected,
        onClick = onClick,
        icon = icon,
        modifier = modifier
    )
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AppearanceBottomSheet(
    appearance: AppearancePreferences,
    onUpdate: (AppearancePreferences) -> Unit,
    onDismiss: () -> Unit
) {
    val sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)
    ModalBottomSheet(
        onDismissRequest = onDismiss,
        sheetState = sheetState,
        containerColor = SurfaceBase,
        contentColor = InkPrimary,
        shape = RoundedCornerShape(topStart = 28.dp, topEnd = 28.dp)
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .navigationBarsPadding()
                .padding(horizontal = 20.dp)
                .padding(bottom = 20.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                    Text(
                        text = "外观与配色主题",
                        color = InkPrimary,
                        fontSize = 18.sp,
                        fontWeight = FontWeight.SemiBold
                    )
                    Text(
                        text = "5 套精选主题 + 自定义取色器，全局即时生效",
                        color = InkSecondary,
                        fontSize = 12.sp
                    )
                }
                Button(
                    onClick = onDismiss,
                    shape = CircleShape,
                    colors = ButtonDefaults.buttonColors(
                        containerColor = AmberPrimary,
                        contentColor = OnAmberPrimary
                    )
                ) {
                    Text("完成", fontWeight = FontWeight.SemiBold, fontSize = 13.sp)
                }
            }

            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .weight(1f, fill = false)
                    .verticalScroll(rememberScrollState())
            ) {
                AppearanceControls(
                    appearance = appearance,
                    onUpdate = onUpdate
                )
                Spacer(Modifier.height(10.dp))
            }
        }
    }
}
