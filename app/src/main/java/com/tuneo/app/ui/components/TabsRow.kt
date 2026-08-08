package com.tuneo.app.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

import com.tuneo.app.ui.theme.FeedAccentPurple
import com.tuneo.app.ui.theme.TuneoTextPrimaryDark
import com.tuneo.app.ui.theme.TuneoTextPrimaryLight
import com.tuneo.app.ui.theme.TuneoTextSecondaryDark
import com.tuneo.app.ui.theme.TuneoTextSecondaryLight

enum class TuneoTab(val label: String) {
    SONGS("Chansons"),
    ALBUMS("Albums"),
    ARTISTS("Artistes"),
    PLAYLISTS("Playlists"),
    FOLDERS("Dossier")
}

/**
 * Onglets minimalistes de la Bibliothèque : simple texte + fin soulignement violet
 * sous l'onglet actif, sans fond ni pilule, fidèle à la maquette de référence.
 */
@Composable
fun TabsRow(
    selected: TuneoTab,
    onSelect: (TuneoTab) -> Unit,
    modifier: Modifier = Modifier
) {
    val isDark = isSystemInDarkTheme()
    val selectedColor = if (isDark) TuneoTextPrimaryDark else TuneoTextPrimaryLight
    val unselectedColor = if (isDark) TuneoTextSecondaryDark else TuneoTextSecondaryLight

    Row(
        modifier = modifier
            .fillMaxWidth()
            .horizontalScroll(rememberScrollState())
            .padding(horizontal = 16.dp, vertical = 8.dp),
        horizontalArrangement = Arrangement.spacedBy(20.dp)
    ) {
        TuneoTab.values().forEach { tab ->
            val isSelected = tab == selected
            Column(
                horizontalAlignment = Alignment.CenterHorizontally,
                modifier = Modifier.clickable { onSelect(tab) }
            ) {
                Text(
                    text = tab.label,
                    color = if (isSelected) selectedColor else unselectedColor,
                    fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Normal,
                    fontSize = 14.sp
                )
                Spacer(modifier = Modifier.height(6.dp))
                Box(
                    modifier = Modifier
                        .width(if (isSelected) 24.dp else 0.dp)
                        .height(2.dp)
                        .background(if (isSelected) FeedAccentPurple else Color.Transparent)
                )
            }
        }
    }
}
