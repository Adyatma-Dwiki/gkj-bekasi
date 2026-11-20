# How to run GKJ Bekasi locally

The site has two processes. `apps/web` is the Next.js site. `apps/api` (NestJS) stores renungan, jadwal, and jemaat data.

The API uses PostgreSQL. Keep the same `POSTGRES_*` values in the root `.env` and in `apps/api/.env`. Docker Compose points the API container at the `postgres` service hostname; local `npm run dev` uses `localhost`.

Copy the examples once:

```bash
cp .env.example .env
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
```

## Local development (`npm run dev`)

```bash
npm install
npm run docker:db          # Postgres only, on localhost:5432
npm run db:siap            # migrate + seed
npm run dev
```

Open http://127.0.0.1:3000. The API listens on port 4000.

Do not also run the Compose `api` or `web` services while `npm run dev` is up — they bind the same ports (4000 / conflict with local habits) and use different `API_URL` values.

## Docker (full stack)

```bash
docker compose up -d --build
```

| Surface | URL |
| --- | --- |
| Web (Next production build) | http://127.0.0.1:8080 |
| API | http://127.0.0.1:4000 |
| Caddy (HTTPS name) | see `Caddyfile` |

Inside the web container, `API_URL=http://api:4000`. That is intentional: server components and `/layanan/*` proxy talk to the API over the Compose network. Browser calls stay on the same origin (`/layanan/...`).

Postgres credentials in the root `.env` must match the existing `postgres_data` volume. Compose only applies `POSTGRES_USER` / `POSTGRES_PASSWORD` / `POSTGRES_DB` on **first** volume init. If auth fails with `P1000`, either align `.env` to the volume or recreate the volume (`docker compose down -v` — destroys data).

For HTTPS behind Caddy, set `COOKIE_SECURE=1` in the root `.env` so login cookies are marked `Secure`.

## Why local and Docker feel different

| | `npm run dev` | Compose |
| --- | --- | --- |
| Web | Next dev server, port 3000 | Production standalone build, port 8080 |
| API host from web | `http://127.0.0.1:4000` | `http://api:4000` |
| Hot reload | yes | rebuild image |
| DB host | `localhost` | `postgres` |

Same schema and seed; different process model and hostnames.

## Tests

`npm test` checks the date, schedule, and family-visibility rules.

## Local accounts

Change the staff passwords before the congregation uses the site.

| Who | Sign-in | Password |
| --- | --- | --- |
| Admin | admin@gkjbekasi.or.id | GantiSegera-2026 |
| Editor | editor@gkjbekasi.or.id | GantiSegera-2026 |

A member signs in with their member number and birth date as `DDMMYY`. The API stores that six-digit value as a scrypt hash with a random salt. The date is not listed here, and it is not returned to another member. An unknown member number cannot sign in until an admin records the full birth date at `/admin/jemaat`.

## NestJS vs Next-only

The current split (Next UI + Nest API + `/layanan` proxy) is intentional for now. Folding everything into Next.js Route Handlers is feasible (~1.5k lines of Nest controllers/services, Prisma already shared conceptually) but is a separate migration, not required to keep Docker and local in sync. Track that as its own change if desired.
