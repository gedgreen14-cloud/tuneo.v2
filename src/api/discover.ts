import { supabase } from './supabaseClient';
import type { FeedPost, Profile } from '../types/models';

/** Portage direct de DiscoverRepository.kt. */

/**
 * Grille de découverte : posts d'utilisateurs que le viewer NE suit PAS
 * encore (comme l'Explore d'Instagram, qui exclut les comptes déjà suivis),
 * triés par popularité (like_count) plutôt que par date, faute d'un vrai
 * moteur de recommandation.
 */
export async function fetchDiscoverPosts(viewerUserId: string, followingIds: Set<string>): Promise<FeedPost[]> {
  const { data, error } = await supabase.from('feed_posts').select('*').order('like_count', { ascending: false });
  if (error) throw error;

  const excluded = new Set([...followingIds, viewerUserId]);
  return ((data ?? []) as FeedPost[]).filter((post) => !excluded.has(post.user_id));
}

export async function searchProfiles(query: string): Promise<Profile[]> {
  if (query.trim() === '') return [];
  const { data, error } = await supabase.from('profiles').select('*').ilike('username', `%${query}%`);
  if (error) throw error;
  return (data ?? []) as Profile[];
}

export async function searchPosts(query: string): Promise<FeedPost[]> {
  if (query.trim() === '') return [];

  // Deux requêtes simples plutôt qu'un OR composé, pour rester sur des
  // filtres dont la syntaxe est certaine (ilike seul).
  const [byTitle, byArtist] = await Promise.all([
    supabase.from('feed_posts').select('*').ilike('song_title', `%${query}%`).order('like_count', { ascending: false }),
    supabase.from('feed_posts').select('*').ilike('song_artist', `%${query}%`).order('like_count', { ascending: false }),
  ]);
  if (byTitle.error) throw byTitle.error;
  if (byArtist.error) throw byArtist.error;

  const combined = [...(byTitle.data ?? []), ...(byArtist.data ?? [])] as FeedPost[];
  const seen = new Set<string>();
  return combined.filter((post) => {
    if (seen.has(post.id)) return false;
    seen.add(post.id);
    return true;
  });
}
