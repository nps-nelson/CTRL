# VidTry — Portail de connexion (CTRL)

Page d'authentification web moderne et soignée, adaptée à l'identité visuelle de **VidTry** (`vidtry.workers.dev`), en HTML / CSS / JS pur sans étape de build.

## Charte visuelle VidTry intégrée

- **Fond sombre prune / cramoisi** avec lueurs diffuses rouges, violettes et ambrées.
- **Typographie** : `Plus Jakarta Sans` avec dégradé corail → pêche → or (`#ff4757` → `#ff7f50` → `#ffc048`).
- **Bouton principal** fidèle au bouton *Analyser* de VidTry (`#ff3b30` → `#ff2a5f` → `#ff146c`).
- **Badge de confiance** (`100% GRATUIT • UNIVERSEL • SANS PUB INTRUSIVE`) et bandeau des plateformes compatibles (*YouTube, TikTok, Instagram, Facebook, Twitter / X, + Tous Sites Web*).

## Fonctionnalités

- **Connexion sociale** : boutons **Google** et **GitHub** prêts pour OAuth (simulés localement en mode démonstration front-end).
- **Authentification par e-mail** :
  - Onglets animés *Se connecter* / *Créer un compte*.
  - Validation en temps réel avec icônes de validation inline (nom, e-mail, confirmation de mot de passe).
  - Jauge de robustesse et critères interactifs en temps réel (8+ caractères, majuscule & minuscule, chiffre).
  - Case personnalisée *Se souvenir de moi* (persistance dans `localStorage` ou `sessionStorage`).
  - Modale **Mot de passe oublié** accessible (`Escape`, clic extérieur, focus automatique).
  - Animation *shake* sur erreur et affichage/masquage du mot de passe.
  - Hachage SHA-256 de démonstration via Web Crypto API (`localStorage`).
- **Écran de chargement séquentiel** : overlay animé avec anneau en dégradé, barre de progression réinitialisée à chaque tentative et messages dynamiques.
- **Vue post-connexion** : **`OKAY`** animé avec particules légères, carte de profil utilisateur (initiales, nom, e-mail, badge `CONNECTÉ`), méthode de connexion utilisée et bouton *Déconnexion*.
- **Accessibilité** : navigation clavier complète, attributs ARIA et support de `prefers-reduced-motion`.

## Mise en ligne

Publié sur GitHub Pages : **[https://nps-nelson.github.io/CTRL/](https://nps-nelson.github.io/CTRL/)**

## Passage en production (OAuth réel)

Pour brancher une authentification réelle compatible avec votre Worker Cloudflare / backend VidTry, connectez `handleOAuth()`, `#forgot-form` et la soumission de `#auth-form` dans `app.js` à **Supabase Auth**, **Firebase Auth**, **Auth0** ou vos endpoints OAuth 2.0 / OIDC.
