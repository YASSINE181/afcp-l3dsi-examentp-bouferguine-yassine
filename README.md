# Examen TP — Atelier Framework Cross Plateforme (L3DSI)

**Application d'inventaire par code-barres (Expo / React Native)**

- **Nom :** Bouferguine  
- **Prénom :** Yassine  
- **Niveau :** L3DSI  
- **Enseignant :** Rabii Mejai  
- **Lien du dépôt GitHub :** [https://github.com/YASSINE181/afcp-l3dsi-examentp-bouferguine-yassine](https://github.com/YASSINE181/afcp-l3dsi-examentp-bouferguine-yassine)  
- **Dépôt :** Privé (Invitation envoyée à l'enseignant)

---

## Architecture du Projet

L'application est développée avec **Expo (React Native)** en **TypeScript** et suit une architecture modulaire et robuste :

```text
inventaire/
├── App.tsx                     # Point d'entrée avec Safe Area & Provider
├── db.json                     # Base de données d'articles pour l'API
├── server.js                   # Serveur API REST (Node.js natif compatible json-server)
├── app.json                    # Configuration Expo (permissions caméra, thème automatique)
├── package.json                # Dépendances et scripts de lancement
├── tsconfig.json               # Configuration TypeScript stricte
└── src/
    ├── types/
    │   ├── article.ts          # Type TypeScript Article
    │   ├── movement.ts         # Type StockMovement (code, sens, quantite, date)
    │   ├── storage.ts          # Type LocalStorageData avec versioning
    │   └── navigation.ts       # Typage de la navigation par onglets
    ├── config/
    │   └── api.ts              # Configuration URL API (Android émulateur / Web / physique)
    ├── theme/
    │   └── theme.ts            # Thème clair et sombre du système (useColorScheme)
    ├── services/
    │   ├── storageService.ts   # Persistance locale versionnée (AsyncStorage)
    │   └── apiService.ts       # Communication REST vers l'API avec timeout
    ├── context/
    │   └── InventoryContext.tsx # État global, gestion offline, file FIFO & haptique
    ├── utils/
    │   └── haptics.ts          # Retours haptiques distincts (succès vs refus)
    ├── components/
    │   ├── OfflineBanner.tsx   # Bandeau d'état hors-ligne avec décompte file
    │   └── LoadingScreen.tsx   # Indicateur "Lecture du stock local..."
    ├── screens/
    │   ├── ListScreen.tsx      # Partie 5 : FlatList, recherche dynamique, états vides
    │   ├── ScanScreen.tsx      # Partie 3 : Caméra expo-camera, gestion permissions & debounce
    │   └── FicheScreen.tsx     # Partie 4 : Création d'article & gestion stock Entrée/Sortie
    └── navigation/
        └── AppNavigator.tsx    # Partie 2 : Bottom Tab Navigator (Liste, Scan, Fiche)
```

---

## Instructions de Lancement

### 1. Côté Backend (API)

L'API d'articles peut être lancée de deux manières (au choix) :

#### Option A (Recommandée - zér0 configuration) :
```bash
npm run api
```
Lance le serveur Node.js sur `http://localhost:3000` (écoute sur toutes les interfaces `0.0.0.0:3000`).

#### Option B (json-server standard) :
```bash
npm run server
```
Lance `json-server --watch db.json --port 3000 --host 0.0.0.0`.

#### Endpoints exposés :
- `GET /articles` : Liste de tous les articles.
- `POST /articles` : Création d'un article.
- `PATCH /articles/:id` : Mise à jour de la quantité en stock.
- `GET /articles/:id` : Détails d'un article.

> **Note réseau :**
> - Sur simulateur iOS / Web : `http://localhost:3000`
> - Sur émulateur Android : `http://10.0.2.2:3000` (déjà configuré par défaut dans `src/config/api.ts`)
> - Sur appareil physique : remplacez l'adresse par votre IP locale (ex : `http://192.168.x.x:3000`).

---

### 2. Côté Frontend (Application Expo)

Installez les dépendances puis démarrez l'application :

```bash
# Installation des dépendances (si ce n'est pas déjà fait)
npm install

# Démarrage de l'application Expo
npm start
```

Raccourcis dans le terminal :
- Appuyez sur `w` pour tester directement dans le navigateur Web.
- Appuyez sur `a` pour lancer l'émulateur Android.
- Appuyez sur `i` pour lancer le simulateur iOS.
- Scannez le QR code avec l'application **Expo Go** sur votre smartphone.

---

## Réalisation des 7 Parties du Sujet

### Partie 1 — Projet et dépôt GitHub (2 points)
- Projet Expo TypeScript `inventaire` initialisé avec succès.
- Dépôt Git configuré, exempt de tout `node_modules` et fichier sensible.
- Fichier `README.md` complet avec noms, liens et consignes.

### Partie 2 — Navigation et mise en page (3 points)
- Navigation par onglets (`@react-navigation/bottom-tabs`) : **Liste**, **Scan**, **Fiche**.
- Transmission du paramètre `code` à l'écran Fiche.
- Respect strict des zones sûres avec `react-native-safe-area-context`.
- Prise en charge automatique du **thème clair et sombre** via `useColorScheme`.
- Conception en Flexbox avec libellés lisibles et cibles tactiles supérieures à 48px.

### Partie 3 — Scan du code-barres (3 points)
- Intégration de la caméra avec `expo-camera` (`CameraView`).
- Demande explicite de permission avec le message requis :  
  *« La caméra sert uniquement à lire le code-barres ou le QR code de l'article, pour ouvrir sa fiche. »*
- Gestion du refus et bouton ouvrant les paramètres système (`Linking.openSettings()`).
- Prévention du rebond : verrouillage pour éviter d'empiler plusieurs fois la même fiche tant que le code reste visible.

### Partie 4 — Fiche article (3 points)
- Code inconnu : Formulaire de création (désignation obligatoire, quantité initiale $\ge 0$, affichage des erreurs sous les champs).
- Code existant : Affichage grand format du code, de la désignation et de la quantité.
- Modification du stock : Bouton vert `Entrée (+1)` et bouton rouge `Sortie (-1)`.
- **Règle métier :** Une sortie qui rendrait la quantité négative est refusée avec le message d'alerte :  
  *« Sortie refusée : la quantité ne peut pas devenir négative. »*
- Modèle de données entièrement typé en TypeScript (`Article`).

### Partie 5 — Liste des articles (3 points)
- Composant `FlatList` optimisé avec affichage de la désignation, du code et de la quantité.
- Barre de recherche filtrant en temps réel par désignation ou code sans recharger l'application.
- Clic sur un article pour naviguer directement vers sa fiche.
- Gestion des états vides :
  * Si aucun article : *« Aucun article pour le moment. »*
  * Si aucun résultat correspondant : *« Aucun résultat pour ce filtre. »*

### Partie 6 — Stockage local (3 points)
- Sauvegarde persistante avec `@react-native-async-storage/async-storage`.
- Format de stockage versionné (`STORAGE_VERSION = 1`).
- Au lancement, affichage d'un indicateur de chargement : *« Lecture du stock local... »*.
- Restauration exacte des quantités et désignations enregistrées localement.

### Partie 7 — Synchronisation avec une API (3 points)
- API locale fournie via `db.json` et `server.js` (ou `json-server`).
- Détection de l'état réseau avec `@react-native-community/netinfo`.
- Bandeau d'avertissement en cas de perte de connexion :  
  *« Hors ligne. Les mouvements restent dans la file (X). »*
- En mode hors ligne, les mouvements rejoignent une file d'attente FIFO persistée.
- Au retour de la connexion, vidage ordonné de la file vers l'API et retrait des mouvements acceptés.
- Retours haptiques (`expo-haptics`) :
  * Vibration courte pour chaque scan réussi et chaque mouvement accepté.
  * Vibration distincte de refus en cas de sortie impossible.

---

## Démonstration des étapes du test

1. **Lancement :** Démarrer le serveur (`npm run api`) puis Expo (`npm start`).
2. **Caméra :** Refuser la permission (message d'explication et lien paramètres visibles), puis l'accorder.
3. **Création :** Scanner ou saisir le code `3017620422003`. L'article est créé (ex : « Cahier A4 ») et apparaît immédiatement dans la liste.
4. **Mouvements & Validation :** Effectuer une `Entrée (+1)` (quantité passe à 1), puis deux `Sortie (-1)` : la seconde est bloquée avec l'alerte rouge et le retour haptique d'erreur.
5. **Mode Hors Ligne :** Couper la connexion réseau ou arrêter l'API. Le bandeau orange apparaît. Effectuer un mouvement : il est stocké dans la file persistée. Fermer puis rouvrir l'appli : les données locales sont conservées.
6. **Synchronisation :** Rallumer le serveur / rétablir le réseau : la file se synchronise automatiquement et se vide. L'API reflète exactement la quantité de l'application.
