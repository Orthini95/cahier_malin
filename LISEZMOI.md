# Cahier Malin — guide pas à pas (débutant)

Ce dossier contient **tout** : le site vitrine (racine), l'application (`app/`), le projet Android (`android/`), les pages légales (`legal/`) et la construction automatique de l'APK (`.github/workflows/android.yml`).

## 0. Ce qui est vérifié et ce qui ne l'est pas
- Site, application et pages légales : testés dans un navigateur (ordinateur et téléphone), sans erreur.
- **L'APK n'a PAS pu être construit ici** (pas d'accès à Gradle/Android SDK). C'est GitHub qui le construira (étape 4). Le **premier essai peut échouer** : copie le message d'erreur et envoie-le-moi, je corrige.
- Les fonctions natives (partage, enregistrement de fichiers, bouton retour) ne sont pas testées sur un vrai téléphone.

## 1. Créer le dépôt GitHub
1. Crée un compte sur github.com → **New repository** → nom par exemple `cahier-malin`.
2. Mets-le en **Public** (GitHub Pages est gratuit seulement avec un dépôt public).
3. Envoie les fichiers avec **GitHub Desktop** (desktop.github.com) : *File → Clone repository*, copie tout le contenu de ce dossier dans le dossier cloné, puis *Commit* et *Push*. L'envoi par le navigateur (*Upload files*) est limité à 100 fichiers et le projet en compte davantage. N'oublie pas les éléments cachés `.github`, `.gitignore` et `.nojekyll`.

## 2. Activer le site
Settings → **Pages** → Source : *Deploy from branch* → branche `main`, dossier `/ (root)` → Save. Après 1–2 minutes, le site est sur `https://TON-NOM.github.io/cahier-malin/`.
Le site détecte tout seul ton dépôt ; la version web de l'appli est dans `/app/` (iPhone : Safari → Partager → *Sur l'écran d'accueil*).

## 3. Créer ta clé de signature (une seule fois, à garder pour toujours)
Sur ton ordinateur (Java installé) : lance `scripts/creer-cle.bat` (Windows) ou `scripts/creer-cle.sh`. Choisis un mot de passe et **note-le**.
- **Ne mets JAMAIS** le fichier `.jks` ni ses mots de passe dans GitHub. Fais-en deux copies (clé USB + e-mail à toi-même). Si tu la perds, tu ne pourras plus mettre à jour l'appli sur les téléphones déjà installés.
- Le script crée `cle-base64.txt`.

## 4. Construire l'APK
1. Dépôt → Settings → *Secrets and variables → Actions → New repository secret*, crée 4 secrets :
   `ANDROID_KEYSTORE_BASE64` (contenu de `cle-base64.txt`), `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS` (= `cahiermalin`), `ANDROID_KEY_PASSWORD`.
2. Onglet **Actions** → « Construire l'APK Android » → **Run workflow**.
3. Sans les secrets, tu obtiens seulement un APK **de test** (`Cahier-Malin-TEST.apk`, dans les « artifacts »). Avec les secrets, `Cahier-Malin.apk` + `.aab` + empreinte SHA-256 sont publiés dans **Releases**, et le bouton « Télécharger » du site fonctionne automatiquement.
4. Pour une nouvelle version : change `version` dans `package.json`/`app/js/config.js`, puis relance le workflow (ou crée une étiquette `v2.0.1`).

## 5. À remplir avant de publier
- `js/site-config.js` : `editeur`, `statutEditeur`, `email`, `whatsapp`, `ville`, `modele` (« gratuite » est une **hypothèse** : corrige-la). Les pages légales affichent « [à compléter] » tant que c'est vide. Lis-les entièrement et fais-les valider si tu vends l'application.
- `capacitor.config.json` : `appId` (`bj.cahiermalin.caisse`). **À choisir maintenant** : il ne peut plus changer après la publication. Modifie aussi `android/app/build.gradle` (`applicationId`, `namespace`) et le dossier Java si tu le changes.
- `index.html` ligne `og:image` : remplace `assets/og.jpg` par l'adresse complète (`https://TON-NOM.github.io/cahier-malin/assets/og.jpg`), sinon l'aperçu WhatsApp/Facebook ne s'affichera pas.
- Le code Admin du site (1234) n'est **pas une vraie sécurité**.

## 6. Pour aller plus loin
- **Play Store** : 25 USD une seule fois ; pour un compte personnel récent, 12 testeurs pendant 14 jours avant la publication. Alternative gratuite : inscrire l'APK auprès de Google en « distribution limitée » (20 appareils).
- **Compte Gmail / code de confirmation / mot de passe oublié** : reporté. L'appli reste « locale d'abord ». Quand tu voudras, on ajoutera une connexion (par ex. Supabase) sans tout reconstruire ; il faudra alors mettre à jour la politique de confidentialité.
- **GitHub Pages n'est pas prévu pour des paiements/ventes en ligne.** Si tu vends l'appli, utilise un vrai service de paiement.
