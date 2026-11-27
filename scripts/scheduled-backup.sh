#!/usr/bin/env bash
set -euo pipefail
umask 077
cd "$(dirname "$0")/.."
root=${1:-backups}
mkdir -p "$root"
lock="$root/.scheduled-lock"
if ! mkdir "$lock" 2>/dev/null; then echo 'Backup already running (or stale lock)' >&2; exit 1; fi
trap 'rmdir "$lock"' EXIT
bash scripts/backup.sh "$root"
