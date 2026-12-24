# AquaGuard Frontend — Water Motion Edition

This is the complete React + Vite frontend for AquaGuard, updated with animated water ambience across authenticated dashboard pages and a flowing/leaking pipe illustration on the overview dashboard.

## Run locally
1. Install Node.js (LTS).
2. Open a terminal in this folder.
3. Run `npm install`.
4. Copy `.env.example` to `.env` and set `VITE_API_URL` to your backend API URL.
5. Run `npm run dev`.

## Production build
Run `npm run build`; Vite writes the production site to `dist/`.

The water animation is visual only. Leak status, readings, alerts and consumption continue to come from the backend API; no fake sensor events are generated.
