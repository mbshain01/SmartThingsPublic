package com.brigade.app.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

val Ink = Color(0xFF071618)
val Teal = Color(0xFF0F5C57)
val Lime = Color(0xFF9DFF7A)
val Fog = Color(0xFFF4FAF7)
val Mist = Color(0xFFE8F3EF)

private val colors = lightColorScheme(
    primary = Ink,
    onPrimary = Lime,
    secondary = Teal,
    background = Fog,
    surface = Color.White,
    onSurface = Ink,
)

@Composable
fun BrigadeTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = colors,
        content = content,
    )
}
