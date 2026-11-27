#!/usr/bin/env bash
set -euo pipefail
umask 077
cd "$(dirname "$0")/.."
# Run on trusted host, one invocation per cron tick. Never accepts shell input from database.
q(){ docker compose exec -T db psql -X -qAt -v ON_ERROR_STOP=1 -U retro -d retro -c "$1"; }
id=$(q "UPDATE cms_backup_jobs SET state='running' WHERE id=(SELECT id FROM cms_backup_jobs WHERE state='pending' ORDER BY id LIMIT 1 FOR UPDATE SKIP LOCKED) AND state='pending' RETURNING id")
[[ -z "$id" ]] && exit 0
[[ "$id" =~ ^[0-9]+$ ]] || exit 1
state=failed
finish(){ q "UPDATE cms_backup_jobs SET state='$state',finished_at=now() WHERE id=$id AND state='running'" >/dev/null; }
trap finish EXIT
bash scripts/scheduled-backup.sh
state=done
