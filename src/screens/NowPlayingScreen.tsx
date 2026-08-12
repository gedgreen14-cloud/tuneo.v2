import React, { useEffect, useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import Slider from '@react-native-community/slider';
import FastImage from 'react-native-fast-image';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useDominantColor, contentColorFor } from '../theme/useDominantColor';
import { toggleLiked, getLikedSongIds } from '../storage/playlistStorage';
import { formatDuration } from '../utils/formatDuration';
import type { Song } from '../media/types';

type Props = {
  song: Song;
  isPlaying: boolean;
  positionMs: number;
  onTogglePlay: () => void;
  onNext: () => void;
  onPrevious: () => void;
  onSeek: (ms: number) => void;
  onShareClick?: () => void;
};

/** Écran plein format "en cours de lecture". Portage direct de NowPlayingScreen.kt. */
export function NowPlayingScreen({ song, isPlaying, positionMs, onTogglePlay, onNext, onPrevious, onSeek, onShareClick }: Props) {
  const backgroundColor = useDominantColor(song.albumArtUri);
  const accentColor = contentColorFor(backgroundColor);
  const secondaryColor = `${accentColor}B3`; // ~70% opacité

  const [isLiked, setIsLiked] = useState(false);

  useEffect(() => {
    getLikedSongIds().then((liked) => setIsLiked(liked.has(song.id)));
  }, [song.id]);

  async function handleLikeToggle() {
    await toggleLiked(song.id);
    setIsLiked((prev) => !prev);
  }

  const durationMs = Math.max(song.durationMs, 1);

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <View style={styles.shareRow}>
        <Pressable onPress={onShareClick} style={[styles.sharePill, { backgroundColor: `${accentColor}1F` }]}>
          <Icon name="share" size={16} color={accentColor} />
          <Text style={{ color: accentColor, fontSize: 13, fontWeight: '500', marginLeft: 6 }}>Partager avec mes amis</Text>
        </Pressable>
      </View>

      <FastImage source={{ uri: song.albumArtUri ?? undefined }} style={styles.artwork} />

      <Text style={[styles.title, { color: accentColor }]} numberOfLines={2}>
        {song.title}
      </Text>

      <View style={styles.artistRow}>
        <Text style={{ color: secondaryColor, fontSize: 16 }}>{song.artist}</Text>
        <View style={styles.artistActions}>
          <Pressable onPress={handleLikeToggle} style={{ marginRight: 8 }}>
            <Icon name={isLiked ? 'favorite' : 'favorite-border'} size={22} color={isLiked ? accentColor : secondaryColor} />
          </Pressable>
          <Pressable
            onPress={() => {
              /* menu - à venir */
            }}
          >
            <Icon name="more-vert" size={22} color={secondaryColor} />
          </Pressable>
        </View>
      </View>

      <View style={{ flex: 1 }} />

      <View style={styles.progressRow}>
        <View style={[styles.progressTick, { backgroundColor: accentColor }]} />
        <Slider
          style={{ flex: 1, marginLeft: 8 }}
          value={positionMs}
          minimumValue={0}
          maximumValue={durationMs}
          onSlidingComplete={onSeek}
          minimumTrackTintColor={accentColor}
          maximumTrackTintColor={`${accentColor}40`}
          thumbTintColor={accentColor}
        />
      </View>
      <View style={styles.timeRow}>
        <Text style={{ color: secondaryColor, fontSize: 12 }}>{formatDuration(positionMs)}</Text>
        <Text style={{ color: secondaryColor, fontSize: 12 }}>{formatDuration(durationMs)}</Text>
      </View>

      <View style={styles.transportRow}>
        <Pressable onPress={onPrevious}>
          <Icon name="fast-rewind" size={40} color={accentColor} />
        </Pressable>
        <Pressable onPress={onTogglePlay}>
          <Icon name={isPlaying ? 'pause' : 'play-arrow'} size={64} color={accentColor} />
        </Pressable>
        <Pressable onPress={onNext}>
          <Icon name="fast-forward" size={40} color={accentColor} />
        </Pressable>
      </View>

      <View style={styles.bottomRow}>
        <Icon name="tune" size={22} color={secondaryColor} />
        <View style={[styles.lyricsPill, { backgroundColor: `${accentColor}1F` }]}>
          <Icon name="favorite-border" size={18} color={secondaryColor} />
          <Text style={{ color: secondaryColor, fontSize: 14, marginLeft: 6 }}>Paroles</Text>
        </View>
        <Icon name="queue-music" size={22} color={secondaryColor} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 24, paddingVertical: 32 },
  shareRow: { flexDirection: 'row', justifyContent: 'flex-end' },
  sharePill: { flexDirection: 'row', alignItems: 'center', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8 },
  artwork: { width: '100%', aspectRatio: 0.85, borderRadius: 28, backgroundColor: 'rgba(0,0,0,0.1)', marginTop: 8 },
  title: { fontSize: 24, fontWeight: '800', marginTop: 28 },
  artistRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 },
  artistActions: { flexDirection: 'row', alignItems: 'center' },
  progressRow: { flexDirection: 'row', alignItems: 'center' },
  progressTick: { width: 2, height: 18 },
  timeRow: { flexDirection: 'row', justifyContent: 'space-between' },
  transportRow: { flexDirection: 'row', justifyContent: 'space-evenly', alignItems: 'center', marginTop: 20 },
  bottomRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 24 },
  lyricsPill: { flexDirection: 'row', alignItems: 'center', borderRadius: 50, paddingHorizontal: 16, paddingVertical: 8 },
});
