# RC34 CMS Pro (RC26–34 combined)

Upgrade RC25 in the same Compose project, preserving .env and volumes. Run `bash scripts/backup.sh` before updating, then `docker compose up -d --build`. Startup creates cms_settings and cms_media; defaults preserve the existing branding. CMS Pro is available in the admin menu after login.

- RC26: CMS dialog, live overview counts and links to existing admin tools.
- RC27: reorder and rename six existing public navigation entries; hide optional entries. Home and library remain available.
- RC28: reorder five existing homepage sections, show/hide optional sections and set announcement. Library remains available. No arbitrary HTML/JS or drag-and-drop page builder.
- RC29: brand name, accent for selected UI elements, PNG logo. Existing retro theme stays in place.
- RC30: PNG media upload, list, preview, deduplication, delete and logo assignment. 5 MiB/image, 4096 pixels per dimension, 200 items/100 MiB total. Only selected logo publicly accessible; no SVG/HTML. PNG header/end checks are not full decoding. Media is stored in PostgreSQL and included in database dump. Existing game artwork is still managed by the ROM editor.
- RC31: existing admin/user roles, role change (not self), revoke another user's sessions, registration toggle. No arbitrary custom permission matrix. Existing guest room connections are not actively disconnected by session revocation.
- RC32: title, description, robots meta and robots.txt, registration toggle. Server HTML escapes metadata. No sitemap or per-game SEO.
- RC33: security configuration status, session count, audit list, CMS JSON export/import (configuration only, media IDs require corresponding media). Existing full backup and verification scripts run on host, not web; no new automated restore.
- RC34: automated regression, config validation, PNG checks, SEO escaping and mocked role transaction. No live PostgreSQL, Docker, browser or two-device test performed here. Run `TEST_URL=http://localhost:8091 npm run test:acceptance` on a test deployment and manually verify all CMS screens. The release remains RC, not Stable.

Security: all mutations use existing admin middleware and global API origin/rate/audit protections. Configuration updates use revision checks and row locking. Role changes revoke sessions and serialize role edits, preventing self-demotion. Full backups contain sensitive account/save data; restrict access and encrypt off-host copies. Do not delete volumes.
