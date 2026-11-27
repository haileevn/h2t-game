# H2T Retro Arcade v5.0 RC7 — Room-first Online + ROM Persistence

Baseline: original RC6 release ZIP, not unshared Cursor edits on the user's Mac. No public ROM, BIOS, commercial artwork, account credentials, or EmulatorJS WASM added. Preserve the existing .env, database and volumes. Do not run `docker compose down -v`.

## Update on existing Mac deployment

1. Make a backup/commit of the current working directory, including any Cursor changes. The optional patch is based on RC6 and must be checked before applying. Do not overwrite unknown Cursor modifications blindly.
2. Keep the same Compose project name, data volumes and port 8091. Replace the source from RC7 (or merge the verified patch), preserving `.env` and installed `engine-data/` and `rom-import/` directories.
3. `docker compose up -d --build`
4. `docker compose exec arcade node -p 'require("./package.json").version'` must report `5.0.0-rc.7`.
5. `TEST_URL=http://localhost:8091 npm run test:runtime`
6. `TEST_URL=http://localhost:8091 npm run test:online`
7. Optional with existing account, `TEST_URL=http://localhost:8091 npm run test:rom-persistence` (uses diagnostic ROM and removes it only if this run created it; no password is printed).
8. Open `http://localhost:8091` in a new browser tab. If an older Service Worker controls the page, use an incognito window for comparison or unregister the old H2T worker and delete only the H2T shell caches, not IndexedDB. RC7 uses network-first shell fetches when online.

## Room-first workflow

- Online → Mở phòng → nickname → private or public → select a playable NES game from the library → CHƠI CÙNG PHÒNG. Or open a game detail and press CHƠI ONLINE, then open the room and optionally play immediately.
- The host can run the game before anyone joins. The in-game side panel includes invitation link, locally generated QR, visibility, player list, manual streaming quality and change/close room. A late guest can join by link and nickname without permanent registration. Temporary guest sessions are limited to room/ICE endpoints and do not grant account or admin access.
- A private room requires its random invitation token, not just a room code. Rooms and guest identities are in-memory, disappear on server restart and expire when inactive. Two players maximum; room host owns game lifecycle.
- Host runs the actual ROM and core; guest does not download it. WebRTC signaling is match-scoped and automatically offers when the peer joins. Remote controller maps only NES Player 2. Select the game's actual two-player mode when available. Video/audio depend on the real engine, browser and network. If audio capture is unavailable, status is video-only. The host must keep the game tab open; background/sleep behavior is not guaranteed.
- To test on the same Mac use two separate browser contexts (normal and incognito). To test another device use the Mac's LAN IP or a reachable HTTPS domain, not localhost. `ipconfig getifaddr en0` can show the Mac's Wi-Fi IP. Open the game portal using that same origin before copying the link. Browser local ROMs are origin-specific; account/server ROMs can be accessed after signing in on the new origin. On insecure LAN HTTP, local SHA-256 or some browser features may be unavailable. Prefer HTTPS for real Internet use.
- `REMOTE_PLAY_ENABLED=true` (default) enables this room flow in Standard mode without enabling all experimental modules. `false` disables Remote Play. For cross-network use configure `NETPLAY_ICE_URLS` with a reachable STUN and, where needed, an authenticated TURN service. Existing `NETPLAY_TURN_USER` and `NETPLAY_TURN_PASSWORD` configuration is retained. Do not expose an unauthenticated TURN relay. Actual Internet TURN traversal has not been tested here.

## ROM persistence

- **Thêm game / Thêm thư mục** stores bytes in the existing `h2t-retro` IndexedDB ROM store. RC7 waits for transaction completion, reads the saved record back, handles transaction aborts, requests persistent storage where supported, and shows errors rather than claiming success. Existing keys and data are preserved. Local storage cannot follow a new browser/profile/origin or survive intentional clearing of site data; incognito data may be temporary.
- **Lưu ROM tài khoản** requires a real authenticated account and creates a private server-side ROM. It does not publish the file. Additive `personal_roms` table in PostgreSQL and bytes in the existing `/data` volume, scoped by authenticated owner. The quota is 200 files / 2 GiB per account; server-side SHA-256 deduplication. The list is fetched again after refresh and sign-in. A locally imported ROM can also be saved to the private server from game details. The backup scripts already archive `/data` and the database. No existing ROM migration/deletion is performed.
- **Admin → Quản lý kho** is the separate shared server catalog. Upload defaults to unpublished. Explicitly choose publication only for ROMs you may distribute. RC7 synchronizes the public library after publishing, unpublishing or deleting. Missing public listing is not necessarily lost file data.
- Game cards now label device/account/server source, catalog placeholders resolve to matching ready ROMs (including common NES title suffixes), selected game changes the main hero and opens a game-specific detail banner. Background/title/screenshot is loaded if the game has real server artwork; otherwise the existing original pixel-art fallback is used. No fabricated Contra artwork.

## Validation

Node 22 regression suite: see TEST-REPORT-RC7.md. Real QR generated and decoded locally. Browser runtime and real PostgreSQL/Docker/EmulatorJS/WebRTC are not verified in this environment. Run the acceptance scripts and manually test Host/Guest game input with two browser contexts/devices before declaring stable.
