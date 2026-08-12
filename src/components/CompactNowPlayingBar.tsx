import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import Slider from '@react-native-community/slider';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { AlbumArtThumbnail } from './AlbumArtThumbnail';
import { MarqueeText } from './MarqueeText';
import { useTuneoTheme } from '../theme/useTuneoTheme';
import { feedAccentPurple } from '../theme/colors';
import { RepeatMode } from '../player/usePlayerStore';
import { formatDuration } from '../utils/formatDuration';
import type { Song } from '../media/types';

type Props = {
  song: Song;
  isPlaying: boolean;
  isLiked: boolean;
  positionMs: number;
  isShuffleEnabled: boolean;
  repeatMode: RepeatMode;
  onTogglePlay: () => void;
  onNext: () => void;
  onPrevious: () => void;
  onSeek: (ms: number) => void;
  onLikeToggle: () => void;
  onMoreClick: () => void;
  onCyclePlaybackMode: () => void;
  onShareClick: () => void;
};

/**
 * Bloc "en cours de lecture" compact en haut de la Bibliothèque : pochette
 * vignette carrée, titre/artiste avec marquee si trop long, like + menu,
 * barre de progression, transport complet. Toujours affiché dès qu'un
 * morceau existe (dernier écouté ou en cours), jamais vide en usage normal.
 *
 * Portage direct de CompactNowPlayingBar.kt.
 */
export function CompactNowPlayingBar({
  song,
  isPlaying,
  isLiked,
  positionMs,
  isShuffleEnabled,
  repeatMode,
  onTogglePlay,
  onNext,
  onPrevious,
  onSeek,
  onLikeToggle,
  onMoreClick,
  onCyclePlaybackMode,
  onShareClick,
}: Props) {
  const { textPrimary, textSecondary } = useTuneoTheme();
  const durationMs = Math.max(song.durationMs, 1);

  return (
    <View style={styles.container}>
      <View style={styles.shareRow}>
        <Pressable onPress={onShareClick}>
          <Text style={{ color: textSecondary, fontSize: 12 }}>Partager mon écoute</Text>
        </Pressable>
      </View>

      <View style={styles.topRow}>
        <AlbumArtThumbnail albumArtUri={song.albumArtUri} size={112} cornerRadius={12} />

        <View style={styles.infoBlock}>
          <View style={styles.titleRow}>
            <View style={{ flex: 1 }}>
              <MarqueeText text={song.title.toUpperCase()} color={textPrimary} fontSize={17} fontWeight="800" />
              <MarqueeText text={song.artist} color={textSecondary} fontSize={13} style={{ marginTop: 2 }} />
            </View>

            <View style={styles.actionsColumn}>
              <Pressable onPress={onLikeToggle}>
                <Icon
                  name={isLiked ? 'favorite' : 'favorite-border'}
                  size={20}
                  color={isLiked ? feedAccentPurple : textSecondary}
                />
              </Pressable>
              <Pressable onPress={onMoreClick} style={{ marginTop: 10 }}>
                <Icon name="more-vert" size={20} color={textSecondary} />
              </Pressable>
            </View>
          </View>

          <Slider
            style={styles.slider}
            value={positionMs}
            minimumValue={0}
            maximumValue={durationMs}
            onSlidingComplete={onSeek}
            minimumTrackTintColor={feedAccentPurple}
            maximumTrackTintColor={`${textSecondary}40`}
            thumbTintColor={feedAccentPurple}
          />
          <View style={styles.timeRow}>
            <Text style={{ color: textSecondary, fontSize: 11 }}>{formatDuration(positionMs)}</Text>
            <Text style={{ color: textSecondary, fontSize: 11 }}>{formatDuration(durationMs)}</Text>
          </View>
        </View>
      </View>

      <View style={styles.transportRow}>
        <Pressable onPress={onCyclePlaybackMode}>
          <Icon name="shuffle" size={22} color={isShuffleEnabled ? feedAccentPurple : textSecondary} />
        </Pressable>

        <Pressable onPress={onPrevious}>
          <Icon name="fast-rewind" size={28} color={textPrimary} />
        </Pressable>

        <Pressable onPress={onTogglePlay} style={styles.playButton}>
          <Icon name={isPlaying ? 'pause' : 'play-arrow'} size={26} color="#FFFFFF" />
        </Pressable>

        <Pressable onPress={onNext}>
          <Icon name="fast-forward" size={28} color={textPrimary} />
        </Pressable>

        <Pressable onPress={onCyclePlaybackMode}>
          <Icon
            name={repeatMode === RepeatMode.Track ? 'repeat-one' : 'repeat'}
            size={22}
            color={repeatMode !== RepeatMode.Off ? feedAccentPurple : textSecondary}
          />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 16, paddingVertical: 12 },
  shareRow: { alignItems: 'flex-end' },
  topRow: { flexDirection: 'row', alignItems: 'flex-start', marginTop: 8, gap: 16 },
  infoBlock: { flex: 1 },
  titleRow: { flexDirection: 'row' },
  actionsColumn: { alignItems: 'flex-end' },
  slider: { width: '100%', height: 20, marginTop: 10 },
  timeRow: { flexDirection: 'row', justifyContent: 'space-between' },
  transportRow: { flexDirection: 'row', justifyContent: 'space-evenly', alignItems: 'center', marginTop: 14 },
  playButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: feedAccentPurple,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
