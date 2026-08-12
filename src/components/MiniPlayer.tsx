import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { RepeatMode } from '../player/usePlayerStore';
import { AlbumArtThumbnail } from './AlbumArtThumbnail';
import type { Song } from '../media/types';

type Props = {
  song: Song;
  isPlaying: boolean;
  isShuffleEnabled: boolean;
  repeatMode: RepeatMode;
  onTogglePlay: () => void;
  onCyclePlaybackMode: () => void;
  onPress: () => void;
  backgroundColor: string;
  contentColor: string;
};

/**
 * Portage direct de MiniPlayer.kt. Un seul bouton cyclique pour le mode
 * de lecture : Normal → Répéter cette chanson → Aléatoire → Normal
 * (comportement calqué sur Lark Player, voir usePlayerStore.ts).
 */
export function MiniPlayer({
  song,
  isPlaying,
  isShuffleEnabled,
  repeatMode,
  onTogglePlay,
  onCyclePlaybackMode,
  onPress,
  backgroundColor,
  contentColor,
}: Props) {
  return (
    <Pressable onPress={onPress} style={[styles.row, { backgroundColor }]}>
      <AlbumArtThumbnail albumArtUri={song.albumArtUri} size={48} cornerRadius={10} />

      <Text style={[styles.title, { color: contentColor }]} numberOfLines={1}>
        {song.title}
      </Text>

      <Pressable onPress={onCyclePlaybackMode} style={styles.iconButton}>
        <PlaybackModeIcon repeatMode={repeatMode} isShuffleEnabled={isShuffleEnabled} contentColor={contentColor} />
      </Pressable>

      <Pressable onPress={onTogglePlay} style={styles.iconButton}>
        <Icon name={isPlaying ? 'pause' : 'play-arrow'} size={24} color={contentColor} />
      </Pressable>
    </Pressable>
  );
}

function PlaybackModeIcon({
  repeatMode,
  isShuffleEnabled,
  contentColor,
}: {
  repeatMode: RepeatMode;
  isShuffleEnabled: boolean;
  contentColor: string;
}) {
  if (repeatMode === RepeatMode.Track) {
    return <Icon name="repeat-one" size={24} color={contentColor} />;
  }
  if (isShuffleEnabled) {
    return <Icon name="shuffle" size={24} color={contentColor} />;
  }
  return <Icon name="repeat" size={24} color={contentColor} style={{ opacity: 0.4 }} />;
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 8, gap: 12 },
  title: { flex: 1, fontWeight: '700' },
  iconButton: { padding: 8 },
});
