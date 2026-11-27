# RC14 — Mobile & TV

Guest Remote Play: eight-direction virtual joystick with diagonal input, D-pad alternative, persisted size (0.8–1.15) and opacity (0.35–1). The joystick uses the existing input-source aggregation and releases input on pointer cancellation, lost capture, blur and session cleanup. TV library navigation is disabled while the Guest game dialog is open. Portrait and landscape layouts are adjusted to keep the video and controller zones separate.

No database migration or additional assets. Host controller and engine mapping remain unchanged. No custom per-button positioning is introduced. Physical mobile, Bluetooth, WebRTC and browser visual acceptance remain pending. The default joystick layout is a design decision; D-pad is available in the controller settings. Preferences are local to the browser origin.

Upgrade with existing .env and persistent volumes: docker compose up -d --build. Run npm test and TEST_URL=http://localhost:8091 npm run test:online. On a phone, open an invitation from a reachable host address, test diagonal motion, simultaneous action buttons, pointer cancellation, background/foreground, rotation, controller layout switch, and TV mode isolation. Use HTTPS for production.
