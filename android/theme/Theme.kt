package com.spotify.premium.ap.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.ColorScheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

// Spotify Colors
object SpotifyColors {
    val SpotifyGreen = Color(0xFF1DB954)
    val SpotifyDark = Color(0xFF0F0F0F)
    val SpotifyUltra = Color(0xFF0A0A0A)
    val SpotifyLight = Color(0xFFFFFBF2)
}

// Apple Colors
object AppleColors {
    val AppleRed = Color(0xFFFA243C)
    val AppleLight = Color(0xFFF5F5F7)
    val AppleDark = Color(0xFF000000)
}

// Accent Colors
object AccentColors {
    val Berry = Color(0xFFC13D70)
    val Blue = Color(0xFF0A84FF)
    val Purple = Color(0xFF8B5CF6)
    val Orange = Color(0xFFFF7A1A)
    val Green = Color(0xFF1DB954)
    val Red = Color(0xFFFA243C)
}

// Spotify Dark Theme
val SpotifyDarkColorScheme = darkColorScheme(
    primary = SpotifyColors.SpotifyGreen,
    onPrimary = Color.White,
    primaryContainer = Color(0xFF1ed760),
    onPrimaryContainer = Color.Black,
    secondary = Color(0xFFB3B3B3),
    onSecondary = Color.Black,
    tertiary = SpotifyColors.SpotifyGreen,
    onTertiary = Color.White,
    background = SpotifyColors.SpotifyDark,
    onBackground = Color.White,
    surface = Color(0xFF181818),
    onSurface = Color.White,
    error = Color(0xFFFF6B6B),
    onError = Color.White,
)

// Apple Music Light Theme
val AppleLightColorScheme = lightColorScheme(
    primary = AppleColors.AppleRed,
    onPrimary = Color.White,
    primaryContainer = Color(0xFFFFE5E8),
    onPrimaryContainer = AppleColors.AppleRed,
    secondary = Color(0xFF757575),
    onSecondary = Color.White,
    tertiary = AppleColors.AppleRed,
    onTertiary = Color.White,
    background = AppleColors.AppleLight,
    onBackground = Color.Black,
    surface = Color.White,
    onSurface = Color.Black,
    error = Color(0xFFB3261E),
    onError = Color.White,
)

// Spotify Ultra Dark Theme
val SpotifyUltraColorScheme = darkColorScheme(
    primary = Color(0xFF1ed760),
    onPrimary = Color.Black,
    primaryContainer = SpotifyColors.SpotifyGreen,
    onPrimaryContainer = Color.White,
    secondary = Color(0xFF999999),
    onSecondary = Color.Black,
    tertiary = Color(0xFF1ed760),
    onTertiary = Color.Black,
    background = SpotifyColors.SpotifyUltra,
    onBackground = Color.White,
    surface = Color(0xFF0F0F0F),
    onSurface = Color.White,
    error = Color(0xFFFF6B6B),
    onError = Color.White,
)

enum class AppTheme {
    SPOTIFY_DARK, SPOTIFY_ULTRA, APPLE_LIGHT, SYSTEM
}

@Composable
fun SpotifyPremiumTheme(
    theme: AppTheme = AppTheme.SYSTEM,
    content: @Composable () -> Unit
) {
    val colorScheme = when {
        theme == AppTheme.SPOTIFY_DARK -> SpotifyDarkColorScheme
        theme == AppTheme.SPOTIFY_ULTRA -> SpotifyUltraColorScheme
        theme == AppTheme.APPLE_LIGHT -> AppleLightColorScheme
        theme == AppTheme.SYSTEM && isSystemInDarkTheme() -> SpotifyDarkColorScheme
        else -> AppleLightColorScheme
    }

    MaterialTheme(
        colorScheme = colorScheme,
        typography = SpotifyTypography,
        content = content
    )
}
