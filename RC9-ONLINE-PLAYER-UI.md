# RC9 – Online Player UI

Based on RC8. No changes to database schema, room protocol, ROM storage or emulator input mapping.

- Host player uses a full-height game stage and independently scrollable room sidebar. Collapsing the sidebar expands the game stage.
- Menu (Esc) opens settings; existing controls are moved into the settings panel without moving the game iframe, and restored when the game closes. Escape from inside the emulator iframe may be handled by the emulator itself.
- Help explains P1/P2 and the next-launch nature of host virtual controller settings.
- Quality buttons select existing fixed 2/4/8 Mbps bitrate caps, not automatic adaptation.
- Guest virtual pad can be hidden; held input is released first. Guest fullscreen targets the full dialog, retaining the controller; unsupported fullscreen falls back to in-page display.
- Responsive rules for narrow and landscape displays; reduced-motion preference respected.

## Local acceptance

Keep `.env` and volumes. Build and run using the existing Compose project. Check package version `5.0.0-rc.9`. Run `npm test`, `TEST_URL=http://localhost:8091 npm run test:runtime`, and `TEST_URL=http://localhost:8091 npm run test:online`.

Start a legal NES ROM in a room, collapse/reopen the sidebar, open/close settings without resetting gameplay, test Escape, select each quality preset, join from a second browser, toggle Guest pad while holding a button, test fullscreen and leave. Repeat on mobile portrait and landscape. Check that solo mode still displays original controls and that changing game/closing room works.

Unit and source-contract tests do not establish browser rendering or real WebRTC connectivity. Actual browser and device acceptance remains required.
