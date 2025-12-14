# EMSI Analytics Dashboard

Dashboard React pour analyser les données des étudiants EMSI scrappées depuis LinkedIn.

## Fonctionnalités

- 📊 Statistiques globales (total étudiants, en poste, chômeurs)
- 📈 Graphiques par promo
- 🏢 Top entreprises qui embauchent des étudiants EMSI
- 📋 Liste détaillée par promo avec statut professionnel
- 🤖 Chatbot pour répondre aux questions sur les étudiants

## Installation

### Backend

```bash
cd backend
npm install
```

Créez un fichier `.env` :
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/linkedin
```

### Frontend

```bash
cd frontend
npm install
```

## Lancement

### 1. Démarrer MongoDB
Assurez-vous que MongoDB est en cours d'exécution :
```bash
# Windows (si MongoDB est installé)
net start MongoDB

# Ou lancez mongod manuellement
```

### 2. Démarrer le Backend

```bash
cd backend
npm start
# ou en mode développement
npm run dev
```

Le backend sera disponible sur http://localhost:5000

### 3. Démarrer le Frontend

```bash
cd frontend
npm run dev
```

Le frontend sera disponible sur http://localhost:3000

## Structure des données

Le dashboard analyse les données MongoDB de la collection `persons` avec la structure suivante :
- `name`: Nom de l'étudiant
- `linkedin_url`: URL LinkedIn
- `educations`: Liste des formations (recherche de l'EMSI)
- `experiences`: Liste des expériences professionnelles
- `job_title`: Titre du poste actuel
- `company`: Entreprise actuelle

## Analyse des données

Le backend extrait automatiquement :
- **Promo**: Année de fin d'études à l'EMSI
- **Statut professionnel**: 
  - En poste (si expérience actuelle sans date de fin)
  - Chômeur (si pas d'expérience ou statut étudiant)
- **Entreprises**: Liste des entreprises avec nombre d'étudiants

## Chatbot

Le chatbot peut répondre à des questions comme :
- "Combien d'étudiants sont dans la base ?"
- "Qui travaille actuellement ?"
- "Combien sont chômeurs ?"
- "Quelles sont les principales entreprises ?"
- "Quelle est la répartition par promo ?"

