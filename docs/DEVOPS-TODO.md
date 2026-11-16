# SmartPort DevOps to-do

Written 2026-11-16 from a read-only review of this branch (`feat/containerize`).
Nothing in this list has been run yet. No Docker was available on the machine
that did the review, so "it builds" and "the tests pass" are NOT confirmed.

Goal: use SmartPort as a DevOps proof project. A clean public repo, a container
image built by CI, a deployment made by the pipeline, Grafana dashboards, and a
1 to 2 minute demo video.

## What exists on this branch

- `Dockerfile`: `python:3.12-slim`, installs `requirements.txt`, copies the
  project, runs `python manage.py runserver 0.0.0.0:8000`
- `docker-compose.yml`: `db` (MySQL 8.0, healthcheck, named volume) and `web`
  (built from the Dockerfile, `.env` file, source bind-mounted at `/app`)
- `.dockerignore`
- Database settings and `ALLOWED_HOSTS` read from environment variables
- The two service-account JSON files are removed from the tree
- Playwright end-to-end tests: 22 tests in 4 spec files under `tests/`, config in
  `playwright.config.js`, scenarios in `docs/e2e-scenarios.md`. Logins come from
  `E2E_*` environment variables, and tests skip when they are not set

## 1. Security (do first)

- [ ] Rotate the two Firebase service-account keys in the Firebase / Google Cloud
      console. They are still in git history, on `main` as well as this branch.
- [ ] Also change the Django `SECRET_KEY` and the email password
- [ ] Add the two JSON file names to `.gitignore`. Only
      `firebase_service_account.json` and `smartport-v2.json` are ignored now
- [ ] Add an `.env.example` with the variable names and no values. The settings
      read: `SECRET_KEY`, `DEBUG`, `ALLOWED_HOSTS`, `FIREBASE_ADMIN_KEY`,
      `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, `DB_PORT`, `EMAIL_BACKEND`,
      `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_USE_TLS`, `EMAIL_HOST_USER`,
      `EMAIL_HOST_PASSWORD`
- [ ] Remove the fallback default for `DB_PASSWORD` in `settings.py`
- [ ] Do NOT make this repo public. The credentials are in its history. Create a
      new public repo from a clean copy with no history

## 2. Production-ready image

- [ ] Add `gunicorn` and `whitenoise` to the requirements, run `collectstatic`,
      and start with gunicorn instead of `runserver`
- [ ] Run as a non-root user
- [ ] `DEBUG` off by default in the image
- [ ] Separate dev and prod compose files. The current compose bind-mounts the
      source, which is fine for development only
- [ ] The compose healthcheck contains the database password as a literal. Read
      it from the environment instead
- [ ] Do not publish the MySQL port to the host unless it is needed
- [ ] Re-save `requirements.txt` as UTF-8. It is UTF-16 with CRLF now
- [ ] Add a health endpoint for the app and a `HEALTHCHECK` in the image

## 3. Make it start by itself

- [ ] `CMD` runs no migrations. Add an entrypoint that waits for the database,
      runs `migrate`, then starts the server
- [ ] A seed command for demo data: the e2e tests need at least one vessel and
      two ports (see ADM-04, ADM-05b in `docs/e2e-scenarios.md`), plus one user
      per role
- [ ] Decide how the Firebase key file reaches the container (a mounted secret,
      not baked into the image). The settings take its path from
      `FIREBASE_ADMIN_KEY`

## 4. Prove it works (on a machine with Docker)

- [ ] `docker compose up --build` starts both services
- [ ] The app answers on http://127.0.0.1:8000
- [ ] `npm ci` then `npm run test:e2e` with the `E2E_*` variables set
- [ ] Write down which tests fail and why. Fix or mark them
- [ ] Update this file with the results

## 5. CI (GitHub Actions, no workflow exists yet)

- [ ] Workflow: install, Django checks and tests, build the image
- [ ] Run the Playwright tests against the compose stack in CI
- [ ] Push the image to GHCR on `main`
- [ ] Never print or commit secrets. Use repository secrets

## 6. Deploy, observe, show

- [ ] Deploy with the pipeline, not by hand. Railway was the plan. Check current
      pricing first and do not start the trial until the pipeline works
- [ ] Grafana dashboard for the running app
- [ ] An uptime check with an alert
- [ ] 1 to 2 minute demo video: app, pipeline run, dashboard
- [ ] Only then update the portfolio card, About, chatbot, and resume

## Notes

- Pairing this with the e2e tests gives test automation evidence. Keep the
  claims limited to what has actually been run.
- A public version needs a fresh repo, clean history, and rotated keys first.
