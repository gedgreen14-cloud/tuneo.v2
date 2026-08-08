package com.tuneo.app.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items as gridItems
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Search
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil.compose.AsyncImage
import com.tuneo.app.data.DiscoverRepository
import com.tuneo.app.data.FeedRepository
import com.tuneo.app.data.FeedPost
import com.tuneo.app.data.Profile
import com.tuneo.app.ui.theme.FeedAccentPurple
import com.tuneo.app.ui.theme.TuneoBackgroundDark
import com.tuneo.app.ui.theme.TuneoBackgroundLight
import com.tuneo.app.ui.theme.TuneoTextPrimaryDark
import com.tuneo.app.ui.theme.TuneoTextPrimaryLight
import com.tuneo.app.ui.theme.TuneoTextSecondaryDark
import com.tuneo.app.ui.theme.TuneoTextSecondaryLight
import kotlinx.coroutines.launch

/**
 * Écran Découverte : barre de recherche (utilisateurs, morceaux) en haut, comme
 * la loupe Instagram, puis en dessous une grille de posts d'utilisateurs que le
 * viewer ne suit pas encore, triée par popularité.
 */
@Composable
fun DiscoverScreen(
    viewerUserId: String,
    onProfileClick: (Profile) -> Unit,
    onPostClick: (FeedPost) -> Unit
) {
    val isDark = isSystemInDarkTheme()
    val background = if (isDark) TuneoBackgroundDark else TuneoBackgroundLight
    val primaryColor = if (isDark) TuneoTextPrimaryDark else TuneoTextPrimaryLight
    val secondaryColor = if (isDark) TuneoTextSecondaryDark else TuneoTextSecondaryLight

    val scope = rememberCoroutineScope()
    val discoverRepository = remember { DiscoverRepository() }
    val feedRepository = remember { FeedRepository() }

    var query by remember { mutableStateOf("") }
    var profileResults by remember { mutableStateOf<List<Profile>>(emptyList()) }
    var postResults by remember { mutableStateOf<List<FeedPost>>(emptyList()) }
    var discoverPosts by remember { mutableStateOf<List<FeedPost>>(emptyList()) }
    var isLoading by remember { mutableStateOf(true) }

    LaunchedEffect(viewerUserId) {
        val followingIds = feedRepository.followingIds(viewerUserId)
        discoverPosts = discoverRepository.fetchDiscoverPosts(viewerUserId, followingIds)
        isLoading = false
    }

    LaunchedEffect(query) {
        if (query.isBlank()) {
            profileResults = emptyList()
            postResults = emptyList()
        } else {
            profileResults = discoverRepository.searchProfiles(query)
            postResults = discoverRepository.searchPosts(query)
        }
    }

    Column(modifier = Modifier.fillMaxSize().background(background)) {
        Text(
            "Découverte",
            color = primaryColor,
            fontSize = 24.sp,
            fontWeight = FontWeight.Bold,
            modifier = Modifier.padding(horizontal = 16.dp, vertical = 12.dp)
        )

        OutlinedTextField(
            value = query,
            onValueChange = { query = it },
            placeholder = { Text("Rechercher un compte ou un morceau", color = secondaryColor, fontSize = 14.sp) },
            leadingIcon = { Icon(Icons.Outlined.Search, contentDescription = null, tint = secondaryColor) },
            singleLine = true,
            shape = RoundedCornerShape(50),
            colors = OutlinedTextFieldDefaults.colors(
                focusedTextColor = primaryColor,
                unfocusedTextColor = primaryColor,
                focusedBorderColor = FeedAccentPurple,
                unfocusedBorderColor = secondaryColor.copy(alpha = 0.3f)
            ),
            modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp)
        )

        Spacer(modifier = Modifier.height(12.dp))

        if (query.isNotBlank()) {
            SearchResults(
                profiles = profileResults,
                posts = postResults,
                primaryColor = primaryColor,
                secondaryColor = secondaryColor,
                onProfileClick = onProfileClick,
                onPostClick = onPostClick
            )
        } else if (isLoading) {
            Box(modifier = Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                CircularProgressIndicator(color = FeedAccentPurple)
            }
        } else if (discoverPosts.isEmpty()) {
            Box(modifier = Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                Text("Rien à découvrir pour le moment", color = secondaryColor, fontSize = 14.sp)
            }
        } else {
            LazyVerticalGrid(
                columns = GridCells.Fixed(3),
                contentPadding = PaddingValues(2.dp),
                modifier = Modifier.fillMaxSize()
            ) {
                gridItems(discoverPosts, key = { it.id }) { post ->
                    Box(
                        modifier = Modifier
                            .padding(2.dp)
                            .aspectRatio(1f)
                            .clickable { onPostClick(post) }
                    ) {
                        AsyncImage(
                            model = post.album_art_url,
                            contentDescription = post.song_title,
                            contentScale = ContentScale.Crop,
                            modifier = Modifier.fillMaxSize()
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun SearchResults(
    profiles: List<Profile>,
    posts: List<FeedPost>,
    primaryColor: Color,
    secondaryColor: Color,
    onProfileClick: (Profile) -> Unit,
    onPostClick: (FeedPost) -> Unit
) {
    LazyColumn(modifier = Modifier.fillMaxSize()) {
        if (profiles.isNotEmpty()) {
            item {
                Text(
                    "Comptes",
                    color = secondaryColor,
                    fontSize = 12.sp,
                    fontWeight = FontWeight.Bold,
                    modifier = Modifier.padding(horizontal = 16.dp, vertical = 6.dp)
                )
            }
            items(profiles, key = { "profile-${it.id}" }) { profile ->
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clickable { onProfileClick(profile) }
                        .padding(horizontal = 16.dp, vertical = 8.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Box(
                        modifier = Modifier
                            .size(40.dp)
                            .clip(CircleShape)
                            .background(Brush.linearGradient(listOf(FeedAccentPurple, Color(0xFF2B1A5E))))
                    ) {
                        profile.avatar_url?.let {
                            AsyncImage(
                                model = it,
                                contentDescription = profile.username,
                                contentScale = ContentScale.Crop,
                                modifier = Modifier.fillMaxSize().clip(CircleShape)
                            )
                        }
                    }
                    Spacer(modifier = Modifier.width(12.dp))
                    Text(profile.username, color = primaryColor, fontSize = 14.sp, fontWeight = FontWeight.SemiBold)
                }
            }
        }

        if (posts.isNotEmpty()) {
            item {
                Text(
                    "Morceaux",
                    color = secondaryColor,
                    fontSize = 12.sp,
                    fontWeight = FontWeight.Bold,
                    modifier = Modifier.padding(horizontal = 16.dp, vertical = 6.dp)
                )
            }
            items(posts, key = { "post-${it.id}" }) { post ->
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clickable { onPostClick(post) }
                        .padding(horizontal = 16.dp, vertical = 8.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Box(
                        modifier = Modifier
                            .size(44.dp)
                            .clip(RoundedCornerShape(6.dp))
                            .background(Color.Black.copy(alpha = 0.06f))
                    ) {
                        post.album_art_url?.let {
                            AsyncImage(
                                model = it,
                                contentDescription = post.song_title,
                                contentScale = ContentScale.Crop,
                                modifier = Modifier.fillMaxSize()
                            )
                        }
                    }
                    Spacer(modifier = Modifier.width(12.dp))
                    Column {
                        Text(post.song_title, color = primaryColor, fontSize = 14.sp, fontWeight = FontWeight.SemiBold, maxLines = 1, overflow = TextOverflow.Ellipsis)
                        Text(post.song_artist, color = secondaryColor, fontSize = 12.sp, maxLines = 1, overflow = TextOverflow.Ellipsis)
                    }
                }
            }
        }

        if (profiles.isEmpty() && posts.isEmpty()) {
            item {
                Box(modifier = Modifier.fillMaxWidth().padding(32.dp), contentAlignment = Alignment.Center) {
                    Text("Aucun résultat", color = secondaryColor, fontSize = 14.sp)
                }
            }
        }
    }
}
