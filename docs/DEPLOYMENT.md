# Putting CampusFix online (P5-01)

Everything in the repository is ready. The accounts must be yours, so these steps are for the owner.
All four services have a free plan. Do them in this order.

| Part | Service | Setup file |
|---|---|---|
| Database | MongoDB Atlas | none |
| Photos | Cloudinary | none |
| Server (API) | Render | `render.yaml` |
| Website | Vercel | `client/vercel.json` |

## 1. MongoDB Atlas (database)

1. Sign in at mongodb.com/atlas, create a free cluster and a database user.
2. Under **Network Access**, allow the server to connect.
3. Copy the connection string and add the database name: `mongodb+srv://<user>:<password>@<cluster>/campusfix`.

## 2. Cloudinary (photos)

1. Sign in at cloudinary.com and open **Settings → API Keys**.
2. Copy the `CLOUDINARY_URL` value and fill in the key and secret: `cloudinary://<key>:<secret>@<cloud name>`.

## 3. Render (server)

1. Sign in at render.com with GitHub. Choose **New → Blueprint** and pick this repository.
2. Render reads `render.yaml` and asks for three values:
   - `DATABASE_URL`: from step 1.
   - `CLOUDINARY_URL`: from step 2.
   - `CLIENT_ORIGIN`: your Vercel address. Use `https://campusfix.vercel.app` for now and correct it after step 4.
3. Wait until it is live, then open `https://<your service>.onrender.com/api/health`. It should show `"status":"ok"`.
4. If the address is not `campusfix-api.onrender.com`, change it in `client/vercel.json` and push.

## 4. Vercel (website)

1. Sign in at vercel.com with GitHub. Choose **Add New → Project** and pick this repository.
2. Set **Root Directory** to `client`.
3. Add these environment variables:

   | Name | Value |
   |---|---|
   | `VITE_API_BASE_URL` | `/api` |
   | `VITE_USE_MOCK` | `false` |
   | `VITE_DEMO_MODE` | `true` |
   | `VITE_INSTITUTION_NAME` | `Demo Institute of Technology` |

4. Deploy. If the address differs from the one in step 3, correct `CLIENT_ORIGIN` on Render.

## 5. Fill the database with the demo data (once)

This **deletes everything** in that database and puts the demo data in. Run it on your computer, in `server/`, with the Atlas address:

```powershell
$env:DATABASE_URL = "<the Atlas connection string>"; npm run db:seed
```

Close that terminal afterwards, so later commands go to your local database again.

## Good to know

- The browser only talks to the Vercel address. Vercel passes `/api` on to Render, so the login cookie is first-party and works in Safari too.
- On the free plan Render sleeps after 15 minutes without visitors. The first page then takes up to a minute. Open the site a few minutes before a demo.
- The demo passwords are public in this repository. Change `ADM-001`'s password (account menu → Change password) before sharing the link widely.
- Deadlines in the demo data are relative to the day it was seeded. Run step 5 again on the morning of a demo.
