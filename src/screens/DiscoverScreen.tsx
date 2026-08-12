import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, Pressable, FlatList, ActivityIndicator, StyleSheet } from 'react-native';
import FastImage from 'react-native-fast-image';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useTuneoTheme } from '../theme/useTuneoTheme';
import { feedAccentPurple } from '../theme/colors';
import * as discoverApi from '../api/discover';
import * as feedApi from '../api/feed';
import type { FeedPost, Profile } from '../types/models';

type Props = {
  viewerUserId: string;
  onProfileClick: (profile: Profile) => void;
  onPostClick: (post: FeedPost) => void;
};

/**
 * Écran Découverte : barre de recherche (utilisateurs, morceaux) en haut,
 * comme la loupe Instagram, puis en dessous une grille de posts
 * d'utilisateurs que le viewer ne suit pas encore, triée par popularité.
 *
 * Portage direct de DiscoverScreen.kt.
 */
export function DiscoverScreen({ viewerUserId, onProfileClick, onPostClick }: Props) {
  const { background, textPrimary, textSecondary } = useTuneoTheme();

  const [query, setQuery] = useState('');
  const [profileResults, setProfileResults] = useState<Profile[]>([]);
  const [postResults, setPostResults] = useState<FeedPost[]>([]);
  const [discoverPosts, setDiscoverPosts] = useState<FeedPost[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const followingIds = await feedApi.followingIds(viewerUserId);
      setDiscoverPosts(await discoverApi.fetchDiscoverPosts(viewerUserId, followingIds));
      setIsLoading(false);
    })();
  }, [viewerUserId]);

  useEffect(() => {
    if (query.trim() === '') {
      setProfileResults([]);
      setPostResults([]);
      return;
    }
    discoverApi.searchProfiles(query).then(setProfileResults);
    discoverApi.searchPosts(query).then(setPostResults);
  }, [query]);

  return (
    <View style={[styles.container, { backgroundColor: background }]}>
      <Text style={[styles.title, { color: textPrimary }]}>Découverte</Text>

      <View style={[styles.searchBar, { borderColor: `${textSecondary}4D` }]}>
        <Icon name="search" size={20} color={textSecondary} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Rechercher un compte ou un morceau"
          placeholderTextColor={textSecondary}
          style={[styles.searchInput, { color: textPrimary }]}
        />
      </View>

      {query.trim() !== '' ? (
        <SearchResults
          profiles={profileResults}
          posts={postResults}
          onProfileClick={onProfileClick}
          onPostClick={onPostClick}
        />
      ) : isLoading ? (
        <View style={styles.centerFill}>
          <ActivityIndicator color={feedAccentPurple} />
        </View>
      ) : discoverPosts.length === 0 ? (
        <View style={styles.centerFill}>
          <Text style={{ color: textSecondary, fontSize: 14 }}>Rien à découvrir pour le moment</Text>
        </View>
      ) : (
        <FlatList
          data={discoverPosts}
          keyExtractor={(post) => post.id}
          numColumns={3}
          renderItem={({ item: post }) => (
            <Pressable onPress={() => onPostClick(post)} style={styles.gridCell}>
              <FastImage source={{ uri: post.album_art_url ?? undefined }} style={styles.gridImage} />
            </Pressable>
          )}
        />
      )}
    </View>
  );
}

function SearchResults({
  profiles,
  posts,
  onProfileClick,
  onPostClick,
}: {
  profiles: Profile[];
  posts: FeedPost[];
  onProfileClick: (profile: Profile) => void;
  onPostClick: (post: FeedPost) => void;
}) {
  const { textPrimary, textSecondary } = useTuneoTheme();

  if (profiles.length === 0 && posts.length === 0) {
    return (
      <View style={styles.centerFill}>
        <Text style={{ color: textSecondary, fontSize: 14 }}>Aucun résultat</Text>
      </View>
    );
  }

  return (
    <FlatList
      data={[...profiles.map((p) => ({ kind: 'profile' as const, item: p })), ...posts.map((p) => ({ kind: 'post' as const, item: p }))]}
      keyExtractor={(row) => `${row.kind}-${row.item.id}`}
      ListHeaderComponent={
        profiles.length > 0 ? <SectionLabel label="Comptes" color={textSecondary} /> : null
      }
      renderItem={({ item: row, index }) => {
        // Insère le libellé "Morceaux" juste avant le premier post de la liste combinée.
        const isFirstPost = row.kind === 'post' && posts[0]?.id === row.item.id;

        return (
          <>
            {isFirstPost && <SectionLabel label="Morceaux" color={textSecondary} />}
            {row.kind === 'profile' ? (
              <Pressable onPress={() => onProfileClick(row.item)} style={styles.resultRow}>
                <FastImage source={{ uri: row.item.avatar_url ?? undefined }} style={styles.profileAvatar} />
                <Text style={{ color: textPrimary, fontSize: 14, fontWeight: '600', marginLeft: 12 }}>
                  {row.item.username}
                </Text>
              </Pressable>
            ) : (
              <Pressable onPress={() => onPostClick(row.item)} style={styles.resultRow}>
                <FastImage source={{ uri: row.item.album_art_url ?? undefined }} style={styles.postThumb} />
                <View style={{ marginLeft: 12, flexShrink: 1 }}>
                  <Text style={{ color: textPrimary, fontSize: 14, fontWeight: '600' }} numberOfLines={1}>
                    {row.item.song_title}
                  </Text>
                  <Text style={{ color: textSecondary, fontSize: 12 }} numberOfLines={1}>
                    {row.item.song_artist}
                  </Text>
                </View>
              </Pressable>
            )}
          </>
        );
      }}
    />
  );
}

function SectionLabel({ label, color }: { label: string; color: string }) {
  return <Text style={[styles.sectionLabel, { color }]}>{label}</Text>;
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  title: { fontSize: 24, fontWeight: '700', paddingHorizontal: 16, paddingVertical: 12 },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    borderWidth: 1,
    borderRadius: 50,
    paddingHorizontal: 14,
    height: 44,
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 14 },
  centerFill: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  gridCell: { flex: 1 / 3, aspectRatio: 1, padding: 2 },
  gridImage: { width: '100%', height: '100%' },
  sectionLabel: { fontSize: 12, fontWeight: '700', paddingHorizontal: 16, paddingVertical: 6 },
  resultRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 8 },
  profileAvatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: feedAccentPurple },
  postThumb: { width: 44, height: 44, borderRadius: 6, backgroundColor: 'rgba(0,0,0,0.06)' },
});
