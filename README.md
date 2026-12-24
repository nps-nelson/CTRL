# CTRL

Portail d'authentification web moderne, léger et responsive (HTML / CSS / JS pur, sans étape de build).

## Fonctionnalités

- **Connexion sociale** : boutons **Google** et **GitHub** prêts pour intégration OAuth (simulés localement en mode démonstration front-end).
- **Connexion par e-mail** : formulaire avec validation en direct, affichage/masquage du mot de passe et états de chargement.
- **Création de compte** : bascule animée entre *Se connecter* et *Créer un compte* avec confirmation et jauge de robustesse du mot de passe (comptes démo hachés en SHA-256 via Web Crypto API dans `localStorage`).
- **Page suivante minimaliste** : écran plein écran centré sur un **OKAY** géant animé (anneau et coche vectorielle dessinés, lettres rebondissantes, léger burst de particules et bouton discret de retour).
- **Accessibilité & design** : support de `prefers-reduced-motion`, navigation clavier, attributs ARIA et responsive mobile/desktop.

## Structure

- `index.html` — Structure sémantique des deux vues (authentification et écran `OKAY`).
- `styles.css` — Thème sombre moderne, micro-interactions et animations.
- `app.js` — Gestion des onglets, validation, hachage démo et transition vers l'écran animé.

## Lancer en local

Ouvrez simplement `index.html` dans votre navigateur ou utilisez un serveur statique :

```bash
npx serve .
```

## Passage en production (OAuth réel)

Pour activer l'authentification réelle Google, GitHub et e-mail, branchez `handleOAuth()` et la soumission de `#auth-form` dans `app.js` sur un fournisseur d'identité (ex. **Supabase Auth**, **Firebase Auth**, **Auth0** ou votre propre backend OAuth 2.0 / OIDC).
