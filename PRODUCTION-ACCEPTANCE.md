# v5.0 RC16 — Production acceptance candidate

No new gameplay features. This candidate preserves RC15 and adds a local acceptance runner. It is not a Stable certification.

## Upgrade
Back up data using the existing backup workflow. Preserve .env, Compose project name, ROM storage, engine-data and PostgreSQL volumes. Do not use docker compose down -v. Run `docker compose up -d --build` from the existing project directory. Use Node 22 or later for local checks.

## Automated acceptance (local test deployment)
Run `TEST_URL=http://localhost:8091 npm run test:acceptance`. The runner invokes regression, runtime (including 14 HTTP smoke checks), Admin, 11 online room HTTP checks and 6 personal ROM HTTP checks. It requires a running local deployment and existing Admin credentials for authenticated checks. It creates temporary rooms and may temporarily upload the bundled diagnostic ROM; cleanup uses existing check scripts. Do not use on production. It does not restart containers or remove existing ROMs. Inspect the JSON in diagnostics/acceptance-*.json. No raw child output, passwords or cookies are included. If a check fails, rerun its corresponding npm script locally for details. A PASS for automated checks does not certify gameplay.

## Manual acceptance gates
- Check approved UI in a real browser, select different games and verify banner art.
- Upload a legal ROM; verify after refresh, browser reopen and container restart (preserve volume).
- Install compatible EmulatorJS engine; play a legal ROM and test both native shader and save/load.
- Open two browser sessions. Host opens a private room and starts game before Guest joins. Guest joins via link/QR; verify P1/P2 input, video, audio, disconnect/reconnect and room close. Verify no stuck input. Repeat on another network with TURN as needed. Do not use localhost invite links for other devices. HTTPS is recommended for remote devices.
- Check iPhone/Android, Bluetooth and TV navigation with real devices.
- Restore backup only into isolated test database/volume and verify data.
- Verify Coolify deployment, HTTPS and WebSocket signaling before public release.

Only label Stable after evidence of all required gates; optional unverified features must remain experimental or disabled. Existing known RC15 limitations remain. No Docker or real browser/core acceptance performed in the packaging environment.
