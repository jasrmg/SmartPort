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

- [ ] The old Gothong service-account key is still in git history (`4701342`,
      `cdbe5f6`), including `main`. The Firebase project for that key was
      deleted, so the key cannot sign in anymore. A public copy still needs a
      new repository with no history. Do not publish this repo.
- [x] `smartport-v2.json` is not in git history. It is only on disk and ignored.
- [x] `SECRET_KEY` in `.env` is no longer the placeholder. The Gmail app
      password is only in `.env`, which is gitignored.
- [x] `.gitignore` ignores `firebase_service_account.json`,
      `gothongb-service-account.json`, `smartport_service_account.json`,
      `smartport-v2.json`, and `firebase_config.js`. `.dockerignore` matches.
- [x] `.env.example` lists the variable names with empty secrets.
- [x] `settings.py` no longer falls back to a database password.

## 2. Production-ready image

- [x] Add `gunicorn` and `whitenoise` to the requirements, run `collectstatic`,
      and start with gunicorn instead of `runserver`. Dev compose still
      overrides the command with `runserver`.
- [x] Run as a non-root user (`appuser`, uid 1000)
- [x] `DEBUG` off unless the env var is the string `True`. The prod compose
      file forces `DEBUG=False` even when `.env` says otherwise.
- [x] Separate dev and prod compose files. `docker-compose.yml` bind-mounts
      the source. `docker-compose.prod.yml` does not.
- [x] The database healthcheck reads `MYSQL_ROOT_PASSWORD` instead of a
      literal. The password still comes from `DB_PASSWORD` in `.env`.
- [x] The prod compose file does not publish MySQL. The dev file still
      publishes `3306` so a host client can reach the database.
- [x] `requirements.txt` is UTF-8.
- [x] `GET /health/` checks the database. The image has a `HEALTHCHECK`
      against that path. A fresh database with no tables stays unhealthy
      until migrations run (section 3).

## 3. Make it start by itself

- [x] `entrypoint.py` waits for MySQL, runs `migrate`, then starts whatever
      command the image or compose file passed. Dev compose still passes
      `runserver`. The image command is gunicorn.
- [ ] Demo data for every e2e role. `load_ports` and
      `seed_vessels_and_voyages` are idempotent: 10 ports, vessels `Vessel 1`
      to `Vessel 10`, and voyages `VOY-1000` to `VOY-1007`. Still missing a
      repeatable way to create one shipper, one customs user, and one
      employee. `create_admin` is interactive and only creates the admin.
      The product flow those accounts have to walk is in
      `docs/capstone-flow.md`. Seed and Playwright edge cases should follow
      that file, not be invented ahead of it.
- [x] The Firebase key is mounted, not copied into the image.
      `docker-compose.prod.yml` mounts `smartport-v2.json` at the path in
      `FIREBASE_ADMIN_KEY`. Dev compose bind-mounts the whole project, which
      includes that file.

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
  The running app uses `smartport-v2.json`. The old Gothong key is still in
  commits `4701342` and `cdbe5f6`.
- Product flow: `docs/capstone-flow.md`.
- Bug, shipper signup. `depmagooo@gmail.com` shows Firebase
  `auth/email-already-in-use`, while that address is not visible in the
  Firebase console the user checked. A different address,
  `alainnnsarmago@gmail.com`, stays on the signup button. Signup calls
  `createUserWithEmailAndPassword` before it writes Firestore or MySQL, so
  a failed attempt can leave an Authentication user with no app profile.
  The profile is written only after the verification modal reports the
  email as verified (`smartportApp/static/global/auth.js`).
- Bug, employee signup redirect. After verification, an employee is sent to
  `/employee-dashboard/`. That route is commented out. The employee app
  lives at `/employee/incident-feed/`.
