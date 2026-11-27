FROM node:22-bookworm-slim
WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev
COPY rom-center.js rom-center-ui.js player-progress-ui.js progress.js home-pro.js home-pro-ui.js home-pro.css cms-advanced.js cms-advanced-ui.js cms.js cms-ui.js cms.css rom-history.js admin-library.js admin-library-ui.js game-editor.js game-editor-ui.js rom-replace.js rom-metadata.js pixel-ui.css arcade-ui.css arcade-nav.js device-ui.js device.css admin-dashboard.js admin-dashboard-ui.js universal-catalog.js universal-catalog-data.json universal-catalog-ui.js release-profile.js discovery.js discovery-ui.js collection.js collection-ui.js quick-save.js quick-save-ui.js security.js archive-import.js scanner.js scanner-ui.js premium.js premium-ui.js premium.css netplay.js netplay-protocol.js netplay-ui.js remote-play.js remote-play-ui.js saves.js saves-ui.js engine.js engine-client.js server.js index.html manager.js player.js native-core.js native-shader.js native-shader-ui.js retro-controls.js layout.js layout-ui.js graphics.js graphics-ui.js upscale.js performance-monitor.js performance-ui.js cloud.js rom-batch.js rom-batch-ui.js rooms.js lobby.js library.js library-ui.js personal-roms.js personal-rom-ui.js online-auth.js room-qr.js metadata.js metadata-ui.js artwork.js artwork-ui.js smart-artwork.js smart-artwork-ui.js pwa.js release-ui.js sw.js manifest.webmanifest icon-192.png icon-512.png diagnostic-ui.js diagnostic.nes ./
COPY vendor/qr ./vendor/qr
COPY scripts/fetch-artwork.mjs ./scripts/fetch-artwork.mjs
RUN chmod -R a+rX /app && mkdir /data && chown node:node /data
USER node
EXPOSE 8080
CMD ["npm","start"]
