# How to run GKJ Bekasi locally

The site has two processes. `apps/web` is the Next.js site. `apps/api` stores renungan, jadwal, and jemaat data.

The API uses PostgreSQL. `apps/api/.env` sets `DATABASE_URL` to `localhost:5432`. Docker Compose points the API container at the `postgres` service instead.

## Start

From the repository root:

```bash
npm install
npm run db:siap
npm run dev
```

Open http://127.0.0.1:3000. The API listens on port 4000.

Docker, without Caddy:

```bash
docker compose up -d postgres api web
```

Open http://127.0.0.1:8080. That command does not start Caddy. `gkjbekasi.org` still answers from `103.112.245.9`, the current PHP host. Point that name here only after this server is the one that should answer it.

`npm test` checks the date, schedule, and family-visibility rules.

## Local accounts

Change the staff passwords before the congregation uses the site.

| Who | Sign-in | Password |
| --- | --- | --- |
| Admin | admin@gkjbekasi.or.id | GantiSegera-2026 |
| Editor | editor@gkjbekasi.or.id | GantiSegera-2026 |

A member signs in with their member number and birth date as `DDMMYY`. The API stores that six-digit value as a scrypt hash with a random salt. The date is not listed here, and it is not returned to another member. An unknown member number cannot sign in until an admin records the full birth date at `/admin/jemaat`.
