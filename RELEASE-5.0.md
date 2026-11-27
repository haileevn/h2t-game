# H2T Retro Arcade 5.0 RC5

See ACCEPTANCE-RC2.md for current validation results.
Feature freeze; production acceptance pending. Standard profile is the default; lab is opt-in. No emulator binaries or commercial ROMs bundled.

## Fresh installation
Node 22 and Docker Compose v2 required. Run `npm run setup`, review `.env`, `npm run doctor`, `docker compose config --quiet`, `docker compose up -d --build`. Open http://localhost:8091 for local testing with COOKIE_SECURE=false. For public HTTPS use COOKIE_SECURE=true, PUBLIC_ORIGIN=https://your-domain, and TRUST_PROXY_HOPS only for the exact trusted proxy topology. Restrict direct access to the service. See README for local engine installation and the acceptance checklist.

## Upgrade on existing Compose deployment
Keep the same Compose project name and working directory, .env, persistent volumes, engine-data and rom-import. Before replacing files, save the previous source and engine separately (including any local changes). Run `bash scripts/backup.sh /absolute/path/to/backups` on the old deployment, then `bash scripts/verify-backup.sh /absolute/path/to/backups/<backup-name>`. Securely store .env separately. Never use `down -v`. Replace source without overwriting .env or local engine/import data. Run doctor and config validation, then rebuild. Check health and smoke suite using the actual origin. Verify old user accounts, games and saves before opening access.

## Coolify
Deploy as Docker Compose, expose arcade on internal port 8080, configure HTTPS and environment variables as above. Preserve database and data volumes across deployments. Configure persistent engine and ROM import mounts explicitly; do not assume repository bind mounts survive redeploys. Do not publicly expose PostgreSQL. Confirm WebSocket forwarding. Test the actual deployment before production use.

## Rollback
If smoke or acceptance fails, close public access, stop arcade, preserve a backup of the failed state for investigation. Restore the previous source, configuration and engine, keeping project identity. If database or stored data changed incompatibly, restore the verified pre-upgrade backup to a separate staging instance first, validate, then switch traffic to the recovered instance. Do not overwrite live data blindly: restoring a snapshot loses changes after that snapshot. See README backup/restore instructions. No automated destructive restore is supplied by this release.

## Release gate
Run `npm test`, `npm run doctor`, `docker compose config --quiet`, and `TEST_URL=http://localhost:8091 npm run test:smoke` against a running local service. For HTTPS use actual origin. Complete the README acceptance checklist with real devices, engine/core version, ROMs you are authorized to use, database upgrade, save/load, shader, touch/gamepad, remote video/audio, PWA upgrade and backup recovery. Record failures and retest. Passing unit tests alone does not qualify as stable.

## RC3 local runtime check
After starting Compose, run `npm run test:runtime`. It waits for readiness, executes the HTTP smoke suite, and writes a status-only JSON report to diagnostics/. No raw logs or environment values are included. For detailed HTTP failures run `npm run test:smoke` separately. Review all logs before sharing. The runtime checker targets loopback only and does not start or modify containers.
