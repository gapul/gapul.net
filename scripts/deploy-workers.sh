#!/usr/bin/env bash
set -euo pipefail

: "${CLOUDFLARE_API_TOKEN:?Missing Cloudflare deployment token}"
: "${CLOUDFLARE_ACCOUNT_ID:?Missing Cloudflare account ID}"
: "${EXPECTED_SHA:?Missing source commit ID}"
test "$(git rev-parse HEAD)" = "$EXPECTED_SHA"
test "$(git ls-remote https://git.gapul.net/gapul/gapul.net.git refs/heads/main | cut -f1)" = "$EXPECTED_SHA"

cf() { corepack pnpm exec cf "$@"; }
deploy_version() {
  local version_id=$1
  local versions
  [[ "$version_id" =~ ^[0-9a-f-]{36}$ ]]
  versions=$(node -p 'JSON.stringify([{version_id:process.argv[1],percentage:100}])' "$version_id")
  cf workers deployments create --worker gapul-net --strategy percentage --versions "$versions"
}

previous=$(cf workers deployments list --worker gapul-net --per-page 1 | node -p '
  const result = JSON.parse(require("node:fs").readFileSync(0, "utf8"));
  const versions = (result.deployments ?? result.result ?? result)[0].versions;
  if (versions.length !== 1 || versions[0].percentage !== 100) {
    throw new Error("Production traffic is split across Worker versions");
  }
  versions[0].version_id
')

deploy_logs=$(mktemp -d)
trap 'rm -rf "$deploy_logs"' EXIT
upload_log="$deploy_logs/upload"
smoke_log="$deploy_logs/smoke"
cf workers versions create --prebuilt --mode production --tag "git-$EXPECTED_SHA" 2>&1 | tee "$upload_log"
version=$(sed -nE 's/.*Worker Version ID: ([0-9a-f-]{36}).*/\1/p' "$upload_log")
test -n "$version"
test "$(git ls-remote https://git.gapul.net/gapul/gapul.net.git refs/heads/main | cut -f1)" = "$EXPECTED_SHA"
deploy_version "$version"

# The public hostname can still serve the previous version just after deployment.
deadline=$((SECONDS + 75))
until node scripts/check-workers.mjs https://gapul.net > "$smoke_log" 2>&1; do
  if (( SECONDS >= deadline )); then
    cat "$smoke_log" >&2
    deploy_version "$previous"
    exit 1
  fi
  sleep 5
done
cat "$smoke_log"
