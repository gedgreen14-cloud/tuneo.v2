import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, TextInput, Pressable, Modal, ActivityIndicator, FlatList, StyleSheet } from 'react-native';
import FastImage from 'react-native-fast-image';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { PostCard } from '../components/PostCard';
import { StoriesRow } from '../components/StoriesRow';
import { useTuneoTheme } from '../theme/useTuneoTheme';
import { feedAccentPurple } from '../theme/colors';
import { relativeTimeLabel } from '../utils/relativeTimeLabel';
import * as feedApi from '../api/feed';
import type { FeedPost, Profile, StoryWithProfile } from '../types/models';

type Props = {
  isAuthenticated: boolean;
  myProfile: Profile | null;
  isListeningNow: boolean;
  onAddStoryClick: () => void;
  onMessagesClick: () => void;
};

/** Fil d'actualité social. Portage direct de FeedScreen.kt. */
export function FeedScreen({ isAuthenticated, myProfile, isListeningNow, onAddStoryClick, onMessagesClick }: Props) {
  const { feedBackground, feedTextSecondary } = useTuneoTheme();

  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [stories, setStories] = useState<StoryWithProfile[]>([]);
  const [likedPostIds, setLikedPostIds] = useState<Set<string>>(new Set());
  const [savedPostIds, setSavedPostIds] = useState<Set<string>>(new Set());
  const [followingIds, setFollowingIds] = useState<Set<string>>(new Set());
  const [topLikers, setTopLikers] = useState<Map<string, Profile[]>>(new Map());
  const [activeCommentPost, setActiveCommentPost] = useState<FeedPost | null>(null);
  // Distingue "en train de charger" de "chargé mais réellement vide", pour ne
  // pas afficher "Aucune publication" pendant le bref instant où la requête
  // réseau est encore en cours au premier affichage de l'écran.
  const [isLoading, setIsLoading] = useState(true);

  const reload = useCallback(async () => {
    setIsLoading(true);
    const fetchedPosts = await feedApi.fetchFeed();
    setPosts(fetchedPosts);
    setStories(await feedApi.fetchStories());

    if (myProfile) {
      setLikedPostIds(await feedApi.likedPostIds(myProfile.id));
      setFollowingIds(await feedApi.followingIds(myProfile.id));
    }
    setTopLikers(await feedApi.fetchTopLikers(fetchedPosts.map((p) => p.id)));
    setIsLoading(false);
  }, [myProfile]);

  useEffect(() => {
    reload();
  }, [isAuthenticated, reload]);

  async function handleLikeToggle(post: FeedPost) {
    const uid = myProfile?.id;
    if (!uid) return;

    const next = new Set(likedPostIds);
    if (next.has(post.id)) {
      await feedApi.unlikePost(post.id, uid);
      next.delete(post.id);
    } else {
      await feedApi.likePost(post.id, uid);
      next.add(post.id);
    }
    setLikedPostIds(next);
  }

  async function handleFollowToggle(post: FeedPost) {
    const uid = myProfile?.id;
    if (!uid) return;

    const next = new Set(followingIds);
    if (next.has(post.user_id)) {
      await feedApi.unfollow(uid, post.user_id);
      next.delete(post.user_id);
    } else {
      await feedApi.follow(uid, post.user_id);
      next.add(post.user_id);
    }
    setFollowingIds(next);
  }

  function handleSaveToggle(post: FeedPost) {
    const next = new Set(savedPostIds);
    if (next.has(post.id)) next.delete(post.id);
    else next.add(post.id);
    setSavedPostIds(next);
  }

  return (
    <View style={[styles.container, { backgroundColor: feedBackground }]}>
      <FeedHeader myAvatarUrl={myProfile?.avatar_url ?? null} onMessagesClick={onMessagesClick} />

      <StoriesRow
        myAvatarUrl={myProfile?.avatar_url ?? null}
        isListeningNow={isListeningNow}
        stories={stories}
        onAddStoryClick={onAddStoryClick}
        onMyStoryClick={() => {
          /* aperçu de ma propre story à venir */
        }}
        onStoryClick={() => {
          /* aperçu story à venir */
        }}
      />

      {isLoading ? (
        <View style={styles.centerFill}>
          <ActivityIndicator color={feedAccentPurple} />
        </View>
      ) : posts.length === 0 ? (
        <View style={styles.centerFill}>
          <Text style={[styles.emptyText, { color: feedTextSecondary }]}>
            Aucune publication pour le moment.{'\n'}Partage ce que tu écoutes depuis le lecteur !
          </Text>
        </View>
      ) : (
        <FlatList
          data={posts}
          keyExtractor={(post) => post.id}
          contentContainerStyle={styles.feedList}
          renderItem={({ item: post }) => (
            <PostCard
              post={post}
              isLiked={likedPostIds.has(post.id)}
              isSaved={savedPostIds.has(post.id)}
              isOwnPost={myProfile?.id === post.user_id}
              isFollowing={followingIds.has(post.user_id)}
              minutesAgoLabel={relativeTimeLabel(post.created_at)}
              likedByProfiles={topLikers.get(post.id) ?? []}
              onLikeToggle={() => handleLikeToggle(post)}
              onCommentClick={() => setActiveCommentPost(post)}
              onRepostClick={() => {
                /* repost à venir */
              }}
              onSaveToggle={() => handleSaveToggle(post)}
              onMoreClick={() => {
                /* menu options à venir */
              }}
              onLikedByClick={() => {
                /* liste des personnes ayant aimé à venir */
              }}
              onFollowToggle={() => handleFollowToggle(post)}
            />
          )}
          ItemSeparatorComponent={() => <View style={{ height: 28 }} />}
          ListFooterComponent={<View style={{ height: 90 }} /> /* place pour le mini-player + nav bar */}
        />
      )}

      {activeCommentPost && myProfile && (
        <CommentSheet
          post={activeCommentPost}
          myAvatarUrl={myProfile.avatar_url}
          onDismiss={() => setActiveCommentPost(null)}
          onSubmit={async (text) => {
            await feedApi.addComment(activeCommentPost.id, myProfile.id, text);
            setActiveCommentPost(null);
            reload();
          }}
        />
      )}
    </View>
  );
}

function FeedHeader({ myAvatarUrl, onMessagesClick }: { myAvatarUrl: string | null; onMessagesClick: () => void }) {
  const { feedTextPrimary } = useTuneoTheme();

  return (
    <View style={styles.headerRow}>
      <View style={styles.logoRow}>
        <Text style={[styles.logoText, { color: feedTextPrimary }]}>Tune</Text>
        <Text style={[styles.logoText, { color: feedAccentPurple }]}>o</Text>
      </View>
      <Pressable onPress={onMessagesClick}>
        <Icon name="chat-bubble-outline" size={24} color={feedTextPrimary} />
      </Pressable>
    </View>
  );
}

export function CommentSheet({
  post,
  myAvatarUrl,
  onDismiss,
  onSubmit,
}: {
  post: FeedPost;
  myAvatarUrl: string | null;
  onDismiss: () => void;
  onSubmit: (text: string) => void;
}) {
  const { feedBackground, feedTextPrimary, feedTextSecondary } = useTuneoTheme();
  const [text, setText] = useState('');

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onDismiss}>
      <Pressable style={styles.modalScrim} onPress={onDismiss} />
      <View style={[styles.sheet, { backgroundColor: feedBackground }]}>
        <Text style={{ color: feedTextPrimary, fontWeight: '700', fontSize: 16 }}>
          Avis sur "{post.song_title}"
        </Text>

        <View style={styles.commentRow}>
          <FastImage source={{ uri: myAvatarUrl ?? undefined }} style={styles.commentAvatar} />
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="Ajoute ton avis sur son goût musical"
            placeholderTextColor={feedTextSecondary}
            style={[styles.commentInput, { color: feedTextPrimary }]}
          />
          <Pressable onPress={() => text.trim() !== '' && onSubmit(text.trim())}>
            <Text style={{ color: feedAccentPurple, fontWeight: '700' }}>Envoyer</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  logoRow: { flexDirection: 'row', alignItems: 'flex-end' },
  logoText: { fontSize: 22, fontWeight: '700' },
  centerFill: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyText: { fontSize: 13, textAlign: 'center', padding: 32 },
  feedList: { paddingVertical: 8 },
  modalScrim: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)' },
  sheet: { padding: 16, borderTopLeftRadius: 20, borderTopRightRadius: 20 },
  commentRow: { flexDirection: 'row', alignItems: 'center', marginTop: 16, gap: 10 },
  commentAvatar: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#808080' },
  commentInput: { flex: 1, borderWidth: 1, borderColor: feedAccentPurple, borderRadius: 50, paddingHorizontal: 14, height: 40 },
});
