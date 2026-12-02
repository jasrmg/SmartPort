# SmartPort DevOps to-do

Written 2026-11-16. The plan below was revised 2026-12-01.

Goal: SmartPort is one consumer of a reusable GitHub Actions template.
Someone can clone the public app repo and run it locally with Docker.
The pipeline has three stages, build, test, and deploy. Each stage is a
switch. A consumer can build an image and skip test, or build and test
and skip deploy.

## What exists on this branch

- `Dockerfile`: `python:3.12-slim`, gunicorn, WhiteNoise, non-root user.
  `entrypoint.py` waits for MySQL, migrates, then starts the server.
  Dev compose still overrides the command with `runserver`.
- `docker-compose.yml`: local run. `docker-compose.prod.yml`: the image,
  no source bind mount.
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
      `docs/capstone-flow.md`. The pipeline test does not need those users.
      It stays the small public Playwright file.
- [x] The Firebase key is mounted, not copied into the image.
      `docker-compose.prod.yml` mounts `smartport-v2.json` at the path in
      `FIREBASE_ADMIN_KEY`. Dev compose bind-mounts the whole project, which
      includes that file.

## 4. Public local run

- [ ] A run guide, `docs/run-with-docker.md`. Clone, copy `.env.example`,
      `docker compose up --build`, open http://127.0.0.1:8000/health/.
      Login still needs that person's own Firebase project. The guide must
      say which files they create and must not include real secrets.
- [ ] This git history is not the public repo. The old Gothong key is in
      `4701342` and `cdbe5f6`. The public copy is a new repository.

## 5. Pipeline template, then this repo consumes it

The design is `docs/pipeline-template.md`. The template is its own
repository. SmartPort's workflows only call it. Registry is GHCR.

- [ ] Template workflows: `pipeline-validation.yml` (pull request: build,
      test, deploy dev), `pipeline-ci.yml` (main: build, test, deploy qat),
      `pipeline-cd.yml` (manual: deploy a digest to uat or prod, no build).
      `run_test` and `run_deploy` default to on. A consumer can turn either
      off.
- [x] SmartPort callers, pinned to Sirius `b22db76`. `image_name` is
      `smartport`. The test command is `bash scripts/pipeline-test.sh`, which
      starts the built image and runs `tests/public.spec.js`. A pull request
      tests as `dev`. A main build tests as `qat`. `run_deploy` stays false
      until a dev and a QAT host exist. The manual deploy workflow is wired
      and should stay unrun.
- [ ] Tags are calculated from conventional commits since the latest
      `vX.Y.Z` git tag. `fix` bumps the patch, `feat` bumps the minor, and a
      breaking change bumps the major. Image tags look like
      `v0.1.1-pr123-<short-sha>` and `v0.1.1-build123-<short-sha>`.
      CD deploys the image digest, not a moving tag.
- [ ] Never print or commit secrets. Workflow secrets stay in GitHub
      Environments.

## 6. Optional after the switches work

- [ ] Turn deploy on for one host. Do not start a paid trial until the
      build and test switches have run.
- [ ] A short demo of the local Docker run and a pipeline run with the
      switches visible. Portfolio updates come after that.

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
