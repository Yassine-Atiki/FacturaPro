# FacturaPro — Application de Gestion de Facturation (PFA)

Application web full-stack de gestion de facturation avec design SaaS premium (Indigo/Émeraude).

## Stack

- **Frontend** : React 18 + Vite, MUI v5+, React Router, Formik/Yup, Recharts, jsPDF, Lucide
- **Backend** : Node.js + Express, MongoDB (Mongoose), JWT, Socket.IO, Nodemailer
- **Catalogue** : `articles.json` (articles, catégories, paramètres)

## Prérequis

- Node.js 18+
- MongoDB en cours d'exécution (`mongodb://localhost:27017`)

## Installation

```bash
# À la racine du projet
npm install
cd client && npm install && cd ..
cd server && npm install && cd ..

# Configurer l'environnement
cp server/.env.example server/.env
cp client/.env.example client/.env

# Peupler la base de données
cd server && npm run seed && cd ..
```

## Lancement

```bash
# Depuis la racine — lance client + serveur en parallèle
npm run dev
```

- Frontend : http://localhost:5173
- Backend API : http://localhost:5000/api

## Comptes de démo

| Rôle  | Email                  | Mot de passe |
|-------|------------------------|--------------|
| Admin | admin@facturapro.ma    | admin123     |
| User  | user@facturapro.ma     | user123      |

## Fonctionnalités

- Authentification JWT (httpOnly cookies + refresh token)
- Dashboard USER et ADMIN avec KPIs et graphiques Recharts
- CRUD Clients, Articles, Catégories
- 4 méthodes de facturation (simple, remise ligne, remise globale, par catégorie)
- Génération PDF avec signature + QR code
- Validation/rejet admin, notifications Socket.IO, email Nodemailer
- Export Excel, multi-devise, multi-société, archives

## Structure

```
/client   → Application React
/server   → API Express + MongoDB
```

Voir `avancement.md` pour l'historique détaillé du développement.
