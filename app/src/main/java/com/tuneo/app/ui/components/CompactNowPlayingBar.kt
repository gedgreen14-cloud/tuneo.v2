package com.tuneo.app.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.FastForward
import androidx.compose.material.icons.filled.FastRewind
import androidx.compose.material.icons.filled.Pause
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material.icons.filled.RepeatOne
import androidx.compose.material.icons.filled.Repeat
import androidx.compose.material.icons.filled.Shuffle
import androidx.compose.material.icons.outlined.FavoriteBorder
import androidx.compose.material.icons.filled.Favorite
import androidx.compose.material.icons.outlined.MoreVert
import androidx.compose.material3.Icon
import androidx.compose.material3.Slider
import androidx.compose.material3.SliderDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.media3.common.Player
import coil.compose.AsyncImage
import com.tuneo.app.data.Song
import com.tuneo.app.ui.theme.FeedAccentPurple
import com.tuneo.app.ui.theme.TuneoTextPrimaryDark
import com.tuneo.app.ui.theme.TuneoTextPrimaryLight
import com.tuneo.app.ui.theme.TuneoTextSecondaryDark
import com.tuneo.app.ui.theme.TuneoTextSecondaryLight
import java.util.concurrent.TimeUnit

/**
 * Bloc "en cours de lecture" compact en haut de la Bibliothèque fusionnée,
 * fidèle à la maquette : pochette vignette carrée, titre/artiste avec marquee
 * si trop long, like + menu, barre de progression, transport complet.
 * Toujours affiché dès qu'un morceau existe (dernier écouté ou en cours),
 * jamais vide en usage normal.
 */
@Composable
fun CompactNowPlayingBar(
    song: Song,
    isPlaying: Boolean,
    isLiked: Boolean,
    positionMs: Long,
    isShuffleEnabled: Boolean,
    repeatMode: Int,
    onTogglePlay: () -> Unit,
    onNext: () -> Unit,
    onPrevious: () -> Unit,
    onSeek: (Long) -> Unit,
    onLikeToggle: () -> Unit,
    onMoreClick: () -> Unit,
    onCyclePlaybackMode: () -> Unit,
    onShareClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    val isDark = isSystemInDarkTheme()
    val primaryColor = if (isDark) TuneoTextPrimaryDark else TuneoTextPrimaryLight
    val secondaryColor = if (isDark) TuneoTextSecondaryDark else TuneoTextSecondaryLight

    Column(modifier = modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 12.dp)) {
        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.End) {
            Text(
                "Partager mon écoute",
                color = secondaryColor,
                fontSize = 12.sp,
                modifier = Modifier.clickable { onShareClick() }
            )
        }

        Spacer(modifier = Modifier.height(8.dp))

        Row(verticalAlignment = Alignment.Top) {
            Box(
                modifier = Modifier
                    .size(112.dp)
                    .clip(RoundedCornerShape(12.dp))
                    .background(Color.Black.copy(alpha = 0.06f))
            ) {
                if (song.albumArtUri != null) {
                    AsyncImage(
                        model = song.albumArtUri,
                        contentDescription = null,
                        contentScale = ContentScale.Crop,
                        modifier = Modifier.fillMaxSize()
                    )
                }
            }

            Spacer(modifier = Modifier.width(16.dp))

            Column(modifier = Modifier.weight(1f)) {
                Row(modifier = Modifier.fillMaxWidth()) {
                    Column(modifier = Modifier.weight(1f)) {
                        MarqueeText(
                            text = song.title.uppercase(),
                            color = primaryColor,
                            fontSize = 17.sp,
                            fontWeight = FontWeight.ExtraBold
                        )
                        Spacer(modifier = Modifier.height(2.dp))
                        MarqueeText(
                            text = song.artist,
                            color = secondaryColor,
                            fontSize = 13.sp
                        )
                    }
                    Column(horizontalAlignment = Alignment.End) {
                        Icon(
                            imageVector = if (isLiked) Icons.Default.Favorite else Icons.Outlined.FavoriteBorder,
                            contentDescription = if (isLiked) "Retirer des chansons aimées" else "Aimer",
                            tint = if (isLiked) FeedAccentPurple else secondaryColor,
                            modifier = Modifier.size(20.dp).clickable { onLikeToggle() }
                        )
                        Spacer(modifier = Modifier.height(10.dp))
                        Icon(
                            imageVector = Icons.Outlined.MoreVert,
                            contentDescription = "Plus d'options",
                            tint = secondaryColor,
                            modifier = Modifier.size(20.dp).clickable { onMoreClick() }
                        )
                    }
                }

                Spacer(modifier = Modifier.height(10.dp))

                val durationMs = song.duration.coerceAtLeast(1L)
                Slider(
                    value = positionMs.toFloat(),
                    onValueChange = { onSeek(it.toLong()) },
                    valueRange = 0f..durationMs.toFloat(),
                    colors = SliderDefaults.colors(
                        thumbColor = FeedAccentPurple,
                        activeTrackColor = FeedAccentPurple,
                        inactiveTrackColor = secondaryColor.copy(alpha = 0.25f)
                    ),
                    modifier = Modifier.fillMaxWidth().height(20.dp)
                )
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text(formatDuration(positionMs), color = secondaryColor, fontSize = 11.sp)
                    Text(formatDuration(durationMs), color = secondaryColor, fontSize = 11.sp)
                }
            }
        }

        Spacer(modifier = Modifier.height(14.dp))

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceEvenly,
            verticalAlignment = Alignment.CenterVertically
        ) {
            val shuffleInteraction = remember { MutableInteractionSource() }
            Icon(
                imageVector = Icons.Default.Shuffle,
                contentDescription = "Aléatoire",
                tint = if (isShuffleEnabled) FeedAccentPurple else secondaryColor,
                modifier = Modifier
                    .size(22.dp)
                    .clickable(interactionSource = shuffleInteraction, indication = null, onClick = onCyclePlaybackMode)
            )
            Icon(
                imageVector = Icons.Default.FastRewind,
                contentDescription = "Précédent",
                tint = primaryColor,
                modifier = Modifier.size(28.dp).clickable { onPrevious() }
            )
            Box(
                modifier = Modifier
                    .size(56.dp)
                    .clip(RoundedCornerShape(50))
                    .background(FeedAccentPurple)
                    .clickable { onTogglePlay() },
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    imageVector = if (isPlaying) Icons.Default.Pause else Icons.Default.PlayArrow,
                    contentDescription = "Lecture / Pause",
                    tint = Color.White,
                    modifier = Modifier.size(26.dp)
                )
            }
            Icon(
                imageVector = Icons.Default.FastForward,
                contentDescription = "Suivant",
                tint = primaryColor,
                modifier = Modifier.size(28.dp).clickable { onNext() }
            )
            val repeatIcon = if (repeatMode == Player.REPEAT_MODE_ONE) Icons.Default.RepeatOne else Icons.Default.Repeat
            val repeatTint = if (repeatMode != Player.REPEAT_MODE_OFF) FeedAccentPurple else secondaryColor
            Icon(
                imageVector = repeatIcon,
                contentDescription = "Répéter",
                tint = repeatTint,
                modifier = Modifier.size(22.dp).clickable { onCyclePlaybackMode() }
            )
        }
    }
}

private fun formatDuration(ms: Long): String {
    val totalSeconds = TimeUnit.MILLISECONDS.toSeconds(ms)
    val minutes = totalSeconds / 60
    val seconds = totalSeconds % 60
    return String.format("%d:%02d", minutes, seconds)
}
