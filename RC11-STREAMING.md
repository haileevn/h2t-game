# RC11 — Adaptive streaming

Host samples WebRTC stats every 2 seconds. Auto starts at 4 Mbps, reduces by about 30% after two weak samples (available bandwidth below 115% of target, RTT above 250 ms, or remote video loss above 5%). Five strong samples permit a 0.5 Mbps increase. Target limits 1–8 Mbps. Fixed presets 2 and 8 Mbps remain available. This controls encoder maxBitrate, not actual throughput. Missing data is not fabricated. Stats show jitter, remote loss when available, and ICE relay status. Existing audio capture, ICE configuration and input protocol are unchanged. No database migration.

Acceptance: 177 Node tests; browser/WebRTC network tests still required. On two devices, verify Auto changes under constrained bandwidth and recovers, fixed presets override Auto, audio remains audible, and Player 2 works during transitions. Test a TURN relay separately. No guarantee of 60 FPS or reduced latency. Use existing ICE configuration; no TURN server bundled.
