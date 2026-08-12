import { supabase } from './supabaseClient';
import type {
  FeedPost,
  NewPost,
  Profile,
  Story,
  StoryWithProfile,
  Comment,
  LikeWithTimestamp,
} from '../types/models';

/** Portage direct de FeedRepository.kt. */

export async function fetchFeed(): Promise<FeedPost[]> {
  const { data, error } = await supabase.from('feed_posts').select('*').order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as FeedPost[];
}

type CreatePostResult = { success: true } | { success: false; error: string };

export async function createPost(post: NewPost): Promise<CreatePostResult> {
  const { error } = await supabase.from('posts').insert(post);
  if (error) return { success: false, error: error.message };
  return { success: true };
}

export async function likedPostIds(userId: string): Promise<Set<string>> {
  const { data, error } = await supabase.from('likes').select('post_id').eq('user_id', userId);
  if (error) throw error;
  return new Set((data ?? []).map((row) => row.post_id as string));
}

/** IDs des utilisateurs déjà suivis par userId (pour savoir qui afficher "Abonné(e)"). */
export async function followingIds(userId: string): Promise<Set<string>> {
  const { data, error } = await supabase.from('follows').select('following_id').eq('follower_id', userId);
  if (error) throw error;
  return new Set((data ?? []).map((row) => row.following_id as string));
}

export async function follow(followerId: string, followingId: string): Promise<void> {
  const { error } = await supabase
    .from('follows')
    .insert({ follower_id: followerId, following_id: followingId });
  if (error) throw error;
}

export async function unfollow(followerId: string, followingId: string): Promise<void> {
  const { error } = await supabase
    .from('follows')
    .delete()
    .eq('follower_id', followerId)
    .eq('following_id', followingId);
  if (error) throw error;
}

export async function likePost(postId: string, userId: string): Promise<void> {
  const { error } = await supabase.from('likes').insert({ post_id: postId, user_id: userId });
  if (error) throw error;
}

export async function unlikePost(postId: string, userId: string): Promise<void> {
  const { error } = await supabase.from('likes').delete().eq('post_id', postId).eq('user_id', userId);
  if (error) throw error;
}

/**
 * Pour chaque post visible dans le feed, renvoie les 3 premiers profils
 * (par ordre d'ajout du like) ayant aimé ce post, pour afficher
 * "Aimé par pseudo1, pseudo2 et X autres" avec leurs avatars.
 */
export async function fetchTopLikers(postIds: string[]): Promise<Map<string, Profile[]>> {
  if (postIds.length === 0) return new Map();

  const { data: allLikesData, error: likesError } = await supabase
    .from('likes')
    .select('*')
    .order('created_at', { ascending: true });
  if (likesError) throw likesError;

  const postIdSet = new Set(postIds);
  const relevantLikes = ((allLikesData ?? []) as LikeWithTimestamp[]).filter((like) =>
    postIdSet.has(like.post_id),
  );
  if (relevantLikes.length === 0) return new Map();

  const userIds = new Set(relevantLikes.map((like) => like.user_id));
  const { data: profilesData, error: profilesError } = await supabase.from('profiles').select('*');
  if (profilesError) throw profilesError;

  const profilesById = new Map(
    ((profilesData ?? []) as Profile[]).filter((p) => userIds.has(p.id)).map((p) => [p.id, p]),
  );

  const result = new Map<string, Profile[]>();
  for (const like of relevantLikes) {
    const profile = profilesById.get(like.user_id);
    if (!profile) continue;

    const existing = result.get(like.post_id) ?? [];
    if (existing.length < 3) {
      result.set(like.post_id, [...existing, profile]);
    }
  }
  return result;
}

export async function addComment(postId: string, userId: string, content: string): Promise<void> {
  const { error } = await supabase.from('comments').insert({ post_id: postId, user_id: userId, content });
  if (error) throw error;
}

export async function fetchComments(postId: string): Promise<Comment[]> {
  const { data, error } = await supabase.from('comments').select('*').eq('post_id', postId);
  if (error) throw error;
  return (data ?? []) as Comment[];
}

/**
 * Crée ou met à jour la story "ce que j'écoute actuellement" de l'utilisateur.
 * Une seule story active par utilisateur (contrainte unique sur user_id) :
 * on upsert pour refléter tout changement de morceau local.
 */
export async function upsertStory(
  userId: string,
  songTitle: string,
  songArtist: string,
  albumArtUrl: string | null,
): Promise<void> {
  const { error } = await supabase
    .from('stories')
    .upsert(
      { user_id: userId, song_title: songTitle, song_artist: songArtist, album_art_url: albumArtUrl },
      { onConflict: 'user_id' },
    );
  if (error) throw error;
}

export async function fetchStories(): Promise<StoryWithProfile[]> {
  const { data: storiesData, error: storiesError } = await supabase
    .from('stories')
    .select('*')
    .eq('is_active', true)
    .order('updated_at', { ascending: false });
  if (storiesError) throw storiesError;

  const stories = (storiesData ?? []) as Story[];
  if (stories.length === 0) return [];

  // On récupère tous les profils puis on filtre côté client : évite toute
  // dépendance à un filtre "IN" dont la syntaxe varie selon les versions du SDK.
  const userIds = new Set(stories.map((s) => s.user_id));
  const { data: profilesData, error: profilesError } = await supabase.from('profiles').select('*');
  if (profilesError) throw profilesError;

  const profilesById = new Map(
    ((profilesData ?? []) as Profile[]).filter((p) => userIds.has(p.id)).map((p) => [p.id, p]),
  );

  const result: StoryWithProfile[] = [];
  for (const story of stories) {
    const profile = profilesById.get(story.user_id);
    if (profile) result.push({ story, profile });
  }
  return result;
}
