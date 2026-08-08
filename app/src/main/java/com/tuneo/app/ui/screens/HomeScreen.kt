package com.tuneo.app.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.GridItemSpan
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Equalizer
import androidx.compose.material.icons.filled.GpsFixed
import androidx.compose.material.icons.filled.SwapVert
import androidx.compose.material.icons.outlined.Search
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.tuneo.app.data.Song
import com.tuneo.app.ui.components.AlbumArtThumbnail
import com.tuneo.app.ui.components.EqualizerBars
import com.tuneo.app.ui.components.SongGridItem
import com.tuneo.app.ui.theme.TuneoAccentBlue
import com.tuneo.app.ui.theme.TuneoBackgroundDark
import com.tuneo.app.ui.theme.TuneoBackgroundLight
import com.tuneo.app.ui.theme.TuneoTextSecondaryDark
import com.tuneo.app.ui.theme.TuneoTextSecondaryLight
import com.tuneo.app.ui.theme.TuneoTextPrimaryDark
import com.tuneo.app.ui.theme.TuneoTextPrimaryLight

@Composable
fun TuneoHeader() {
    val isDark = isSystemInDarkTheme()
    val background = if (isDark) TuneoBackgroundDark else TuneoBackgroundLight
    val textColor = if (isDark) TuneoTextPrimaryDark else TuneoTextPrimaryLight

    Row(
        modifier = Modifier
            .fillMaxWidth()
            .background(background)
            .padding(horizontal = 16.dp, vertical = 12.dp),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        Text(
            text = "Tuneo",
            color = textColor,
            fontSize = 28.sp,
            fontWeight = FontWeight.Bold
        )
        Row(verticalAlignment = Alignment.CenterVertically) {
            IconButton(onClick = { }) {
                Icon(Icons.Outlined.Search, contentDescription = "Rechercher", tint = textColor)
            }
            IconButton(onClick = { }) {
                Icon(Icons.Default.SwapVert, contentDescription = "Trier", tint = textColor)
            }
            IconButton(onClick = { }) {
                Icon(Icons.Default.GpsFixed, contentDescription = "Cible", tint = textColor)
            }
        }
    }
}

/**
 * En-tête minimaliste de l'écran Bibliothèque fusionné : titre "Bibliothèque"
 * + icône de recherche seule, fidèle à la maquette de référence.
 */
@Composable
fun LibraryHeader() {
    val isDark = isSystemInDarkTheme()
    val background = if (isDark) TuneoBackgroundDark else TuneoBackgroundLight
    val textColor = if (isDark) TuneoTextPrimaryDark else TuneoTextPrimaryLight

    Row(
        modifier = Modifier
            .fillMaxWidth()
            .background(background)
            .padding(horizontal = 16.dp, vertical = 12.dp),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        Text(
            text = "Bibliothèque",
            color = textColor,
            fontSize = 24.sp,
            fontWeight = FontWeight.Bold
        )
        IconButton(onClick = { }) {
            Icon(Icons.Outlined.Search, contentDescription = "Rechercher", tint = textColor)
        }
    }
}

@Composable
fun SongListScreen(
    songs: List<Song>,
    currentSong: Song? = null,
    isPlaying: Boolean = false,
    onSongClick: (Int) -> Unit
) {
    val isDark = isSystemInDarkTheme()
    val background = if (isDark) TuneoBackgroundDark else TuneoBackgroundLight

    LazyVerticalGrid(
        columns = GridCells.Fixed(3),
        modifier = Modifier
            .fillMaxSize()
            .background(background),
        contentPadding = PaddingValues(horizontal = 16.dp, vertical = 12.dp),
        horizontalArrangement = Arrangement.spacedBy(14.dp),
        verticalArrangement = Arrangement.spacedBy(18.dp)
    ) {
        items(songs.size) { index ->
            val song = songs[index]
            val isCurrent = currentSong != null && song.id == currentSong.id
            SongGridItem(
                song = song,
                isCurrent = isCurrent,
                isPlaying = isCurrent && isPlaying,
                onClick = { onSongClick(index) }
            )
        }
        item(span = { GridItemSpan(maxLineSpan) }) {
            Spacer(modifier = Modifier.height(80.dp)) // place pour le mini-player
        }
    }
}

@Composable
private fun SongRow(song: Song, isCurrent: Boolean, isPlaying: Boolean, onClick: () -> Unit) {
    val isDark = isSystemInDarkTheme()
    val defaultTextColor = if (isDark) TuneoTextPrimaryDark else TuneoTextPrimaryLight
    val defaultSecondaryColor = if (isDark) TuneoTextSecondaryDark else TuneoTextSecondaryLight
    val textColor = if (isCurrent) TuneoAccentBlue else defaultTextColor
    val secondaryColor = if (isCurrent) TuneoAccentBlue.copy(alpha = 0.8f) else defaultSecondaryColor

    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clickable { onClick() }
            .padding(horizontal = 16.dp, vertical = 10.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Box(
            modifier = Modifier.size(56.dp)
        ) {
            // Même composant de miniature que Play Now : card à coins arrondis,
            // avec fallback transparent + icône musique si pas de pochette.
            AlbumArtThumbnail(
                albumArtUri = song.albumArtUri,
                thumbnailSize = 56.dp,
                cornerRadius = 14.dp
            )
            if (isCurrent) {
                // Voile sombre + égaliseur par-dessus la pochette, comme sur Lark Player,
                // pour indiquer sans ambiguïté quelle chanson joue actuellement.
                // L'égaliseur s'anime en temps réel pendant la lecture et se fige en pause.
                Box(
                    modifier = Modifier
                        .fillMaxSize()
                        .clip(RoundedCornerShape(14.dp))
                        .background(Color.Black.copy(alpha = 0.45f)),
                    contentAlignment = Alignment.Center
                ) {
                    EqualizerBars(
                        isPlaying = isPlaying,
                        color = Color.White,
                        maxHeight = 18.dp
                    )
                }
            }
        }
        Spacer(modifier = Modifier.width(14.dp))
        Column(modifier = Modifier.weight(1f)) {
            Text(
                text = song.title,
                color = textColor,
                fontWeight = FontWeight.Bold,
                fontSize = 16.sp,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )
            Spacer(modifier = Modifier.height(2.dp))
            Row(verticalAlignment = Alignment.CenterVertically) {
                if (song.hasLyrics) {
                    Text(
                        text = "PAROLES",
                        color = secondaryColor,
                        fontSize = 10.sp,
                        modifier = Modifier.padding(end = 6.dp)
                    )
                }
                Text(
                    text = song.artist,
                    color = secondaryColor,
                    fontSize = 13.sp,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
            }
        }
    }
}
