# RC20 – Bulk ROM Manager

Upgrade RC19 in the same Compose project, retaining .env, /data, PostgreSQL volume and rom-import. The supplied Contra.nes remains in rom-import.

Admin > Quản trị > Nhập ROM hàng loạt: choose or drag files, optionally publish if authorized, then start. At most 100 files per queue; sequential uploads, 512 MiB maximum per file enforced by existing server route. Upload progress measures request bytes, not emulator readiness. Each file has an independent result; duplicate errors do not stop the queue. Successful uploads are not retried in the same queue. Publication errors leave the game saved, hidden; use Admin to publish later.

System detection is extension-based; ZIP maps to Arcade. Use Scanner for NES-in-ZIP inspection. Existing metadata matching is retained. NES admin uploads now use the existing header/length validation used for replacements. Other systems still use extension checks. No database migration. No automatic artwork fetch or ROM version rollback in this release.

Validation: npm test; then on a test deployment log in as admin, upload two legal ROMs and a duplicate, verify independent results and refresh/restart persistence. Browser, Docker and PostgreSQL tests have not been run here.
