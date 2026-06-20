# EZIEZ Transport — Application mobile iOS (et Android)

Application mobile pour **EZIEZ Transport / Lolyma Courses**, transport privé en Nouvelle-Calédonie.

L'app embarque le site existant (Accueil, Services, Réservation, Suivi, Contact) dans une coque native **Capacitor**, avec des fonctions natives ajoutées : barre de contact rapide (Appeler / WhatsApp / Réserver), gestion de l'encoche iOS, splash screen et icône aux couleurs EZIEZ.

> **À lire en premier.** La fabrication d'une app iOS et sa publication sur l'App Store **exigent un Mac avec Xcode** et un **compte Apple Developer (99 $/an)**. Ces étapes ne peuvent pas être faites sous Windows. Tout le projet est déjà prêt ci-dessous ; il ne reste qu'à exécuter quelques commandes sur un Mac.

---

## Ce qui est déjà fait

- Projet Capacitor configuré (`capacitor.config.json`, `package.json`)
- Tout le site copié dans `www/` (contenu de l'app)
- Fonctions natives ajoutées (`www/app-native.js`, `www/app-native.css`) :
  - Barre flottante **Appeler / WhatsApp / Réserver** en bas de l'écran
  - Liens d'appel et WhatsApp gérés nativement par le téléphone
  - Liens externes (Facebook, etc.) ouverts dans un navigateur intégré
  - Gestion de l'encoche et de la barre d'accueil iOS (safe areas)
  - Bouton retour matériel Android
- Icône et splash screen générés dans `resources/` (couleurs EZIEZ)
- `appId` : `nc.lolyma.eziez` — `appName` : **EZIEZ Transport**

---

## Prérequis (sur le Mac)

| Outil | Version | Note |
|-------|---------|------|
| macOS | 13 ou + | Obligatoire pour iOS |
| Xcode | **26 ou +** | Apple impose Xcode 26 / SDK iOS 26 pour toute soumission depuis le 28 avril 2026 |
| Node.js | 20 ou + | Pour la CLI Capacitor |
| CocoaPods | optionnel | Capacitor 8 utilise SPM par défaut |
| Compte Apple Developer | — | 99 $/an, requis pour publier |

Pour Android (optionnel) : **Android Studio**.

---

## Étapes — du dossier à l'App Store

### 1. Copier le dossier sur le Mac

Transférez le dossier `app-mobile/` sur le Mac (clé USB, AirDrop, Git, etc.).

### 2. Installer les dépendances

Ouvrez le Terminal dans le dossier `app-mobile/` puis :

```bash
npm install
```

### 3. Ajouter la plateforme iOS

```bash
npx cap add ios
```

(Pour Android également : `npx cap add android`.)

### 4. Générer les icônes et le splash screen

```bash
npx capacitor-assets generate --ios
```

Cela crée automatiquement toutes les tailles d'icônes et de splash à partir de `resources/icon.png` et `resources/splash.png`.

### 5. Synchroniser le contenu web vers le projet natif

```bash
npx cap sync ios
```

À refaire à chaque fois que vous modifiez le site dans `www/`.

### 6. Ouvrir dans Xcode

```bash
npx cap open ios
```

Xcode s'ouvre sur le projet `App`.

### 7. Tester dans le simulateur

Dans Xcode : choisissez un simulateur d'iPhone en haut, puis cliquez sur **▶ (Run)**. L'app se lance et vous pouvez naviguer dans toutes les pages.

### 8. Tester sur un vrai iPhone (recommandé avant publication)

1. Branchez l'iPhone au Mac.
2. Dans Xcode : onglet **Signing & Capabilities** → cochez **Automatically manage signing** → choisissez votre **Team** (votre compte Apple Developer).
3. Sélectionnez votre iPhone en haut → **▶ Run**.

### 9. Préparer la publication

Dans Xcode → **Signing & Capabilities** :
- **Bundle Identifier** : `nc.lolyma.eziez` (doit être unique sur l'App Store)
- **Team** : votre compte Apple Developer
- **Version** : `1.0.0` — **Build** : `1`

### 10. Créer l'app sur App Store Connect

1. Allez sur [App Store Connect](https://appstoreconnect.apple.com) → **Mes apps** → **+** → **Nouvelle app**.
2. Plateforme **iOS**, nom **EZIEZ Transport**, langue **Français**, Bundle ID `nc.lolyma.eziez`.
3. Renseignez : description, mots-clés, catégorie (**Voyage** ou **Style de vie**), captures d'écran (générables depuis le simulateur), politique de confidentialité (URL requise), coordonnées.

### 11. Archiver et envoyer

Dans Xcode :
1. En haut, sélectionnez **Any iOS Device (arm64)** comme cible.
2. Menu **Product → Archive**.
3. Une fois l'archive prête : **Distribute App → App Store Connect → Upload**.

### 12. Soumettre pour validation

Dans App Store Connect, sélectionnez le build envoyé, complétez la fiche, puis **Soumettre pour examen**. Apple examine généralement sous 24–48 h.

---

## Mettre à jour l'app plus tard

Quand le site change :

```bash
npx cap sync ios      # resynchronise le contenu
npx cap open ios      # rouvre Xcode
```

Puis dans Xcode, augmentez le numéro de **Build** (et de **Version** si c'est une vraie nouvelle version), archivez et renvoyez.

---

## Points d'attention pour la validation Apple

- **Formulaire de réservation** : il envoie une demande (pas de paiement intégré), donc pas de souci de commission App Store.
- **Politique de confidentialité** : Apple exige une URL de politique de confidentialité accessible. Prévoyez-en une (même simple).
- **Contenu réel** : Apple rejette les apps qui ne sont qu'un site web sans valeur ajoutée. Ici, les fonctions natives (appel direct, WhatsApp, barre de contact, navigation hors-ligne du contenu embarqué) constituent cette valeur ajoutée — c'est un bon point, mais soignez la fiche et les captures.
- **Compte de test** : si l'espace Admin demande une connexion, fournissez un identifiant de test à Apple dans les notes de l'examinateur.

---

## Structure du projet

```
app-mobile/
├── capacitor.config.json   # Configuration de l'app (id, nom, splash, status bar)
├── package.json            # Dépendances Capacitor 8
├── README.md               # Ce guide
├── .gitignore
├── resources/
│   ├── icon.png            # Icône source 1024×1024 (couleurs EZIEZ)
│   └── splash.png          # Splash source 2732×2732
└── www/                    # Contenu web embarqué dans l'app
    ├── index.html ... suivi.html
    ├── styles.css
    ├── script.js
    ├── app-native.css      # Ajouts natifs (safe areas, barre de contact)
    ├── app-native.js       # Logique native (plugins, liens, barre de contact)
    └── assets/             # Logo, images, icônes
```
