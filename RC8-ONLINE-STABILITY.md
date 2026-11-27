# RC8 — Online stability
Based on RC7. No database migration or ROM storage changes.
- Passive server lookups no longer renew room membership; incoming traffic or WebSocket pong renews it.
- WebSocket protocol ping every 15 seconds; terminate if the next check finds no pong.
- Membership expiry remains 90 seconds; host expiry closes room, guest expiry frees slot.
- Lobby GET requests continue during busy operations to maintain membership; stale responses are still ignored. Lobby fetch timeout 15 seconds.
- Unexpected data channel close triggers transport recovery; input release clears visual held state.
- Three deterministic room lifecycle tests added. These are not live WebRTC tests.

Acceptance on Mac: preserve .env and volumes, rebuild arcade, run npm test, test:online, test:rom-persistence with TEST_URL=http://localhost:8091. Test two browser sessions, guest disconnect/reconnect, guest replacement, ROM refresh and container restart. Use LAN address or HTTPS for remote devices; localhost invitation is not reachable from another device. No live Docker/PostgreSQL/WebRTC/browser verification performed for RC8.
