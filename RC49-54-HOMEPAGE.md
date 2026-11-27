# RC49–54

RC49: authenticated server-game heartbeat estimates foreground session duration; direct cloud slot 5 save/load and opt-in resume only for local version-labelled engines with a compatible core adapter. Legacy saves are not auto-loaded. Version labels are not cryptographic attestation of core compatibility. Manual saves remain available. Online rooms disable direct resume.

RC50: persistent PostgreSQL actor/game/minute deduplication; SHA-256 actor identifiers; existing rate limits retained. Not proof of gameplay or bot detection. Clock uses server elapsed time and caps credit; foreground heartbeat does not prove active input.

RC51: optional local-device UI sound (off by default), eight lightweight hero particles; reduced-motion and gameplay guards.

RC52: normalized-search caching with metadata invalidation, existing pagination 48 desktop/24 mobile, lazy images and CSS content visibility. Not full list virtualization; complete server catalog still loaded.

RC53: scoped homepage styles, accessible focus and touch controls, CMS variables preserved.

RC54: 232 Node tests passed; JS syntax checked. New DB tables player_clock, player_time, ranking_guard and nullable cloud_saves.compatibility added automatically. No old data deletion. Chromium launch succeeded but navigation blocked by environment policy (ERR_BLOCKED_BY_ADMINISTRATOR), so browser visual checks not completed. PostgreSQL, Docker, real emulator/Cloud Save, physical mobile/TV and WebRTC acceptance still required. Do not label Stable.

Back up before replacing source. Preserve .env and volumes. Run docker compose up -d --build, then TEST_URL=http://localhost:8091 npm run test:acceptance on a test instance. Verify slot 5 with an authorized disposable save before enabling auto resume.
