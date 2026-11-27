# RC23–25 combined release

Upgrade from RC22 with a backup of database and /data. Startup creates rom_versions and adds games.featured; existing rows remain intact. No additional dependencies. Admin → Kho game → Admin Library Pro.

RC23: replacing a ROM archives its previous storage, hash, filename and byte count in the same database transaction. Restore verifies the saved file SHA-256 and length, locks the game row and swaps the active version into history. A conflicting current checksum rejects restoration. History starts with replacements made after upgrade; earlier deleted ROMs cannot be recovered. Maximum 20 archived versions per game, no automatic purge. Game deletion removes history and its files as well. Backup script includes database and /data, including historical ROMs. Stop game sessions before replacing/restoring; Cloud Save remains keyed as before, and incompatible states must not be loaded.

RC24: mark published games featured in Admin Library Pro. Public API returns featured games first, sorted by name; default hero prioritizes first featured server game. Explicit player selection overrides default hero. Hidden games excluded from public API. No drag-sort or scheduled campaigns.

RC25: search by name/file, filter by system, publication, missing cover/screenshot/title, featured status, or version history. Select up to 100 games for bulk publish/hide. Individual feature and history restore controls. Existing editor and upload dialogs remain available. Admin-only routes use existing middleware. Confirm rights before publication. No automatic deletion of archived files except explicit whole-game deletion; no standalone history pruning UI yet.

Tests: Node regression suite, filesystem rollback integrity with mocked SQL, bulk input validation, default hero selection. Docker/PostgreSQL/browser verification still required; run test:acceptance on a test deployment. Before production upgrade: bash scripts/backup.sh.
