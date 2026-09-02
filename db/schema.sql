-- Midnight Hour Content Generator — database schema (Neon Postgres)
-- Run this once in the Neon SQL editor (or `psql "$DATABASE_URL" -f db/schema.sql`).
--
-- Access is tied to the customer's EMAIL, not to a browser cookie. A grant is
-- written on successful Stripe payment (by the webhook, and by the unlock
-- redirect as a fast path) and checked server-side on every protected request.

-- One row per paying customer. `expires_at` is epoch milliseconds so the JS
-- side can compare against Date.now() with no timezone ambiguity.
create table if not exists access_grants (
  email       text primary key,
  expires_at  bigint      not null,
  updated_at  timestamptz not null default now()
);

-- Short-lived 6-digit login codes for signing in on a new device. One active
-- code per email (a new request overwrites the previous one). Only a hash of
-- the code is stored, never the code itself.
create table if not exists login_codes (
  email       text primary key,
  code_hash   text        not null,
  expires_at  bigint      not null,   -- epoch ms
  attempts    integer     not null default 0,
  created_at  timestamptz not null default now()
);
