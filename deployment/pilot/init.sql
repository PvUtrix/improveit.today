-- Run once, on an empty database. Application services never get the
-- bootstrap superuser's credentials. Postgres 17 grants MAINTAIN on views.
\getenv app_password APP_DB_PASSWORD
BEGIN;
CREATE ROLE improveit LOGIN PASSWORD :'app_password';
\i /opt/improveit/schema.sql
GRANT USAGE ON SCHEMA public TO improveit;
GRANT SELECT, INSERT, UPDATE, DELETE ON users, user_profiles, user_reputation,
  sessions, problems, problem_history, problem_media, votes TO improveit;
GRANT SELECT ON authorities, jurisdictions TO improveit;
GRANT SELECT, MAINTAIN ON vote_aggregates TO improveit;
COMMIT;
