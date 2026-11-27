# RC17 — Room lifecycle fixes

Based on RC16. No database migration or storage changes.
- Stop match: notify transport to close sockets for that match (and legacy lab sockets in the room), even if the room remains open.
- Guest leave/expiry: notify transport to close only that member's sockets. Host and match remain active.
- Tests exercise actual room route handlers with simulated clock and transport callbacks. WebSocket delivery and browser peer cleanup still require runtime verification.

Verification: Node 22.16.0, npm test 195/195. Docker/PostgreSQL and physical two-device WebRTC not exercised here.

On an isolated test installation, preserve existing .env and volumes, rebuild, run `TEST_URL=http://localhost:8091 npm run test:acceptance`. Manually verify guest leaves then another joins, host stops then selects/starts another game, and expired guest disconnects. Verify actual video/audio/input and ROM persistence across refresh and restart. Do not label stable until acceptance succeeds.
