# VidTry — Portail de connexion (CTRL)

Page d'authentification web moderne, adaptée à l'identité visuelle de **VidTry** (`vidtry.workers.dev`), en HTML / CSS / JS pur sans étape de build.

## Charte visuelle VidTry intégrée

- **Fond sombre prune / cramoisi** avec lueurs diffuses rouges, violettes et ambrées.
- **Typographie** : `Plus Jakarta Sans` avec dégradé corail → pêche → or (`#ff4757` → `#ff7f50` → `#ffc048`).
- **Bouton principal** fidèle au bouton *Analyser* de VidTry (`#ff3b30` → `#ff2a5f` → `#ff146c`).
- **Badge de confiance** (`100% GRATUIT • UNIVERSEL • SANS PUB INTRUSIVE`) et bandeau des plateformes compatibles (*YouTube, TikTok, Instagram, Facebook, Twitter / X, + Tous Sites Web*).

## Fonctionnalités

- **Connexion sociale** : boutons **Google** et **GitHub** prêts pour OAuth (simulés localement en mode démonstration front-end).
- **Connexion & création de compte par e-mail** : bascule animée, validation en direct, afficher/masquer le mot de passe, jauge de robustesse et hachage SHA-256 de démo via Web Crypto API (`localStorage`).
- **Écran suivant minimaliste** : un gros **`OKAY`** animé aux couleurs de VidTry avec anneau/coche vectorielle en dégradé, particules légères et bouton discret *Retour*.
- **Accessibilité** : navigation clavier, attributs ARIA et support de `prefers-reduced-motion`.

## Mise en ligne

Publié sur GitHub Pages : **[https://nps-nelson.github.io/CTRL/](https://nps-nelson.github.io/CTRL/)**

## Passage en production (OAuth réel)

Pour brancher une authentification réelle compatible avec votre Worker Cloudflare / backend VidTry, connectez `handleOAuth()` et la soumission de `#auth-form` dans `app.js` à **Supabase Auth**, **Firebase Auth**, **Auth0** ou vos endpoints OAuth 2.0 / OIDC.
