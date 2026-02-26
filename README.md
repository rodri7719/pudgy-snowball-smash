# 🐧 Pudgy Snowball Smash — Deploy Guide

## Estructura del proyecto

```
pudgy-game/
├── src/
│   ├── App.jsx          # React app + AGW wallet
│   └── main.jsx         # Entry point
├── api/
│   └── mint.js          # Serverless function (minteo SNOW, private key segura)
├── game7.html           # El juego en sí
├── index.html           # Entry HTML del Vite app
├── vite.config.mts
├── vercel.json
└── package.json
```

---

## PASO 1 — Subir a GitHub

1. Crear repo nuevo en https://github.com/new
   - Nombre: `pudgy-snowball-smash` (o el que quieras)
   - Privado o público, como prefieras

2. En tu terminal, desde la carpeta del proyecto:
```bash
git init
git add .
git commit -m "🐧 Initial commit — Pudgy Snowball Smash"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/pudgy-snowball-smash.git
git push -u origin main
```

---

## PASO 2 — Crear cuenta en Vercel

1. Ir a https://vercel.com
2. Hacer click en **"Sign Up"**
3. Elegir **"Continue with GitHub"** — esto linkea tu cuenta directamente

---

## PASO 3 — Importar el proyecto en Vercel

1. En el dashboard de Vercel, click en **"Add New > Project"**
2. Buscar tu repo `pudgy-snowball-smash` y click en **"Import"**
3. Vercel detecta Vite automáticamente
4. **NO tocar** los settings de build, están bien así
5. Click **"Deploy"** — pero primero ve al PASO 4 ↓

---

## PASO 4 — Variables de entorno (⚠️ CRÍTICO)

Antes de deployar, configurar las variables de entorno:

En Vercel > tu proyecto > **Settings > Environment Variables**:

| Variable | Valor | Environments |
|----------|-------|-------------|
| `MINTER_PRIVATE_KEY` | `0x...tu private key...` | Production, Preview |
| `ALCHEMY_API_KEY` | `tu-api-key-de-alchemy` | Production, Preview |

### Cómo obtener la API Key de Alchemy (gratis):
1. Ir a https://alchemy.com
2. Crear cuenta gratis
3. Click en **"Create App"**
4. Chain: **Abstract** / Network: **Abstract Mainnet**
5. Copiar la **API Key** (no la URL completa, solo la key)

---

## PASO 5 — Deploy

1. Volver a Vercel y hacer click en **"Deploy"**
2. Esperar ~2 minutos
3. Tu juego va a estar en: `https://pudgy-snowball-smash.vercel.app`

Cada vez que hagas `git push`, Vercel re-deploya automáticamente ✨

---

## Desarrollo local

```bash
npm install
cp .env.example .env.local
# Editar .env.local con tus keys

npm run dev
# → http://localhost:5173
```

---

## ⚠️ Seguridad

- La `MINTER_PRIVATE_KEY` **NUNCA** va en el código fuente
- Solo vive en las variables de entorno de Vercel
- El frontend no tiene acceso a ella — solo el serverless `/api/mint`
- El `.env.local` está en `.gitignore` y nunca se sube a GitHub
