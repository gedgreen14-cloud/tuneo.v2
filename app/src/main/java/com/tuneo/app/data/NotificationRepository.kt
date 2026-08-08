package com.tuneo.app.data

import com.tuneo.app.data.remote.SupabaseClientProvider
import io.github.jan.supabase.postgrest.postgrest
import io.github.jan.supabase.postgrest.query.Count
import io.github.jan.supabase.postgrest.query.Order

class NotificationRepository {

    private val client = SupabaseClientProvider.client

    /**
     * Notifications d'un utilisateur, enrichies avec le profil de l'auteur de
     * chaque action, du plus récent au plus ancien. Les profils sont récupérés
     * en un seul aller-retour groupé plutôt qu'un par notification.
     */
    suspend fun fetchNotifications(userId: String): List<NotificationWithActor> {
        val notifications = client.postgrest.from("notifications")
            .select {
                filter { eq("recipient_id", userId) }
                order("created_at", Order.DESCENDING)
                limit(100)
            }
            .decodeList<Notification>()

        if (notifications.isEmpty()) return emptyList()

        val actorIds = notifications.map { it.actor_id }.distinct()
        val actors = client.postgrest.from("profiles")
            .select { filter { isIn("id", actorIds) } }
            .decodeList<Profile>()
            .associateBy { it.id }

        return notifications.mapNotNull { notif ->
            actors[notif.actor_id]?.let { actor -> NotificationWithActor(notif, actor) }
        }
    }

    suspend fun unreadCount(userId: String): Long {
        return client.postgrest.from("notifications")
            .select {
                filter { eq("recipient_id", userId); eq("is_read", false) }
                count(Count.EXACT)
            }
            .countOrNull() ?: 0
    }

    suspend fun markAllAsRead(userId: String) {
        client.postgrest.from("notifications").update(
            mapOf("is_read" to true)
        ) {
            filter { eq("recipient_id", userId); eq("is_read", false) }
        }
    }
}
