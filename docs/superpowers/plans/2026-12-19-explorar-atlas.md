# Explorar: mapa e gaveta
> **For agentic workers:** Use superpowers:executing-plans. Keep this increment local.

**Goal:** Test discovery by place without replacing a useful city guide with an empty map.
**Architecture:** The existing Guide owns search, filters, saving and navigation. Add a lazy, bounded atlas for selected city cores and a focused/expanded drawer. The cart and commercial flow remain untouched.
**Tech stack:** React/Next.js, SVG, local OpenStreetMap geometry, Playwright. No live tile provider or new dependency.
**Scope:** Renaissance Web QA only; no APK, production, customer data, or main merge.

- [x] RED: run renaissance-guide-map.spec.ts on the Guide-first baseline; it fails because the map region is absent.
- [x] Implement the map, preview card and explicit list switch in Guide; retain old itinerary/video deep links.
- [x] Test no-map city, GPS absent/denied, selection, saving, Ficha/back and Home recovery; visually check 390/1366 and both themes.
