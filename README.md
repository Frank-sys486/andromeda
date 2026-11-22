# Andromeda Royalty Cruise

Andromeda is a cruise reservation demo built with React, Vite, and Three.js. Sessions, bookings, and cabin availability are stored or calculated in the current browser. Use sample sign-in and passenger details.

Guests can sign in with any nonblank name and sample password. The demo admin uses `admin` for both fields.

## Run locally

Use Node.js 22.12+ or 24.

```sh
npm ci
npm run dev
```

To verify the production build, run `npm run build` followed by `npm run preview`.

## Deploy to Vercel

Import the repository, leave the Root Directory set to the repository root, and deploy with the Vite preset. Vercel runs `npm run build` and serves `dist/`. The homepage is at `/`, and `/index-2.html` redirects there.

The app needs no environment variables. Photos and fonts are served by external providers. The 3D tour loads Three.js on demand and requires WebGL.
