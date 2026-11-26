# ATLAS RETAIL 360 - ARCHITECTURE 3 TIERS (MASTER BI)

Ce projet est strictement organisé en 3 dossiers indépendants :

```
C:\projet altas retail\
├── backend\          --> Serveur API REST (Express, Node.js, JWT, 2FA OTP, Nodemailer)
├── frontend\         --> Application Web Décisionnelle (Next.js App Router, React 19, Tailwind)
└── base de donne\    --> Scripts PostgreSQL (schema.sql, seed_data.sql)
```

---

## 1. `base de donne`
Contient les modèles relationnels et les données de test académiques pour PostgreSQL :
- **`schema.sql`** : tables de sécurité (admins, 2FA, sessions, audit_logs) et tables métier (stores, product_families, products, customers, orders, order_items, returns_refunds).
- **`seed_data.sql`** : données des 12 magasins physiques (Tunisie, France, Suisse) + eCommerce, 6 familles d'articles sportifs, consolidation en EUR.
- Base locale : `Altas_Retail` sur le port `5432`.

---

## 2. `backend` (API REST - Port 5000)
Serveur Express indépendant fournissant les endpoints d'authentification 2FA et décisionnels :
- `/api/auth/login` : Vérification mot de passe & envoi de l'OTP 6 chiffres.
- `/api/auth/verify-otp` : Validation de l'OTP & création de session.
- `/api/analytics/dashboard` : KPIs consolidés (CA, Magasins, Familles de produits, Ventes par pays).
- `/api/stores`, `/api/products`, `/api/admin/audit`.

### Démarrage du Backend :
```powershell
cd "C:\projet altas retail\backend"
npm run dev
```

---

## 3. `frontend` (Next.js - Port 3000)
Application Next.js avec interface moderne aux couleurs de la charte graphique :
- Bleu marine principal : `#12304A`
- Vert turquoise : `#0D9488`
- Orange dynamique : `#F59E0B`
- Pages : `/login`, `/two-steps`, `/dashboard`, `/stores`, `/products`, `/reports`, `/admin`, `/profile`.

### Démarrage du Frontend :
```powershell
cd "C:\projet altas retail\frontend"
npm run dev
# ou avec pnpm :
pnpm dev
```
Accès navigateur : **http://localhost:3000**

---

## 4. Identifiants Administrateurs Initiaux (2FA)
- **Admin 1** : `hazemhazem9089@gmail.com` / `AtlasHazem@2026!`
- **Admin 2** : `mahakhammessi7@gmail.com` / `AtlasMaha@2026!`
