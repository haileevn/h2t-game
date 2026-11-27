# RC48 Homepage refinement
- Existing CMS colors, panel, border and radius applied to home cards, suggestions and navigation. Responsive controls, focus outlines, hover transitions and reduced-motion handling. No visual browser acceptance performed.
- Homepage Pro shelf drag/drop, existing up button, local-time start/end fields stored as validated UTC. Browser re-renders at schedule boundary; visibility is presentation only, not access control.
- Authenticated recent server games recorded on emulator start, separate from guest local history. Profile lists up to 100 recent published games; no play-duration measurement or automatic save restoration. New player_recent table created on boot.
- Ranking write requests limited to 12 per minute per account/IP and one per game per minute per account/IP, in memory, per process; not proof of actual play or comprehensive anti-fraud. Existing historical counts are unchanged.
- No new dependencies. Backup before upgrade, preserve .env and volumes. Run npm test and TEST_URL=http://localhost:8091 npm run test:acceptance on test deployment.
- Pending: duration measurement, compatible save resume, full ranking anti-fraud, audio/particles, huge-library virtualization, real Docker/Postgres/browser/device acceptance.
