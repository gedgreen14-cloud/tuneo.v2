import React from 'react';
import { View, Text, Pressable, FlatList, StyleSheet } from 'react-native';
import FastImage from 'react-native-fast-image';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useTuneoTheme } from '../theme/useTuneoTheme';
import { formatDuration } from '../utils/formatDuration';
import type { VideoItem } from '../media/types';

type Props = {
  videos: VideoItem[];
  onVideoClick: (video: VideoItem) => void;
};

/** Onglet Vidéos. Portage direct de VideoScreen.kt. */
export function VideoScreen({ videos, onVideoClick }: Props) {
  const { background, textPrimary, textSecondary } = useTuneoTheme();

  return (
    <View style={[styles.container, { backgroundColor: background }]}>
      <View style={styles.headerRow}>
        <Text style={{ color: textPrimary, fontSize: 15 }}>{videos.length} vidéos</Text>
        <Icon name="folder" size={22} color={textPrimary} />
      </View>

      <FlatList
        data={videos}
        keyExtractor={(video) => video.id}
        numColumns={2}
        contentContainerStyle={styles.gridPadding}
        columnWrapperStyle={styles.gridRow}
        renderItem={({ item: video }) => (
          <Pressable onPress={() => onVideoClick(video)} style={styles.gridCell}>
            <FastImage source={{ uri: video.thumbnailUri ?? undefined }} style={styles.thumbnail} />
            <Text style={{ color: textPrimary, fontSize: 13, fontWeight: '500', marginTop: 4 }} numberOfLines={1}>
              {video.displayName}
            </Text>
            <Text style={{ color: textSecondary, fontSize: 11 }}>
              {video.resolutionLabel} | {formatDuration(video.durationMs)}
            </Text>
          </Pressable>
        )}
        ListFooterComponent={<View style={{ height: 80 }} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 8 },
  gridPadding: { paddingHorizontal: 12, paddingVertical: 4, gap: 12 },
  gridRow: { gap: 12 },
  gridCell: { flex: 1 },
  thumbnail: { width: '100%', aspectRatio: 1, borderRadius: 10, backgroundColor: 'rgba(0,0,0,0.06)' },
});
