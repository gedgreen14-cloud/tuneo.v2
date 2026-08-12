# Tuneo — React Native (portage depuis Kotlin, Android d'abord)

iOS a été volontairement retiré pour l'instant, pour avancer simplement sur
Android d'abord. Le code est structuré pour que rebrancher iOS plus tard
(voir `src/media/localLibraryIndex.ts`) ne nécessite aucun changement dans
les écrans.

## Étapes de mise en route (une seule fois)

1. Crée un nouveau repo GitHub (ou vide un repo existant) et pousse-y le contenu de ce zip.
2. Va dans l'onglet **Actions** du repo → workflow **"Setup natif Android (à lancer une seule fois)"** → **Run workflow**.
   - Ce workflow génère le dossier `android/` (absent du zip, voir explication plus bas), y colle le module natif Kotlin du scanner musical, et le publie en artifact téléchargeable.
3. Une fois le run terminé (vert), ouvre-le, télécharge l'artifact `native-android-project`, dézippe-le, et copie le dossier `android/` obtenu à la racine de ton repo local (à côté de `src/`, `package.json`, etc.).
4. Commit et push ce dossier normalement :
   ```
   git add android
   git commit -m "Ajoute le projet natif Android"
   git push
   ```
5. À partir de maintenant, va dans l'onglet **Actions** → workflow **"Build APK"** → **Run workflow** à chaque fois que tu veux générer un APK (aucun build automatique au push, tu le déclenches toi-même — exactement comme ton ancien workflow Kotlin).

## Pourquoi android/ n'est pas dans ce zip

Ce dossier contient des milliers de fichiers générés par React Native lui-même (projet Gradle complet) avec des versions et des identifiants liés à l'environnement qui les génère. Le régénérer à la main donnerait un projet cassé. L'étape 2 ci-dessus le génère correctement, une seule fois.
