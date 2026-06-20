# 📚 Stack Technologique - FacturaPro

> Documentation complète des technologies, bibliothèques, API et outils utilisés dans le développement de l'application FacturaPro.

---

## 🎯 Architecture Globale

- **Type**: Application Full-Stack MERN
- **Architecture**: Client-Server (SPA + REST API)
- **Pattern**: MVC (Model-View-Controller)
- **Déploiement**: Monorepo avec workspaces séparés

---

## 🖥️ Frontend (Client)

### Framework & Bibliothèques Principales

#### **React 19.2.6** 
- Bibliothèque JavaScript pour construire l'interface utilisateur
- Utilisation de Hooks (useState, useEffect, useRef, useContext)
- Composants fonctionnels modernes
- **React DOM 19.2.6** - Rendu React dans le DOM

#### **Vite 8.0.12**
- Build tool ultra-rapide et serveur de développement
- Hot Module Replacement (HMR)
- Support ES Modules natif
- Configuration optimisée pour React

### UI Framework & Composants

#### **Material-UI (MUI) 9.1.1**
- `@mui/material` - Composants UI basés sur Material Design
- `@mui/icons-material` - Bibliothèque d'icônes Material
- `@emotion/react` & `@emotion/styled` - CSS-in-JS pour le styling
- Composants utilisés: Button, TextField, Select, Modal, Table, Alert, Snackbar, etc.

#### **Lucide React 1.18.0**
- Bibliothèque d'icônes modernes et légères
- Alternative complémentaire à Material Icons
- Icons utilisés: Save, Edit, Trash, Download, Upload, Eye, Plus, etc.

### Routage & Navigation

#### **React Router DOM 7.17.0**
- Gestion du routage côté client
- Navigation déclarative
- Routes protégées avec PrivateRoute
- Routes dynamiques et paramètres

### Gestion de Formulaires & Validation

#### **Formik 2.4.9**
- Gestion d'état de formulaires simplifiée
- Validation intégrée
- Gestion des erreurs et soumissions

#### **Yup 1.7.1**
- Schéma de validation JavaScript
- Validation synchrone et asynchrone
- Messages d'erreur personnalisés

### Graphiques & Visualisation

#### **Recharts 3.8.1**
- Bibliothèque de graphiques React
- Charts utilisés:
  - LineChart (évolution CA)
  - PieChart (distribution statuts)
  - BarChart (CA par catégorie)
  - AreaChart (tendances)

### Génération de Documents

#### **jsPDF 4.2.1**
- Génération de PDF côté client
- Création de factures PDF
- Support images et signatures

#### **jsPDF-AutoTable 5.0.8**
- Extension jsPDF pour tableaux
- Mise en page automatique
- Styles personnalisés

#### **QRCode 1.5.4**
- Génération de QR codes
- Codes de vérification de factures
- Format PNG/DataURL

#### **React Signature Canvas 1.1.0-alpha.2**
- Capture de signatures numériques
- Canvas interactif
- Export en base64/PNG

#### **XLSX 0.18.5**
- Export Excel des factures
- Lecture/écriture de fichiers .xlsx
- Manipulation de feuilles de calcul

### Communication Backend

#### **Axios 1.18.0**
- Client HTTP pour les requêtes API
- Intercepteurs pour tokens JWT
- Gestion centralisée des erreurs
- Configuration des headers

#### **Socket.IO Client 4.8.3**
- Communication temps réel avec le serveur
- WebSocket pour notifications
- Events: facture:created, facture:validated, facture:rejected

### Linting & Quality

#### **ESLint 10.3.0**
- Linter JavaScript/React
- Plugins:
  - `eslint-plugin-react-hooks` - Règles pour React Hooks
  - `eslint-plugin-react-refresh` - Support Fast Refresh
  - `@eslint/js` - Configuration JavaScript
  - `globals` - Variables globales

### Outils de Développement

- **TypeScript Types** (`@types/react`, `@types/react-dom`)
- **Vite Plugin React** - Support JSX et Fast Refresh

---

## ⚙️ Backend (Server)

### Runtime & Framework

#### **Node.js**
- Runtime JavaScript côté serveur
- Version ES Modules (type: "module")

#### **Express 5.1.0**
- Framework web Node.js
- Création d'API RESTful
- Middleware system
- Routing avancé

### Base de Données

#### **MongoDB**
- Base de données NoSQL orientée documents
- Stockage JSON-like (BSON)
- Connexion locale: `mongodb://localhost:27017`

#### **Mongoose 8.15.1**
- ODM (Object Data Modeling) pour MongoDB
- Schémas et modèles
- Validation de données
- Middleware et hooks
- Population de références

### Authentification & Sécurité

#### **JSON Web Token (JWT) 9.0.2**
- Authentification stateless
- Access tokens (15min)
- Refresh tokens (7 jours)
- Signature HMAC

#### **bcryptjs 3.0.2**
- Hash de mots de passe
- Salt rounds configurables
- Comparaison sécurisée

#### **Cookie Parser 1.4.7**
- Parse des cookies HTTP
- Gestion refresh tokens en cookies httpOnly

#### **CORS 2.8.5**
- Cross-Origin Resource Sharing
- Configuration des origines autorisées
- Headers et méthodes

### Validation & Parsing

#### **Express Validator 7.2.1**
- Validation des requêtes
- Sanitization des données
- Middleware de validation

### Upload de Fichiers

#### **Multer 1.4.5-lts.1**
- Middleware multipart/form-data
- Upload d'images (logos, photos de profil)
- Stockage sur disque
- Filtres et limites de taille

### Email

#### **Nodemailer 6.9.9**
- Envoi d'emails SMTP
- Templates HTML personnalisés
- Pièces jointes (PDF)
- Configuration Gmail/SMTP

### Web Scraping & Automation

#### **Puppeteer 22.6.0**
- Headless Chrome
- Génération de PDF serveur (si besoin)
- Rendu de pages JavaScript
- Automation de tâches

### Communication Temps Réel

#### **Socket.IO 4.8.3**
- WebSocket bi-directionnel
- Events temps réel
- Namespaces et rooms
- Fallback automatique (polling)

### Variables d'Environnement

#### **dotenv 16.5.0**
- Chargement de variables .env
- Configuration environnement
- Secrets et credentials

### Outils de Développement

#### **Nodemon 3.1.10**
- Auto-redémarrage serveur
- Watch des fichiers
- Mode développement

---

## 🌐 APIs & Services Externes

### API de Taux de Change

#### **ExchangeRate-API (open.er-api.com)**
- API gratuite de taux de change en temps réel
- Endpoint: `https://open.er-api.com/v6/latest/{currency}`
- Devises supportées: MAD, EUR, USD, GBP, etc.
- Mise à jour quotidienne
- Pas de clé API requise (version open)

### Service Email

#### **Gmail SMTP**
- Serveur: `smtp.gmail.com:587`
- Protocole: STARTTLS
- Authentification: App Password
- Envoi de factures par email

---

## 🗂️ Stockage de Données

### Bases de Données

#### **MongoDB**
- Collections:
  - `users` - Utilisateurs (admin/user)
  - `factures` - Factures
  - `clients` - Clients

#### **JSON Store (articles.json)**
- Stockage fichier JSON
- Données:
  - Articles catalogue
  - Catégories (TVA)
  - Paramètres système
  - Sociétés
  - Devises et taux

### Stockage Fichiers

#### **Système de Fichiers Local**
- `/server/uploads/logos/` - Logos entreprise
- `/server/uploads/profile-photos/` - Photos de profil
- Formats: PNG, JPG, WebP, GIF, SVG

---

## 🛠️ Outils de Build & DevOps

### Package Manager

#### **npm**
- Gestion des dépendances
- Scripts de build et dev
- Workspaces (monorepo)

### Task Runner

#### **Concurrently 9.1.2**
- Exécution parallèle de scripts npm
- Lancement simultané client + serveur
- Gestion des processus

### Scripts Disponibles

```json
{
  "dev": "Client + Server en parallèle",
  "dev:client": "Vite dev server",
  "dev:server": "Nodemon serveur",
  "build": "Build production client",
  "start": "Serveur production",
  "seed": "Populate base de données"
}
```

---

## 🎨 Styling & Design

### Approche CSS

#### **CSS-in-JS avec Emotion**
- Styles scoped par composant
- Thème Material-UI
- Props dynamiques

#### **Glass Morphism Design**
- Fichier: `client/src/theme/glassStyles.js`
- Effets de transparence
- Backdrop filters
- Bordures et ombres

### Palette de Couleurs

```javascript
{
  teal: '#14b8a6',
  violet: '#8b5cf6',
  orange: '#f97316',
  sky: '#0ea5e9',
  rose: '#f43f5e'
}
```

### Composants Design System

- Card (effet verre)
- Modal (backdrop blur)
- StatusBadge (statuts colorés)
- KpiCard (métriques dashboard)
- FormField (inputs stylisés)

---

## 📦 Structure Monorepo

```
PFA/
├── client/                 # Frontend React
│   ├── src/
│   │   ├── components/    # Composants réutilisables
│   │   ├── pages/         # Pages/Routes
│   │   ├── hooks/         # Custom hooks
│   │   ├── context/       # React Context
│   │   ├── services/      # API client
│   │   ├── utils/         # Utilitaires
│   │   └── theme/         # Styles globaux
│   ├── public/            # Assets statiques
│   └── package.json
│
├── server/                # Backend Express
│   ├── src/
│   │   ├── models/        # Modèles Mongoose
│   │   ├── controllers/   # Logique métier
│   │   ├── routes/        # Routes API
│   │   ├── middlewares/   # Middlewares
│   │   ├── services/      # Services externes
│   │   ├── config/        # Configuration
│   │   └── utils/         # Utilitaires
│   ├── uploads/           # Fichiers uploadés
│   ├── articles.json      # Store JSON
│   └── package.json
│
└── package.json           # Root workspace
```

---

## 🔐 Sécurité

### Mesures Implémentées

1. **Authentification**
   - JWT avec expiration courte
   - Refresh tokens en httpOnly cookies
   - Hash bcrypt (salt 10)

2. **Autorisation**
   - Middleware de rôles (admin/user)
   - Filtres par user_id
   - Vérification propriétaire

3. **Protection CSRF**
   - Cookies httpOnly
   - SameSite attribute

4. **Validation**
   - Express Validator
   - Yup côté client
   - Sanitization des entrées

5. **Upload Sécurisé**
   - Filtres de type MIME
   - Limites de taille (2MB)
   - Validation extensions

6. **CORS**
   - Origines whitelistées
   - Credentials autorisés

---

## 🚀 Variables d'Environnement

### Backend (.env)

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/pfa-facturation
JWT_SECRET=secret-key
JWT_REFRESH_SECRET=refresh-secret
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=app-password
SMTP_FROM=FacturaPro <noreply@facturation.local>
ARCHIVE_MONTHS=12
```

### Frontend (.env)

```env
VITE_API_URL=http://localhost:5000/api
```

---

## 📊 Fonctionnalités par Technologie

### Génération PDF
- **jsPDF** + **jsPDF-AutoTable** - PDF complet avec logo/signature/QR
- **pdfLight.js** - PDF léger B&W pour email (50-150KB)

### Temps Réel
- **Socket.IO** - Notifications instantanées création/validation factures

### Multi-devise
- **ExchangeRate-API** - Taux en direct
- Support: MAD, EUR, USD, GBP, CHF, CAD, AED, SAR

### Multi-société
- JSON Store - Gestion entités juridiques multiples
- Sélection dynamique dans formulaire facture

### Email Professionnel
- **Nodemailer** - Template HTML Premium SaaS
- PDF attaché (version légère)
- Informations société dynamiques

### Dashboards
- **Recharts** - KPIs, évolution CA, statuts, top clients
- Filtres par année, recherche, statut

### Signatures Numériques
- **React Signature Canvas** - Capture tactile/souris
- Base64 encoding
- Affichage sur PDF

### QR Codes Vérification
- **QRCode** - Génération codes uniques
- URL vérification: `/verify/{numero}`
- Validation authentique

---

## 🧪 Standards de Code

### Frontend
- **ESLint** - Code quality
- **React Hooks Rules** - Hooks conformes
- **Functional Components** - Pas de classes
- **PropTypes** - Validation props (implicite)

### Backend
- **ES Modules** - Import/export moderne
- **Async/await** - Gestion asynchrone
- **Error Handling** - Middleware centralisé
- **REST Conventions** - Routes sémantiques

---

## 📱 Responsive Design

### Breakpoints Material-UI
- **xs**: < 600px (mobile)
- **sm**: 600px+ (tablette)
- **md**: 900px+ (petit desktop)
- **lg**: 1200px+ (desktop)
- **xl**: 1536px+ (large desktop)

### Approche Mobile-First
- Grid System Material-UI
- Flexbox layouts
- Media queries CSS-in-JS

---

## 🔄 État & Gestion de Données

### Frontend State Management

#### **React Context API**
- `AuthContext` - État authentification global
- `NotificationContext` - Notifications temps réel
- Provider pattern

#### **Custom Hooks**
- `useClients` - Gestion clients
- `useCatalogue` - Articles/catégories/paramètres
- `useFactures` - CRUD factures
- `useConfirm` - Dialogues confirmation

#### **Local State**
- `useState` - État composant local
- `useRef` - Références DOM/valeurs mutables
- `useEffect` - Side effects

### Backend Data Flow
1. Route → Middleware Auth/Validation
2. Controller → Business Logic
3. Model/Service → Database/API
4. Response → JSON standardisé

---

## 📖 Documentation Technique

### Types de Documents Générés

1. **Factures PDF (Complet)**
   - Logo couleur
   - Signature numérique
   - QR code vérification
   - Tableau détaillé articles
   - 6-7 MB typique

2. **Factures PDF (Email)**
   - B&W uniquement
   - Pas d'images
   - Style professionnel
   - 50-150 KB

3. **Export Excel**
   - Toutes factures filtrées
   - Format .xlsx
   - Colonnes: Numéro, Client, Date, HT, TVA, TTC, Devise, Statut

---

## 🎯 APIs REST Endpoints

### Authentication
- `POST /api/auth/register` - Inscription
- `POST /api/auth/login` - Connexion
- `POST /api/auth/refresh` - Refresh token
- `POST /api/auth/logout` - Déconnexion
- `GET /api/auth/me` - Profil utilisateur
- `POST /api/auth/profile/photo` - Upload photo
- `DELETE /api/auth/profile/photo` - Supprimer photo

### Factures
- `GET /api/factures` - Liste factures
- `GET /api/factures/:id` - Détail facture
- `POST /api/factures` - Créer facture
- `PUT /api/factures/:id` - Modifier facture
- `DELETE /api/factures/:id` - Supprimer facture
- `PATCH /api/factures/:id/suivi` - Mettre à jour suivi
- `POST /api/factures/:id/validate` - Valider (admin)
- `POST /api/factures/:id/reject` - Rejeter (admin)
- `POST /api/factures/:id/email` - Envoyer par email
- `GET /api/factures/verify/:numero` - Vérifier authenticité

### Clients
- `GET /api/clients` - Liste clients
- `POST /api/clients` - Créer client
- `PUT /api/clients/:id` - Modifier client
- `DELETE /api/clients/:id` - Supprimer client

### Catalogue
- `GET /api/catalogue` - Tout le catalogue
- `GET /api/catalogue/articles` - Articles
- `POST /api/catalogue/articles` - Créer article
- `PUT /api/catalogue/articles/:id` - Modifier article
- `DELETE /api/catalogue/articles/:id` - Supprimer article
- `GET /api/catalogue/categories` - Catégories
- `POST /api/catalogue/categories` - Créer catégorie
- `PUT /api/catalogue/categories/:id` - Modifier catégorie
- `DELETE /api/catalogue/categories/:id` - Supprimer catégorie
- `GET /api/catalogue/parametres` - Paramètres
- `PUT /api/catalogue/parametres` - Modifier paramètres
- `POST /api/catalogue/parametres/logo` - Upload logo
- `DELETE /api/catalogue/parametres/logo` - Supprimer logo
- `GET /api/catalogue/exchange-rates` - Taux de change live
- `POST /api/catalogue/societes` - Créer société
- `PUT /api/catalogue/societes/:id` - Modifier société
- `DELETE /api/catalogue/societes/:id` - Supprimer société

### Dashboard
- `GET /api/factures/dashboard/stats` - Statistiques dashboard

---

## 🌟 Fonctionnalités Avancées

### 1. **Calcul Intelligent de Factures**
- 3 méthodes: Simple, Remise ligne, Remise globale
- TVA multi-taux par catégorie
- Calcul automatique HT/TVA/TTC

### 2. **Notifications Temps Réel**
- WebSocket bi-directionnel
- Badge de notifications
- Popup d'alertes
- Marquage lu/non-lu

### 3. **Gestion Multi-devises**
- Taux en direct API externe
- Conversion automatique
- 8+ devises supportées
- Actualisation manuelle

### 4. **Multi-société**
- Plusieurs entités juridiques
- Sélection par facture
- Info dynamique PDF/email
- CRUD complet

### 5. **Archivage Automatique**
- Basé sur date (configurable)
- Factures en lecture seule
- Page dédiée Archives

### 6. **Système de Rôles**
- Admin: gestion complète
- User: factures propres uniquement
- Validation admin requise

### 7. **Photos de Profil**
- Utilisateurs + Admin
- Séparé du logo entreprise
- Upload/suppression
- Affichage sidebar/header

### 8. **Email Premium**
- Template SaaS moderne
- Gradient design
- PDF attaché automatique
- Info société dynamique

---

## 🏗️ Patterns & Best Practices

### Frontend
- **Component Composition** - Composants réutilisables
- **Custom Hooks** - Logique métier partagée
- **Context API** - État global minimal
- **Error Boundaries** - Gestion erreurs React
- **Code Splitting** - Routes lazy loading

### Backend
- **MVC Pattern** - Séparation concerns
- **Middleware Chain** - Auth → Validation → Controller
- **Service Layer** - Logique métier externalisée
- **Error Middleware** - Gestion centralisée
- **JWT Strategy** - Stateless auth

### Sécurité
- **Principle of Least Privilege** - Accès minimum
- **Input Validation** - Toutes les entrées
- **SQL Injection Prevention** - Mongoose protection
- **XSS Prevention** - Sanitization
- **CSRF Protection** - HttpOnly cookies

---

## 📈 Performance

### Frontend Optimizations
- Vite build optimisé
- Tree shaking automatique
- Code splitting routes
- Image lazy loading
- Debouncing recherche

### Backend Optimizations
- MongoDB indexation
- Populate sélectif
- Pagination résultats
- Compression responses
- Cache headers

### PDF Generation
- Version légère pour email (50KB vs 6MB)
- Génération asynchrone
- Pas de blocage UI
- Buffer streaming

---

## 🔧 Configuration Requise

### Développement

#### Prérequis
- Node.js 18+ (recommandé 20+)
- npm 9+
- MongoDB 6+
- Git

#### Ports
- Frontend: 5173 (Vite)
- Backend: 5000 (Express)
- MongoDB: 27017

### Production

#### Environnement
- Node.js runtime
- MongoDB Atlas ou instance
- SMTP server (Gmail)
- Stockage fichiers (local/cloud)

---

## 📚 Ressources & Documentation

### Frontend
- [React](https://react.dev/)
- [Vite](https://vitejs.dev/)
- [Material-UI](https://mui.com/)
- [React Router](https://reactrouter.com/)
- [Recharts](https://recharts.org/)
- [jsPDF](https://github.com/parallax/jsPDF)

### Backend
- [Express](https://expressjs.com/)
- [Mongoose](https://mongoosejs.com/)
- [JWT.io](https://jwt.io/)
- [Nodemailer](https://nodemailer.com/)
- [Socket.IO](https://socket.io/)

### APIs
- [ExchangeRate-API](https://www.exchangerate-api.com/)
- [QRCode](https://www.npmjs.com/package/qrcode)

---

## 🎓 Compétences Techniques Utilisées

### Languages
- JavaScript (ES6+)
- HTML5
- CSS3
- JSON

### Concepts
- REST API
- WebSocket
- JWT Authentication
- CRUD Operations
- File Upload
- Email Sending
- PDF Generation
- Real-time Communication
- State Management
- Responsive Design
- Form Validation
- Error Handling
- Async/Await
- Promises
- ES Modules

### Paradigmes
- Functional Programming
- Component-Based Architecture
- MVC Pattern
- Middleware Pattern
- Service Layer Pattern
- Context Pattern
- Custom Hooks Pattern

---

## 📅 Version & Maintenance

- **Version Actuelle**: 1.0.0
- **Node.js**: 18+ (recommandé 20+)
- **React**: 19.2.6
- **Express**: 5.1.0
- **MongoDB**: Compatible 6+

---

*Document généré pour FacturaPro - Application de Gestion de Facturation*  
*Dernière mise à jour: 2026*
