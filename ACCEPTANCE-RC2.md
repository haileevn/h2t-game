# 5.0.0-rc.2 acceptance record

## Executed
- Node 22.16.0: npm test, 143/143 passed (including four backup integrity fixture tests).
- JavaScript/module syntax checks: passed.
- Backup checks used synthetic dump headers and tar fixtures, not an actual PostgreSQL database.
- Attempted Chromium headless frontend test against localhost; browser returned ERR_BLOCKED_BY_ADMINISTRATOR before the page loaded. No browser acceptance results.
- Docker and PostgreSQL client unavailable in this environment. No HTTP smoke test, database migration, emulator execution or device testing was completed.

## Run on a staging Mac or server
Use Node 22, Docker Compose v2, and an isolated deployment with its own project name and port if another instance exists. Follow RELEASE-5.0.md. For local HTTP use COOKIE_SECURE=false; for public HTTPS use the documented secure settings. Do not copy live secrets into Git.

```sh
npm run setup
npm test
npm run doctor
docker compose config --quiet
docker compose up -d --build
docker compose ps
TEST_URL=http://localhost:8080 npm run test:smoke
```

If any step fails, stop and record the command, output and environment. Redact credentials. Use `docker compose logs --tail=100 arcade db` for diagnosis. Do not remove volumes.

## Manual gates (all pending)
Record PASS/FAIL, device/browser, engine/core version and evidence for each:
1. Clean boot, login, admin authorization, upload and publish a legal diagnostic ROM.
2. Existing-data upgrade; verify accounts, ROMs and saves survive.
3. Install compatible local engine; launch NES, SNES, GBA, PS1 and arcade ROMs you are authorized to use; verify audio, input, save/load and exit/reopen.
4. Compare shader off/on FPS, record visual differences and actual input responsiveness.
5. Test iPhone Safari portrait/landscape, safe area and multitouch; Android and TV controller navigation.
6. Two authenticated devices: remote video/audio, player 2 input, disconnect and TURN if needed.
7. PWA update; verify old cache migration and preserved local data.
8. Create and verify a backup; restore to a separate staging deployment and confirm data integrity before attempting production recovery.

No stable designation until the actual runtime and restore gates pass. RC2 adds no gameplay features.
