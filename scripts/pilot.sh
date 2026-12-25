#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
env_file=.env.pilot.local
if [ ! -e "$env_file" ]; then
    # Persist passwords across restarts of the local database volume.
    (umask 077; set -C
      for key in POSTGRES_PASSWORD APP_DB_PASSWORD REDIS_PASSWORD JWT_SECRET; do
          value=$(openssl rand -hex 32)
          printf '%s=%s\n' "$key" "$value"
      done > "$env_file")
fi

exec docker compose -p improveit-pilot --env-file "$env_file" \
    -f docker-compose.pilot.yml -f deployment/pilot/local.yml "$@"
