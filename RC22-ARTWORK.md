# RC22 — Automatic Artwork & Metadata

Admin → Kho game → Nhập ROM hàng loạt: tick the optional artwork consent checkbox. After successful ROM uploads, the browser requests missing cover, title and screenshot for each new game. Existing images are never overwritten. The queue displays actual server results separately from ROM upload success.

Game Editor ROM: select game, choose Tìm ảnh thiếu, review source links, confirm artwork rights and click Tải ảnh thiếu đã tìm. NES uses the existing filename/size catalog match. Other systems require the exact Libretro thumbnail title (including region); these are candidate paths, not verified remote matches. The manual title can also override an unmatched NES name. No automatic background download; existing manual background upload remains available.

The upstream URL is generated on the server using fixed repositories, redirects are rejected, requests time out after 15 seconds per image and downloads are limited to 5 MiB. Only missing fields are updated. Failed downloads do not remove a ROM. No schema migration.

Tests use simulated HTTP responses and database calls with real temporary filesystem writes; no live Libretro requests, Docker, PostgreSQL or browser tests performed here. Repository names/availability must be checked on the running server. Use only authorized artwork.
