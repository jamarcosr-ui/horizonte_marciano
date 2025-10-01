# Backend fixes & setup

## What I changed
1. **package.json**
   - Added scripts:
     - `start`: `node index.js`
     - `dev`: `nodemon index.js` (install nodemon if you want: `npm i -D nodemon`)
   - Removed the local dependency `"horizonte-marciano": "file:.."` which could break installs.

2. **Environment variables**
   - Your code expects `DB_NAME` but your `.env` used `DB_DATABASE`. Standardized on **DB_NAME**.
   - Added `.env.example` to show the required variables.

## Required .env (copy from .env.example)
```
DB_HOST=...
DB_USER=...
DB_PASSWORD=...
DB_NAME=...
DB_PORT=...
JWT_SECRET=...
ADMIN_USERNAME=...
ADMIN_PASSWORD_HASH=...
CORS_ORIGINS=http://localhost:5173
```

> To generate `ADMIN_PASSWORD_HASH`:
```
node -e "console.log(require('bcryptjs').hashSync(process.argv[1], 10))" yourPasswordHere
```

> To generate a strong `JWT_SECRET`:
```
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

## Supabase connectivity
- Supabase **requires SSL**. Your code already sets:
  ```js
  ssl: { rejectUnauthorized: false }
  ```
  That is OK for Supabase.

- Make sure your project's IP is allowed in **Settings → Database → Network restrictions** (allowlist).

## Start the backend
```
cd backend
npm i
npm run start
```
It listens on **http://localhost:3001** (or set `PORT` if you add that).

## CORS in production
Replace `app.use(cors())` with a whitelist using `CORS_ORIGINS` if needed.
