package com.tuneo.app

import android.Manifest
import android.content.Intent
import android.os.Build
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.BackHandler
import androidx.activity.compose.setContent
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.Send
import androidx.compose.material.icons.outlined.Share
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.tuneo.app.data.AuthRepository
import com.tuneo.app.data.FeedRepository
import com.tuneo.app.data.MediaScanner
import com.tuneo.app.data.Profile
import com.tuneo.app.data.Song
import com.tuneo.app.data.VideoItem
import com.tuneo.app.player.PlayerController
import com.tuneo.app.ui.components.BottomNavBar
import com.tuneo.app.ui.components.MiniPlayer
import com.tuneo.app.ui.components.TabsRow
import com.tuneo.app.ui.components.TuneoDestination
import com.tuneo.app.ui.components.TuneoTab
import com.tuneo.app.ui.screens.*
import com.tuneo.app.ui.screens.ProfileScreen
import com.tuneo.app.ui.screens.EditProfileScreen
import com.tuneo.app.ui.theme.FeedBackground
import com.tuneo.app.ui.theme.contentColorFor
import com.tuneo.app.ui.theme.rememberDominantColor
import com.tuneo.app.ui.theme.TuneoBackgroundDark
import com.tuneo.app.ui.theme.TuneoBackgroundLight
import com.tuneo.app.ui.theme.TuneoStatusBar
import com.tuneo.app.ui.theme.TuneoTheme
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

class MainActivity : ComponentActivity() {

    private lateinit var playerController: PlayerController

    // Incrémenté à chaque intent demandant l'ouverture directe de Now Playing
    // (tap sur la notification ou le lecteur externe). Un compteur plutôt qu'un
    // booléen pour que TuneoApp puisse réagir même à des taps consécutifs.
    private val openNowPlayingRequests = mutableIntStateOf(0)

    private fun mediaPermissions(): Array<String> {
        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            arrayOf(Manifest.permission.READ_MEDIA_AUDIO, Manifest.permission.READ_MEDIA_VIDEO)
        } else {
            arrayOf(Manifest.permission.READ_EXTERNAL_STORAGE)
        }
    }

    private fun handleIntent(intent: Intent?) {
        if (intent?.action == ACTION_OPEN_NOW_PLAYING) {
            openNowPlayingRequests.intValue += 1
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        playerController = PlayerController(applicationContext)
        playerController.connect()
        handleIntent(intent)

        setContent {
            TuneoTheme {
                Surface(modifier = Modifier.fillMaxSize()) {
                    TuneoApp(
                        playerController = playerController,
                        permissions = mediaPermissions(),
                        hasPermission = { perms ->
                            perms.all {
                                checkSelfPermission(it) == android.content.pm.PackageManager.PERMISSION_GRANTED
                            }
                        },
                        openNowPlayingRequests = openNowPlayingRequests.intValue
                    )
                }
            }
        }
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        handleIntent(intent)
    }

    override fun onDestroy() {
        playerController.release()
        super.onDestroy()
    }

    companion object {
        const val ACTION_OPEN_NOW_PLAYING = "com.tuneo.app.action.OPEN_NOW_PLAYING"
    }
}

/**
 * Écrans plein écran de l'app. AUTH_GATE regroupe le flow de connexion/inscription,
 * déclenché soit par le bouton "Partager" du lecteur (si pas connecté),
 * soit directement par le "+" de story.
 */
private enum class Screen { MAIN, LOGIN, SIGN_UP, SHARE_CAPTION, EDIT_PROFILE, EDIT_FAVORITE_ARTISTS }

@Composable
fun TuneoApp(
    playerController: PlayerController,
    permissions: Array<String>,
    hasPermission: (Array<String>) -> Boolean,
    openNowPlayingRequests: Int = 0
) {
    val context = androidx.compose.ui.platform.LocalContext.current
    val scope = rememberCoroutineScope()
    val authRepository = remember { AuthRepository() }
    val feedRepository = remember { FeedRepository() }

    var permissionGranted by remember { mutableStateOf(hasPermission(permissions)) }
    var songs by remember { mutableStateOf<List<Song>>(emptyList()) }
    var videos by remember { mutableStateOf<List<VideoItem>>(emptyList()) }
    var selectedTab by remember { mutableStateOf(TuneoTab.SONGS) }
    var screen by remember { mutableStateOf(Screen.MAIN) }

    var selectedDestination by remember { mutableStateOf(TuneoDestination.BIBLIOTHEQUE) }

    // Tap sur la notification musicale ou le lecteur externe (Bluetooth, Android Auto...)
    // -> ouvre la Bibliothèque, qui affiche déjà le lecteur en haut (écran fusionné).
    LaunchedEffect(openNowPlayingRequests) {
        if (openNowPlayingRequests > 0) {
            screen = Screen.MAIN
            selectedDestination = TuneoDestination.BIBLIOTHEQUE
        }
    }

    // Session utilisateur (compte Tuneo, distinct des permissions Android)
    var isAuthenticated by remember { mutableStateOf(false) }
    var myProfile by remember { mutableStateOf<Profile?>(null) }
    // Quand vrai, après connexion/inscription réussie on enchaîne directement sur l'écran de partage
    var pendingShareAfterAuth by remember { mutableStateOf(false) }
    // Menu "Partager mon écoute" (Publier sur le profil / Envoyer à un ami),
    // ouvert depuis le bloc de lecture compact de la Bibliothèque.
    var pendingShareSong by remember { mutableStateOf<Song?>(null) }
    var shareMenuVisible by remember { mutableStateOf(false) }

    val permissionLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.RequestMultiplePermissions()
    ) { result ->
        permissionGranted = result.values.all { it }
    }

    // Une fois la permission accordée, on scanne la bibliothèque locale
    LaunchedEffect(permissionGranted) {
        if (permissionGranted) {
            val scanner = MediaScanner(context)
            songs = scanner.scanSongs()
            videos = scanner.scanVideos()
        }
    }

    // Vérifie s'il existe déjà une session Tuneo active au lancement
    LaunchedEffect(Unit) {
        withContext(Dispatchers.IO) {
            val userId = authRepository.currentUserId
            if (userId != null) {
                val profile = authRepository.currentProfile()
                isAuthenticated = profile != null
                myProfile = profile
            }
        }
    }

    // Alimente PlayerController avec l'utilisateur connecté, pour qu'il puisse
    // incrémenter le compteur "Écoutes" du profil à chaque changement de piste.
    LaunchedEffect(myProfile?.id) {
        playerController.authenticatedUserId = myProfile?.id
    }

    // Chaque fois que la chanson en cours de lecture locale change, on met à jour
    // automatiquement la story "ce que j'écoute" si l'utilisateur est connecté.
    LaunchedEffect(playerController.currentSong, isAuthenticated) {
        val song = playerController.currentSong
        val profile = myProfile
        if (song != null && isAuthenticated && profile != null) {
            withContext(Dispatchers.IO) {
                feedRepository.upsertStory(
                    userId = profile.id,
                    songTitle = song.title,
                    songArtist = song.artist,
                    albumArtUrl = song.albumArtUri?.toString()
                )
            }
        }
    }

    if (!permissionGranted) {
        PermissionScreen(onRequestPermission = { permissionLauncher.launch(permissions) })
        return
    }

    BackHandler(enabled = screen != Screen.MAIN) {
        screen = Screen.MAIN
    }

    val isDark = isSystemInDarkTheme()
    val libraryBackground = if (isDark) TuneoBackgroundDark else TuneoBackgroundLight

    when (screen) {
        Screen.MAIN -> TuneoStatusBar(backgroundColor = libraryBackground, useDarkIcons = !isDark)
        Screen.LOGIN, Screen.SIGN_UP, Screen.SHARE_CAPTION, Screen.EDIT_PROFILE, Screen.EDIT_FAVORITE_ARTISTS ->
            TuneoStatusBar(backgroundColor = libraryBackground, useDarkIcons = !isDark)
    }

    Box(modifier = Modifier.fillMaxSize().background(libraryBackground)) {
        when (screen) {
            Screen.MAIN -> {
                Column(modifier = Modifier.fillMaxSize()) {
                    // Contenu de la destination sélectionnée
                    Box(modifier = Modifier.weight(1f)) {
                        when (selectedDestination) {
                            TuneoDestination.ACCUEIL -> FeedScreen(
                                isAuthenticated = isAuthenticated,
                                myProfile = myProfile,
                                isListeningNow = playerController.isPlaying && playerController.currentSong != null,
                                onAddStoryClick = {
                                    if (!isAuthenticated) {
                                        pendingShareAfterAuth = false
                                        screen = Screen.SIGN_UP
                                    }
                                    // Si déjà connecté : la story se met déjà à jour automatiquement
                                    // en fonction de la chanson en cours (voir LaunchedEffect ci-dessus).
                                },
                                onMessagesClick = { /* écran Messages à venir */ }
                            )

                            TuneoDestination.DECOUVERTE -> {
                                val profile = myProfile
                                if (isAuthenticated && profile != null) {
                                    DiscoverScreen(
                                        viewerUserId = profile.id,
                                        onProfileClick = { /* navigation vers profil d'un autre user à venir */ },
                                        onPostClick = { /* ouverture détaillée d'un post à venir */ }
                                    )
                                } else {
                                    PlaceholderScreen("Découverte")
                                }
                            }

                            TuneoDestination.BIBLIOTHEQUE -> LibraryScreen(
                                playerController = playerController,
                                songs = songs,
                                selectedTab = selectedTab,
                                onTabSelected = { selectedTab = it },
                                onShareClick = { song ->
                                    pendingShareSong = song
                                    shareMenuVisible = true
                                },
                                songListContent = {
                                    when (selectedTab) {
                                        TuneoTab.SONGS -> SongListScreen(
                                            songs = songs,
                                            currentSong = playerController.currentSong,
                                            isPlaying = playerController.isPlaying,
                                            onSongClick = { index ->
                                                playerController.playQueue(songs, index)
                                            }
                                        )
                                        TuneoTab.PLAYLISTS -> PlaylistScreen(
                                            allSongs = songs,
                                            currentSong = playerController.currentSong,
                                            isPlaying = playerController.isPlaying,
                                            onSongClick = { queueSongs, index ->
                                                playerController.playQueue(queueSongs, index)
                                            }
                                        )
                                        TuneoTab.FOLDERS -> FolderScreen(
                                            songs = songs,
                                            currentSong = playerController.currentSong,
                                            isPlaying = playerController.isPlaying,
                                            onSongClick = { queueSongs, index ->
                                                playerController.playQueue(queueSongs, index)
                                            }
                                        )
                                        TuneoTab.ARTISTS -> ArtistScreen(
                                            songs = songs,
                                            currentSong = playerController.currentSong,
                                            isPlaying = playerController.isPlaying,
                                            onSongClick = { queueSongs, index ->
                                                playerController.playQueue(queueSongs, index)
                                            }
                                        )
                                        TuneoTab.ALBUMS -> AlbumScreen(
                                            songs = songs,
                                            currentSong = playerController.currentSong,
                                            isPlaying = playerController.isPlaying,
                                            onSongClick = { queueSongs, index ->
                                                playerController.playQueue(queueSongs, index)
                                            }
                                        )
                                    }
                                }
                            )

                            TuneoDestination.NOTIFICATIONS -> {
                                val profile = myProfile
                                if (isAuthenticated && profile != null) {
                                    NotificationsScreen(
                                        userId = profile.id,
                                        onNotificationClick = { /* navigation vers le post/profil concerné à venir */ }
                                    )
                                } else {
                                    PlaceholderScreen("Notifications")
                                }
                            }

                            TuneoDestination.PROFIL -> {
                                val profile = myProfile
                                if (!isAuthenticated || profile == null) {
                                    // Pas de compte Tuneo : on redirige vers l'inscription,
                                    // impossible d'avoir un profil sans compte.
                                    LaunchedEffect(Unit) { screen = Screen.SIGN_UP }
                                } else {
                                    ProfileScreen(
                                        userId = profile.id,
                                        isOwnProfile = true,
                                        viewerUserId = profile.id,
                                        currentlyPlayingSong = playerController.currentSong,
                                        isCurrentlyPlaying = playerController.isPlaying,
                                        onBack = { selectedDestination = TuneoDestination.ACCUEIL },
                                        onEditProfile = { screen = Screen.EDIT_PROFILE },
                                        onShareProfile = { p ->
                                            val shareIntent = android.content.Intent(android.content.Intent.ACTION_SEND).apply {
                                                type = "text/plain"
                                                putExtra(android.content.Intent.EXTRA_TEXT, "Découvre le profil de @${p.username} sur Tuneo : ${p.link_url ?: ""}")
                                            }
                                            context.startActivity(android.content.Intent.createChooser(shareIntent, "Partager le profil"))
                                        },
                                        onEditFavoriteArtists = { screen = Screen.EDIT_FAVORITE_ARTISTS },
                                        onSignOut = {
                                            scope.launch {
                                                authRepository.signOut()
                                                isAuthenticated = false
                                                myProfile = null
                                                selectedDestination = TuneoDestination.BIBLIOTHEQUE
                                            }
                                        }
                                    )
                                }
                            }
                        }

                        // Mini-player persistant, flotte au-dessus du contenu, juste au-dessus de la nav bar.
                        // Masqué sur la Bibliothèque : le lecteur y est déjà affiché en grand, en haut.
                        if (selectedDestination != TuneoDestination.BIBLIOTHEQUE) {
                            playerController.currentSong?.let { song ->
                                val miniBackground = rememberDominantColor(song.albumArtUri)
                                val miniContent = contentColorFor(miniBackground)
                                MiniPlayer(
                                    song = song,
                                    isPlaying = playerController.isPlaying,
                                    isShuffleEnabled = playerController.isShuffleEnabled,
                                    repeatMode = playerController.repeatMode,
                                    onTogglePlay = { playerController.togglePlayPause() },
                                    onCyclePlaybackMode = { playerController.cyclePlaybackMode() },
                                    onClick = { selectedDestination = TuneoDestination.BIBLIOTHEQUE },
                                    backgroundColor = miniBackground,
                                    contentColor = miniContent,
                                    modifier = Modifier.align(Alignment.BottomCenter)
                                )
                            }
                        }
                    }

                    // Barre de navigation, toujours visible en bas sur l'écran principal
                    BottomNavBar(
                        selected = selectedDestination,
                        onSelect = { selectedDestination = it }
                    )
                }
            }

            Screen.SIGN_UP -> {
                SignUpScreen(
                    onBack = { screen = Screen.MAIN },
                    onSignedUp = { profile ->
                        isAuthenticated = true
                        myProfile = profile
                        screen = if (pendingShareAfterAuth) Screen.SHARE_CAPTION else Screen.MAIN
                        pendingShareAfterAuth = false
                    },
                    onGoToLogin = { screen = Screen.LOGIN }
                )
            }

            Screen.LOGIN -> {
                LoginScreen(
                    onBack = { screen = Screen.MAIN },
                    onSignedIn = { profile ->
                        isAuthenticated = true
                        myProfile = profile
                        screen = if (pendingShareAfterAuth) Screen.SHARE_CAPTION else Screen.MAIN
                        pendingShareAfterAuth = false
                    },
                    onGoToSignUp = { screen = Screen.SIGN_UP }
                )
            }

            Screen.EDIT_PROFILE -> {
                val profile = myProfile
                if (profile != null) {
                    EditProfileScreen(
                        profile = profile,
                        onCancel = { screen = Screen.MAIN },
                        onSaved = { updatedProfile ->
                            myProfile = updatedProfile
                            screen = Screen.MAIN
                        }
                    )
                } else {
                    screen = Screen.MAIN
                }
            }

            Screen.EDIT_FAVORITE_ARTISTS -> {
                val profile = myProfile
                if (profile != null) {
                    FavoriteArtistsEditScreen(
                        userId = profile.id,
                        onCancel = { screen = Screen.MAIN },
                        onSaved = { screen = Screen.MAIN }
                    )
                } else {
                    screen = Screen.MAIN
                }
            }

            Screen.SHARE_CAPTION -> {
                val song = pendingShareSong ?: playerController.currentSong
                val profile = myProfile
                if (song != null && profile != null) {
                    ShareCaptionScreen(
                        song = song,
                        userId = profile.id,
                        onCancel = { screen = Screen.MAIN },
                        onPublished = {
                            selectedDestination = TuneoDestination.ACCUEIL
                            screen = Screen.MAIN
                            pendingShareSong = null
                        }
                    )
                } else {
                    // Pas de morceau à partager ou pas de profil : retour à la bibliothèque par sécurité
                    screen = Screen.MAIN
                }
            }
        }
    }

    // Menu "Partager mon écoute" : Publier sur le profil / Envoyer à un ami (non
    // fonctionnel pour l'instant, sera branché avec la messagerie).
    if (shareMenuVisible && pendingShareSong != null) {
        ShareOptionsMenu(
            onDismiss = { shareMenuVisible = false },
            onPublishToProfile = {
                shareMenuVisible = false
                screen = if (isAuthenticated) {
                    Screen.SHARE_CAPTION
                } else {
                    pendingShareAfterAuth = true
                    Screen.SIGN_UP
                }
            },
            onSendToFriend = { /* non fonctionnel pour l'instant : messagerie à venir */ }
        )
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun ShareOptionsMenu(
    onDismiss: () -> Unit,
    onPublishToProfile: () -> Unit,
    onSendToFriend: () -> Unit
) {
    ModalBottomSheet(onDismissRequest = onDismiss) {
        Column(modifier = Modifier.fillMaxWidth().padding(bottom = 24.dp)) {
            ListItem(
                headlineContent = { Text("Publier sur ton profil Tuneo") },
                leadingContent = { Icon(Icons.Outlined.Share, contentDescription = null) },
                modifier = Modifier.clickable { onPublishToProfile() }
            )
            ListItem(
                headlineContent = { Text("Envoyer à un ami") },
                leadingContent = { Icon(Icons.AutoMirrored.Outlined.Send, contentDescription = null) },
                modifier = Modifier.clickable { onSendToFriend() }
            )
        }
    }
}
