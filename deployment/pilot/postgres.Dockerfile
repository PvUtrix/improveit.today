FROM postgis/postgis:17-3.5
# Keep the base image's PostGIS initializer and run ours after it.
COPY packages/database/schemas/001_initial_schema.sql /opt/improveit/schema.sql
COPY deployment/pilot/init.sql /docker-entrypoint-initdb.d/20-improveit.sql
