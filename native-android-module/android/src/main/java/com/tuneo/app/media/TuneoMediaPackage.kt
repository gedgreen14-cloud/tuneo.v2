package com.tuneo.app.media

import com.facebook.react.ReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.uimanager.ViewManager

/**
 * Déclare TuneoMediaScannerModule auprès de React Native. À ajouter dans
 * MainApplication.kt, dans la liste des packages (voir README_SETUP.md
 * à la racine du projet pour l'étape exacte).
 */
class TuneoMediaPackage : ReactPackage {
    override fun createNativeModules(reactContext: ReactApplicationContext): List<NativeModule> {
        return listOf(TuneoMediaScannerModule(reactContext))
    }

    override fun createViewManagers(reactContext: ReactApplicationContext): List<ViewManager<*, *>> {
        return emptyList()
    }
}
