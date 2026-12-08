# TP Desarrollo - Sweet Medical

Trabajo práctico de Desarrollo de Software (UTN FRBA, 2026 1C, grupo 04): sistema de turnos médicos con backend y frontend en un mismo repositorio.

## Estructura del proyecto

- `2026-1c-backend-mn-grupo-04/` → backend Node.js + Express + MongoDB (Mongoose)
- `2026-1c-frontend-mn-grupo-04/sweet_medical/` → frontend React
- `planes de implementacion/` → planes y resúmenes de implementación de las pantallas de Médico y Paciente
- `CAMBIOS_IMPLEMENTADOS.md` y `GUIA_RAPIDA_REFERENCIA.md` → documentación de la conexión frontend-backend

## Requisitos

- Node.js 20 o superior y npm
- MongoDB accesible para el backend (el proyecto usa MongoDB Atlas)

## Instalación

Desde la raíz del proyecto:

```bash
npm install
cd 2026-1c-backend-mn-grupo-04
npm install
cd ../2026-1c-frontend-mn-grupo-04/sweet_medical
npm install
```

## Variables de entorno

Los archivos `.env` no se suben a GitHub (están en el `.gitignore`). Hay que crearlos a mano en cada copia nueva del repositorio.

### Backend

Archivo: `2026-1c-backend-mn-grupo-04/.env`

```env
MONGODB_URI=<cadena de conexión de MongoDB Atlas>
MONGODB_DB_NAME=<nombre de la base>
PORT=3000
HOST=localhost
JWT_SECRET=<clave para firmar los tokens>
JWT_EXPIRES_IN=2h
```

### Frontend

Archivo: `2026-1c-frontend-mn-grupo-04/sweet_medical/.env`

```env
REACT_APP_API_URL=http://localhost:3000
PORT=3001
```

## Levantar ambos con un solo comando

Desde la raíz del proyecto:

```bash
npm run dev
```

Ese comando levanta:

- Backend en `http://localhost:3000` (documentación Swagger en `http://localhost:3000/docs`)
- Frontend en `http://localhost:3001`

## Levantar cada uno por separado

```bash
npm run dev:backend
npm run dev:frontend
```

O desde cada carpeta:

```bash
cd 2026-1c-backend-mn-grupo-04
npm start
```

```bash
cd 2026-1c-frontend-mn-grupo-04/sweet_medical
npm start
```

## Tests

Backend (Jest, en `tests/unitarios` y `tests/integracion`):

```bash
cd 2026-1c-backend-mn-grupo-04
npm test
```

Frontend, tests end-to-end con Cypress (requiere el frontend levantado):

```bash
cd 2026-1c-frontend-mn-grupo-04/sweet_medical
npx cypress open
```

## Docker

Cada carpeta tiene su `Dockerfile` y su `docker-compose.yml`.

- Backend: desde `2026-1c-backend-mn-grupo-04`, `docker compose up --build` (toma las variables del `.env` de esa carpeta). Queda en `http://localhost:3000`.
- Frontend: desde `2026-1c-frontend-mn-grupo-04`, `docker compose up --build`. Queda en `http://localhost:8080` y apunta al backend en `http://localhost:3000`.

El backend permite por CORS el frontend publicado en Railway (`https://2026-1c-frontend-mn-grupo-04-production.up.railway.app`).

## Ramas

- `main` → versión final del trabajo.
- `backend/*` y `frontend/*` → ramas originales de los repositorios del grupo (`ddsw-mn/2026-1c-backend-mn-grupo-04` y `ddsw-mn/2026-1c-frontend-mn-grupo-04`), conservadas como referencia.
- `stashes/backend/*` y `stashes/frontend/*` → cambios locales guardados con `git stash` que nunca se subieron, conservados como ramas (nombre: fecha, hora y autor).
