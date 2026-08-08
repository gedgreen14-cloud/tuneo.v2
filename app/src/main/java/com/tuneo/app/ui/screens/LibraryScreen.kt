package com.tuneo.app.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import com.tuneo.app.data.PlaylistRepository
import com.tuneo.app.data.Song
import com.tuneo.app.player.PlayerController
import com.tuneo.app.ui.components.CompactNowPlayingBar
import com.tuneo.app.ui.components.LibraryHeader
import com.tuneo.app.ui.components.TabsRow
import com.tuneo.app.ui.components.TuneoTab
import com.tuneo.app.ui.theme.TuneoBackgroundDark
import com.tuneo.app.ui.theme.TuneoBackgroundLight

/**
 * Écran fusionné : bloc "en cours de lecture" compact FIXE en haut (pochette,
 * transport, barre de progression), Bibliothèque juste en dessous qui scrolle
 * seule. Remplace l'ancien Now Playing plein écran. Le bloc du haut affiche
 * toujours le dernier morceau connu (en cours ou dernier écouté avant
 * redémarrage) ; il ne disparaît que si l'utilisateur n'a strictement jamais
 * rien lu depuis l'installation de l'app.
 */
@Composable
fun LibraryScreen(
    playerController: PlayerController,
    songs: List<Song>,
    selectedTab: TuneoTab,
    onTabSelected: (TuneoTab) -> Unit,
    onShareClick: (Song) -> Unit,
    songListContent: @Composable () -> Unit
) {
    val isDark = isSystemInDarkTheme()
    val background = if (isDark) TuneoBackgroundDark else TuneoBackgroundLight

    val context = LocalContext.current
    val playlistRepository = remember { PlaylistRepository(context) }

    // Dernier morceau connu : celui en cours de lecture si le service tourne déjà,
    // sinon le plus récent de l'historique local (persiste après redémarrage de l'app).
    val displayedSong: Song? = playerController.currentSong ?: remember(songs) {
        val lastEntry = playlistRepository.getHistory().maxByOrNull { it.lastPlayedAtMs }
        songs.find { it.id == lastEntry?.songId }
    }

    var isLiked by remember(displayedSong?.id) {
        mutableStateOf(displayedSong != null && playlistRepository.getLikedSongIds().contains(displayedSong.id))
    }

    Column(modifier = Modifier.fillMaxSize().background(background)) {
        if (displayedSong != null) {
            CompactNowPlayingBar(
                song = displayedSong,
                isPlaying = playerController.isPlaying && playerController.currentSong?.id == displayedSong.id,
                isLiked = isLiked,
                positionMs = playerController.positionMs,
                isShuffleEnabled = playerController.isShuffleEnabled,
                repeatMode = playerController.repeatMode,
                onTogglePlay = {
                    if (playerController.currentSong == null) {
                        // Rien en cours dans le service : relance depuis la bibliothèque.
                        val index = songs.indexOfFirst { it.id == displayedSong.id }
                        if (index >= 0) playerController.playQueue(songs, index)
                    } else {
                        playerController.togglePlayPause()
                    }
                },
                onNext = { playerController.next() },
                onPrevious = { playerController.previous() },
                onSeek = { playerController.seekTo(it) },
                onLikeToggle = {
                    playlistRepository.toggleLiked(displayedSong.id)
                    isLiked = !isLiked
                },
                onMoreClick = { /* menu options à venir */ },
                onCyclePlaybackMode = { playerController.cyclePlaybackMode() },
                onShareClick = { onShareClick(displayedSong) },
                modifier = Modifier.fillMaxWidth()
            )
        }

        LibraryHeader()
        TabsRow(selected = selectedTab, onSelect = onTabSelected)

        Box(modifier = Modifier.weight(1f).fillMaxSize()) {
            songListContent()
        }
    }
}
