# Compteur de texte

**En ligne : https://compteur-de-texte-pedro.vercel.app**

Compte en temps réel les mots, caractères, phrases et paragraphes d'un texte, avec un design « cahier d'écolier ».

## Fonctionnalités

- Comptage en direct : mots, caractères (avec ou sans espaces), phrases, paragraphes
- Mots comptés comme dans Word : « J'ai », « aujourd'hui », « peut-être » ou « 3,5 » valent un seul mot
- Temps de lecture estimé (200 mots par minute)
- Mots les plus utilisés, avec nombre d'occurrences et pourcentage (mots vides exclus)
- Copier le texte, effacer et récupérer le texte effacé
- Bouton « Essayer avec un exemple »
- Texte retrouvé après un rechargement de la page
- Mode clair (page lignée) et mode sombre (ardoise), selon le réglage de l'appareil
- Résultats sur des post-it collés de travers, titre souligné au feutre
- Responsive : résultats à côté du texte sur ordinateur, en dessous sur téléphone

## Stack

React 19, Vite 6, Tailwind CSS 4. Aucun backend : données dans le `localStorage`.

## Lancer en local

Prérequis : Node.js 20 ou plus récent.

```bash
cd "Compteur de texte"
npm install
npm run dev       # http://localhost:5173
npm run build     # produit dist/
```

## Déploiement

Site statique hébergé sur Vercel, redéployé automatiquement à chaque push sur `main` qui modifie ce dossier. `vercel.json` redirige toutes les routes vers `index.html` (routage côté client).
