# RC12 – ROM Library & Artwork

- New `/api/rom-metadata` uses bundled NES catalog, exact case-insensitive NFC filename and byte size, only unambiguous matches. This is metadata identification, NOT ROM integrity verification or a verified hash match. Explicit custom names are preserved. Used by local upload (best effort, 3-second request timeout), account upload, admin upload and scanner. No ROM download. Existing records are not rewritten.
- Search also checks filename, system, genre, publisher and region. Multiplayer shelf includes only playable records with explicit players >= 2; that is not a claim of verified online compatibility.
- Selected server game banner tries background, screenshot, then title screen if an image fails. Local/account ROM artwork behavior is unchanged. Artwork importer still requires admin action and compatible NES catalog entries.
- Keep existing `.env`, Compose project, roms and postgres volumes. `docker compose up -d --build`. Run `npm test`, `TEST_URL=http://localhost:8091 npm run test:rom-persistence`, and manually verify upload, refresh, and container restart.
- 182/182 Node tests pass; JS syntax checked. Docker/PostgreSQL/browser/WASM and external artwork downloads not tested in this environment. No database migration required.
