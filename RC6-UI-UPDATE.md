# RC6 – illustrated retro UI

All console icons, pixel landscape and display font are embedded in the local CSS. No font or icon downloads needed. Real game cover art is not included; use Admin → Smart Artwork or upload licensed artwork. Pixel landscape is original, not a screenshot of the design mockup.

## Update existing deployment
Keep `.env`, compose project name, database, persistent volumes and ROMs. Replace the source files with RC6 (do not overwrite `.env`); build in the same project directory with `docker compose build --no-cache arcade` then `docker compose up -d --force-recreate arcade`.

## Check stale PWA shell
Run `docker compose exec arcade node -p 'require("./package.json").version'` (expected 5.0.0-rc.6). Run `curl -fsS http://localhost:8091/ | grep -o 'v5.0 RC6'` and `curl -fsS http://localhost:8091/pixel-ui.css | grep -o 'RC6 local illustrated artwork and icons'`. If these succeed but the browser still displays v3.0, open an incognito window first. For the regular browser, close game sessions and use DevTools Application → Service Workers → Unregister; in Cache Storage delete only `h2t-shell-*` caches; reload. Do not clear IndexedDB or all site data, because local ROMs and saves may be stored there.

Run `TEST_URL=http://localhost:8091 npm run test:runtime`. Chromium rendering not verified in build environment (navigation blocked by policy).
