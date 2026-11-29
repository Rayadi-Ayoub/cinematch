# CineMatch 🎬

> Application mobile Ionic React pour découvrir des films, gérer ses favoris et trouver des personnes qui partagent les mêmes goûts cinéma.
>
> *A cross-platform Ionic React app to browse movies, save favorites and match with users who share your movie taste.*

## Fonctionnalités

- **Authentification** : inscription et connexion avec Firebase Authentication, routes protégées
- **Films** : films populaires et recherche via l'API **TMDB** (The Movie Database)
- **Détails d'un film** : résumé, note, genres et acteurs principaux
- **Favoris** : enregistrés dans **Cloud Firestore**
- **Matching** : score de compatibilité entre utilisateurs, calculé à partir de leurs favoris
- **Profil** utilisateur avec photo (Firebase Storage)
- **Espace administrateur** réservé aux comptes admin

## Algorithme de matching

Le score de compatibilité (0–100 %) entre deux utilisateurs combine quatre critères, chacun mesuré par l'indice de Jaccard (éléments communs / éléments au total) :

| Critère | Poids |
|---|---|
| Films en commun | 40 % |
| Genres en commun | 25 % |
| Acteurs en commun | 20 % |
| Proximité des années de sortie | 15 % |

Seuls les utilisateurs avec un score **supérieur à 75 %** sont proposés comme « matches ».

## Stack technique

| Domaine | Outils |
|---|---|
| Interface | Ionic React 9, React 19, React Router |
| Build | Vite |
| Mobile natif | Capacitor (Android / iOS, caméra) |
| Backend | Firebase Authentication, Cloud Firestore, Firebase Storage |
| Données films | API TMDB |
| Qualité | Oxlint |

## Structure

```
src/
├── components/     # MovieCard, PageHeader, EmptyState, ProtectedRoute
├── context/        # AuthContext (session utilisateur)
├── pages/          # Login, Register, Movies, MovieDetails, Favorites, Matches, Profile, Admin
├── services/       # firebase, auth, tmdb, movies, favorites, users
├── utils/          # matching.js (algorithme de compatibilité)
└── theme/          # variables CSS Ionic
firestore.rules     # règles de sécurité Firestore
storage.rules       # règles de sécurité Storage
```

## Installation

```bash
npm install
cp .env.example .env.local     # puis renseigner vos clés
npm run dev
```

Variables d'environnement nécessaires (fichier `.env.local`, jamais versionné) : une clé API **TMDB** et la configuration d'un projet **Firebase** (voir `.env.example`).

## Application mobile (Capacitor)

```bash
npm run build
npx cap sync
npx cap open android   # ou : npx cap open ios
```
