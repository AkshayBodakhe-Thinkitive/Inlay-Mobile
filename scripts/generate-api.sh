#!/usr/bin/env bash
# Regenerates src/shared/api/generated/ from the backend's OpenAPI schema.
#
# Usage: yarn generate:api [local|dev|<schema URL>|<schema file>]
#   local   http://localhost:8000 (the backend running on this machine)
#   dev     the shared dev backend (a Cloudflare tunnel for now; update DEV_URL when it moves)
#   URL     any backend's schema URL, e.g. https://host/api/schema/
#   file    a schema exported from the backend, e.g. ./api_schema.yaml
set -euo pipefail

DEV_URL="https://national-kernel-tender-marijuana.trycloudflare.com"
target="${1:-dev}"

case "$target" in
  local) schema_url="http://localhost:8000/api/schema/" ;;
  dev) schema_url="$DEV_URL/api/schema/" ;;
  http://* | https://*) schema_url="$target" ;;
  *)
    if [ -f "$target" ]; then
      KUBB_INPUT="$target" npx kubb generate --config kubb.config.ts
      exit 0
    fi
    echo "Unknown target: $target (expected local, dev, a schema URL or a schema file)" >&2
    exit 1
    ;;
esac

schema_file="api_schema.yaml"
trap 'rm -f "$schema_file"' EXIT

# ngrok's free tunnels show a browser warning page unless this header is sent (other hosts ignore it).
curl -fsSL -H "ngrok-skip-browser-warning: 1" "$schema_url" -o "$schema_file"

# kubb.config.ts has output.clean, so src/shared/api/generated is wiped before regenerating.
KUBB_INPUT="$schema_file" npx kubb generate --config kubb.config.ts
