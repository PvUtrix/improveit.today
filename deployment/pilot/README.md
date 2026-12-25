# ImproveIt.Today pilot

This stack serves the web app and API on one origin. Members can register, sign in, place a map pin, submit a report, vote, and follow a link to a report. Reporters can mark their own items resolved and reopen them. Reports and precise locations are visible to other signed-in members. Avoid personal details in reports.

The pilot leaves out photo storage, bots, payments, bidding, the globe, and authority workflows. The backend runs the gateway, accounts, problems, voting, Redis and PostgreSQL 17 with PostGIS. The web container serves the built app through nginx and forwards API requests. There is no development admin account.

## Local use

Install Docker with Compose v2 or later, Node.js 20+, npm and OpenSSL. Start Docker, then run the following from the repository root.

```sh
npm run pilot
npm run pilot:test
```

Open [the local app](http://127.0.0.1:18870) and choose **Sign in → Register**. The smoke test talks only to the local address, creates two test accounts, checks report permissions, voting, resolution and disabled routes, then removes its report and logs out. The test accounts remain in the local database. Avoid running the test repeatedly in a short time because login and registration share a rate limit.

- Run `npm run pilot` again after changing code. Use `npm run pilot:stop` to stop the containers without removing data.
- Run `sh scripts/pilot.sh ps` or `sh scripts/pilot.sh logs --tail=50 web-app api-gateway` for diagnostics.
- Keep the generated, Git-ignored `.env.pilot.local` with the database volume. PostgreSQL sets the passwords and loads the schema only at first initialization.
- Run `npm ci`, `npm run lint` and `npm run build` to check the entire monorepo. For quick UI edits, run `VITE_PILOT=true API_GATEWAY_URL=http://127.0.0.1:18870 npm run dev -w @improveit/web-app` while the pilot is running.

## Deploy on Coolify

1. Create a Docker Compose application using the public Git repository `PvUtrix/improveit.today`, branch `deploy/coolify-production`, base directory `/` and file `/docker-compose.pilot.yml`. The PostGIS image targets Linux amd64. Leave the local override out of production.
2. Set four distinct runtime secrets in the application environment. Generate a fresh 32-byte hex value for each in a password manager. Keep the values out of Git, build arguments and logs.

   | Variable | Purpose |
   | --- | --- |
   | `POSTGRES_PASSWORD` | Database bootstrap administrator |
   | `APP_DB_PASSWORD` | Restricted database login for Node services |
   | `REDIS_PASSWORD` | Gateway rate limit storage |
   | `JWT_SECRET` | Access token signing and verification |

3. Assign `https://improveit.today` to **web-app** on port 80. Keep every other service private. Leave host port mappings empty. The default `CORS_ORIGIN` is the site origin. The default `TRUST_PROXY_HOPS=2` assumes only Traefik and nginx sit between users and the gateway. Recheck this count if the proxy chain changes.
4. Deploy and wait for all seven services to become healthy. Confirm that HTTPS has a valid certificate, the homepage and `/map` load, `/api/health` returns JSON, `/api/problems` returns 401 without a session, and `/metrics` returns 404. Register and verify a report, a vote and a status change before inviting members.
5. Preserve the PostgreSQL volume and secrets across releases. Schedule off-host backups and test a restore before relying on real reports. For a code rollback, deploy the preceding working Git revision against the same volume. Review any schema changes first. Replacing an environment value alone does not change an existing database password.

The keyless map uses [OpenStreetMap tiles](https://operations.osmfoundation.org/policies/tiles/). Keep attribution visible and arrange dedicated tile hosting for higher traffic. `VITE_TILE_URL` can point to a compatible tile template at build time. The pilot does not send notifications or collect money.
