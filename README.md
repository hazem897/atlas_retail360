# Atlas Retail 360

## Architecture

```text
Navigateur / Next.js (port 3000)
        │ appels HTTPS avec cookie de session
        ▼
API Express (port 5000, préfixe /api)
        │ requêtes SQL
        ▼
PostgreSQL (port 5432)
```

Le frontend ne contient plus de routes métier ni d'identifiants PostgreSQL. L'API Express gère l'authentification, les profils, les fichiers d'avatar et les données du site. Seul le backend possède `DATABASE_URL`, les clés JWT et la configuration SMTP.

## Préparation

1. Créez la base PostgreSQL `Altas_Retail`, puis exécutez `base de donne/schema.sql` et, si nécessaire, `base de donne/seed_data.sql`.
2. Copiez `backend/.env.example` vers `backend/.env` et renseignez les secrets, l'URL PostgreSQL et les paramètres SMTP. Ne mettez pas ces secrets dans le frontend.
3. Configurez `frontend/.env` à partir de `frontend/.env.example`. `NEXT_PUBLIC_API_URL` et `API_INTERNAL_URL` doivent pointer vers l'API backend.
4. Installez les dépendances dans `backend` et `frontend` avec `pnpm install`.
5. Pour le module Data Quality, installez les dépendances Python avec `python -m pip install -r backend/python/requirements.txt`. Définissez `DATA_QUALITY_PYTHON` dans `backend/.env` si Python n’est pas accessible sous le nom `python`.

## Data Quality & File Validation

Le module, réservé aux super administrateurs, analyse les données réellement importées avec Pandas. Les fichiers CSV, XLSX et XLS sont conservés dans `backend/private_uploads/data_quality`, hors du répertoire servi publiquement. La limite d’import est de 50 Mo, avec une analyse jusqu’à 1 000 000 de lignes et 250 colonnes. Pour les classeurs Excel, la première feuille est analysée.

Les originaux ne sont jamais modifiés et les enregistrements importés ne sont jamais ajoutés à la base métier. Les corrections doivent être sélectionnées explicitement avant l’export d’une copie CSV ou XLSX. Le rapport téléchargeable est au format JSON.

Le code est séparé par responsabilité : `frontend/src/app/(pages)/data-quality` expose la route, `frontend/src/views/data-quality` contient l’interface, `backend/src/routes/data-quality.ts` gère les requêtes HTTP, `backend/src/services/data-quality.ts` l’accès aux fichiers privés et au worker, et `backend/python` le traitement Pandas et ses tests.

## Démarrage local

Lancez `lancer_application.bat` : il démarre PostgreSQL, l'API Express, vérifie `/api/health`, puis démarre Next.js. Les serveurs restent dans leurs fenêtres respectives.

Démarrage manuel possible :

```powershell
cd backend
pnpm run dev
```

Dans une autre fenêtre :

```powershell
cd frontend
pnpm run dev
```

Interface : <http://localhost:3000> · API : <http://localhost:5000/api>

Les comptes administrateur sont initialisés avec `pnpm run seed` depuis `backend`. Les mots de passe doivent être fournis via `ADMIN_HAZEM_PASSWORD` et `ADMIN_MAHA_PASSWORD` dans `backend/.env`.
