<div align="center">

# 📚 Smart Library

**Application mobile de gestion d'une bibliothèque universitaire (Catalogue & Emprunts)**

![React Native](https://img.shields.io/badge/React_Native-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Expo](https://img.shields.io/badge/Expo-000020?style=for-the-badge&logo=expo&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)

*Mini-projet de fin de module — Développement mobile avec React Native & Pratiques DevOps*  
**Faculté des Sciences Appliquées - Ouarzazate (FSA) | Filière IAIL S5 | 2026–2027**

</div>

---

## 🎯 Présentation du projet

**Smart Library** est une application mobile développée avec **React Native (Expo + TypeScript)** et connectée à une **API REST Node.js / Express**. Elle permet à une bibliothèque universitaire de consulter son catalogue, suivre en temps réel la disponibilité des exemplaires et gérer le cycle complet des emprunts et des retours.

> **Note sur les données :** Le serveur utilise un **stockage en mémoire** pré-rempli avec des données fictives reproductibles (8 livres initiaux et plusieurs emprunts actifs/terminés). Un redémarrage du serveur réinitialise les données à leur état initial.

---

## ✨ Fonctionnalités principales

| Module | Fonctionnalités implémentées |
| :--- | :--- |
| 📊 **Tableau de bord (Accueil)** | Indicateurs en temps réel : nombre de livres, exemplaires disponibles, emprunts actifs, retours enregistrés et capacité totale. |
| 🔍 **Catalogue & Recherche** | Liste optimisée (`FlatList`), recherche textuelle par titre ou auteur, filtres combinables par catégorie et disponibilité, gestion de liste vide. |
| 📖 **Fiche du livre (Détail)** | Route dynamique (`/books/[id]`), affichage des exemplaires disponibles, enregistrement d'emprunt, accès à la modification et suppression sécurisée. |
| 📝 **Formulaire Livre (CRUD)** | Écran réutilisable pour l'ajout et la modification d'un livre avec champs contrôlés et validation côté client et côté serveur. |
| 🔄 **Gestion des emprunts** | Séparation **Emprunts actifs** / **Historique des retours**, enregistrement unique du retour et conservation de l'historique même après suppression d'un livre. |
| 🛡️ **Robustesse** | États de chargement, gestion des erreurs réseau/HTTP avec bouton *Réessayer*, et prévention des actions invalides. |

---

## ⚖️ Règles métier vérifiées (Client & Serveur)

- **Calcul de disponibilité :** $\text{Disponibles} = \text{Exemplaires totaux} - \text{Emprunts actifs}$.
- **Emprunt protégé :** Refus automatique (`HTTP 400`) si aucun exemplaire n'est disponible.
- **Retour unique :** Impossible d'enregistrer un second retour pour un emprunt déjà clôturé.
- **Intégrité des stocks :** Refus de supprimer un livre ayant un emprunt actif ou de réduire le nombre total d'exemplaires en dessous du nombre d'emprunts actifs.
- **Scénario de référence :** Le livre *« Python pratique »* dispose de **3 exemplaires** dont **2 empruntés** (1 disponible). Un nouvel emprunt passe la disponibilité à `0` et bloque tout nouvel essai ; un retour la ramène à `1`.

---

## 🗂️ Architecture du projet

```text
smart-library-project/
├── server/                         # API REST Node.js + Express
│   ├── package.json
│   └── server.js                   # Routes REST, données initiales & règles métier
│
├── mobile/                         # Application React Native (Expo + TypeScript)
│   ├── app/
│   │   ├── _layout.tsx             # Navigation Stack principale
│   │   ├── (tabs)/
│   │   │   ├── _layout.tsx         # Navigation par onglets (Tabs)
│   │   │   ├── index.tsx           # Écran 1 : Accueil & Statistiques
│   │   │   ├── catalogue.tsx       # Écran 2 : Catalogue, recherche & filtres
│   │   │   └── emprunts.tsx        # Écran 3 : Emprunts actifs & Historique
│   │   └── books/
│   │       ├── [id].tsx            # Écran 4 : Fiche détaillée d'un livre
│   │       └── form.tsx            # Écran 5 : Formulaire Ajout / Modification
│   ├── components/                 # Composants réutilisables
│   │   ├── BookCard.tsx
│   │   ├── FilterChip.tsx
│   │   ├── LoanCard.tsx
│   │   ├── StatCard.tsx
│   │   └── StateMessage.tsx
│   ├── services/
│   │   └── api.ts                  # Couche de communication API REST (fetch)
│   ├── types/
│   │   └── index.ts                # Interfaces TypeScript (Book, Loan, BookInput)
│   └── utils/
│       └── libraryHelpers.ts       # Fonctions métier (stats, filtres, validation)
│
├── .gitignore
└── README.md
```

---

## 🔌 Endpoints de l'API REST

| Méthode | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/books` | Récupère la liste complète des livres avec leur disponibilité calculée |
| `GET` | `/books/:id` | Récupère la fiche détaillée d'un livre |
| `POST` | `/books` | Crée un nouveau livre dans le catalogue |
| `PUT` | `/books/:id` | Modifie un livre existant (contrôle du stock minimal) |
| `DELETE` | `/books/:id` | Supprime un livre (refusé si un emprunt est actif) |
| `GET` | `/loans` | Récupère tous les emprunts (actifs et historique) |
| `POST` | `/loans` | Enregistre un nouvel emprunt (si disponible) |
| `PATCH` | `/loans/:id/return` | Enregistre le retour d'un emprunt actif (une seule fois) |
| `GET` | `/health` | Vérifie l'état de disponibilité du serveur API |

---

## 🚀 Installation et lancement

### Prérequis
- **Node.js** (version LTS recommandée)
- **Expo Go** installé sur smartphone (Android ou iOS)
- PC et téléphone connectés sur le **même réseau Wi-Fi**

### 1️⃣ Cloner le dépôt
```bash
git clone [https://github.com/](https://github.com/)salmaelmansoury79-pixel/smart-library.git
cd smart-library
```

### 2️⃣ Lancer le serveur API (Terminal 1)
```bash
cd server
npm install
node server.js
```
> Le serveur démarre sur `http://localhost:3000`. Vous pouvez vérifier son fonctionnement en ouvrant `http://localhost:3000/books` dans un navigateur.

### 3️⃣ Configurer l'adresse IP de l'API côté mobile
Ouvrir le fichier `mobile/services/api.ts` et renseigner l'adresse **IPv4 locale** de votre ordinateur (obtenue via `ipconfig` sous Windows ou `ifconfig` sous Linux/macOS) :
```typescript
export const API_URL = '[http://192.168.0.103:3000](http://192.168.0.103:3000)'; // Remplacer par votre IPv4 locale
```

### 4️⃣ Lancer l'application mobile (Terminal 2)
```bash
cd mobile
npm install
npx expo start
```
Scanner le **QR Code** affiché dans le terminal avec l'application **Expo Go**.

---

## 🛠️ Pratiques DevOps appliquées

- **Gestion de versions :** Historique Git structuré avec messages de commits explicites.
- **Workflow par branches :** Branche principale `main` protégée par des branches de fonctionnalités (`feature/...`).
- **Pull Requests & Revue de code :** Chaque intégration dans `main` passe par une Pull Request suivie d'une relecture et d'une validation manuelle.
- **Hygiène du dépôt :** Exclusion de `node_modules/`, `.expo/` et fichiers temporaires via `.gitignore`, aucune donnée sensible publiée.

---

## 🎓 Contexte académique

- **Établissement :** Faculté des Sciences Appliquées – Ouarzazate (FSA)
- **Filière :** IAIL – Semestre 5 (2026–2027)
- **Encadrant :** Pr. OMARI Kamal
- **Réalisé par :** SALMA EL MANSOURY