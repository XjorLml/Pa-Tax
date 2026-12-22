#!/usr/bin/env bash
# Deploys one commit of main on the VM: the release steps of docs/RELEASE.md (ADR 014).
# GitHub's key can run only this script (its line in ~/.ssh/authorized_keys names it), and sends the commit as the SSH
# command. By hand, on the VM: deploy/oci/deploy.sh <full commit id>
# GitHub shows this output to others, so it prints the steps only. The details are in ~/taxbuddy-deploy.log.
set -euo pipefail

main() {
  local commit=${SSH_ORIGINAL_COMMAND:-${1:-}}
  step="Starting" # global: the trap runs after this function's own variables are gone
  exec 3>&1 >> "$HOME/taxbuddy-deploy.log" 2>&1
  trap '[ $? = 0 ] || echo "Failed: $step. Details: ~/taxbuddy-deploy.log on the server." >&3' EXIT
  say() { step=$1; echo "$1" >&3; echo "== $(date -Is) $1"; }

  say "Checking the commit"
  [[ $commit =~ ^[0-9a-f]{40}$ ]]
  cd "$(dirname "$(readlink -f "$0")")"
  exec 9> "$HOME/.taxbuddy-deploy.lock"
  flock -n 9
  git fetch origin main
  git merge-base --is-ancestor "$commit" origin/main # only commits that are on main
  git checkout -B main "$commit"                     # refuses if a tracked file was edited on the VM

  say "Applying database changes"
  docker compose --profile migrate run --rm --build -T migrate < /dev/null

  say "Building and starting ${commit:0:7}"
  VERSION=$(git rev-parse --short HEAD) docker compose up -d --build < /dev/null
  say "Started ${commit:0:7}"

  # The site already runs the new build, so a failed cleanup is only logged; each build then starts from scratch.
  docker builder prune -af < /dev/null || echo "Build cache not cleared"
}

main "$@"; exit # on one line: the checkout may replace this file while it runs
