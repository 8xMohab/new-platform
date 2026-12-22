
#!/usr/bin/env bash
set -Eeuo pipefail

# Deployment configuration
REMOTE="deploy@104.207.87.87"
REMOTE_APP_DIR="/home/deploy/apps/new-platform"
REMOTE_REPO_DIR="/home/deploy/new-platform"
RELEASES_DIR="${REMOTE_APP_DIR}/releases"

# Resolve project root regardless of where the script is called from
PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$PROJECT_ROOT"

# Check local requirements
for cmd in git pnpm ssh rsync; do
  if ! command -v "$cmd" >/dev/null 2>&1; then
    echo "ERROR: Required command '$cmd' is not installed."
    exit 1
  fi
done

# Keep the local deployment source in sync before building
echo "==> Pulling latest changes locally..."
git pull --ff-only

# Unique release identifier (computed after git pull)
TIMESTAMP="$(date +%Y%m%d-%H%M%S)"
GIT_HASH="$(git rev-parse --short HEAD 2>/dev/null || echo 'nogit')"
RELEASE_ID="${TIMESTAMP}-${GIT_HASH}"
REMOTE_RELEASE="${RELEASES_DIR}/${RELEASE_ID}"

echo "========================================"
echo "  New Platform — Staging Deployment"
echo "========================================"
echo "Project:  $PROJECT_ROOT"
echo "Target:   $REMOTE"
echo "Repo:     $REMOTE_REPO_DIR"
echo "Release:  $RELEASE_ID"
echo

# Sync the remote repository, regenerate any pending migration files, and
# apply migrations to the staging database before shipping the build artifact.
echo "==> Syncing repository and database on VPS..."
ssh "$REMOTE" "
  set -Eeuo pipefail
  cd '${REMOTE_REPO_DIR}'
  git pull --ff-only
  pnpm install --frozen-lockfile
  pnpm db:generate
  pnpm db:migrate
"
echo "==> Repository and database synchronized."

# Build locally
echo
echo "==> Building production artifact locally..."
pnpm build

# Validate build output
if [[ ! -f ".output/server/index.mjs" ]]; then
  echo "ERROR: Nuxt production entrypoint not found."
  exit 1
fi

echo
echo "==> Build completed."
du -sh .output

# Verify SSH connectivity
echo
echo "==> Checking VPS connection..."
ssh "$REMOTE" "mkdir -p '${REMOTE_RELEASE}' '${RELEASES_DIR}'"

# Upload only the standalone Nuxt output
echo
echo "==> Uploading release..."
rsync -az --delete \
  --human-readable \
  --info=progress2 \
  .output/ \
  "${REMOTE}:${REMOTE_RELEASE}/"

# Verify uploaded entrypoint
echo
echo "==> Verifying uploaded release..."
ssh "$REMOTE" "
  test -f '${REMOTE_RELEASE}/server/index.mjs' &&
  echo 'Release files verified successfully.'
"

# Atomically update the current release pointer
echo
echo "==> Activating release pointer..."
ssh "$REMOTE" "
  ln -s '${REMOTE_RELEASE}' '${REMOTE_APP_DIR}/current.new' &&
  mv -Tf '${REMOTE_APP_DIR}/current.new' '${REMOTE_APP_DIR}/current'
"

# Restart the Nuxt server so the new release is served
echo
echo "==> Restarting the application service..."
ssh "$REMOTE" "sudo systemctl restart new-platform"

# Confirm the service came back up
echo
echo "==> Verifying service status..."
ssh "$REMOTE" "
  systemctl is-active --quiet new-platform &&
  echo 'Service new-platform is active.'
"

echo
echo "========================================"
echo "  Deployment completed!"
echo "========================================"
echo "Release: ${RELEASE_ID}"
echo "Repo:    ${REMOTE_REPO_DIR}"
echo "Remote:  ${REMOTE_RELEASE}"
echo "Current: ${REMOTE_APP_DIR}/current"
echo "Service: new-platform (restarted)"
