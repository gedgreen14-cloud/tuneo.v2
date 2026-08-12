/**
 * Types du domaine social (profils, posts, commentaires, follows,
 * notifications). Portage direct de SocialModels.kt — même noms de
 * champs que les colonnes Supabase, pour que les appels API restent
 * lisibles sans mapping intermédiaire.
 */

export type Profile = {
  id: string;
  username: string;
  avatar_url: string | null;
  bio: string | null;
  link_url: string | null;
  total_plays: number;
  created_at: string | null;
};

/** Un artiste mis en avant sur le profil d'un utilisateur (ligne "Artistes préférés"). */
export type FavoriteArtist = {
  id: string | null;
  user_id: string;
  artist_name: string;
  avatar_url: string | null;
  position: number;
};

/** Compteurs agrégés du profil, calculés en live via COUNT côté Supabase. */
export type ProfileStats = {
  postCount: number;
  followerCount: number;
  followingCount: number;
};

export type Story = {
  id: string | null;
  user_id: string;
  song_title: string;
  song_artist: string;
  album_art_url: string | null;
  is_active: boolean;
  updated_at: string | null;
};

/** Story enrichie avec les infos du profil, pour l'affichage dans le bandeau. */
export type StoryWithProfile = {
  story: Story;
  profile: Profile;
};

export type NewPost = {
  user_id: string;
  song_title: string;
  song_artist: string;
  song_genre: string | null;
  album_art_url: string | null;
  caption: string | null;
};

/** Correspond à la vue SQL `feed_posts` (post + profil + compteurs agrégés). */
export type FeedPost = {
  id: string;
  user_id: string;
  username: string;
  user_avatar_url: string | null;
  song_title: string;
  song_artist: string;
  song_genre: string | null;
  album_art_url: string | null;
  caption: string | null;
  source_label: string;
  created_at: string;
  like_count: number;
  comment_count: number;
  share_count: number;
};

export type Comment = {
  id: string | null;
  post_id: string;
  user_id: string;
  content: string;
  created_at: string | null;
};

export type NewComment = {
  post_id: string;
  user_id: string;
  content: string;
};

export type Follow = {
  follower_id: string;
  following_id: string;
};

export type Like = {
  post_id: string;
  user_id: string;
};

/** Variante de lecture de `likes`, avec created_at, pour trier les premiers likers d'un post. */
export type LikeWithTimestamp = {
  post_id: string;
  user_id: string;
  created_at: string;
};

export type NotificationType = 'like' | 'comment' | 'follow' | 'share';

export type AppNotification = {
  id: string;
  recipient_id: string;
  actor_id: string;
  type: NotificationType;
  post_id: string | null;
  is_read: boolean;
  created_at: string;
};

/** Notification enrichie avec le profil de l'auteur de l'action, pour l'affichage. */
export type NotificationWithActor = {
  notification: AppNotification;
  actor: Profile;
};
