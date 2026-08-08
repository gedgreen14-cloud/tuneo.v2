package com.tuneo.app.data

import com.tuneo.app.data.remote.SupabaseClientProvider
import io.github.jan.supabase.postgrest.postgrest
import io.github.jan.supabase.postgrest.query.Order

class DiscoverRepository {

    private val client = SupabaseClientProvider.client

    /**
     * Grille de découverte : posts d'utilisateurs que le viewer NE suit PAS
     * encore (comme l'Explore d'Instagram, qui exclut les comptes déjà suivis),
     * triés par popularité (like_count) plutôt que par date, faute d'un vrai
     * moteur de recommandation.
     */
    suspend fun fetchDiscoverPosts(viewerUserId: String, followingIds: Set<String>): List<FeedPost> {
        val allPosts = client.postgrest.from("feed_posts")
            .select { order("like_count", Order.DESCENDING) }
            .decodeList<FeedPost>()

        val excluded = followingIds + viewerUserId
        return allPosts.filter { it.user_id !in excluded }
    }

    suspend fun searchProfiles(query: String): List<Profile> {
        if (query.isBlank()) return emptyList()
        return client.postgrest.from("profiles")
            .select { filter { ilike("username", "%$query%") } }
            .decodeList<Profile>()
    }

    suspend fun searchPosts(query: String): List<FeedPost> {
        if (query.isBlank()) return emptyList()
        // Deux requêtes simples plutôt qu'un OR composé, pour rester sur des filtres
        // dont la syntaxe Kotlin est certaine (ilike seul, confirmé par le SDK).
        val byTitle = client.postgrest.from("feed_posts")
            .select {
                filter { ilike("song_title", "%$query%") }
                order("like_count", Order.DESCENDING)
            }
            .decodeList<FeedPost>()
        val byArtist = client.postgrest.from("feed_posts")
            .select {
                filter { ilike("song_artist", "%$query%") }
                order("like_count", Order.DESCENDING)
            }
            .decodeList<FeedPost>()
        return (byTitle + byArtist).distinctBy { it.id }
    }
}
