import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import FastImage from 'react-native-fast-image';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { EqualizerBars } from './EqualizerBars';
import { useTuneoTheme } from '../theme/useTuneoTheme';
import { feedAccentPurple, feedLikeRed } from '../theme/colors';
import type { FeedPost, Profile } from '../types/models';

type Props = {
  post: FeedPost;
  isLiked: boolean;
  isSaved: boolean;
  isOwnPost: boolean;
  isFollowing: boolean;
  minutesAgoLabel: string;
  likedByProfiles: Profile[];
  onLikeToggle: () => void;
  onCommentClick: () => void;
  onRepostClick: () => void;
  onSaveToggle: () => void;
  onMoreClick: () => void;
  onLikedByClick: () => void;
  onFollowToggle: () => void;
};

/**
 * Card de post du feed, reproduite à l'identique de la maquette : aucun
 * fond de carte, aucun fond en pilule sur les actions — tout est posé nu
 * sur le fond de l'écran (noir en sombre, blanc en clair).
 *
 * Portage direct de PostCard.kt.
 */
export function PostCard({
  post,
  isLiked,
  isSaved,
  isOwnPost,
  isFollowing,
  minutesAgoLabel,
  likedByProfiles,
  onLikeToggle,
  onCommentClick,
  onRepostClick,
  onSaveToggle,
  onMoreClick,
  onLikedByClick,
  onFollowToggle,
}: Props) {
  const { feedTextPrimary, feedTextSecondary } = useTuneoTheme();

  return (
    <View style={styles.container}>
      {/* En-tête : avatar, @pseudo, Abonné(e)/S'abonner, ••• */}
      <View style={[styles.headerRow, styles.horizontalPadding]}>
        <FastImage source={{ uri: post.user_avatar_url ?? undefined }} style={styles.avatarSmall} />
        <Text style={[styles.username, { color: feedTextPrimary }]} numberOfLines={1}>
          @{post.username}
        </Text>
        <Text style={{ color: feedTextSecondary, fontSize: 12, marginLeft: 6 }}>· {minutesAgoLabel}</Text>

        {!isOwnPost && (
          <Pressable onPress={onFollowToggle} style={{ marginLeft: 6 }}>
            <Text
              style={{
                color: isFollowing ? feedTextSecondary : feedAccentPurple,
                fontSize: 13,
                fontWeight: isFollowing ? '400' : '500',
              }}
            >
              {isFollowing ? 'Abonné(e)' : "S'abonner"}
            </Text>
          </Pressable>
        )}

        <View style={{ flex: 1 }} />
        <Pressable onPress={onMoreClick}>
          <Icon name="more-horiz" size={22} color={feedTextSecondary} />
        </Pressable>
      </View>

      {/* Pochette plein format (ratio 4:5), overlay dégradé avec titre/artiste/statut */}
      <View style={styles.artworkContainer}>
        <FastImage source={{ uri: post.album_art_url ?? undefined }} style={StyleSheet.absoluteFill} resizeMode={FastImage.resizeMode.cover} />
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.75)']}
          locations={[0.4, 1]}
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.artworkOverlay}>
          <View style={styles.nowListeningRow}>
            <EqualizerBars isPlaying color={feedAccentPurple} barWidth={3} maxHeight={12} />
            <Text style={styles.nowListeningLabel}>ÉCOUTE ACTUELLE</Text>
          </View>
          <Text style={styles.songTitle} numberOfLines={1}>
            {post.song_title}
          </Text>
          <Text style={styles.songArtist} numberOfLines={1}>
            {post.song_artist}
          </Text>
          <View style={styles.sourceRow}>
            <Icon name="headset" size={14} color="rgba(255,255,255,0.85)" />
            <Text style={styles.sourceLabel}>{post.source_label}</Text>
          </View>
        </View>
      </View>

      {post.caption && (
        <View style={[styles.captionRow, styles.horizontalPadding]}>
          <Text style={{ color: feedTextPrimary, fontWeight: '700', fontSize: 13 }}>@{post.username} </Text>
          <Text style={{ color: feedTextPrimary, fontSize: 13, flexShrink: 1 }}>{post.caption}</Text>
        </View>
      )}

      {/* Actions nues : cœur, commentaire, repost à gauche ; enregistrer à droite */}
      <View style={[styles.actionsRow, styles.horizontalPadding]}>
        <View style={styles.actionsLeft}>
          <ActionStat
            iconName={isLiked ? 'favorite' : 'favorite-border'}
            tint={isLiked ? feedLikeRed : feedTextSecondary}
            label={formatCount(post.like_count)}
            textColor={feedTextSecondary}
            onPress={onLikeToggle}
          />
          <ActionStat
            iconName="chat-bubble-outline"
            tint={feedTextSecondary}
            label={formatCount(post.comment_count)}
            textColor={feedTextSecondary}
            onPress={onCommentClick}
          />
          <ActionStat
            iconName="repeat"
            tint={feedTextSecondary}
            label={formatCount(post.share_count)}
            textColor={feedTextSecondary}
            onPress={onRepostClick}
          />
          <Icon name="send" size={22} color={feedTextSecondary} />
        </View>

        <Pressable onPress={onSaveToggle}>
          <Icon name={isSaved ? 'bookmark' : 'bookmark-border'} size={22} color={feedTextSecondary} />
        </Pressable>
      </View>

      {post.like_count > 0 && (
        <Pressable onPress={onLikedByClick} style={[styles.likedByRow, styles.horizontalPadding]}>
          {post.like_count > 1 && <StackedAvatars profiles={likedByProfiles} />}
          <Text style={{ color: feedTextSecondary, fontSize: 13, marginLeft: post.like_count > 1 ? 8 : 0 }}>
            {likedByLabel(likedByProfiles, post.like_count)}
          </Text>
        </Pressable>
      )}
    </View>
  );
}

function ActionStat({
  iconName,
  tint,
  label,
  textColor,
  onPress,
}: {
  iconName: string;
  tint: string;
  label: string;
  textColor: string;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={styles.actionStat}>
      <Icon name={iconName} size={22} color={tint} />
      <Text style={{ color: textColor, fontSize: 13, marginLeft: 6 }}>{label}</Text>
    </Pressable>
  );
}

function StackedAvatars({ profiles }: { profiles: Profile[] }) {
  return (
    <View style={{ flexDirection: 'row' }}>
      {profiles.slice(0, 3).map((profile, index) => (
        <View key={profile.id} style={[styles.stackedAvatar, { marginLeft: index === 0 ? 0 : -8 }]}>
          <FastImage source={{ uri: profile.avatar_url ?? undefined }} style={StyleSheet.absoluteFill} />
        </View>
      ))}
    </View>
  );
}

/**
 * "Aimé par pseudo" si un seul like ; "Aimé par pseudo1, pseudo2 et X
 * autres" à partir de 2 likes, exactement le format de la maquette.
 */
function likedByLabel(profiles: Profile[], likeCount: number): string {
  if (likeCount <= 1) {
    const single = profiles[0]?.username;
    return single ? `Aimé par ${single}` : 'Aimé par 1 personne';
  }
  const firstTwo = profiles.slice(0, 2).map((p) => p.username);
  const others = likeCount - firstTwo.length;

  if (firstTwo.length === 2 && others > 0) return `Aimé par ${firstTwo[0]}, ${firstTwo[1]} et ${formatCount(others)} autres`;
  if (firstTwo.length === 2) return `Aimé par ${firstTwo[0]} et ${firstTwo[1]}`;
  if (firstTwo.length === 1) return `Aimé par ${firstTwo[0]} et ${formatCount(likeCount - 1)} autres`;
  return `Aimé par ${formatCount(likeCount)} personnes`;
}

export function formatCount(count: number): string {
  return count >= 1000 ? `${(count / 1000).toFixed(1)}k` : count.toString();
}

const styles = StyleSheet.create({
  container: { width: '100%' },
  horizontalPadding: { paddingHorizontal: 16 },
  headerRow: { flexDirection: 'row', alignItems: 'center' },
  avatarSmall: { width: 28, height: 28, borderRadius: 14, marginRight: 8 },
  username: { fontWeight: '700', fontSize: 14, flexShrink: 1 },
  artworkContainer: { width: '100%', aspectRatio: 4 / 5, marginTop: 10 },
  artworkOverlay: { position: 'absolute', left: 0, bottom: 0, right: 0, padding: 14 },
  nowListeningRow: { flexDirection: 'row', alignItems: 'center' },
  nowListeningLabel: { color: feedAccentPurple, fontSize: 12, fontWeight: '700', letterSpacing: 1, marginLeft: 6 },
  songTitle: { color: '#FFFFFF', fontWeight: '700', fontSize: 24, marginTop: 4 },
  songArtist: { color: 'rgba(255,255,255,0.9)', fontSize: 15 },
  sourceRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6 },
  sourceLabel: { color: 'rgba(255,255,255,0.85)', fontSize: 12, marginLeft: 6 },
  captionRow: { flexDirection: 'row', marginTop: 12 },
  actionsRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 },
  actionsLeft: { flexDirection: 'row', alignItems: 'center', gap: 20 },
  actionStat: { flexDirection: 'row', alignItems: 'center' },
  likedByRow: { flexDirection: 'row', alignItems: 'center', marginTop: 10 },
  stackedAvatar: { width: 20, height: 20, borderRadius: 10, backgroundColor: '#808080', overflow: 'hidden' },
});
