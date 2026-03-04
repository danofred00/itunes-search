# 🔍 iTunes App Search

Outil web moderne pour rechercher et explorer les applications de l'**App Store** directement depuis votre navigateur. Entrez un nom, affinez vos filtres et découvrez les apps en un clic.

---

## ✨ Fonctionnalités

- **Recherche instantanée** — interroge l'API iTunes Search en temps réel
- **Filtres avancés** — genre, version iOS minimale, appareil cible, nombre de résultats
- **Dropdowns dynamiques** — menus déroulants Bootstrap générés depuis le code, faciles à personnaliser
- **Tags populaires** — lancement rapide avec WhatsApp, Instagram, Minecraft, Notion, Spotify
- **Cartes de résultats** — icône, nom, vendeur, prix, note étoilée, taille, appareils supportés
- **Interface responsive** — s'adapte parfaitement du mobile au desktop
- **Thème sombre** — UI glassmorphism sur fond gradient

---

## 🚀 Démarrage rapide

Le projet est 100 % front-end (HTML + CSS + JS vanilla). Aucun build nécessaire.

### Option 1 — Ouvrir directement

Ouvrez `index.html` dans votre navigateur.

### Option 2 — Serveur local (recommandé)

```bash
# Avec Python
python3 -m http.server 3000

# Ou avec Node / npx
npx serve .
```

Puis rendez-vous sur [http://localhost:3000](http://localhost:3000).

---

## 🛠️ Structure du projet

```
itunes-search/
├── index.html    # Page principale
├── style.css     # Styles (thème sombre, dropdowns, cartes)
├── script.js     # Logique (API iTunes, filtres, rendu dynamique)
└── README.md
```

---

## 📖 Comment ça marche

| Étape | Action |
|-------|--------|
| **1** | Tapez le nom d'une application dans la barre de recherche |
| **2** | Ajustez les filtres : genre, version iOS min, appareil cible, limite de résultats |
| **3** | Cliquez sur **Rechercher** — les résultats s'affichent sous forme de cartes |

> Les filtres **Genre** et **Résultats max** sont envoyés à l'API.  
> Les filtres **Version iOS** et **Appareil cible** sont appliqués côté client pour plus de précision.

---

## 🔌 API utilisée

[iTunes Search API](https://developer.apple.com/library/archive/documentation/AudioVideo/Conceptual/iTuneSearchAPI/) — API publique d'Apple, aucune clé requise.

**Exemple d'appel :**

```
https://itunes.apple.com/search?term=whatsapp&entity=software&limit=50
```

---

## 🎨 Personnalisation

### Ajouter un genre

Dans `script.js`, ajoutez une entrée dans `FILTERS.filterGenre.options` :

```js
{ value: "6018", label: "Livres" },
```

### Ajouter un appareil

Dans `FILTERS.filterDevice.options` :

```js
{ value: "AppleTV", label: "Apple TV" },
```

Les dropdowns se reconstruisent automatiquement.

---

## 📄 Licence

Projet open source. Libre d'utilisation et de modification.

---

<p align="center">
  Propulsé par l'API iTunes Search — Made with ❤️ by <a href="https://www.danielleussa.me">Daniel Leussa</a>
</p>
