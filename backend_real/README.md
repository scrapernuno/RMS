# booking-scraper-metabase

Skeleton project to scrape Booking.com prices for **Quinta Penha de França** and competitors,
store results in Postgres and visualize in **Metabase** (BI). Includes an optional Streamlit export app.

## Contents
- `scraper/` - Playwright-based scraper (skeleton).
- `api/` - FastAPI skeleton for export/compare.
- `dashboard/` - Optional Streamlit app for exports/custom views.
- `infra/docker-compose.yml` - Local/dev compose (Postgres + Metabase + scraper + api + streamlit).
- `sql/schema.sql` - DB schema and indexes.
- `metabase/questions.sql` - Pre-coded SQL queries to create as Metabase Questions.
- `.github/workflows/ci-cd.yml` - CI skeleton to build/push images.
- `droplet-setup.sh` - Bootstrap script for a DigitalOcean Droplet.

## How to use (quick)
1. Edit `infra/.env` (create one) with `POSTGRES_PASSWORD`, `DB_USER` and other secrets.
2. `docker-compose up -d` from `infra/` to start Postgres and Metabase (and optional services).
3. Configure Metabase:
   - In Metabase -> Admin -> Databases -> Add Postgres using the Postgres service details.
   - Create Questions using the SQL from `metabase/questions.sql`.
4. Update `scraper/hotels.yml` with the Booking.com URLs and checkin/check-out dates you want to scan.
5. Configure cron to run the scraper container daily (example in README).

This skeleton is ready-to-adapt. See each folder for notes.
