import React, { useEffect, useState } from 'react';
import { View, Text, Pressable, Modal, FlatList, ActivityIndicator, StyleSheet } from 'react-native';
import FastImage from 'react-native-fast-image';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { PostCard, formatCount } from '../components/PostCard';
import { EqualizerBars } from '../components/EqualizerBars';
import { CommentSheet } from './FeedScreen';
import { useTuneoTheme } from '../theme/useTuneoTheme';
import { feedAccentPurple, feedLikeRed } from '../theme/colors';
import * as profilesApi from '../api/profiles';
import * as feedApi from '../api/feed';
import type { Profile, ProfileStats, FavoriteArtist, FeedPost, Story } from '../types/models';
import type { Song } from '../media/types';

type ProfileTab = 'POSTS' | 'PLAYLISTS';

type Props = {
  userId: string;
  isOwnProfile: boolean;
  viewerUserId: string | null;
  currentlyPlayingSong: Song | null;
  isCurrentlyPlaying: boolean;
  onBack: () => void;
  onEditProfile: () => void;
  onShareProfile?: (profile: Profile) => void;
  onEditFavoriteArtists?: () => void;
  onSignOut?: () => void;
  onMessageClick?: (profile: Profile) => void;
};

/**
 * Écran de profil, réutilisable pour le compte connecté (isOwnProfile =
 * true, boutons "Modifier le profil") ou pour le profil d'un autre
 * utilisateur (boutons Suivre/Message). Le morceau en cours ("Écoute
 * maintenant") vient du lecteur local uniquement quand on regarde son
 * propre profil.
 *
 * Portage direct de ProfileScreen.kt.
 */
export function ProfileScreen({
  userId,
  isOwnProfile,
  viewerUserId,
  currentlyPlayingSong,
  isCurrentlyPlaying,
  onBack,
  onEditProfile,
  onShareProfile,
  onEditFavoriteArtists,
  onSignOut,
  onMessageClick,
}: Props) {
  const { feedBackground, feedTextPrimary, feedTextSecondary } = useTuneoTheme();

  const [profile, setProfile] = useState<Profile | null>(null);
  const [stats, setStats] = useState<ProfileStats>({ postCount: 0, followerCount: 0, followingCount: 0 });
  const [favoriteArtists, setFavoriteArtists] = useState<FavoriteArtist[]>([]);
  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [activeStory, setActiveStory] = useState<Story | null>(null);
  const [isFollowing, setIsFollowing] = useState(false);
  const [likedPostIds, setLikedPostIds] = useState<Set<string>>(new Set());
  const [savedPostIds, setSavedPostIds] = useState<Set<string>>(new Set());
  const [followingIds, setFollowingIds] = useState<Set<string>>(new Set());
  const [topLikers, setTopLikers] = useState<Map<string, Profile[]>>(new Map());
  const [activeCommentPost, setActiveCommentPost] = useState<FeedPost | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedTab, setSelectedTab] = useState<ProfileTab>('POSTS');
  const [showMenu, setShowMenu] = useState(false);
  const [showSignOutConfirm, setShowSignOutConfirm] = useState(false);

  async function reload() {
    const fetchedProfile = await profilesApi.fetchProfile(userId);
    setProfile(fetchedProfile);
    setStats(await profilesApi.fetchStats(userId));
    setFavoriteArtists(await profilesApi.fetchFavoriteArtists(userId));
    const fetchedPosts = await profilesApi.fetchUserPosts(userId);
    setPosts(fetchedPosts);
    setActiveStory(await profilesApi.fetchActiveStory(userId));
    setTopLikers(await feedApi.fetchTopLikers(fetchedPosts.map((p) => p.id)));

    if (viewerUserId) {
      const liked = await feedApi.likedPostIds(viewerUserId);
      const following = await feedApi.followingIds(viewerUserId);
      setLikedPostIds(liked);
      setFollowingIds(following);
      setIsFollowing(following.has(userId));
    }
    setIsLoading(false);
  }

  useEffect(() => {
    setIsLoading(true);
    reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  // Sur son propre profil, la story Supabase se met à jour automatiquement à
  // chaque changement de piste (voir upsertStory appelé côté player) : on
  // rafraîchit ici pour refléter ça sans navigation complète de l'écran.
  useEffect(() => {
    if (isOwnProfile) {
      profilesApi.fetchActiveStory(userId).then(setActiveStory);
    }
  }, [currentlyPlayingSong, isOwnProfile, userId]);

  async function handleFollowToggle() {
    if (!viewerUserId) return;
    if (isFollowing) {
      await feedApi.unfollow(viewerUserId, userId);
    } else {
      await feedApi.follow(viewerUserId, userId);
    }
    setIsFollowing(!isFollowing);
    setStats(await profilesApi.fetchStats(userId));
  }

  async function handlePostLikeToggle(post: FeedPost) {
    if (!viewerUserId) return;
    const next = new Set(likedPostIds);
    if (next.has(post.id)) {
      await feedApi.unlikePost(post.id, viewerUserId);
      next.delete(post.id);
    } else {
      await feedApi.likePost(post.id, viewerUserId);
      next.add(post.id);
    }
    setLikedPostIds(next);
  }

  async function handlePostFollowToggle(post: FeedPost) {
    if (!viewerUserId) return;
    const next = new Set(followingIds);
    if (next.has(post.user_id)) {
      await feedApi.unfollow(viewerUserId, post.user_id);
      next.delete(post.user_id);
    } else {
      await feedApi.follow(viewerUserId, post.user_id);
      next.add(post.user_id);
    }
    setFollowingIds(next);
  }

  function handlePostSaveToggle(post: FeedPost) {
    const next = new Set(savedPostIds);
    if (next.has(post.id)) next.delete(post.id);
    else next.add(post.id);
    setSavedPostIds(next);
  }

  return (
    <View style={[styles.container, { backgroundColor: feedBackground }]}>
      <View style={styles.topBar}>
        <Pressable onPress={onBack}>
          <Icon name="arrow-back" size={22} color={feedTextPrimary} />
        </Pressable>
        <Pressable onPress={() => setShowMenu(true)}>
          <Icon name="more-horiz" size={22} color={feedTextPrimary} />
        </Pressable>
      </View>

      {showMenu && isOwnProfile && (
        <ProfileMenu
          onDismiss={() => setShowMenu(false)}
          onEditFavoriteArtists={() => {
            setShowMenu(false);
            onEditFavoriteArtists?.();
          }}
          onSignOut={() => {
            setShowMenu(false);
            setShowSignOutConfirm(true);
          }}
        />
      )}

      {showSignOutConfirm && (
        <SignOutConfirmDialog onDismiss={() => setShowSignOutConfirm(false)} onConfirm={() => { setShowSignOutConfirm(false); onSignOut?.(); }} />
      )}

      {isLoading ? (
        <View style={styles.centerFill}>
          <ActivityIndicator color={feedAccentPurple} />
        </View>
      ) : !profile ? (
        <View style={styles.centerFill}>
          <Text style={{ color: feedTextSecondary }}>Profil introuvable</Text>
        </View>
      ) : (
        <FlatList
          data={selectedTab === 'POSTS' ? posts : []}
          keyExtractor={(post) => post.id}
          ListHeaderComponent={
            <View>
              <ProfileHeaderSection profile={profile} stats={stats} />

              <ActionsRow
                isOwnProfile={isOwnProfile}
                isFollowing={isFollowing}
                onEditProfile={onEditProfile}
                onShareProfile={() => onShareProfile?.(profile)}
                onFollowToggle={handleFollowToggle}
                onMessageClick={() => onMessageClick?.(profile)}
              />

              {favoriteArtists.length > 0 && (
                <>
                  <Text style={[styles.sectionTitle, { color: feedTextPrimary }]}>Artistes préférés</Text>
                  <FavoriteArtistsRow artists={favoriteArtists} />
                </>
              )}

              {activeStory && (
                <NowPlayingCard story={activeStory} isPlaying={isOwnProfile ? isCurrentlyPlaying : true} />
              )}

              <ProfileTabsRow selected={selectedTab} onSelect={setSelectedTab} />

              {selectedTab === 'PLAYLISTS' && (
                <View style={styles.emptyBlock}>
                  <Text style={{ color: feedTextSecondary, fontSize: 14 }}>Aucune playlist publique pour le moment</Text>
                </View>
              )}

              {selectedTab === 'POSTS' && posts.length === 0 && (
                <View style={styles.emptyBlock}>
                  <Text style={{ color: feedTextSecondary, fontSize: 14 }}>Aucune publication pour le moment</Text>
                </View>
              )}
            </View>
          }
          renderItem={({ item: post }) => (
            <View style={{ paddingBottom: 28 }}>
              <PostCard
                post={post}
                isLiked={likedPostIds.has(post.id)}
                isSaved={savedPostIds.has(post.id)}
                isOwnPost={viewerUserId === post.user_id}
                isFollowing={followingIds.has(post.user_id)}
                minutesAgoLabel=""
                likedByProfiles={topLikers.get(post.id) ?? []}
                onLikeToggle={() => handlePostLikeToggle(post)}
                onCommentClick={() => setActiveCommentPost(post)}
                onRepostClick={() => {
                  /* repost à venir */
                }}
                onSaveToggle={() => handlePostSaveToggle(post)}
                onMoreClick={() => {
                  /* menu options à venir */
                }}
                onLikedByClick={() => {
                  /* liste des personnes ayant aimé à venir */
                }}
                onFollowToggle={() => handlePostFollowToggle(post)}
              />
            </View>
          )}
        />
      )}

      {activeCommentPost && viewerUserId && (
        <CommentSheet
          post={activeCommentPost}
          myAvatarUrl={null}
          onDismiss={() => setActiveCommentPost(null)}
          onSubmit={async (text) => {
            await feedApi.addComment(activeCommentPost.id, viewerUserId, text);
            setActiveCommentPost(null);
            reload();
          }}
        />
      )}
    </View>
  );
}

function ProfileMenu({
  onDismiss,
  onEditFavoriteArtists,
  onSignOut,
}: {
  onDismiss: () => void;
  onEditFavoriteArtists: () => void;
  onSignOut: () => void;
}) {
  const { feedBackground, feedTextPrimary } = useTuneoTheme();

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onDismiss}>
      <Pressable style={styles.menuScrim} onPress={onDismiss}>
        <View style={[styles.menuBox, { backgroundColor: feedBackground }]}>
          <Pressable onPress={onEditFavoriteArtists} style={styles.menuItem}>
            <Text style={{ color: feedTextPrimary, fontSize: 14 }}>Modifier les artistes préférés</Text>
          </Pressable>
          <Pressable onPress={onSignOut} style={styles.menuItem}>
            <Text style={{ color: feedLikeRed, fontSize: 14 }}>Déconnexion</Text>
          </Pressable>
        </View>
      </Pressable>
    </Modal>
  );
}

function SignOutConfirmDialog({ onDismiss, onConfirm }: { onDismiss: () => void; onConfirm: () => void }) {
  const { feedBackground, feedTextPrimary, feedTextSecondary } = useTuneoTheme();

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onDismiss}>
      <View style={styles.dialogScrim}>
        <View style={[styles.dialogBox, { backgroundColor: feedBackground }]}>
          <Text style={{ color: feedTextPrimary, fontWeight: '700', fontSize: 16 }}>Se déconnecter ?</Text>
          <Text style={{ color: feedTextSecondary, fontSize: 14, marginTop: 8 }}>
            Tu pourras te reconnecter ou créer un autre compte à tout moment.
          </Text>
          <View style={styles.dialogActions}>
            <Pressable onPress={onDismiss}>
              <Text style={{ color: feedTextSecondary, fontWeight: '600' }}>Annuler</Text>
            </Pressable>
            <Pressable onPress={onConfirm}>
              <Text style={{ color: feedLikeRed, fontWeight: '700', marginLeft: 20 }}>Déconnexion</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

function ProfileHeaderSection({ profile, stats }: { profile: Profile; stats: ProfileStats }) {
  const { feedTextPrimary } = useTuneoTheme();

  return (
    <View style={{ padding: 16 }}>
      <View style={styles.headerTopRow}>
        <FastImage source={{ uri: profile.avatar_url ?? undefined }} style={styles.profileAvatar} />
        <View style={{ flex: 1 }}>
          <Text style={{ color: feedTextPrimary, fontWeight: '800', fontSize: 18 }} numberOfLines={1}>
            {profile.username}
          </Text>
          <View style={styles.statsRow}>
            <StatItem value={formatCount(stats.postCount)} label="Publications" />
            <StatItem value={formatCount(stats.followerCount)} label="Abonnés" />
            <StatItem value={formatCount(stats.followingCount)} label="Abonnements" />
            <StatItem value={formatCount(profile.total_plays)} label="Écoutes" />
          </View>
        </View>
      </View>

      {profile.bio && (
        <Text style={{ color: feedTextPrimary, fontSize: 14, lineHeight: 19, marginTop: 12 }}>{profile.bio}</Text>
      )}
      {profile.link_url && (
        <Text style={styles.linkText} numberOfLines={1}>
          {truncateLink(profile.link_url)}
        </Text>
      )}
    </View>
  );
}

function StatItem({ value, label }: { value: string; label: string }) {
  const { feedTextPrimary, feedTextSecondary } = useTuneoTheme();

  return (
    <View style={{ alignItems: 'center' }}>
      <Text style={{ color: feedTextPrimary, fontWeight: '800', fontSize: 15 }}>{value}</Text>
      <Text style={{ color: feedTextSecondary, fontSize: 10, marginTop: 2 }}>{label}</Text>
    </View>
  );
}

function truncateLink(link: string, maxChars = 40): string {
  return link.length > maxChars ? `${link.slice(0, maxChars)}…` : link;
}

function ActionsRow({
  isOwnProfile,
  isFollowing,
  onEditProfile,
  onShareProfile,
  onFollowToggle,
  onMessageClick,
}: {
  isOwnProfile: boolean;
  isFollowing: boolean;
  onEditProfile: () => void;
  onShareProfile: () => void;
  onFollowToggle: () => void;
  onMessageClick: () => void;
}) {
  if (isOwnProfile) {
    return (
      <View style={styles.actionsRow}>
        <Pressable onPress={onEditProfile} style={[styles.actionButton, { backgroundColor: feedAccentPurple }]}>
          <Text style={styles.actionButtonLabel}>Modifier le profil</Text>
        </Pressable>
        <Pressable onPress={onShareProfile} style={[styles.actionButton, styles.actionButtonOutline]}>
          <Text style={styles.actionButtonLabel}>Partager le profil</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.actionsRow}>
      <Pressable
        onPress={onFollowToggle}
        style={[styles.actionButton, isFollowing ? styles.actionButtonOutline : { backgroundColor: feedAccentPurple }]}
      >
        <Text style={styles.actionButtonLabel}>{isFollowing ? 'Abonné(e)' : 'Suivre'}</Text>
      </Pressable>
      <Pressable onPress={onMessageClick} style={[styles.actionButton, styles.actionButtonOutline]}>
        <Text style={styles.actionButtonLabel}>Message</Text>
      </Pressable>
    </View>
  );
}

function FavoriteArtistsRow({ artists }: { artists: FavoriteArtist[] }) {
  return (
    <FlatList
      horizontal
      data={artists}
      keyExtractor={(a, i) => a.id ?? `${a.artist_name}-${i}`}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.favoriteArtistsRow}
      renderItem={({ item: artist }) => (
        <View style={styles.favoriteArtistItem}>
          <FastImage source={{ uri: artist.avatar_url ?? undefined }} style={styles.favoriteArtistAvatar} />
          <Text style={{ color: '#D4D4D4', fontSize: 12, marginTop: 6 }}>{artist.artist_name}</Text>
        </View>
      )}
    />
  );
}

function NowPlayingCard({ story, isPlaying }: { story: Story; isPlaying: boolean }) {
  const { isDark, feedTextPrimary, feedTextSecondary } = useTuneoTheme();
  const cardSurface = isDark ? '#141414' : '#F0F0F0';
  const artPlaceholder = isDark ? '#1E1330' : '#E4D9F7';

  return (
    <View style={[styles.nowPlayingCard, { backgroundColor: cardSurface }]}>
      <FastImage
        source={{ uri: story.album_art_url ?? undefined }}
        style={[styles.nowPlayingArt, { backgroundColor: artPlaceholder }]}
      />
      <View style={{ marginLeft: 12, flex: 1 }}>
        <View style={styles.nowPlayingLabelRow}>
          <EqualizerBars isPlaying={isPlaying} color={feedAccentPurple} barWidth={2} maxHeight={10} />
          <Text style={{ color: feedAccentPurple, fontSize: 12, fontWeight: '600', marginLeft: 6 }}>Écoute maintenant</Text>
        </View>
        <Text style={{ color: feedTextPrimary, fontWeight: '700', fontSize: 15 }} numberOfLines={1}>
          {story.song_title}
        </Text>
        <Text style={{ color: feedTextSecondary, fontSize: 13 }} numberOfLines={1}>
          {story.song_artist}
        </Text>
      </View>
    </View>
  );
}

function ProfileTabsRow({ selected, onSelect }: { selected: ProfileTab; onSelect: (tab: ProfileTab) => void }) {
  return (
    <View>
      <View style={{ flexDirection: 'row', paddingHorizontal: 16 }}>
        <ProfileTabItem label="Posts" isSelected={selected === 'POSTS'} onPress={() => onSelect('POSTS')} />
        <ProfileTabItem label="Playlists" isSelected={selected === 'PLAYLISTS'} onPress={() => onSelect('PLAYLISTS')} />
      </View>
      <View style={{ height: 1, backgroundColor: '#1F1F1F' }} />
    </View>
  );
}

function ProfileTabItem({ label, isSelected, onPress }: { label: string; isSelected: boolean; onPress: () => void }) {
  const { feedTextPrimary, feedTextSecondary } = useTuneoTheme();

  return (
    <Pressable onPress={onPress} style={styles.profileTabItem}>
      <Text style={{ color: isSelected ? feedTextPrimary : feedTextSecondary, fontWeight: isSelected ? '700' : '400', fontSize: 15 }}>
        {label}
      </Text>
      <View style={[styles.profileTabUnderline, { backgroundColor: isSelected ? feedAccentPurple : 'transparent' }]} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10 },
  centerFill: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  sectionTitle: { fontWeight: '700', fontSize: 16, paddingHorizontal: 16, paddingVertical: 4 },
  emptyBlock: { padding: 32, alignItems: 'center' },
  menuScrim: { flex: 1, backgroundColor: 'rgba(0,0,0,0.3)', alignItems: 'flex-end', paddingTop: 50, paddingRight: 16 },
  menuBox: { borderRadius: 12, paddingVertical: 6, minWidth: 220, elevation: 4 },
  menuItem: { paddingHorizontal: 16, paddingVertical: 12 },
  dialogScrim: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', alignItems: 'center', justifyContent: 'center' },
  dialogBox: { width: '85%', borderRadius: 16, padding: 20 },
  dialogActions: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 20 },
  headerTopRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  profileAvatar: { width: 84, height: 84, borderRadius: 42, backgroundColor: feedAccentPurple },
  statsRow: { flexDirection: 'row', justifyContent: 'space-evenly', marginTop: 8 },
  linkText: { color: '#A78BFA', fontSize: 14, textDecorationLine: 'underline', marginTop: 4 },
  actionsRow: { flexDirection: 'row', paddingHorizontal: 16, paddingBottom: 20, gap: 10 },
  actionButton: { flex: 1, borderRadius: 10, alignItems: 'center', paddingVertical: 12 },
  actionButtonOutline: { borderWidth: 1, borderColor: '#444444' },
  actionButtonLabel: { color: '#FFFFFF', fontWeight: '700', fontSize: 15 },
  favoriteArtistsRow: { paddingHorizontal: 16, paddingBottom: 4, gap: 18 },
  favoriteArtistItem: { alignItems: 'center' },
  favoriteArtistAvatar: { width: 58, height: 58, borderRadius: 29, backgroundColor: '#333333' },
  nowPlayingCard: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 16, marginBottom: 20, borderRadius: 12, padding: 10 },
  nowPlayingArt: { width: 56, height: 56, borderRadius: 8 },
  nowPlayingLabelRow: { flexDirection: 'row', alignItems: 'center' },
  profileTabItem: { flex: 1, alignItems: 'center', paddingVertical: 12 },
  profileTabUnderline: { width: '100%', height: 2, marginTop: 10 },
});
