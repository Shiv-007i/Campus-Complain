# CampusFix: Smart Campus Complaint System

A full-stack web app where students report campus problems (a broken light, a leaking tap, no Wi-Fi) and follow them until they are fixed.

- **Experiment 10:** Upload MongoDB + Express Project to GitHub
- **Submitted by:** Shivendra Kumar Srivastava, Roll No. 2500321540175

## Objectives

- Let students report an issue with a photo and an exact room.
- Give every issue a deadline and one responsible person.
- Let coordinators verify, staff repair, and the admin see the whole campus.
- Store all data in MongoDB and serve it through an Express REST API.

## Technologies used

| Part | Technology |
|---|---|
| Frontend | React, Vite, Tailwind CSS, TanStack Query |
| Backend | Node.js, Express 5 |
| Database | MongoDB 8, through Prisma |
| Security | bcrypt, JWT in an httpOnly cookie, Helmet, rate limiting, Zod validation |
| Tests | Vitest, Supertest |

## Folder structure

```
client/               React frontend
  src/pages/          one file per screen
  src/domain/         business rules shared with the server
server/               Express backend
  prisma/schema.prisma  MongoDB collections
  src/index.js        starts the server
  src/app.js          Express app and middleware
  src/db.js           MongoDB connection
  src/routes/         API routes
docs/                 full specification and guides
docker-compose.yml    local MongoDB
```

## Installation

You need Node.js 22.15 or newer, and Docker Desktop.

```bash
git clone -b mongodb https://github.com/Shiv-007i/Campus-Complain.git
cd Campus-Complain
docker compose up -d --wait

cd server
npm install
cp .env.example .env
```

Open `server/.env` and set `JWT_SECRET` to a random text of at least 32 characters. Then create the collections and load the demo data:

```bash
npm run db:push
npm run db:seed
```

## Run the project

```bash
# Terminal 1, in server/   -> http://localhost:4000/api
npm start

# Terminal 2, in client/   -> http://localhost:5173
npm install
cp .env.example .env
npm run dev
```

The login page lists demo accounts for a student, a coordinator, a staff member and the admin.

## Main API routes

| Method | Route | Purpose |
|---|---|---|
| POST | `/api/auth/login` | Sign in |
| GET | `/api/issues` | List and search issues |
| POST | `/api/issues` | Report an issue |
| PATCH | `/api/issues/:id` | Edit a report |
| POST | `/api/issues/:id/transitions` | Verify, assign, resolve or close |
| DELETE | `/api/admin/rooms/:id` | Remove an unused room |

## Tests

Run `npm test` in `server/` (needs the MongoDB container) and in `client/`.

## More

The full specification is in [docs/SPEC.md](docs/SPEC.md). Code comments that mention "README §" refer to its sections. The `master` branch holds the earlier PostgreSQL version.
