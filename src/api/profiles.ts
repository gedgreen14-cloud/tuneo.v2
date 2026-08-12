import { supabase } from './supabaseClient';
import type { Profile, ProfileStats, FavoriteArtist, Story, FeedPost } from '../types/models';

/** Portage direct de ProfileRepository.kt. */

export async function fetchProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle();
  if (error) throw error;
  return data as Profile | null;
}

/**
 * Compteurs Publications / Abonnés / Abonnements, calculés en live (COUNT),
 * pas de colonnes dénormalisées à maintenir.
 */
export async function fetchStats(userId: string): Promise<ProfileStats> {
  const [postCount, followerCount, followingCount] = await Promise.all([
    supabase.from('posts').select('*', { count: 'exact', head: true }).eq('user_id', userId),
    supabase.from('follows').select('*', { count: 'exact', head: true }).eq('following_id', userId),
    supabase.from('follows').select('*', { count: 'exact', head: true }).eq('follower_id', userId),
  ]);

  return {
    postCount: postCount.count ?? 0,
    followerCount: followerCount.count ?? 0,
    followingCount: followingCount.count ?? 0,
  };
}

export async function fetchFavoriteArtists(userId: string): Promise<FavoriteArtist[]> {
  const { data, error } = await supabase
    .from('favorite_artists')
    .select('*')
    .eq('user_id', userId)
    .order('position', { ascending: true });

  if (error) throw error;
  return (data ?? []) as FavoriteArtist[];
}

/**
 * Story active de l'utilisateur ("ce qu'il écoute en ce moment"), utilisée
 * pour afficher la carte "Écoute maintenant" sur N'IMPORTE QUEL profil
 * (pas seulement le sien) : la même table que le bandeau de stories du
 * feed, source unique de vérité.
 */
export async function fetchActiveStory(userId: string): Promise<Story | null> {
  const { data, error } = await supabase
    .from('stories')
    .select('*')
    .eq('user_id', userId)
    .eq('is_active', true)
    .maybeSingle();

  if (error) throw error;
  return data as Story | null;
}

export async function setFavoriteArtists(userId: string, artists: FavoriteArtist[]): Promise<void> {
  await supabase.from('favorite_artists').delete().eq('user_id', userId);

  if (artists.length > 0) {
    const rows = artists.map((artist, index) => ({ ...artist, user_id: userId, position: index }));
    const { error } = await supabase.from('favorite_artists').insert(rows);
    if (error) throw error;
  }
}

/** Posts d'un utilisateur pour l'onglet "Posts" du profil, du plus récent au plus ancien. */
export async function fetchUserPosts(userId: string): Promise<FeedPost[]> {
  const { data, error } = await supabase
    .from('feed_posts')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return (data ?? []) as FeedPost[];
}

export async function updateProfile(
  userId: string,
  username: string,
  bio: string | null,
  linkUrl: string | null,
): Promise<void> {
  const { error } = await supabase
    .from('profiles')
    .update({ username, bio, link_url: linkUrl })
    .eq('id', userId);
  if (error) throw error;
}

async function uploadToAvatarsBucket(path: string, file: { uri: string; type: string }): Promise<string> {
  const response = await fetch(file.uri);
  const blob = await response.blob();

  const { error } = await supabase.storage
    .from('avatars')
    .upload(path, blob, { upsert: true, contentType: file.type });
  if (error) throw error;

  return supabase.storage.from('avatars').getPublicUrl(path).data.publicUrl;
}

export async function uploadAvatar(userId: string, file: { uri: string; type: string }): Promise<string> {
  return uploadToAvatarsBucket(`${userId}/avatar.jpg`, file);
}

/**
 * Photo d'un artiste préféré, stockée dans le même bucket "avatars" sous un
 * chemin dédié par utilisateur pour éviter toute collision entre deux
 * personnes ayant choisi le même artiste.
 */
export async function uploadFavoriteArtistPhoto(
  userId: string,
  localArtistId: string,
  file: { uri: string; type: string },
): Promise<string> {
  return uploadToAvatarsBucket(`${userId}/favorite-artists/${localArtistId}.jpg`, file);
}

export async function updateAvatarUrl(userId: string, avatarUrl: string): Promise<void> {
  const { error } = await supabase.from('profiles').update({ avatar_url: avatarUrl }).eq('id', userId);
  if (error) throw error;
}

/**
 * Incrémente le compteur d'écoutes cumulées depuis la création du compte.
 * Appelé à chaque changement de piste dans usePlayerStore, uniquement
 * pour l'utilisateur connecté. Passe silencieusement en cas d'échec réseau :
 * ne doit jamais interrompre la lecture locale.
 */
export async function incrementTotalPlays(userId: string): Promise<void> {
  try {
    await supabase.rpc('increment_total_plays', { uid: userId });
  } catch {
    // Silencieux : la lecture locale ne doit jamais dépendre du réseau.
  }
}
