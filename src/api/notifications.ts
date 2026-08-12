import { supabase } from './supabaseClient';
import type { AppNotification, NotificationWithActor, Profile } from '../types/models';

/** Portage direct de NotificationRepository.kt. */

/**
 * Notifications d'un utilisateur, enrichies avec le profil de l'auteur de
 * chaque action, du plus récent au plus ancien. Les profils sont récupérés
 * en un seul aller-retour groupé plutôt qu'un par notification.
 */
export async function fetchNotifications(userId: string): Promise<NotificationWithActor[]> {
  const { data: notifData, error: notifError } = await supabase
    .from('notifications')
    .select('*')
    .eq('recipient_id', userId)
    .order('created_at', { ascending: false })
    .limit(100);
  if (notifError) throw notifError;

  const notifications = (notifData ?? []) as AppNotification[];
  if (notifications.length === 0) return [];

  const actorIds = [...new Set(notifications.map((n) => n.actor_id))];
  const { data: actorsData, error: actorsError } = await supabase.from('profiles').select('*').in('id', actorIds);
  if (actorsError) throw actorsError;

  const actorsById = new Map(((actorsData ?? []) as Profile[]).map((p) => [p.id, p]));

  const result: NotificationWithActor[] = [];
  for (const notification of notifications) {
    const actor = actorsById.get(notification.actor_id);
    if (actor) result.push({ notification, actor });
  }
  return result;
}

export async function unreadCount(userId: string): Promise<number> {
  const { count, error } = await supabase
    .from('notifications')
    .select('*', { count: 'exact', head: true })
    .eq('recipient_id', userId)
    .eq('is_read', false);
  if (error) throw error;
  return count ?? 0;
}

export async function markAllAsRead(userId: string): Promise<void> {
  const { error } = await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('recipient_id', userId)
    .eq('is_read', false);
  if (error) throw error;
}
