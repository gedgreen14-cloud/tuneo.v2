package com.tuneo.app.ui.components

import androidx.compose.foundation.basicMarquee
import androidx.compose.material3.LocalTextStyle
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.TextUnit

/**
 * Texte sur une seule ligne qui défile automatiquement en boucle quand il est trop
 * long pour l'espace disponible (comportement standard des apps de musique pour les
 * titres/artistes), et reste simplement statique sinon.
 */
@Composable
fun MarqueeText(
    text: String,
    color: Color,
    fontSize: TextUnit = LocalTextStyle.current.fontSize,
    fontWeight: FontWeight? = null,
    modifier: Modifier = Modifier
) {
    Text(
        text = text,
        color = color,
        fontSize = fontSize,
        fontWeight = fontWeight,
        maxLines = 1,
        overflow = TextOverflow.Clip,
        modifier = modifier.basicMarquee()
    )
}
