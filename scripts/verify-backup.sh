#!/usr/bin/env bash
set -euo pipefail
cd "${1:?Provide backup directory}"
# Accept only the two expected checksum records; do not read arbitrary paths.
for file in retro.dump roms.tar SHA256SUMS; do
  [[ -f "$file" && ! -L "$file" && -s "$file" ]] || { echo "Invalid or missing $file" >&2; exit 1; }
done
LC_ALL=C awk '
  NF != 2 || length($1) != 64 || $1 ~ /[^0-9a-fA-F]/ { bad=1 }
  $2 == "retro.dump" { dump++ ; next }
  $2 == "roms.tar" { roms++ ; next }
  { bad=1 }
  END { exit (bad || dump != 1 || roms != 1 || NR != 2) }
' SHA256SUMS || { echo 'Invalid backup checksum manifest' >&2; exit 1; }
if command -v sha256sum >/dev/null; then sha256sum -c SHA256SUMS; else shasum -a 256 -c SHA256SUMS; fi
[[ $(head -c 5 retro.dump) == PGDMP ]] || { echo 'Invalid PostgreSQL custom dump header' >&2; exit 1; }
tar -tf roms.tar >/dev/null
printf 'Backup integrity verified; restore test still required.\n'
