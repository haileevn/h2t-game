# H2T Retro Arcade v0.1
Run locally: python3 -m http.server 8080
Open http://localhost:8080
Coolify: Dockerfile build, internal port 80.
Import legally obtained single-file ROMs. ROMs are stored in browser IndexedDB, not server. Catalog entries are placeholders without ROMs or original cover artwork. EmulatorJS loads from its external CDN; internet required. Core compatibility, BIOS requirements, arcade ZIP sets, PS1 multi-file discs, touch controls and save states need actual ROM/device testing. Extension inference is approximate (especially BIN and ZIP). No server accounts or multiplayer in this version.

## v0.2
28 catalog entries, generated original typographic placeholder covers (not official artwork), featured/NES/Arcade/recent shelves, sorting, game detail dialog, custom local cover upload and targeted ROM import. Existing IndexedDB database retained. Catalog entries still do not include ROMs. No multiplayer or server storage. Arcade ZIP and PS1 compatibility remains unverified.

## v0.3
ROM / BIOS manager: edit title/system, remove ROMs, search, storage size, SHA-256 duplicate detection (requires localhost or HTTPS), batch import reports. BIOS per system is stored in IndexedDB and passed to EmulatorJS; compatibility is not verified. ZIP/BIN identification remains extension-based; manually correct system if necessary. Large ROM hashing consumes memory. No commercial ROM or BIOS included. Browser runtime not tested.

## v0.4
Player toolbar: persistent startup volume and virtual-gamepad preference passed to EmulatorJS (external CDN configuration not verified), CSS CRT overlay, fullscreen wrapper, connected gamepad status via browser Gamepad API, and instructions for native EmulatorJS controls and save/load states. Actual mapping, local two-player support and save/load depend on the core; no custom save engine or autosave implemented. No ROM/device/browser runtime testing performed. HTTPS or localhost recommended.

## v0.5 server mode
Copy `.env.example` to `.env`, replace all passwords (DB password use URL-safe alphanumeric characters), set COOKIE_SECURE=true for HTTPS production. Run `docker compose up -d --build`; open http://localhost:8080. On Coolify use Docker Compose, route arcade service port 8080 over HTTPS; keep both volumes. Initial admin is created only if email does not already exist. Admin uploads legally distributable ROMs, then explicitly publishes them. Public ROMs are downloadable; no DRM. Local library stays unchanged. Cloud library is a separate dialog. BIOS and artwork remain local. Backup: stop arcade, use pg_dump on db and archive roms volume together; restore both into a fresh deployment. No automatic backup UI, user management UI, or cloud save states yet. Upload max 512 MiB, loaded into browser memory when played. Play count measures launch requests, not unique verified sessions. No production runtime test performed.

## v0.6 — Online lobby
Đăng nhập hai tài khoản, admin xuất bản một ROM hợp pháp, mở Online, tạo phòng, chia sẻ mã, tham gia từ tài khoản thứ hai, bật sẵn sàng và chủ phòng bắt đầu phiên. Chat và trạng thái cập nhật bằng HTTP polling 2 giây khi mở lobby. Phòng tối đa hai tài khoản, mã ngẫu nhiên 40 bit, thành viên hết hạn sau 90 giây không hoạt động, chủ phòng được chuyển khi rời. Phòng và chat chỉ lưu RAM, mất khi restart; triển khai một instance. Chưa có WebSocket, đồng bộ input, rollback, netplay EmulatorJS hay đồng bộ save state. Bắt đầu phiên chỉ đổi trạng thái lobby, không chạy game. Không đóng lobby nếu muốn duy trì phiên. Cần kiểm thử tích hợp PostgreSQL và hai trình duyệt trước production.

## v0.7 — Central library
Admin → Quản lý kho: import nhiều ROM hoặc thư mục từ trình duyệt, sửa tên/mô tả, upload ảnh bìa và BIOS, xem thống kê theo hệ máy. ROM mặc định chưa xuất bản. Game đã xuất bản được gộp vào trang chính; tải ROM khi chơi. BIOS server được ưu tiên khi có, và có endpoint công khai: chỉ upload nội dung được phép phân phối. Một BIOS mỗi hệ máy; chưa kiểm checksum. Ảnh bìa giới hạn 5 MiB, kiểm chữ ký file (chưa giải mã toàn bộ ảnh). Import thư mục là chọn thư mục từ máy khách, không phải quét ổ đĩa server. Chưa import JSON metadata hoặc Netplay. Giữ nguyên volume v0.6; migration thêm cột và bảng tự động. Chưa chạy kiểm thử Docker/PostgreSQL/trình duyệt.

## v0.8 Metadata
New server uploads infer region and revision from ROM filename tags; original filename is retained. Metadata menu requires admin. Export JSON, edit fields, import by SHA-256 hash (not ID). UI imports one game per request, so a failed import can leave earlier updates applied. Existing games can be edited manually. No external metadata or image provider is configured; release year, publisher, genre and players are manually supplied. Popularity uses existing play counters and is not unique-user analytics. Database migration adds columns without deleting data. Browser, database and ROM runtime testing remain pending.

## v0.9 PWA
HTTPS (or localhost) required. Install using browser menu; on iOS use Safari Share > Add to Home Screen. Offline cache is restricted to static app shell; API, ROM downloads, account data, BIOS and CDN emulator files are not cached by service worker. Local IndexedDB ROMs remain available but playback offline is not guaranteed. TV mode supports keyboard arrows and standard gamepad navigation outside game dialogs. Main grid displays 48 items per page; full library metadata is still fetched. Update button activates waiting worker after closing dialogs. Browser/device tests pending.

## v1.0 RC1
- Immersive player using dynamic viewport units; smooth/pixel CSS display modes, persisted settings. Core shaders may override smoothing; no FPS or latency guarantees.
- Read-only admin overview and user list (latest 500). Existing admin tools unchanged.
- PWA cache version updated. No ROMs or BIOS included.
- Upgrade with existing .env and volumes: docker compose up -d --build.
- Before upgrade, stop app writes and back up database and ROM volume together. Restore only to an isolated test environment first. No automated restore implemented.
- Release candidate: browser/device, Docker/PostgreSQL, and actual emulator testing remain required. Netplay remains lobby only.

## v1.1 alpha – Retro Pad
Experimental custom touch controller: enable Retro Pad in player toolbar, leave touch controls enabled, then reopen the game. Adjustable button size, simultaneous pointers, turbo A/B, release on pointer cancel or blur. Uses synthetic keyboard events (arrows, X, Z, Enter, Shift); cores may ignore these or use other mappings. Native EmulatorJS pad remains default and can be restored by disabling Retro Pad and reopening. Not tested with ROMs or physical devices. No shader or local emulator assets included.

## v1.2 alpha 1 — Self-hosted engine

Copy the **entire** `data` directory contents from a trusted, specific EmulatorJS release into `engine-data/` (loader.js, cores, WASM, supporting assets). Do not copy only loader.js. Keep its license notices. Set `ENGINE_VERSION` to the actual release identifier for tracking; this is a label, not checksum verification. The package does not bundle EmulatorJS. Docker Compose mounts this directory read-only. On Coolify use an equivalent persistent bind mount at `/engine/data` if the checkout directory is not persistent. Only administrators should write engine assets: they execute as same-origin code.

`ENGINE_MODE=auto`: local if loader.js is present, otherwise stable CDN. `local`: fail if missing. `cdn`: always stable CDN. Missing core assets after loader startup do not trigger automatic fallback. The loading label tracks loader script loading, not ROM/core progress. `/api/engine` reports selected source and loader presence, not integrity or full readiness. Static engine resources have a one-hour browser cache; no service-worker ROM or WASM caching. Restart/rebuild after configuration changes. Test an actual ROM for each core before public deployment. Local assets are not necessarily sufficient for offline play.

## v1.3 Alpha 1 – Graphics presentation
Open a game and expand Đồ họa nâng cao. Smooth, nearest-neighbor pixel, vivid and CRT scanline presets plus brightness persist locally. These are CSS presentation effects, not native emulator shaders, integer scaling, or FPS measurements. Native HQ2x/xBRZ requires verified engine/core integration. No engine binaries bundled. Browser and physical device testing still required. Run `node --test graphics.test.js engine.test.js` for logic tests.

## v1.4 Alpha 1
Controller Layout Editor: mở game, mở mục Thiết kế tay cầm Retro, chọn bố cục dọc/ngang, kéo nút, chỉnh kích thước, độ rõ, chu kỳ turbo (ms), lưu hoặc nhập/xuất JSON. Bật Retro Pad và mở lại game. Vẫn sử dụng phím mô phỏng thử nghiệm. Sửa danh sách static route và Docker COPY bị thiếu graphics.js/graphics-ui.js ở v1.3. Chưa kiểm thử emulator thật hoặc Docker.

## v1.5 Alpha 1 – Cloud Save
Requires login, HTTPS or localhost. Open a game, export a state via EmulatorJS, expand Cloud Save, choose slot 1–5 and upload the exported file. Download and import via EmulatorJS Load State on the other device. Use identical ROM, core and engine version. The ROM SHA-256 identifies saves, not its filename. Limits: 8 MiB per slot, 64 MiB per account; overwrites replace the old state. PostgreSQL stores private save bytes; include database in backups. No automatic emulator API integration, no automatic save, no version history. Database migration creates cloud_saves automatically. Back up before updating. Browser and database integration not verified.

## v1.6 Alpha 1 — Netplay Lab
Join a two-player room through Online, ready both players and start the session. Close the lobby and open Netplay Lab on both devices. Connect, then one player may initiate the WebRTC diagnostic. WebSocket uses the existing login cookie and room membership, with rate and payload limits. The room shows the server ROM hash; actual client ROM hash is not verified. Test A sends an input event, not emulator input. WebRTC uses host ICE candidates only (no STUN/TURN); internet NAT traversal is not guaranteed. Reconnect manually. No gameplay synchronization, rollback, spectator mode or emulator adapter yet. Reverse proxy must support WebSocket upgrades and preserve Host. Rooms are in memory. No live browser/Docker integration test performed.

## v1.7 Alpha 1 – Smart ROM Scanner
Copy legally usable ROMs into `rom-import/` (readable by container UID 1000). Compose mounts it read-only. Sign in as admin, open Scanner, preview, then import. Files are copied to persistent storage, SHA-256 deduplicated, and metadata inferred from names. Games are unpublished by default. ZIP means Arcade by extension only; no archive/BIOS validation. Preview displays first 100 entries; scan stops at 10,000 directory entries. One in-memory import job per server process; restart loses job progress but imported rows remain. Re-running skips duplicates. External metadata and cover scraping not implemented. Run `node --test scanner.test.js`.

## v1.8 Alpha 1 — Premium Game Interface
- Featured banner selects a recently played available ROM, otherwise the most played available server game (or the first available ROM). Catalog-only entries are marked as requiring ROM.
- Ready-only filter is applied before pagination. Trending uses actual server play counts; empty trending shelf is omitted. Duplicate catalog placeholders are suppressed when matching local/server game names and systems exist.
- Horizontal shelves, mobile two-column layout, system labels, metadata detail facts, missing-cover fallback and collapsible player toolbar. Existing artwork/ROM data retained; no new commercial artwork or ROMs included.
- New assets included in Docker, static routes and service worker cache v18. Run `node --test *.test.js` for existing and new unit tests.
- Upgrade: keep `.env` and volumes, back up data and run `docker compose up -d --build`. Activate PWA update after closing game.
- No new emulator shader, FPS improvement, screenshot source, or verified multiplayer implementation in this release. Browser/device/DB integration remains to be tested.

## v1.9 Alpha 1
- API rate limit 300 requests/minute per IP, bounded in-memory buckets; previous login limit remains. Configure TRUST_PROXY_HOPS=1 only when exactly one trusted reverse proxy is unavoidable and direct access to the app is blocked. Otherwise leave 0. Set PUBLIC_ORIGIN to the actual HTTPS origin (no path).
- Audit records admin mutations and authentication requests (route template/status/actor when available, no password or token). Logs are asynchronous; not guaranteed on sudden shutdown. Admin overview shows latest 200 entries.
- Readiness checks database and storage permissions; Compose healthcheck. Database indexes and expired-session cleanup.
- Backup (maintenance window, stop arcade first): `docker compose stop arcade`; `docker compose exec -T db pg_dump -U retro -Fc retro > retro.dump`; `docker compose run --rm --no-deps -T arcade tar -C /data -cf - . > roms.tar`; `docker compose start arcade`. Store both files securely off-server. Restore only to a fresh isolated deployment with arcade stopped: `docker compose exec -T db pg_restore -U retro -d retro --exit-on-error < retro.dump`; `docker compose run --rm --no-deps -T arcade tar -C /data -xf - < roms.tar`. Start arcade and verify. These commands have not been integration-tested; never restore over production without a verified backup. Engine-data and .env require separate secure backups.
- No new emulator features. Audit retention and full automated backup/restore remain pending.

## v2.0 RC1 — Release consolidation
- `npm test` runs all 36 unit and static packaging checks. `/api/version` reports the release. Compose restarts services unless explicitly stopped; PWA cache namespace updated.
- Run `bash scripts/backup.sh` on the Docker host from a maintenance window. The script stops arcade, dumps PostgreSQL and archives `/data`, writes SHA-256 checksums, publishes the completed backup directory, and attempts to restart arcade if it was running. Run only one backup at a time. `bash scripts/verify-backup.sh backups/<directory>` checks file integrity and tar readability. This is not a restore drill; restore manually into an isolated fresh instance as described above. Back up `.env` and engine-data separately. Keep backups private and off-server; database includes credentials hashes, sessions and user saves. No scheduled backup or automated restore yet.
- RC only: no Docker daemon, live database, emulator or device test performed here. Netplay remains diagnostic, GPU shaders and automatic saves remain unimplemented. No ROM/BIOS/engine binaries included. Before production, verify registration, ROM upload/play, save export/import, backup restoration and iOS/Android controls using authorized test ROMs.

## v2.1 Alpha 1
Use Test NES to load an original minimal NROM diagnostic (blue background expected, no input/audio test). No third-party ROM included. Engine callback EJS_onGameStart is not verified against a live core. Loader status is distinct from game-start status. Docker and real emulator runtime still require testing.

## v2.2 Alpha 1 — GPU Upscale Lab
Open a game, expand GPU Upscale and select Scale2x GPU or GPU Smooth. Off is the default; Compare disables the overlay. This uses WebGL texture upload from the emulator canvas, not a native core shader. Some WebGL cores clear their framebuffer before capture, causing black or stale output; switch Off if this happens. Overlay refresh rate is not emulator FPS. Eco limits overlay updates only. The overlay may obscure emulator menus; disable it before using those menus. No GPU/browser or ROM runtime validation was performed. No HQx/xBR implementation is included.

## v2.3 Alpha 1 — Premium Controller
Enable experimental Retro Pad, reopen game, then toggle 8 hướng. Joystick uses eight angular sectors, a dead zone and pointer capture. Direction changes release old keys while preserving other touches. The default emulator controller remains available. Synthetic keyboard events may not work with all cores; device testing is required.

## v2.4 Alpha 1 — Smart Artwork
Admin → Artwork: choose local PNG/JPEG/WebP files or a folder organized by system. Preview filename/title matches, choose ambiguous results manually, and confirm import. Existing covers are not selected by default. Limit 500 images per batch, 5 MiB each; existing API stores covers in persistent storage. Only use artwork you have rights to distribute. No external scraper or screenshot support in this release. No browser or Docker integration test performed.

## v2.5 Alpha 1 — Quick Save Lab

Trong màn hình chơi mở Quick Save / Auto Save (thử nghiệm). Chỉ khi callback khởi động đã tới và đối tượng `EJS_emulator.gameManager` thực sự có `getState` và `loadState`, các nút mới được bật. Đây là adapter thử nghiệm, chưa xác minh API trên bản EmulatorJS thực tế. Nếu không hỗ trợ, dùng menu Save State / Load State và Cloud Save cũ.

Quick Save lưu một bản trạng thái tối đa 8 MiB mỗi tổ hợp SHA-256 ROM, core cấu hình và nhãn nguồn/phiên bản engine vào IndexedDB của trình duyệt; không phân tách theo tài khoản. Quick Load kiểm tra checksum trước khi gửi cho core. Xuất bản lưu cho phép đưa file vào Cloud Save thủ công. Lưu rồi thoát chỉ đóng game khi giao dịch lưu hoàn thành. Auto Save là tùy chọn mỗi phiên, mỗi 60 giây khi trang hiển thị, chỉ cho engine local có nhãn phiên bản dạng semver; nhãn này do quản trị viên cấu hình, không phải chứng nhận phiên bản core hay checksum engine. Auto Save không bảo đảm lưu khi hệ điều hành đóng trình duyệt. Không tự nạp trạng thái khi khởi động. Xóa dữ liệu website có thể mất bản lưu local.

Kiểm thử: node --test *.test.js; adapter kiểm thử bằng core giả lập mô phỏng, không phải EmulatorJS thực. Chưa kiểm thử IndexedDB trên Safari, Docker hay gameplay.

## v2.6 Alpha 1 — Netplay compatibility lab
NES only. Join a room with two accounts, select the matching local ROM in Netplay Lab, enter the same actual engine version label, and connect. Both clients compute SHA-256; the server compares reported hashes, core and version before relaying ordered input in a started room. This is a client-reported check, not attestation. The version label is manual. Input is not connected to emulator gameplay. No rollback or frame sync. ICE candidates arriving before remote SDP are queued. Set NETPLAY_ICE_URLS to comma-separated STUN/TURN URLs; optional TURN credentials are returned to authenticated users, so use restricted lab credentials, not production secrets. No TURN service is included. HTTPS is required for crypto.subtle outside localhost. No real network/core tests performed.

## v2.7 — Collections & catalog
Open Bộ sưu tập to browse published server ROMs, 24 per page, sorted by plays. 2+ players uses metadata and does not imply online multiplayer. Homebrew classification and license are administrator declarations, not independently verified. Admin imports JSON containing `items`, with each item containing `hash` (64 hex SHA-256 of existing ROM), `source`, `license`, and optional boolean `homebrew`. Limit 40 entries and 32 KiB per request. No external download or auto-publication. Example: `{"items":[{"hash":"<actual SHA-256>","source":"Author archive","license":"CC0","homebrew":true}]}`. Existing ROMs and databases are preserved by additive migration. No commercial ROMs included.

### v2.8 Alpha 1 — Discovery
Menu Khám phá tìm game đã xuất bản theo tên, tên file, hãng, thể loại; lọc hệ máy, thể loại chính xác và năm; sắp xếp theo lượt chơi, ID mới thêm hoặc tên; chọn ngẫu nhiên trong bộ lọc. Phân trang 24 mục. Không cần migration. Chưa có đề xuất cá nhân hóa. Kiểm thử SQL builder và route bằng mock, chưa chạy PostgreSQL thực.

## v2.9 RC1 — integration gate
- Fixed session guard, empty ROM validation, and HTTP error status preservation.
- Run `npm test` for offline regression checks.
- On a running deployment run `TEST_URL=http://localhost:8080 npm run test:smoke` from the source directory (Node 22). This is read-only and checks 12 HTTP workflows; it does not validate gameplay.
- Release blockers: Docker/PostgreSQL integration, real EmulatorJS ROM, physical iPhone/gamepad, GPU rendering, cloud/quick-save compatibility and actual Netplay. Chromium localhost navigation was blocked in the build environment. No production readiness claim.
- Before upgrading, back up existing database and ROM storage. Keep existing Compose project name and volumes.

## v3.0 RC1 — release profiles

Default `RELEASE_PROFILE=standard` uses the normal EmulatorJS controller, CSS graphics and manual save workflows. Experimental Retro Pad/layout, GPU upscale, Quick Save/Auto Save and Netplay Lab are available only with `RELEASE_PROFILE=lab`. The WebSocket upgrade and ICE endpoint are disabled on the server in Standard; the existing room/lobby feature remains available and does not provide synchronized gameplay. If release configuration cannot load, the browser defaults to Standard. Restart/rebuild after changing the profile; reload the page and apply any pending PWA update.

Before upgrading, run `bash scripts/backup.sh` and `bash scripts/verify-backup.sh backups/<directory>`; retain the existing Compose project name and volumes. Run `npm test`, then `TEST_URL=http://localhost:8080 npm run test:smoke` against the new deployment. For localhost set `COOKIE_SECURE=false`; for HTTPS set `COOKIE_SECURE=true` and the actual `PUBLIC_ORIGIN`. Do not deploy Lab to untrusted public users without further testing. No ROM/core runtime, Docker, or database integration certification is provided by this release.

## v3.1 Alpha 1 – Native Emulator Integration
- Lab Retro Pad ưu tiên `gameManager.functions.simulateInput` theo mapping RetroPad đã đối chiếu với adapter cung cấp; fallback bàn phím nếu API không có. Chưa test trên core thực tế.
- FPS core lấy chênh lệch bộ đếm `getFrameNum()` theo thời gian; không có API thì hiển thị dấu gạch.
- Quick Save giữ adapter getState/loadState hiện có, đã đối chiếu tên hàm với GameManager cung cấp. Không tự động bật Lab.
- Không đóng gói ROM, catalog bên thứ ba hoặc mã ứng dụng Game4Nut. Shader native, catalog importer riêng và remote play streaming chưa triển khai.
- Kiểm thử: npm test (75 tests), node --check. Chưa chạy Docker/ROM trên trình duyệt.

## v3.2 Universal ROM Catalog
Admin → ROM Catalog: 2282 metadata records from the provided catalog snapshot. Import authorized raw ROMs using Scanner first (rom-import), then refresh. A match means same NES filename and byte count, not a verified content checksum. ZIP entries require manual review; extract authorized NES ZIPs before scanning to avoid Arcade classification. No remote ROM downloads, automatic publishing, artwork fetching, or metadata overwrite. Export a JSON report for reconciliation. Existing storage and database schema unchanged.

## v3.3 Alpha 1 — Native HD Shader Lab
Enable RELEASE_PROFILE=lab. Open a game and expand Native HD Shader (Lab). Select a shader using the emulator’s own settings menu if supported; the reference dropdown does not select a shader. The bridge calls GameManager.toggleShader(1/0), or its functions equivalent. It cannot confirm rendering or choose a shader by name. No third-party shader assets are bundled. Disable GPU Upscale and use CSS Smooth when comparing core FPS. The reference source includes 14 shader entries; availability depends on the installed engine. Native shader behavior is unverified on a real emulator.

## v3.4 Alpha 1 — Native Save
Lab Quick Save now has five local slots per ROM/core/engine. Slot 1 preserves the previous key. Manual saves attempt a PNG screenshot (optional, 1 MiB limit, 1.5 second timeout); automatic saves omit screenshots. Core supportsStates is checked if available. Cloud transfer remains manual, local saves are not account-isolated, and engine compatibility is still based on version labels. Real emulator and browser testing is required.

## v3.5 Alpha 1 — Premium Touch Controller
Native-first input giữ xung nhấn tối thiểu 50 ms, hủy nhả trễ khi nhấn lại, giải phóng mọi nút khi đóng phiên hoặc mất focus. Turbo có nửa chu kỳ tối thiểu 50 ms. Sửa hiển thị joystick trong layout tùy chỉnh. Standard giữ tay cầm EmulatorJS; Lab bật Retro Pad rồi mở lại game. Chưa kiểm thử core thật hoặc iPhone. Preset Neo Geo/PS1 chưa triển khai; mapping hiện tại dành cho NES.

## v3.6 Alpha 1 — Remote Play (Lab)
Set RELEASE_PROFILE=lab. Both users sign in, join the same NES room, mark ready, host starts room. Close lobby. Host opens the exact published game from the server library and clicks Remote Host after emulator starts. Guest opens Remote Guest and connects; host then clicks Gửi lời mời. Guest controls player 2 using on-screen buttons. Both tabs must remain open. Do not open Netplay Lab concurrently (same signaling socket). Guest does not need a ROM. Requires HTTPS or localhost, a browser supporting canvas.captureStream and WebRTC, and configured STUN/TURN for remote NAT traversal. Video only in this alpha; no audio capture, bitrate tuning, P2P latency measurement or real-device verification. If disconnected, close/reopen both sessions. Test with legally distributable games. Host and guest should use distinct accounts. Do not expose Lab to untrusted public users without further integration testing.

## v3.7 Alpha 1 — Smart Artwork
Admin → Smart Artwork: match catalog NES filename and byte size, choose box/title/screenshot candidate, inspect source link, confirm rights, select up to 20 and import. Existing cover is preserved by conditional SQL update. Images are stored in the existing cover storage; all three types use the single cover field, not separate galleries. Fixed Libretro host, no redirects, 15-second request timeout, 5 MiB streaming limit and PNG header check. No external URLs supplied by clients. Network availability, licensing and image matches are not guaranteed; no artwork bundled. No schema change. External download and database integration not tested here.

## v3.8: Local engine installation

Stop the arcade service before replacing its bind-mounted engine directory. Obtain a complete, compatible EmulatorJS release `data` directory from the official project, retain its licenses, and run from the project root on the deployment host:

```sh
docker compose stop arcade
npm run engine:install -- /absolute/path/to/EmulatorJS/data RELEASE_VERSION
npm run engine:verify
# Set ENGINE_MODE=local and ENGINE_VERSION=RELEASE_VERSION in .env
docker compose up -d --build --force-recreate arcade
```

The installer copies the local directory, rejects symlinks, checks loader/core presence, hashes each copied file, and keeps the previous engine directory as a timestamped backup. It does not download anything. SHA-256 verifies integrity against the locally generated manifest, not upstream authenticity or emulator compatibility. Use a trusted release and do not modify the source during installation. If installation fails, restart the old service. To roll back, stop arcade, rename the current engine-data directory aside, rename the previous backup to engine-data, restore ENGINE_VERSION, and recreate arcade. On Coolify, ensure the engine directory persists across deployments. No ROMs or engine binaries included.

## v3.9 RC1 — integration readiness

- Smoke tests now read the expected version from package.json (override with TEST_VERSION).
- Engine status rejects empty or non-regular loader files; this is still a basic readiness check, not a full core verification.
- Engine verification rejects symbolic-link manifests. Docker build excludes engine staging and backup directories.
- Deployment tests exercise the actual installer with synthetic files, verify the manifest, preserve the previous engine and reject a missing core without replacing the current engine.

Run on the deployment host, using an isolated test instance first:

```sh
npm test
npm run engine:verify # if local engine installed
 docker compose config --quiet
 docker compose up -d --build
TEST_URL=http://localhost:8080 npm run test:smoke
```

Manual release gates: load diagnostic NES and a ROM you may use; test sound, touch and physical controls, native shader, save/load, two-device Remote Play, PWA installation and backup/restore on an isolated database. Do not mark stable until these checks pass. This archive does not contain EmulatorJS core binaries or commercial ROMs. Docker, PostgreSQL and live emulator/browser integration were not executed in the packaging environment.

## v4.0 RC1 — deployment candidate

Fresh local installation (Node.js 22, Docker Compose v2):

1. `npm run setup` creates `.env` with random credentials, without overwriting existing configuration. Edit `ADMIN_EMAIL`; read the generated password locally. Do not share `.env`.
2. `npm run doctor` checks configuration, Docker Compose availability and (in local engine mode) the installed manifest and version. It does not start services or prove runtime readiness.
3. `docker compose up -d --build` starts the stack. Visit http://localhost:8080.
4. `npm test` and `TEST_URL=http://localhost:8080 npm run test:smoke` validate source and running HTTP endpoints respectively.
5. Run Test NES, then test an authorized ROM, input, sound, saves and mobile layout. Use lab profile only for experimental features.

For Coolify configure the same environment variables on the service, port 8080, HTTPS, COOKIE_SECURE=true and PUBLIC_ORIGIN equal to the actual origin. Set TRUST_PROXY_HOPS=1 only when exactly one trusted proxy sits in front of the app and direct access is blocked. Preserve the Compose project/volume names on upgrades; back up before replacing source. Do not run `docker compose down -v` on an existing installation. The preflight is deliberately conservative: new database passwords must be alphanumeric (the existing Compose URL interpolates the password directly); do not change an existing database password merely to satisfy preflight without coordinating PostgreSQL credentials.

Engine and commercial ROMs are not bundled. Actual Docker, PostgreSQL, GPU, iPhone and Remote Play validation remain release gates. See v3.8 engine installation steps for local engine. No production-ready claim is made.

## v4.1 Alpha 1 — NES ZIP scanner

Admin → Scanner → Quét trước → Import server. ZIP <= 64 MiB with exactly one `.nes` member is inspected and extracted to a standalone NES ROM, with magic, CRC32 and decompressed size checks. SHA-256 deduplicates the extracted bytes against existing standalone ROMs. The source archive is untouched. Preview shows archive/member names and errors. Invalid archives and ambiguous multi-NES archives are rejected during import. Non-NES ZIPs retain existing Arcade behavior; ZIPs over 64 MiB retain previous behavior and should be manually inspected before import. ZIP64, encrypted NES entries, and 7z extraction are not supported. Direct browser upload remains unchanged. Import only ROMs you are authorized to use and distribute. No new database migration required.

Tests: `npm test`. These are unit/static tests and local scanner fixture tests, not Docker or emulator E2E tests.

## v4.2 Alpha 1 — Native shader profiles

Lab mode only. Open Native HD Shader, select a preset and click Apply. The adapter only selects a preset when an unambiguous engine-owned HTML select exposes the exact preset value. Otherwise it reports incompatibility and attempts to disable the shader; use the engine Settings manually. No unsupported core API is assumed. The existing engine supplies the shader assets; none are bundled by this update. The selected profile is stored locally per system/game ID and offered on reopening, not automatically enabled. Use the two-second FPS sample before and after applying a shader; this measures the core counter, not actual presentation FPS. Neither successful dispatch nor FPS proves shader rendering. GPU/ROM/browser integration still needs testing.

## v4.3 Alpha 1 — Multi-system touch controller

Lab Mode + Retro Pad selects a touch profile from the game system: NES, SNES, GBA, GB/GBC and PS1. Non-NES profiles use the conventional libretro RetroPad input IDs, which must be verified on the installed engine/core. They require native input; if it is unavailable, turn off Retro Pad and reopen the game to use EmulatorJS controls. Arcade/Neo Geo, Mega Drive, N64 and NDS retain the built-in emulator controller rather than applying an unverified mapping. The custom position editor remains NES-only; other profiles use responsive automatic layouts. Bluetooth input remains managed by EmulatorJS. Remote Play continues using its existing NES mapping. No ROM or emulator binaries included.

## v4.4 Alpha 1 — Remote Play audio and metrics
Lab only. The player installs a Web Audio destination tap before the loader; it clones available audio tracks from a running emulator AudioContext when Host connects. No microphone permission. Unsupported engines fall back to video only. Guest can explicitly start playback to satisfy autoplay restrictions. Host can apply a manual video bitrate ceiling (2/4/8 Mbps) after negotiation. Metrics show selected ICE candidate RTT and guest inbound video FPS/bitrate when reported, not input latency. Audio, browser interoperability and real network performance require live testing; NES room restriction remains. Reconnect manually.

## v4.5 Alpha 1 — Smart Artwork Pro

Smart Artwork imports cover, title screen and screenshot into independent columns. Existing cover files remain unchanged. Startup adds nullable artwork columns with `ADD COLUMN IF NOT EXISTS`. Open a published server game's detail to view available images; images load lazily. Admin → Ảnh nền imports a single authorized PNG (5 MiB max), without overwriting existing artwork. Background is displayed in the detail gallery, not as a CSS wallpaper. Automatic matching remains NES-only. No automatic image transcoding, deduplication or multi-system matching in this release. Existing backup scripts include the artwork stored in the data directory. Docker/PostgreSQL/browser and external downloads require live testing.

## v4.6 Alpha 1 — Gaming Performance (Lab)
Open a game and expand Gaming Performance. Core FPS is sampled every second, inferred mean frame time is not a frame latency measurement. JS heap is optional Chromium telemetry, not total RAM. Performance disables GPU upscale and requests native shader off; Balanced uses original presentation; Quality uses GPU Smooth. Optional fallback disables GPU upscale after three consecutive positive samples below 40 FPS. It does not change emulator speed or automatically re-enable effects. Hidden tabs skip GPU updates and reset FPS sampling. No actual device benchmark or thermal measurement is included.

### v4.7 Admin Dashboard Pro
Open Dashboard Pro in the header after admin login. Read-only snapshot: ROM counts and bytes, valid-session user counts (not live online users), cloud save bytes, filesystem available capacity, room totals (process-local), engine source/version, top published games by play counter and 20 recent audit events. Refresh manually. Filesystem capacity includes unrelated files on the same volume; ROM bytes exclude artwork. Existing admin tools and backup scripts remain unchanged. No schema migration. Live PostgreSQL and browser verification required.

## v4.8 Mobile & TV
Safe area viewport-fit=cover; nút fullscreen dùng chế độ theater CSS khi trình duyệt không hỗ trợ fullscreen. TV mode (bật thủ công) điều hướng bằng D-pad/analog, A mở, B đóng dialog ngoài game. Không bắt input khi đang chơi. Hỗ trợ Gamepad API standard mapping; chưa kiểm thử thiết bị thật. Theater không ẩn thanh trình duyệt và không khóa xoay màn hình.

## v4.9 RC1 – Integration gate

- Release API reports `rc`; PWA shell uses a separate cache namespace.
- Fullscreen rejection falls back to mobile theater while the game dialog is open.
- Regression suite checks transitive local server imports against Docker COPY, obsolete shell cache cleanup, and exclusion of API/cross-origin/query requests from the shell cache.
- HTTP smoke suite adds anonymous dashboard denial and cross-site logout denial.

### v5.0 acceptance checklist (run on a staging deployment)

1. Back up PostgreSQL, ROM volume, engine and `.env`; rehearse restore on a separate instance.
2. Run `npm test`, `npm run doctor`, `docker compose config --quiet`, then build and start staging; run `TEST_URL=http://localhost:8080 npm run test:smoke`.
3. Check clean install and upgrade from 4.8 with existing users, ROMs, artwork and saves. Verify database migrations and admin authorization.
4. With legally obtained ROMs and compatible engine, test NES, SNES, GBA, PS1 and Arcade: launch, audio, input, save/load, exit/reopen; check shader and FPS with and without enhancements.
5. On iPhone Safari, Android Chrome, desktop and TV, test portrait/landscape, fullscreen fallback, safe area, multi-touch and physical controllers.
6. On two devices, test Remote Play video/audio, disconnect, input release and TURN where necessary.
7. Check PWA upgrade, cache refresh and rollback; check repeated launch/exit for resource growth.
8. Record browser, device, engine/core version, measured results and defects; do not declare stable until blockers are resolved.

RC1 automated tests ran with Node 22. Docker/PostgreSQL, browser, WASM and real-device validation remain pending; HTTP smoke checks require a running deployment.

## v5.0 RC1 — Feature freeze

See [RELEASE-5.0.md](RELEASE-5.0.md) for installation, Coolify, upgrade, rollback and acceptance gates. Standard remains the default; experimental modules remain opt-in.

## v5.0 RC2 — Acceptance hardening

Backup verification now requires both expected files and checksums, rejects symlinks and empty files, checks the PostgreSQL custom dump signature and verifies tar readability. This is not a restore test. `.gitignore` excludes local secrets, ROM imports, engine files and default backups; it does not untrack files already committed. See ACCEPTANCE-RC2.md for actual results and remaining gates.

### 5.0 RC3 – local runtime diagnostics
After starting Docker Compose, run `npm run test:runtime`. The command checks Compose, Docker daemon, configuration, readiness with bounded retries, and the 14 HTTP smoke checks. It writes a status-only report under `diagnostics/`, excluded from Git and Docker build. It does not start, stop or modify containers. It only accepts loopback HTTP(S) origins. Run `npm run test:smoke` separately for detailed failures and redact secrets before sharing logs. Unit tests and runtime checks do not replace the manual acceptance gates in ACCEPTANCE-RC2.md.

### 5.0 RC4 – public arcade UI
Public navigation now has a compact header, separate local ROM actions, a retro sunset hero and wrapped system filters. Admin actions are grouped under Quản trị and hidden until `/api/me` confirms the admin role; login/logout update the menu without a reload. API authorization remains enforced by the existing server. Utility tools remain under Tiện ích. The featured image still uses the game's stored cover or existing placeholder; no copyrighted artwork or external fonts bundled. Existing database and port mappings are unchanged. Apply source updates in the existing project and retain `.env`, Compose configuration and volumes. Rebuild the service and update the PWA cache if prompted. Validate the three account states and mobile/desktop layout in a real browser.

### 5.0 RC5 – Premium Pixel UI

See `RC5-QUICKSTART.md` for the fresh installation with default host port 8091 (internal port 8080), separate Compose project, local admin credentials, and `npm run test:admin`. The embedded original H2T Pixel Arcade font and responsive shell do not modify emulator logic. Existing installation credentials and database are not overwritten.

## RC12
See [RC12-ROM-LIBRARY.md](RC12-ROM-LIBRARY.md) for changes and acceptance steps.

## RC13
See [RC13-NATIVE-SHADER.md](RC13-NATIVE-SHADER.md).

## RC14
See [RC14-MOBILE-TV.md](RC14-MOBILE-TV.md).

## RC15
See [RC15-MULTIPLAYER-ADMIN.md](RC15-MULTIPLAYER-ADMIN.md).

## RC16 — Production acceptance
See [PRODUCTION-ACCEPTANCE.md](PRODUCTION-ACCEPTANCE.md). Run `npm run test:acceptance` on the local test deployment.

## RC17 — Room lifecycle fixes

See [RC17-ROOM-LIFECYCLE.md](RC17-ROOM-LIFECYCLE.md).

## RC21
See RC21-GAME-EDITOR.md for the unified admin game editor.
