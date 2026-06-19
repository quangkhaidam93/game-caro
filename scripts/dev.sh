#!/usr/bin/env bash
# Boot the boardgame.io server (:8000) and the Vite dev client (:5173)
# together, with prefixed colored logs and Ctrl+C cleanup.
#
# Usage:
#   ./scripts/dev.sh
#   PORT=8001 CLIENT_PORT=5174 ./scripts/dev.sh
#
# Self-bootstraps nvm so it also works when node/npm are lazy-loaded
# in the user's zsh profile.

set -u
set -o pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

PORT="${PORT:-8000}"
CLIENT_PORT="${CLIENT_PORT:-5173}"

# --- nvm bootstrap (idempotent, safe when nvm absent) -----------------------
if ! command -v npm >/dev/null 2>&1; then
  for nvm_sh in \
    "$HOME/.nvm/nvm.sh" \
    "/opt/homebrew/opt/nvm/nvm.sh" \
    "/usr/local/opt/nvm/nvm.sh"; do
    # shellcheck disable=SC1090
    [ -s "$nvm_sh" ] && . "$nvm_sh" && break
  done
fi
if ! command -v npm >/dev/null 2>&1; then
  echo "✗ npm not found. Install Node (e.g. via nvm) and retry." >&2
  exit 1
fi

# --- pretty log prefixes ----------------------------------------------------
if [ -t 1 ] && [ "${NO_COLOR:-}" = "" ]; then
  BLUE=$'\033[34m'; GREEN=$'\033[32m'; DIM=$'\033[2m'; RST=$'\033[0m'
else
  BLUE=''; GREEN=''; DIM=''; RST=''
fi
prefix() { sed -u "s/^/${1}/"; }
SERVER_TAG="${BLUE}[server]${RST} "
CLIENT_TAG="${GREEN}[client]${RST} "
DEV_TAG="${DIM}[dev]${RST}    "

# --- launch -----------------------------------------------------------------
trap 'echo; echo "${DEV_TAG}stopping…"; kill 0 2>/dev/null; wait 2>/dev/null; exit 0' INT TERM

# Ports in use? Bail loudly rather than racing with whatever's there.
in_use() { lsof -ti tcp:"$1" >/dev/null 2>&1; }
if in_use "$PORT"; then echo "✗ port $PORT already in use" >&2; exit 1; fi
if in_use "$CLIENT_PORT"; then echo "✗ port $CLIENT_PORT already in use" >&2; exit 1; fi

echo "${DEV_TAG}server  → http://localhost:$PORT"
echo "${DEV_TAG}client  → http://localhost:$CLIENT_PORT"
echo

PORT="$PORT" npx tsx watch server/index.ts 2>&1 | prefix "$SERVER_TAG" &
SERVER_PID=$!

npx vite --port "$CLIENT_PORT" --strictPort 2>&1 | prefix "$CLIENT_TAG" &
CLIENT_PID=$!

# Poll readiness and announce; non-fatal if it takes longer than 30s.
(
  for _ in $(seq 1 60); do
    if curl -sf -o /dev/null "http://localhost:$CLIENT_PORT/" \
      && curl -sf -o /dev/null "http://localhost:$PORT/games"; then
      echo
      echo "${DEV_TAG}✓ both processes ready — open http://localhost:$CLIENT_PORT"
      echo
      exit 0
    fi
    sleep 0.5
  done
) &

# Wait until either child exits, then bring the other down with it.
# bash 3.2 (macOS default) lacks `wait -n`, so poll.
while kill -0 "$SERVER_PID" 2>/dev/null && kill -0 "$CLIENT_PID" 2>/dev/null; do
  sleep 1
done

echo "${DEV_TAG}one process exited — stopping the other…"
kill "$SERVER_PID" "$CLIENT_PID" 2>/dev/null
wait 2>/dev/null
exit 0
