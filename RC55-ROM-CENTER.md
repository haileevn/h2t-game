# RC55 – ROM & Artwork Center

Admin > ROM & Artwork Center. Inventory checks stored file presence, regular file type and ROM byte length, in batches of 100; it does not recalculate checksums. Reports missing cover, screenshot, title and broken file references. No automatic deletion or repair. Use Game Editor to replace broken artwork or ROM. Existing ROMs and artwork are untouched.

Import: browser upload (100 files per batch, folder picker supported in compatible browsers) or copy files into host `rom-import/` and use Scanner, including subfolders. Scanner limits remain unchanged; review preview and errors. Import and publishing require the existing admin flow. Only distribute ROMs you have permission to distribute.

Artwork: filter and select up to 100 games; confirm artwork rights and filename matching; download sequentially using existing fixed Libretro endpoints. Exact NES catalog matches use catalog titles; other games use the filename stem as a candidate. This is not a checksum match and remote paths can return 404. Review downloaded images; existing artwork is not overwritten. Broken file references require manual repair in Game Editor. Background fallback remains existing functionality, not a new background download. Download progress is per game; stopping waits for the current game. Keep dialog open during downloading. No new schema or dependencies.

Validation: node tests and syntax checks; live Libretro, Docker, PostgreSQL, and browser flows not tested in this environment. No new commercial ROM or remote artwork bundled. Existing Contra preserved. Upgrade source while keeping .env, volumes, rom-import and engine-data.
