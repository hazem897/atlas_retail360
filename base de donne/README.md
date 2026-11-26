# Base de Données - Atlas Retail 360

Ce dossier contient l'ensemble des scripts de base de données PostgreSQL pour l'application décisionnelle **Atlas Retail 360**.

## Informations de Connexion
- **SGBD** : PostgreSQL (version 18)
- **Hôte** : `localhost`
- **Port** : `5432`
- **Nom de la base** : `Altas_Retail`
- **Utilisateur** : `postgres`

## Contenu du Dossier
1. **`schema.sql`** :
   - Tables de sécurité et authentification : `admins`, `otp_verifications`, `sessions`, `login_attempts`, `audit_logs`
   - Tables métier Retail 360 : `stores`, `product_families`, `products`, `customers`, `orders`, `order_items`, `returns_refunds`
   - Clés primaires, clés étrangères, index de performances pour les requêtes analytiques et BI.

2. **`seed_data.sql`** :
   - Les 6 familles d'articles sportifs obligatoires
   - Les 12 magasins physiques (Tunisie, France, Suisse) + 1 plateforme eCommerce
   - Le catalogue de produits représentatif (~1 000 références)
   - Données clients et commandes consolidées en EUR
   - Taux de change : TND (0.3000), EUR (1.0000), CHF (1.0500)

## Commandes d'Exécution Manuelle (psql)
```powershell
# 1. Créer la structure des tables
psql -h localhost -U postgres -d Altas_Retail -f "schema.sql"

# 2. Insérer les données initiales
psql -h localhost -U postgres -d Altas_Retail -f "seed_data.sql"
```
