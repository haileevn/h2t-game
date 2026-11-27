# RC10 — Multi-system Remote Play

Experimental Remote Play now accepts NES, SNES and PS1, using existing native RetroPad mappings for the selected game system. Guest touch layout, keyboard, standard Gamepad API bindings and input validation use that system. Host always sends remote input to Player 2 (index 1). Snapshot reconciliation and disconnect cleanup are retained. Arcade/Neo Geo and Mega Drive remain disabled until per-core mappings are verified. No new dependencies or database migrations.

Keyboard: arrows, Z/X, Enter, Shift; SNES adds A/S/Q/W for Y/X/L/R; PS1 adds A/S/Q/W/1/2 for square/triangle/L1/R1/L2/R2. Guest turbo and analog PS1 are not included. Game-level multiplayer capability is not automatically verified. Core mapping and actual WebRTC play need device testing.

Update existing deployment preserving .env and volumes: `docker compose up -d --build`. Run `npm test` and `TEST_URL=http://localhost:8091 npm run test:online`. Try a lawful two-player ROM on two devices for each system. Test simultaneous input, disconnect release and changing games across systems.
