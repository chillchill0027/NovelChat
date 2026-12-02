package com.novelchat.ui.theme

import androidx.compose.runtime.Immutable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.unit.TextUnit
import androidx.compose.ui.unit.sp
import kotlin.math.abs
import kotlin.math.max
import kotlin.math.min
import kotlin.math.roundToInt

enum class ThemePresetId(val storageKey: String) {
    MIDNIGHT_INK("midnight_ink"),
    WARM_PAPER("warm_paper"),
    GOOGLE_DAYLIGHT("google_daylight"),
    FOREST_SLATE("forest_slate"),
    CINNABAR_SCROLL("cinnabar_scroll"),
    CUSTOM("custom");

    companion object {
        fun fromStorageKey(key: String?): ThemePresetId =
            entries.firstOrNull { it.storageKey == key } ?: MIDNIGHT_INK
    }
}

enum class CustomThemeMode(val storageKey: String, val label: String) {
    LIGHT("light", "浅色"),
    DARK("dark", "深色"),
    SYSTEM("system", "跟随系统");

    companion object {
        fun fromStorageKey(key: String?): CustomThemeMode =
            entries.firstOrNull { it.storageKey == key } ?: DARK
    }
}

enum class ReadingFont(
    val storageKey: String,
    val label: String,
    val fontFamily: FontFamily
) {
    SANS("sans", "无衬线", FontFamily.SansSerif),
    SERIF("serif", "宋体书卷", FontFamily.Serif);

    companion object {
        fun fromStorageKey(key: String?): ReadingFont =
            entries.firstOrNull { it.storageKey == key } ?: SANS
    }
}

enum class ReadingSize(
    val storageKey: String,
    val label: String,
    val phoneFontSize: TextUnit,
    val phoneLineHeight: TextUnit,
    val tabletFontSize: TextUnit,
    val tabletLineHeight: TextUnit
) {
    COMPACT("compact", "紧凑", 15.sp, 25.sp, 15.5.sp, 26.sp),
    STANDARD("standard", "标准", 16.5.sp, 28.sp, 17.5.sp, 30.sp),
    COMFORTABLE("comfortable", "舒适", 18.sp, 31.sp, 19.sp, 33.sp);

    companion object {
        fun fromStorageKey(key: String?): ReadingSize =
            entries.firstOrNull { it.storageKey == key } ?: STANDARD
    }
}

@Immutable
data class AppearancePreferences(
    val preset: ThemePresetId = ThemePresetId.MIDNIGHT_INK,
    val customSeedHex: String = "#1A73E8",
    val customMode: CustomThemeMode = CustomThemeMode.DARK,
    val readingFont: ReadingFont = ReadingFont.SANS,
    val readingSize: ReadingSize = ReadingSize.STANDARD
)

@Immutable
data class NovelColors(
    val id: ThemePresetId,
    val isDark: Boolean,
    val canvas: Color,
    val surfaceLowest: Color,
    val surfaceLow: Color,
    val surfaceBase: Color,
    val surfaceHigh: Color,
    val surfaceHighest: Color,
    val primary: Color,
    val onPrimary: Color,
    val primaryContainer: Color,
    val onPrimaryContainer: Color,
    val secondary: Color,
    val onSecondary: Color,
    val secondaryContainer: Color,
    val onSecondaryContainer: Color,
    val tertiary: Color,
    val onTertiary: Color,
    val tertiaryContainer: Color,
    val onTertiaryContainer: Color,
    val inkPrimary: Color,
    val inkSecondary: Color,
    val inkMuted: Color,
    val hairline: Color,
    val userBubble: Color,
    val userBubbleBorder: Color,
    val proseRule: Color,
    val cvGreen: Color,
    val cvYellow: Color,
    val cvOrange: Color,
    val cvRed: Color,
    val errorContainer: Color,
    val onErrorContainer: Color,
    val rarityCommon: Color,
    val rarityRare: Color,
    val rarityEpic: Color,
    val rarityLegendary: Color,
    val barNeutral: Color,
    val avatars: List<Pair<Color, Color>>
)

@Immutable
data class ThemePresetMeta(
    val id: ThemePresetId,
    val name: String,
    val tagline: String,
    val isDark: Boolean,
    val colors: NovelColors
)

@Immutable
data class SeedColorOption(
    val hex: String,
    val name: String
)

private val DarkAvatars = listOf(
    Color(0xFF352B19) to Color(0xFFF0CE86),
    Color(0xFF19322D) to Color(0xFF84D9C0),
    Color(0xFF232A40) to Color(0xFFAEBEF0),
    Color(0xFF34222D) to Color(0xFFE8A4C4),
    Color(0xFF2D253C) to Color(0xFFCBB0F5),
    Color(0xFF222F3A) to Color(0xFF8CC5EA)
)

private val LightAvatars = listOf(
    Color(0xFFF4E5C7) to Color(0xFF7A4908),
    Color(0xFFD6EFE6) to Color(0xFF135E4B),
    Color(0xFFDCE6FA) to Color(0xFF264488),
    Color(0xFFF7DDE8) to Color(0xFF8E2854),
    Color(0xFFE7DDF8) to Color(0xFF532F8E),
    Color(0xFFD9EDF8) to Color(0xFF1B5A7A)
)

val MidnightInkColors = NovelColors(
    id = ThemePresetId.MIDNIGHT_INK,
    isDark = true,
    canvas = Color(0xFF0E1014),
    surfaceLowest = Color(0xFF090B0E),
    surfaceLow = Color(0xFF15181F),
    surfaceBase = Color(0xFF1B1F28),
    surfaceHigh = Color(0xFF232834),
    surfaceHighest = Color(0xFF2D3342),
    primary = Color(0xFFE7C278),
    onPrimary = Color(0xFF231904),
    primaryContainer = Color(0xFF362B16),
    onPrimaryContainer = Color(0xFFFBE2AC),
    secondary = Color(0xFFB5C1E3),
    onSecondary = Color(0xFF1B2338),
    secondaryContainer = Color(0xFF252B3D),
    onSecondaryContainer = Color(0xFFDCE4FA),
    tertiary = Color(0xFF7AD0B8),
    onTertiary = Color(0xFF0A2720),
    tertiaryContainer = Color(0xFF17332C),
    onTertiaryContainer = Color(0xFFB6F0DF),
    inkPrimary = Color(0xFFECEAE4),
    inkSecondary = Color(0xFFA0A8B6),
    inkMuted = Color(0xFF6E7686),
    hairline = Color(0xFF292F3C),
    userBubble = Color(0xFF222A3A),
    userBubbleBorder = Color(0xFF333F56),
    proseRule = Color(0xFF54472C),
    cvGreen = Color(0xFF6ED49B),
    cvYellow = Color(0xFFEAC86B),
    cvOrange = Color(0xFFEE9F62),
    cvRed = Color(0xFFF07B84),
    errorContainer = Color(0xFF3B1B20),
    onErrorContainer = Color(0xFFFFD9DC),
    rarityCommon = Color(0xFFA3B0BE),
    rarityRare = Color(0xFF7CB4F8),
    rarityEpic = Color(0xFFC29EF8),
    rarityLegendary = Color(0xFFEBC86E),
    barNeutral = Color(0xFF83B1DE),
    avatars = DarkAvatars
)

val WarmPaperColors = NovelColors(
    id = ThemePresetId.WARM_PAPER,
    isDark = false,
    canvas = Color(0xFFF6F2EA),
    surfaceLowest = Color(0xFFFCFAF5),
    surfaceLow = Color(0xFFEFE9DD),
    surfaceBase = Color(0xFFFFFDF9),
    surfaceHigh = Color(0xFFEAE3D5),
    surfaceHighest = Color(0xFFE0D7C6),
    primary = Color(0xFF9A5B13),
    onPrimary = Color(0xFFFFFFFF),
    primaryContainer = Color(0xFFF3E3C8),
    onPrimaryContainer = Color(0xFF4E2B03),
    secondary = Color(0xFF4B5C78),
    onSecondary = Color(0xFFFFFFFF),
    secondaryContainer = Color(0xFFE2E8F2),
    onSecondaryContainer = Color(0xFF223149),
    tertiary = Color(0xFF1B735C),
    onTertiary = Color(0xFFFFFFFF),
    tertiaryContainer = Color(0xFFD7EEE6),
    onTertiaryContainer = Color(0xFF0C4032),
    inkPrimary = Color(0xFF1F1B16),
    inkSecondary = Color(0xFF5F584D),
    inkMuted = Color(0xFF8B8275),
    hairline = Color(0xFFE4DCCD),
    userBubble = Color(0xFFEFE5D3),
    userBubbleBorder = Color(0xFFDECDB1),
    proseRule = Color(0xFFC9A875),
    cvGreen = Color(0xFF18794E),
    cvYellow = Color(0xFF9A6700),
    cvOrange = Color(0xFFC05621),
    cvRed = Color(0xFFC62828),
    errorContainer = Color(0xFFFDECEC),
    onErrorContainer = Color(0xFF7F1D1D),
    rarityCommon = Color(0xFF64748B),
    rarityRare = Color(0xFF1D4ED8),
    rarityEpic = Color(0xFF7C3AED),
    rarityLegendary = Color(0xFFB45309),
    barNeutral = Color(0xFF3B6FA0),
    avatars = LightAvatars
)

val GoogleDaylightColors = NovelColors(
    id = ThemePresetId.GOOGLE_DAYLIGHT,
    isDark = false,
    canvas = Color(0xFFF6F8FC),
    surfaceLowest = Color(0xFFFFFFFF),
    surfaceLow = Color(0xFFEDF2FA),
    surfaceBase = Color(0xFFFFFFFF),
    surfaceHigh = Color(0xFFE3EAF6),
    surfaceHighest = Color(0xFFD7E0F0),
    primary = Color(0xFF1A73E8),
    onPrimary = Color(0xFFFFFFFF),
    primaryContainer = Color(0xFFD3E3FD),
    onPrimaryContainer = Color(0xFF041E49),
    secondary = Color(0xFF52607A),
    onSecondary = Color(0xFFFFFFFF),
    secondaryContainer = Color(0xFFE3E9F5),
    onSecondaryContainer = Color(0xFF1D293D),
    tertiary = Color(0xFF0F766E),
    onTertiary = Color(0xFFFFFFFF),
    tertiaryContainer = Color(0xFFD2F0EC),
    onTertiaryContainer = Color(0xFF083D38),
    inkPrimary = Color(0xFF1F2329),
    inkSecondary = Color(0xFF5A6270),
    inkMuted = Color(0xFF838C9C),
    hairline = Color(0xFFDFE5F0),
    userBubble = Color(0xFFE4EEFD),
    userBubbleBorder = Color(0xFFC7DCFC),
    proseRule = Color(0xFF93B9F4),
    cvGreen = Color(0xFF18794E),
    cvYellow = Color(0xFF9A6700),
    cvOrange = Color(0xFFC05621),
    cvRed = Color(0xFFC62828),
    errorContainer = Color(0xFFFDECEC),
    onErrorContainer = Color(0xFF7F1D1D),
    rarityCommon = Color(0xFF64748B),
    rarityRare = Color(0xFF1D4ED8),
    rarityEpic = Color(0xFF7C3AED),
    rarityLegendary = Color(0xFFB45309),
    barNeutral = Color(0xFF3B6FA0),
    avatars = LightAvatars
)

val ForestSlateColors = NovelColors(
    id = ThemePresetId.FOREST_SLATE,
    isDark = true,
    canvas = Color(0xFF0B1311),
    surfaceLowest = Color(0xFF070D0B),
    surfaceLow = Color(0xFF111C19),
    surfaceBase = Color(0xFF162420),
    surfaceHigh = Color(0xFF1F302B),
    surfaceHighest = Color(0xFF293D37),
    primary = Color(0xFF72D1B4),
    onPrimary = Color(0xFF06241B),
    primaryContainer = Color(0xFF15362C),
    onPrimaryContainer = Color(0xFFB4F1DD),
    secondary = Color(0xFFA9C5D9),
    onSecondary = Color(0xFF142633),
    secondaryContainer = Color(0xFF1D2F3A),
    onSecondaryContainer = Color(0xFFD3E7F5),
    tertiary = Color(0xFFE3C27D),
    onTertiary = Color(0xFF261C06),
    tertiaryContainer = Color(0xFF362C17),
    onTertiaryContainer = Color(0xFFFBE4B1),
    inkPrimary = Color(0xFFE7EFEA),
    inkSecondary = Color(0xFF94ABA2),
    inkMuted = Color(0xFF637A72),
    hairline = Color(0xFF22342E),
    userBubble = Color(0xFF1A2D28),
    userBubbleBorder = Color(0xFF2C463F),
    proseRule = Color(0xFF2F5C4E),
    cvGreen = Color(0xFF6ED49B),
    cvYellow = Color(0xFFEAC86B),
    cvOrange = Color(0xFFEE9F62),
    cvRed = Color(0xFFF07B84),
    errorContainer = Color(0xFF3B1B20),
    onErrorContainer = Color(0xFFFFD9DC),
    rarityCommon = Color(0xFFA3B0BE),
    rarityRare = Color(0xFF7CB4F8),
    rarityEpic = Color(0xFFC29EF8),
    rarityLegendary = Color(0xFFEBC86E),
    barNeutral = Color(0xFF83B1DE),
    avatars = DarkAvatars
)

val CinnabarScrollColors = NovelColors(
    id = ThemePresetId.CINNABAR_SCROLL,
    isDark = false,
    canvas = Color(0xFFF3ECE1),
    surfaceLowest = Color(0xFFFBF7F0),
    surfaceLow = Color(0xFFEAE0D0),
    surfaceBase = Color(0xFFFCF8F2),
    surfaceHigh = Color(0xFFE4D8C6),
    surfaceHighest = Color(0xFFD9CBB6),
    primary = Color(0xFFB23A2B),
    onPrimary = Color(0xFFFFFFFF),
    primaryContainer = Color(0xFFF6DCD7),
    onPrimaryContainer = Color(0xFF56150D),
    secondary = Color(0xFF495E6D),
    onSecondary = Color(0xFFFFFFFF),
    secondaryContainer = Color(0xFFDFEAEE),
    onSecondaryContainer = Color(0xFF1F303C),
    tertiary = Color(0xFF286E5C),
    onTertiary = Color(0xFFFFFFFF),
    tertiaryContainer = Color(0xFFD6ECE5),
    onTertiaryContainer = Color(0xFF0F3D32),
    inkPrimary = Color(0xFF261E18),
    inkSecondary = Color(0xFF65584D),
    inkMuted = Color(0xFF918275),
    hairline = Color(0xFFDFD3C2),
    userBubble = Color(0xFFF2E2DB),
    userBubbleBorder = Color(0xFFE3C5BA),
    proseRule = Color(0xFFC98376),
    cvGreen = Color(0xFF18794E),
    cvYellow = Color(0xFF9A6700),
    cvOrange = Color(0xFFC05621),
    cvRed = Color(0xFFC62828),
    errorContainer = Color(0xFFFDECEC),
    onErrorContainer = Color(0xFF7F1D1D),
    rarityCommon = Color(0xFF64748B),
    rarityRare = Color(0xFF1D4ED8),
    rarityEpic = Color(0xFF7C3AED),
    rarityLegendary = Color(0xFFB45309),
    barNeutral = Color(0xFF3B6FA0),
    avatars = LightAvatars
)

val CuratedThemePresets: List<ThemePresetMeta> = listOf(
    ThemePresetMeta(
        id = ThemePresetId.MIDNIGHT_INK,
        name = "墨夜暖灯",
        tagline = "OLED 暗色书房",
        isDark = true,
        colors = MidnightInkColors
    ),
    ThemePresetMeta(
        id = ThemePresetId.WARM_PAPER,
        name = "宣纸日光",
        tagline = "Apple Books 护眼",
        isDark = false,
        colors = WarmPaperColors
    ),
    ThemePresetMeta(
        id = ThemePresetId.GOOGLE_DAYLIGHT,
        name = "晴空纯净",
        tagline = "Google M3 浅色",
        isDark = false,
        colors = GoogleDaylightColors
    ),
    ThemePresetMeta(
        id = ThemePresetId.FOREST_SLATE,
        name = "松烟青墨",
        tagline = "暗色翡翠松林",
        isDark = true,
        colors = ForestSlateColors
    ),
    ThemePresetMeta(
        id = ThemePresetId.CINNABAR_SCROLL,
        name = "朱砂古卷",
        tagline = "宋刻古籍宣纸",
        isDark = false,
        colors = CinnabarScrollColors
    )
)

val ChromeCustomSeeds: List<SeedColorOption> = listOf(
    SeedColorOption("#1A73E8", "晴空蓝"),
    SeedColorOption("#6750A4", "丁香紫"),
    SeedColorOption("#00897B", "青瓷绿"),
    SeedColorOption("#C87D18", "暖琥珀"),
    SeedColorOption("#D81B60", "莓果红"),
    SeedColorOption("#3949AB", "群青蓝"),
    SeedColorOption("#E65100", "落日橙"),
    SeedColorOption("#2E7D32", "竹叶青"),
    SeedColorOption("#00838F", "深湖蓝"),
    SeedColorOption("#B71C1C", "绯朱红"),
    SeedColorOption("#7B1FA2", "绛紫"),
    SeedColorOption("#455A64", "青岩灰")
)

object ThemeColorMath {
    private val HEX_6 = Regex("^[0-9a-fA-F]{6}$")
    private val HEX_3 = Regex("^[0-9a-fA-F]{3}$")

    fun normalizeHexColor(input: String, fallback: String = "#1A73E8"): String {
        val clean = input.trim().removePrefix("#")
        if (HEX_6.matches(clean)) return "#${clean.uppercase()}"
        if (HEX_3.matches(clean)) {
            val expanded = buildString(6) {
                for (c in clean) {
                    append(c)
                    append(c)
                }
            }
            return "#${expanded.uppercase()}"
        }
        return fallback
    }

    fun hexToRgb(hex: String): Triple<Int, Int, Int> {
        val norm = normalizeHexColor(hex).substring(1)
        return Triple(
            norm.substring(0, 2).toInt(16),
            norm.substring(2, 4).toInt(16),
            norm.substring(4, 6).toInt(16)
        )
    }

    fun hexToColor(hex: String): Color {
        val (r, g, b) = hexToRgb(hex)
        return Color(red = r / 255f, green = g / 255f, blue = b / 255f, alpha = 1f)
    }

    fun rgbToHex(r: Int, g: Int, b: Int): String {
        val rc = r.coerceIn(0, 255)
        val gc = g.coerceIn(0, 255)
        val bc = b.coerceIn(0, 255)
        return "#%02X%02X%02X".format(rc, gc, bc)
    }

    fun rgbToHsl(r: Int, g: Int, b: Int): Triple<Float, Float, Float> {
        val rn = r / 255f
        val gn = g / 255f
        val bn = b / 255f
        val mx = max(rn, max(gn, bn))
        val mn = min(rn, min(gn, bn))
        val l = (mx + mn) / 2f
        if (mx == mn) return Triple(0f, 0f, l * 100f)
        val d = mx - mn
        val s = if (l > 0.5f) d / (2f - mx - mn) else d / (mx + mn)
        val h = when (mx) {
            rn -> (gn - bn) / d + (if (gn < bn) 6f else 0f)
            gn -> (bn - rn) / d + 2f
            else -> (rn - gn) / d + 4f
        }
        return Triple(((h * 60f) % 360f + 360f) % 360f, s * 100f, l * 100f)
    }

    fun hslToRgb(h: Float, s: Float, l: Float): Triple<Int, Int, Int> {
        val hn = ((h % 360f) + 360f) % 360f
        val sn = s.coerceIn(0f, 100f) / 100f
        val ln = l.coerceIn(0f, 100f) / 100f
        val c = (1f - abs(2f * ln - 1f)) * sn
        val x = c * (1f - abs(((hn / 60f) % 2f) - 1f))
        val m = ln - c / 2f
        val (r1, g1, b1) = when {
            hn < 60f -> Triple(c, x, 0f)
            hn < 120f -> Triple(x, c, 0f)
            hn < 180f -> Triple(0f, c, x)
            hn < 240f -> Triple(0f, x, c)
            hn < 300f -> Triple(x, 0f, c)
            else -> Triple(c, 0f, x)
        }
        return Triple(
            ((r1 + m) * 255f).roundToInt().coerceIn(0, 255),
            ((g1 + m) * 255f).roundToInt().coerceIn(0, 255),
            ((b1 + m) * 255f).roundToInt().coerceIn(0, 255)
        )
    }

    fun hslToColor(h: Float, s: Float, l: Float): Color {
        val (r, g, b) = hslToRgb(h, s, l)
        return Color(red = r / 255f, green = g / 255f, blue = b / 255f, alpha = 1f)
    }

    fun hslToHex(h: Float, s: Float, l: Float): String {
        val (r, g, b) = hslToRgb(h, s, l)
        return rgbToHex(r, g, b)
    }
}

/**
 * Material You / Google Chrome-style tonal palette derivation from ANY seed hex color.
 * Keeps parity with Web `deriveCustomPalette`.
 */
fun deriveCustomPalette(seedHex: String, isDark: Boolean): NovelColors {
    val safeHex = ThemeColorMath.normalizeHexColor(seedHex)
    val (r, g, b) = ThemeColorMath.hexToRgb(safeHex)
    val (h, rawS, _) = ThemeColorMath.rgbToHsl(r, g, b)
    val isNeutral = rawS < 8f
    val neutralS = if (isNeutral) 4f else (rawS * 0.22f).coerceIn(7f, 18f)
    val accentS = if (isNeutral) 14f else rawS.coerceIn(44f, 84f)
    val secH = (h + 32f) % 360f
    val tertH = (h + 150f) % 360f

    if (isDark) {
        return NovelColors(
            id = ThemePresetId.CUSTOM,
            isDark = true,
            canvas = ThemeColorMath.hslToColor(h, neutralS, 7.2f),
            surfaceLowest = ThemeColorMath.hslToColor(h, neutralS, 4.8f),
            surfaceLow = ThemeColorMath.hslToColor(h, (neutralS + 2f).coerceIn(4f, 20f), 10.6f),
            surfaceBase = ThemeColorMath.hslToColor(h, (neutralS + 3f).coerceIn(4f, 22f), 13.8f),
            surfaceHigh = ThemeColorMath.hslToColor(h, (neutralS + 4f).coerceIn(5f, 24f), 17.8f),
            surfaceHighest = ThemeColorMath.hslToColor(h, (neutralS + 5f).coerceIn(6f, 26f), 22.5f),
            primary = ThemeColorMath.hslToColor(h, accentS.coerceIn(42f, 86f), 73f),
            onPrimary = ThemeColorMath.hslToColor(h, (accentS * 0.65f).coerceIn(20f, 62f), 11f),
            primaryContainer = ThemeColorMath.hslToColor(h, (accentS * 0.56f).coerceIn(20f, 56f), 22f),
            onPrimaryContainer = ThemeColorMath.hslToColor(h, (accentS * 0.78f).coerceIn(35f, 88f), 89f),
            secondary = ThemeColorMath.hslToColor(secH, (accentS * 0.55f).coerceIn(20f, 58f), 76f),
            onSecondary = ThemeColorMath.hslToColor(secH, 30f, 14f),
            secondaryContainer = ThemeColorMath.hslToColor(secH, (accentS * 0.34f).coerceIn(14f, 38f), 21f),
            onSecondaryContainer = ThemeColorMath.hslToColor(secH, 45f, 88f),
            tertiary = ThemeColorMath.hslToColor(tertH, (accentS * 0.6f).coerceIn(28f, 62f), 70f),
            onTertiary = ThemeColorMath.hslToColor(tertH, 35f, 12f),
            tertiaryContainer = ThemeColorMath.hslToColor(tertH, (accentS * 0.42f).coerceIn(18f, 42f), 19f),
            onTertiaryContainer = ThemeColorMath.hslToColor(tertH, 55f, 86f),
            inkPrimary = ThemeColorMath.hslToColor(h, if (isNeutral) 3f else 10f, 92.5f),
            inkSecondary = ThemeColorMath.hslToColor(h, if (isNeutral) 4f else 11f, 68f),
            inkMuted = ThemeColorMath.hslToColor(h, if (isNeutral) 4f else 10f, 48f),
            hairline = ThemeColorMath.hslToColor(h, (neutralS + 4f).coerceIn(6f, 22f), 21.5f),
            userBubble = ThemeColorMath.hslToColor(h, (accentS * 0.38f).coerceIn(14f, 38f), 19.5f),
            userBubbleBorder = ThemeColorMath.hslToColor(h, (accentS * 0.42f).coerceIn(18f, 44f), 30f),
            proseRule = ThemeColorMath.hslToColor(h, (accentS * 0.48f).coerceIn(18f, 50f), 38f),
            cvGreen = Color(0xFF6ED49B),
            cvYellow = Color(0xFFEAC86B),
            cvOrange = Color(0xFFEE9F62),
            cvRed = Color(0xFFF07B84),
            errorContainer = Color(0xFF3B1B20),
            onErrorContainer = Color(0xFFFFD9DC),
            rarityCommon = Color(0xFFA3B0BE),
            rarityRare = Color(0xFF7CB4F8),
            rarityEpic = Color(0xFFC29EF8),
            rarityLegendary = Color(0xFFEBC86E),
            barNeutral = Color(0xFF83B1DE),
            avatars = DarkAvatars
        )
    }

    val warmHueShift = if (h in 42f..165f) 36f else 42f
    return NovelColors(
        id = ThemePresetId.CUSTOM,
        isDark = false,
        canvas = ThemeColorMath.hslToColor(h, (neutralS * 1.15f).coerceIn(5f, 24f), 96.6f),
        surfaceLowest = Color(0xFFFFFFFF),
        surfaceLow = ThemeColorMath.hslToColor(h, (neutralS * 1.25f).coerceIn(6f, 26f), 93.4f),
        surfaceBase = ThemeColorMath.hslToColor(h, (neutralS * 0.55f).coerceIn(2f, 12f), 99.4f),
        surfaceHigh = ThemeColorMath.hslToColor(h, (neutralS * 1.35f).coerceIn(7f, 28f), 90.2f),
        surfaceHighest = ThemeColorMath.hslToColor(h, (neutralS * 1.4f).coerceIn(8f, 30f), 86.2f),
        primary = ThemeColorMath.hslToColor(h, accentS.coerceIn(44f, 82f), warmHueShift),
        onPrimary = Color(0xFFFFFFFF),
        primaryContainer = ThemeColorMath.hslToColor(h, (accentS * 0.72f).coerceIn(32f, 82f), 90f),
        onPrimaryContainer = ThemeColorMath.hslToColor(h, (accentS * 0.75f).coerceIn(35f, 80f), 20f),
        secondary = ThemeColorMath.hslToColor(secH, (accentS * 0.42f).coerceIn(18f, 46f), 40f),
        onSecondary = Color(0xFFFFFFFF),
        secondaryContainer = ThemeColorMath.hslToColor(secH, (accentS * 0.4f).coerceIn(18f, 46f), 91f),
        onSecondaryContainer = ThemeColorMath.hslToColor(secH, 36f, 20f),
        tertiary = ThemeColorMath.hslToColor(tertH, (accentS * 0.58f).coerceIn(28f, 62f), 34f),
        onTertiary = Color(0xFFFFFFFF),
        tertiaryContainer = ThemeColorMath.hslToColor(tertH, (accentS * 0.5f).coerceIn(24f, 54f), 90f),
        onTertiaryContainer = ThemeColorMath.hslToColor(tertH, 45f, 18f),
        inkPrimary = ThemeColorMath.hslToColor(h, if (isNeutral) 4f else 16f, 13.5f),
        inkSecondary = ThemeColorMath.hslToColor(h, if (isNeutral) 4f else 12f, 38f),
        inkMuted = ThemeColorMath.hslToColor(h, if (isNeutral) 4f else 10f, 54f),
        hairline = ThemeColorMath.hslToColor(h, (neutralS * 1.1f).coerceIn(6f, 22f), 85.5f),
        userBubble = ThemeColorMath.hslToColor(h, (accentS * 0.55f).coerceIn(22f, 62f), 92.2f),
        userBubbleBorder = ThemeColorMath.hslToColor(h, (accentS * 0.48f).coerceIn(20f, 54f), 82f),
        proseRule = ThemeColorMath.hslToColor(h, (accentS * 0.5f).coerceIn(22f, 54f), 70f),
        cvGreen = Color(0xFF18794E),
        cvYellow = Color(0xFF9A6700),
        cvOrange = Color(0xFFC05621),
        cvRed = Color(0xFFC62828),
        errorContainer = Color(0xFFFDECEC),
        onErrorContainer = Color(0xFF7F1D1D),
        rarityCommon = Color(0xFF64748B),
        rarityRare = Color(0xFF1D4ED8),
        rarityEpic = Color(0xFF7C3AED),
        rarityLegendary = Color(0xFFB45309),
        barNeutral = Color(0xFF3B6FA0),
        avatars = LightAvatars
    )
}

fun resolveNovelColors(
    appearance: AppearancePreferences,
    systemIsDark: Boolean
): NovelColors {
    if (appearance.preset == ThemePresetId.CUSTOM) {
        val isDark = when (appearance.customMode) {
            CustomThemeMode.SYSTEM -> systemIsDark
            CustomThemeMode.DARK -> true
            CustomThemeMode.LIGHT -> false
        }
        return deriveCustomPalette(appearance.customSeedHex, isDark)
    }
    return CuratedThemePresets.firstOrNull { it.id == appearance.preset }?.colors
        ?: MidnightInkColors
}
