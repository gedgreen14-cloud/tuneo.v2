import React from 'react';
import { View, StyleSheet } from 'react-native';
import { CompactNowPlayingBar } from '../components/CompactNowPlayingBar';
import { TabsRow, TuneoTab } from '../components/TabsRow';
import { useTuneoTheme } from '../theme/useTuneoTheme';
import { useNowPlayingInfo } from '../player/useNowPlayingInfo';
import { skipToNext, skipToPrevious, seekTo } from '../player/usePlayerStore';
import type { Song } from '../media/types';

type Props = {
  songs: Song[];
  selectedTab: TuneoTab;
  onTabSelected: (tab: TuneoTab) => void;
  onShareClick: (song: Song) => void;
  onCyclePlaybackMode: () => void;
  children: React.ReactNode; // contenu de la liste de chansons (équivalent songListContent)
};

/**
 * Écran fusionné : bloc "en cours de lecture" compact FIXE en haut
 * (pochette, transport, barre de progression), Bibliothèque juste en
 * dessous qui scrolle seule. Le bloc du haut affiche toujours le dernier
 * morceau connu (en cours ou dernier écouté avant redémarrage) ; il ne
 * disparaît que si l'utilisateur n'a strictement jamais rien lu depuis
 * l'installation de l'app.
 *
 * Portage direct de LibraryScreen.kt.
 */
export function LibraryScreen({ songs, selectedTab, onTabSelected, onShareClick, onCyclePlaybackMode, children }: Props) {
  const { background } = useTuneoTheme();
  const nowPlaying = useNowPlayingInfo(songs);

  return (
    <View style={[styles.container, { backgroundColor: background }]}>
      {nowPlaying.displayedSong && (
        <CompactNowPlayingBar
          song={nowPlaying.displayedSong}
          isPlaying={nowPlaying.isPlaying}
          isLiked={nowPlaying.isLiked}
          positionMs={nowPlaying.positionMs}
          isShuffleEnabled={nowPlaying.isShuffled}
          repeatMode={nowPlaying.repeatMode}
          onTogglePlay={nowPlaying.onTogglePlay}
          onNext={skipToNext}
          onPrevious={skipToPrevious}
          onSeek={seekTo}
          onLikeToggle={nowPlaying.onLikeToggle}
          onMoreClick={() => {
            /* menu options à venir */
          }}
          onCyclePlaybackMode={onCyclePlaybackMode}
          onShareClick={() => onShareClick(nowPlaying.displayedSong!)}
        />
      )}

      <TabsRow selected={selectedTab} onSelect={onTabSelected} />

      <View style={styles.listArea}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  listArea: { flex: 1 },
});
