"""
Ajoute TuneoMediaPackage() à la liste des packages natifs dans
MainApplication.kt, généré vide par le template React Native. Ne fait
qu'une insertion de texte ciblée — pas de dépendance externe, pour rester
fiable dans le runner GitHub Actions.
"""
import pathlib

path = pathlib.Path("android/app/src/main/java/com/tuneoapptemp/MainApplication.kt")
if not path.exists():
    # Le nom de package généré peut varier selon le nom du projet ; on
    # cherche le seul MainApplication.kt existant dans android/app.
    candidates = list(pathlib.Path("android/app/src/main/java").rglob("MainApplication.kt"))
    if not candidates:
        raise SystemExit("MainApplication.kt introuvable — vérifie que setup-once a bien généré android/.")
    path = candidates[0]

content = path.read_text()

import_line = "import com.tuneo.app.media.TuneoMediaPackage"
if import_line not in content:
    content = content.replace(
        "import com.facebook.react.ReactPackage",
        f"import com.facebook.react.ReactPackage\n{import_line}",
        1,
    )

marker = "PackageList(this).packages"
if marker in content and "add(TuneoMediaPackage())" not in content:
    content = content.replace(
        marker,
        f"{marker}.apply {{ add(TuneoMediaPackage()) }}",
        1,
    )

path.write_text(content)
print(f"TuneoMediaPackage enregistré dans {path}")
