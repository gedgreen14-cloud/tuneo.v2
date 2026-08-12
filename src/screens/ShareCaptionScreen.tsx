import React, { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet } from 'react-native';
import FastImage from 'react-native-fast-image';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { createPost } from '../api/feed';
import { feedAccentPurple, feedBackground, feedPillBackground, feedTextPrimary, feedTextSecondary } from '../theme/colors';
import type { Song } from '../media/types';

const MAX_CAPTION_LENGTH = 120;

type Props = {
  song: Song;
  userId: string;
  onCancel: () => void;
  onPublished: () => void;
};

/**
 * Petit écran affiché quand un utilisateur déjà connecté appuie sur
 * "Partager ce que j'écoute" : juste une légende courte, puis publication
 * dans le feed.
 *
 * Portage direct de ShareCaptionScreen.kt.
 */
export function ShareCaptionScreen({ song, userId, onCancel, onPublished }: Props) {
  const [caption, setCaption] = useState('');
  const [isPublishing, setIsPublishing] = useState(false);

  async function handlePublish() {
    if (isPublishing) return;
    setIsPublishing(true);

    await createPost({
      user_id: userId,
      song_title: song.title,
      song_artist: song.artist,
      song_genre: null,
      album_art_url: song.albumArtUri,
      caption: caption.trim() === '' ? null : caption.trim(),
    });

    setIsPublishing(false);
    onPublished();
  }

  return (
    <View style={[styles.container, { backgroundColor: feedBackground }]}>
      <View style={styles.headerRow}>
        <Pressable onPress={onCancel}>
          <Icon name="close" size={24} color={feedTextPrimary} />
        </Pressable>
        <Text style={styles.headerTitle}>Partager</Text>
        <Pressable onPress={handlePublish}>
          <Text style={styles.publishLabel}>{isPublishing ? '...' : 'Publier'}</Text>
        </Pressable>
      </View>

      <View style={styles.songPreview}>
        <FastImage source={{ uri: song.albumArtUri ?? undefined }} style={styles.songArt} />
        <View style={{ marginLeft: 12, flexShrink: 1 }}>
          <Text style={styles.songTitle} numberOfLines={1}>
            {song.title}
          </Text>
          <Text style={styles.songArtist} numberOfLines={1}>
            {song.artist}
          </Text>
        </View>
      </View>

      <TextInput
        value={caption}
        onChangeText={(text) => text.length <= MAX_CAPTION_LENGTH && setCaption(text)}
        placeholder="Écris une petite légende…"
        placeholderTextColor={feedTextSecondary}
        multiline
        style={styles.captionInput}
      />
      <Text style={styles.captionCount}>
        {caption.length}/{MAX_CAPTION_LENGTH}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 20 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 16 },
  headerTitle: { color: feedTextPrimary, fontSize: 17, fontWeight: '700' },
  publishLabel: { color: feedAccentPurple, fontWeight: '700' },
  songPreview: { flexDirection: 'row', alignItems: 'center', backgroundColor: feedPillBackground, borderRadius: 14, padding: 12, marginTop: 20 },
  songArt: { width: 56, height: 56, borderRadius: 8, backgroundColor: 'rgba(0,0,0,0.2)' },
  songTitle: { color: feedTextPrimary, fontWeight: '700', fontSize: 15 },
  songArtist: { color: feedTextSecondary, fontSize: 13 },
  captionInput: {
    backgroundColor: feedPillBackground,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'transparent',
    height: 120,
    padding: 14,
    marginTop: 20,
    color: feedTextPrimary,
    textAlignVertical: 'top',
  },
  captionCount: { color: feedTextSecondary, fontSize: 11, alignSelf: 'flex-end', marginTop: 6 },
});
