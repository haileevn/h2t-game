#!/usr/bin/env bash
set -euo pipefail
umask 077
cd "$(dirname "$0")/.."
root=${1:-backups}; mkdir -p "$root"; root=$(cd "$root" && pwd)
name=retro-$(date -u +%Y%m%dT%H%M%SZ)-$$
tmp=$(mktemp -d "$root/.backup.XXXXXX")
running=$(docker compose ps --status running -q arcade)
cleanup(){ local rc=$?; trap - EXIT; if [[ -n "$running" ]]; then docker compose start arcade || rc=1; fi; rm -rf "$tmp"; exit "$rc"; }
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM
docker compose stop arcade
docker compose exec -T db pg_dump -U retro -Fc retro > "$tmp/retro.dump"
docker compose run --rm --no-deps -T arcade tar -C /data -cf - . > "$tmp/roms.tar"
test -s "$tmp/retro.dump"; test -s "$tmp/roms.tar"
(cd "$tmp"; if command -v sha256sum >/dev/null; then sha256sum retro.dump roms.tar > SHA256SUMS; else shasum -a 256 retro.dump roms.tar > SHA256SUMS; fi)
mv "$tmp" "$root/$name"
printf 'Backup: %s\n' "$root/$name"
