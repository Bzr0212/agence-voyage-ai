# Agence Voyage AI — Projet React (Vite) + API (Express)

Application web qui génère un **itinéraire de voyage personnalisé** à partir de préférences (destination, dates, budget, style…).  
Le **Front** est en **React + Vite** et le **Back** en **Express**.  
L’appel à l’IA se fait **côté serveur** pour **ne pas exposer la clé API**.

---

## Fonctionnalités

- Formulaire de préférences (destination, dates, budget, etc.)
- Génération d’un itinéraire (résumé + jours + conseils)
- Estimation de budget (selon le prompt et le format renvoyé)
- Sauvegarde locale (localStorage) des voyages générés
- Possibilité de régénérer / ajuster les critères (selon UI)

---

## Tech Stack

- Front : React + Vite + TypeScript
- Back : Node.js + Express + TypeScript
- Stockage local : localStorage (côté front)
- IA : Appel via le backend (clé non exposée)

---

## Prérequis

- Node.js **v18+** recommandé
- npm (ou pnpm/yarn)

Vérification :
```bash
node -v
npm -v

Installation
1) Cloner le projet
git clone <URL_DU_REPO>
cd agence-voyage-ai
2) Installer les dépendances (Front + Back)
Front
cd client
npm install
Back
cd ../server
npm install
Configuration des variables d’environnement (IMPORTANT)
Backend — fichier .env dans server/

Créer un fichier :
server/.env

Contenu (exemple) :

PORT=3001
OPENAI_API_KEY=VOTRE_CLE_API_ICI

La clé API ne doit jamais être mise dans le front ni commit sur GitHub.

Lancer le projet
1) Démarrer le serveur (API)

Dans un terminal :

cd server
npm run dev

Le backend tourne par défaut sur :

http://localhost:3001

2) Démarrer le front (Vite)

Dans un second terminal :

cd client
npm run dev

Le front tourne généralement sur :

http://localhost:5173
