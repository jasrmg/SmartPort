#!/usr/bin/env bash
# Bring up the pipeline stack, run the public Playwright file, then tear it down.
set -euo pipefail

if [ -z "${IMAGE:-}" ]; then
  echo "IMAGE is required" >&2
  exit 1
fi

cd "$(dirname "$0")/.."
compose=(docker compose -f docker-compose.pipeline.yml -p smartport-pipeline)

cleanup() {
  "${compose[@]}" down -v
}
trap cleanup EXIT

"${compose[@]}" up -d

ready=0
for _ in $(seq 1 90); do
  if curl -fsS http://127.0.0.1:8000/health/ >/dev/null 2>&1; then
    ready=1
    break
  fi
  sleep 2
done

if [ "$ready" -ne 1 ]; then
  echo "web did not become healthy" >&2
  "${compose[@]}" logs
  exit 1
fi

npm ci
if [ "$(uname -s)" = "Linux" ]; then
  npx playwright install --with-deps chromium
else
  npx playwright install chromium
fi
npx playwright test tests/public.spec.js
