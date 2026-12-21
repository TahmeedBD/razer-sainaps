#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
WIN_NODE="/mnt/c/Program Files/nodejs/node.exe"
SERVER_ENTRY="${SCRIPT_DIR}/packages/server/dist/index.js"

if [[ ! -f "${SERVER_ENTRY}" ]]; then
  echo "Build output missing. Building monorepo..."
  (cd "${SCRIPT_DIR}" && npm run build)
fi

if [[ -x "${WIN_NODE}" ]]; then
  WIN_ENTRY="$(wslpath -w "${SERVER_ENTRY}")"
  exec "${WIN_NODE}" "${WIN_ENTRY}" --app-window "$@" < /dev/null
else
  exec node "${SERVER_ENTRY}" "$@"
fi
