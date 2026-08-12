import React, { useEffect, useState } from 'react';
import { View, Share, StyleSheet } from 'react-native';
import { useTuneoTheme } from '../theme/useTuneoTheme';
import { useDominantColor, contentColorFor } from '../theme/useDominantColor';
import { useMediaPermission } from '../media/useMediaPermission';
import { getSongs, getVideos } from '../media/localLibraryIndex';
import { isAuthenticated as checkIsAuthenticated, currentProfile, signOut } from '../api/auth';
import { upsertStory } from '../api/feed';
import { usePlayerStore, playQueue, togglePlayPause } from '../player/usePlayerStore';
import { usePlaybackState, State } from '../player/usePlayerStore';

import { PermissionScreen } from '../screens/PermissionScreen';
import { LibraryScreen } from '../screens/LibraryScreen';
import { SongListScreen } from '../screens/SongListScreen';
import { PlaylistScreen } from '../screens/PlaylistScreen';
import { FolderScreen } from '../screens/FolderScreen';
import { ArtistScreen } from '../screens/ArtistScreen';
import { AlbumScreen } from '../screens/AlbumScreen';
import { FeedScreen } from '../screens/FeedScreen';
import { DiscoverScreen } from '../screens/DiscoverScreen';
import { NotificationsScreen } from '../screens/NotificationsScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { PlaceholderScreen } from '../screens/PlaceholderScreen';
import { LoginScreen } from '../screens/LoginScreen';
import { SignUpScreen } from '../screens/SignUpScreen';
import { EditProfileScreen } from '../screens/EditProfileScreen';
import { FavoriteArtistsEditScreen } from '../screens/FavoriteArtistsEditScreen';
import { ShareCaptionScreen } from '../screens/ShareCaptionScreen';

import { MiniPlayer } from '../components/MiniPlayer';
import { BottomNavBar } from './BottomNavBar';
import { ShareOptionsMenu } from './ShareOptionsMenu';
import { TuneoTab } from '../components/TabsRow';
import type { TuneoDestination, OverlayScreen } from './types';
import type { Profile } from '../types/models';
import type { Song, VideoItem } from '../media/types';

/**
 * Composant racine : permissions, session, navigation entre les 5
 * destinations + les écrans plein écran (auth, édition, partage). Portage
 * direct de TuneoApp (MainActivity.kt) — la même structure exacte, pour
 * que quiconque connaît l'original s'y retrouve immédiatement.
 */
export function RootNavigator() {
  const { background, isDark } = useTuneoTheme();
  const { granted: permissionGranted, requestPermission } = useMediaPermission();

  const [songs, setSongs] = useState<Song[]>([]);
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [selectedTab, setSelectedTab] = useState<TuneoTab>('SONGS');
  const [selectedDestination, setSelectedDestination] = useState<TuneoDestination>('BIBLIOTHEQUE');
  const [overlayScreen, setOverlayScreen] = useState<OverlayScreen>('NONE');

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [myProfile, setMyProfile] = useState<Profile | null>(null);
  const [pendingShareAfterAuth, setPendingShareAfterAuth] = useState(false);
  const [pendingShareSong, setPendingShareSong] = useState<Song | null>(null);
  const [shareMenuVisible, setShareMenuVisible] = useState(false);

  const currentSong = usePlayerStore((state) => state.currentSong());
  const playbackState = usePlaybackState();
  const isPlaying = playbackState.state === State.Playing;
  const miniBackground = useDominantColor(currentSong?.albumArtUri ?? null);
  const miniContent = contentColorFor(miniBackground);

  // Une fois la permission MediaStore accordée, on charge la bibliothèque locale.
  useEffect(() => {
    if (!permissionGranted) return;
    (async () => {
      setSongs(await getSongs());
      setVideos(await getVideos());
    })();
  }, [permissionGranted]);

  // Vérifie s'il existe déjà une session Tuneo active au lancement.
  useEffect(() => {
    (async () => {
      if (await checkIsAuthenticated()) {
        const profile = await currentProfile();
        setIsAuthenticated(profile != null);
        setMyProfile(profile);
      }
    })();
  }, []);

  // Chaque fois que la chanson en cours de lecture locale change, met à jour
  // automatiquement la story "ce que j'écoute" si l'utilisateur est connecté.
  useEffect(() => {
    if (currentSong && isAuthenticated && myProfile) {
      upsertStory(myProfile.id, currentSong.title, currentSong.artist, currentSong.albumArtUri);
    }
  }, [currentSong, isAuthenticated, myProfile]);

  if (!permissionGranted) {
    return <PermissionScreen onRequestAccess={requestPermission} />;
  }

  function refreshLibrary(groupSongs: Song[], index: number) {
    playQueue(groupSongs, index);
  }

  function handleShareFromLibrary(song: Song) {
    setPendingShareSong(song);
    setShareMenuVisible(true);
  }

  async function handleShareProfile(profile: Profile) {
    await Share.share({ message: `Découvre le profil de @${profile.username} sur Tuneo : ${profile.link_url ?? ''}` });
  }

  async function handleSignOut() {
    await signOut();
    setIsAuthenticated(false);
    setMyProfile(null);
    setSelectedDestination('BIBLIOTHEQUE');
  }

  // --- Écrans plein écran (auth, édition, partage) ---

  if (overlayScreen === 'SIGN_UP') {
    return (
      <SignUpScreen
        onBack={() => setOverlayScreen('NONE')}
        onSignedUp={(profile) => {
          setIsAuthenticated(true);
          setMyProfile(profile);
          setOverlayScreen(pendingShareAfterAuth ? 'SHARE_CAPTION' : 'NONE');
          setPendingShareAfterAuth(false);
        }}
        onGoToLogin={() => setOverlayScreen('LOGIN')}
      />
    );
  }

  if (overlayScreen === 'LOGIN') {
    return (
      <LoginScreen
        onBack={() => setOverlayScreen('NONE')}
        onSignedIn={(profile) => {
          setIsAuthenticated(true);
          setMyProfile(profile);
          setOverlayScreen(pendingShareAfterAuth ? 'SHARE_CAPTION' : 'NONE');
          setPendingShareAfterAuth(false);
        }}
        onGoToSignUp={() => setOverlayScreen('SIGN_UP')}
      />
    );
  }

  if (overlayScreen === 'EDIT_PROFILE') {
    if (!myProfile) {
      setOverlayScreen('NONE');
      return null;
    }
    return (
      <EditProfileScreen
        profile={myProfile}
        onCancel={() => setOverlayScreen('NONE')}
        onSaved={(updated) => {
          setMyProfile(updated);
          setOverlayScreen('NONE');
        }}
      />
    );
  }

  if (overlayScreen === 'EDIT_FAVORITE_ARTISTS') {
    if (!myProfile) {
      setOverlayScreen('NONE');
      return null;
    }
    return (
      <FavoriteArtistsEditScreen
        userId={myProfile.id}
        onCancel={() => setOverlayScreen('NONE')}
        onSaved={() => setOverlayScreen('NONE')}
      />
    );
  }

  if (overlayScreen === 'SHARE_CAPTION') {
    const song = pendingShareSong ?? currentSong;
    if (!song || !myProfile) {
      setOverlayScreen('NONE');
      return null;
    }
    return (
      <ShareCaptionScreen
        song={song}
        userId={myProfile.id}
        onCancel={() => setOverlayScreen('NONE')}
        onPublished={() => {
          setSelectedDestination('ACCUEIL');
          setOverlayScreen('NONE');
          setPendingShareSong(null);
        }}
      />
    );
  }

  // --- Écran principal : 5 destinations + mini-player + nav bar ---

  return (
    <View style={[styles.container, { backgroundColor: background }]}>
      <View style={{ flex: 1 }}>
        {renderDestination()}

        {/* Mini-player persistant, masqué sur la Bibliothèque (le lecteur y est déjà affiché en grand). */}
        {selectedDestination !== 'BIBLIOTHEQUE' && currentSong && (
          <View style={styles.miniPlayerWrapper}>
            <MiniPlayer
              song={currentSong}
              isPlaying={isPlaying}
              isShuffleEnabled={usePlayerStore.getState().isShuffled}
              repeatMode={usePlayerStore.getState().repeatMode}
              onTogglePlay={togglePlayPause}
              onCyclePlaybackMode={() => {
                /* cycle shuffle/repeat, voir usePlayerStore */
              }}
              onPress={() => setSelectedDestination('BIBLIOTHEQUE')}
              backgroundColor={miniBackground}
              contentColor={miniContent}
            />
          </View>
        )}
      </View>

      <BottomNavBar selected={selectedDestination} onSelect={setSelectedDestination} />

      {shareMenuVisible && pendingShareSong && (
        <ShareOptionsMenu
          onDismiss={() => setShareMenuVisible(false)}
          onPublishToProfile={() => {
            setShareMenuVisible(false);
            if (isAuthenticated) {
              setOverlayScreen('SHARE_CAPTION');
            } else {
              setPendingShareAfterAuth(true);
              setOverlayScreen('SIGN_UP');
            }
          }}
          onSendToFriend={() => {
            /* non fonctionnel pour l'instant : messagerie à venir */
          }}
        />
      )}
    </View>
  );

  function renderDestination() {
    switch (selectedDestination) {
      case 'ACCUEIL':
        return (
          <FeedScreen
            isAuthenticated={isAuthenticated}
            myProfile={myProfile}
            isListeningNow={isPlaying && currentSong != null}
            onAddStoryClick={() => {
              if (!isAuthenticated) {
                setPendingShareAfterAuth(false);
                setOverlayScreen('SIGN_UP');
              }
              // Si déjà connecté : la story se met déjà à jour automatiquement (voir useEffect ci-dessus).
            }}
            onMessagesClick={() => {
              /* écran Messages à venir */
            }}
          />
        );

      case 'DECOUVERTE':
        if (isAuthenticated && myProfile) {
          return (
            <DiscoverScreen
              viewerUserId={myProfile.id}
              onProfileClick={() => {
                /* navigation vers profil d'un autre user à venir */
              }}
              onPostClick={() => {
                /* ouverture détaillée d'un post à venir */
              }}
            />
          );
        }
        return <PlaceholderScreen label="Découverte" />;

      case 'BIBLIOTHEQUE':
        return (
          <LibraryScreen
            songs={songs}
            selectedTab={selectedTab}
            onTabSelected={setSelectedTab}
            onShareClick={handleShareFromLibrary}
            onCyclePlaybackMode={() => {
              /* cycle shuffle/repeat, voir usePlayerStore */
            }}
          >
            {selectedTab === 'SONGS' && (
              <SongListScreen songs={songs} currentSong={currentSong} isPlaying={isPlaying} onSongPress={(index) => refreshLibrary(songs, index)} />
            )}
            {selectedTab === 'PLAYLISTS' && (
              <PlaylistScreen allSongs={songs} currentSong={currentSong} isPlaying={isPlaying} onSongClick={refreshLibrary} />
            )}
            {selectedTab === 'FOLDERS' && (
              <FolderScreen songs={songs} currentSong={currentSong} isPlaying={isPlaying} onSongClick={refreshLibrary} />
            )}
            {selectedTab === 'ARTISTS' && (
              <ArtistScreen songs={songs} currentSong={currentSong} isPlaying={isPlaying} onSongClick={refreshLibrary} />
            )}
            {selectedTab === 'ALBUMS' && (
              <AlbumScreen songs={songs} currentSong={currentSong} isPlaying={isPlaying} onSongClick={refreshLibrary} />
            )}
          </LibraryScreen>
        );

      case 'NOTIFICATIONS':
        if (isAuthenticated && myProfile) {
          return (
            <NotificationsScreen
              userId={myProfile.id}
              onNotificationClick={() => {
                /* navigation vers le post/profil concerné à venir */
              }}
            />
          );
        }
        return <PlaceholderScreen label="Notifications" />;

      case 'PROFIL':
        if (!isAuthenticated || !myProfile) {
          // Pas de compte Tuneo : redirige vers l'inscription, impossible d'avoir un profil sans compte.
          setOverlayScreen('SIGN_UP');
          return null;
        }
        return (
          <ProfileScreen
            userId={myProfile.id}
            isOwnProfile
            viewerUserId={myProfile.id}
            currentlyPlayingSong={currentSong}
            isCurrentlyPlaying={isPlaying}
            onBack={() => setSelectedDestination('ACCUEIL')}
            onEditProfile={() => setOverlayScreen('EDIT_PROFILE')}
            onShareProfile={handleShareProfile}
            onEditFavoriteArtists={() => setOverlayScreen('EDIT_FAVORITE_ARTISTS')}
            onSignOut={handleSignOut}
          />
        );
    }
  }
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  miniPlayerWrapper: { position: 'absolute', left: 0, right: 0, bottom: 0 },
});
