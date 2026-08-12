package com.tuneo.app.media

import android.content.ContentUris
import android.net.Uri
import android.os.Build
import android.provider.MediaStore
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.WritableArray

/**
 * Portage fidèle de MediaScanner.kt (app Kotlin d'origine) en module
 * natif React Native. Même logique exacte : projection MediaStore,
 * fallback de titre, extraction du dossier réel. Rien n'a été changé
 * dans le comportement, seulement l'emballage (retour en Promise JS
 * au lieu d'un retour de fonction Kotlin classique).
 *
 * Exposé côté JS comme NativeModules.TuneoMediaScanner
 * (voir src/media/android/androidScanner.ts).
 */
class TuneoMediaScannerModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    override fun getName() = "TuneoMediaScanner"

    @ReactMethod
    fun scanSongs(promise: Promise) {
        try {
            val resolver = reactApplicationContext.contentResolver
            val result: WritableArray = Arguments.createArray()

            val folderColumn = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                MediaStore.Audio.Media.RELATIVE_PATH
            } else {
                MediaStore.Audio.Media.DATA
            }

            val projection = arrayOf(
                MediaStore.Audio.Media._ID,
                MediaStore.Audio.Media.TITLE,
                MediaStore.Audio.Media.ARTIST,
                MediaStore.Audio.Media.ALBUM,
                MediaStore.Audio.Media.DURATION,
                MediaStore.Audio.Media.ALBUM_ID,
                MediaStore.Audio.Media.DISPLAY_NAME,
                folderColumn
            )

            val selection = "${MediaStore.Audio.Media.IS_MUSIC} != 0"
            val sortOrder = "${MediaStore.Audio.Media.DATE_ADDED} DESC"

            resolver.query(
                MediaStore.Audio.Media.EXTERNAL_CONTENT_URI,
                projection,
                selection,
                null,
                sortOrder
            )?.use { cursor ->
                val idCol = cursor.getColumnIndexOrThrow(MediaStore.Audio.Media._ID)
                val titleCol = cursor.getColumnIndexOrThrow(MediaStore.Audio.Media.TITLE)
                val artistCol = cursor.getColumnIndexOrThrow(MediaStore.Audio.Media.ARTIST)
                val albumCol = cursor.getColumnIndexOrThrow(MediaStore.Audio.Media.ALBUM)
                val durationCol = cursor.getColumnIndexOrThrow(MediaStore.Audio.Media.DURATION)
                val albumIdCol = cursor.getColumnIndexOrThrow(MediaStore.Audio.Media.ALBUM_ID)
                val displayNameCol = cursor.getColumnIndexOrThrow(MediaStore.Audio.Media.DISPLAY_NAME)
                val folderCol = cursor.getColumnIndexOrThrow(folderColumn)

                while (cursor.moveToNext()) {
                    val id = cursor.getLong(idCol)
                    val albumId = cursor.getLong(albumIdCol)
                    val contentUri = ContentUris.withAppendedId(
                        MediaStore.Audio.Media.EXTERNAL_CONTENT_URI, id
                    )
                    val artUri = ContentUris.withAppendedId(
                        Uri.parse("content://media/external/audio/albumart"),
                        albumId
                    )

                    val rawTitle = cursor.getString(titleCol)
                    val displayName = cursor.getString(displayNameCol)
                    val cleanTitle = when {
                        !rawTitle.isNullOrBlank() && !rawTitle.equals("audio", ignoreCase = true) -> rawTitle
                        !displayName.isNullOrBlank() -> displayName.substringBeforeLast('.')
                        else -> "Titre inconnu"
                    }

                    val rawFolder = cursor.getString(folderCol)
                    val folderPath = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                        rawFolder?.trimEnd('/') ?: ""
                    } else {
                        rawFolder?.substringBeforeLast('/', "") ?: ""
                    }

                    val map = Arguments.createMap()
                    map.putString("id", id.toString())
                    map.putString("title", cleanTitle)
                    map.putString("artist", cursor.getString(artistCol) ?: "Artiste inconnu")
                    map.putString("album", cursor.getString(albumCol) ?: "")
                    map.putDouble("durationMs", cursor.getLong(durationCol).toDouble())
                    map.putString("uri", contentUri.toString())
                    map.putString("albumArtUri", artUri.toString())
                    map.putBoolean("hasLyrics", false)
                    map.putString("folderPath", folderPath.ifBlank { "Autres" })

                    result.pushMap(map)
                }
            }

            promise.resolve(result)
        } catch (e: Exception) {
            promise.reject("SCAN_SONGS_ERROR", e)
        }
    }

    @ReactMethod
    fun scanVideos(promise: Promise) {
        try {
            val resolver = reactApplicationContext.contentResolver
            val result: WritableArray = Arguments.createArray()

            val projection = arrayOf(
                MediaStore.Video.Media._ID,
                MediaStore.Video.Media.DISPLAY_NAME,
                MediaStore.Video.Media.DURATION,
                MediaStore.Video.Media.HEIGHT
            )
            val sortOrder = "${MediaStore.Video.Media.DATE_ADDED} DESC"

            resolver.query(
                MediaStore.Video.Media.EXTERNAL_CONTENT_URI,
                projection,
                null,
                null,
                sortOrder
            )?.use { cursor ->
                val idCol = cursor.getColumnIndexOrThrow(MediaStore.Video.Media._ID)
                val nameCol = cursor.getColumnIndexOrThrow(MediaStore.Video.Media.DISPLAY_NAME)
                val durationCol = cursor.getColumnIndexOrThrow(MediaStore.Video.Media.DURATION)
                val heightCol = cursor.getColumnIndexOrThrow(MediaStore.Video.Media.HEIGHT)

                while (cursor.moveToNext()) {
                    val id = cursor.getLong(idCol)
                    val contentUri = ContentUris.withAppendedId(
                        MediaStore.Video.Media.EXTERNAL_CONTENT_URI, id
                    )
                    val height = cursor.getInt(heightCol)

                    val map = Arguments.createMap()
                    map.putString("id", id.toString())
                    map.putString("displayName", cursor.getString(nameCol) ?: "Vidéo")
                    map.putDouble("durationMs", cursor.getLong(durationCol).toDouble())
                    map.putString("resolutionLabel", if (height > 0) "${height}P" else "")
                    map.putString("uri", contentUri.toString())
                    map.putString("thumbnailUri", contentUri.toString())

                    result.pushMap(map)
                }
            }

            promise.resolve(result)
        } catch (e: Exception) {
            promise.reject("SCAN_VIDEOS_ERROR", e)
        }
    }
}
