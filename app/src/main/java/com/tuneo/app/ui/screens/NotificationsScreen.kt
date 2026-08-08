package com.tuneo.app.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil.compose.AsyncImage
import com.tuneo.app.data.NotificationRepository
import com.tuneo.app.data.NotificationWithActor
import com.tuneo.app.ui.theme.FeedAccentPurple
import com.tuneo.app.ui.theme.TuneoBackgroundDark
import com.tuneo.app.ui.theme.TuneoBackgroundLight
import com.tuneo.app.ui.theme.TuneoTextPrimaryDark
import com.tuneo.app.ui.theme.TuneoTextPrimaryLight
import com.tuneo.app.ui.theme.TuneoTextSecondaryDark
import com.tuneo.app.ui.theme.TuneoTextSecondaryLight

/**
 * Écran Notifications : like, comment, follow, share, chacun avec son libellé
 * en une phrase courte, comme Instagram. Marque tout comme lu à l'ouverture.
 */
@Composable
fun NotificationsScreen(userId: String, onNotificationClick: (NotificationWithActor) -> Unit) {
    val isDark = isSystemInDarkTheme()
    val background = if (isDark) TuneoBackgroundDark else TuneoBackgroundLight
    val primaryColor = if (isDark) TuneoTextPrimaryDark else TuneoTextPrimaryLight
    val secondaryColor = if (isDark) TuneoTextSecondaryDark else TuneoTextSecondaryLight

    val repository = remember { NotificationRepository() }
    var notifications by remember { mutableStateOf<List<NotificationWithActor>>(emptyList()) }
    var isLoading by remember { mutableStateOf(true) }

    LaunchedEffect(userId) {
        notifications = repository.fetchNotifications(userId)
        isLoading = false
        repository.markAllAsRead(userId)
    }

    Column(modifier = Modifier.fillMaxSize().background(background)) {
        Text(
            "Notifications",
            color = primaryColor,
            fontSize = 24.sp,
            fontWeight = FontWeight.Bold,
            modifier = Modifier.padding(16.dp)
        )

        if (isLoading) {
            Box(modifier = Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                CircularProgressIndicator(color = FeedAccentPurple)
            }
            return@Column
        }

        if (notifications.isEmpty()) {
            Box(modifier = Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                Text("Aucune notification pour le moment", color = secondaryColor, fontSize = 14.sp)
            }
            return@Column
        }

        LazyColumn(modifier = Modifier.fillMaxSize()) {
            items(notifications, key = { it.notification.id }) { item ->
                NotificationRow(
                    item = item,
                    primaryColor = primaryColor,
                    secondaryColor = secondaryColor,
                    onClick = { onNotificationClick(item) }
                )
                HorizontalDivider(color = secondaryColor.copy(alpha = 0.1f))
            }
        }
    }
}

@Composable
private fun NotificationRow(
    item: NotificationWithActor,
    primaryColor: Color,
    secondaryColor: Color,
    onClick: () -> Unit
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp, vertical = 12.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Box(
            modifier = Modifier
                .size(44.dp)
                .clip(CircleShape)
                .background(Brush.linearGradient(listOf(FeedAccentPurple, Color(0xFF2B1A5E))))
        ) {
            item.actor.avatar_url?.let {
                AsyncImage(
                    model = it,
                    contentDescription = item.actor.username,
                    contentScale = ContentScale.Crop,
                    modifier = Modifier.fillMaxSize().clip(CircleShape)
                )
            }
        }

        Spacer(modifier = Modifier.width(12.dp))

        Text(
            text = buildNotificationLabel(item),
            color = primaryColor,
            fontSize = 14.sp,
            modifier = Modifier.weight(1f)
        )
    }
}

private fun buildNotificationLabel(item: NotificationWithActor): String {
    val username = item.actor.username
    return when (item.notification.type) {
        "like" -> "$username a aimé ta publication"
        "comment" -> "$username a commenté ta publication"
        "follow" -> "$username a commencé à te suivre"
        "share" -> "$username a partagé ta publication"
        else -> "$username a interagi avec ton contenu"
    }
}
