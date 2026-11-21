# Andromeda Royalty Cruise

Andromeda is a static cruise reservation demo. Guest and admin sessions, bookings, and cabin availability are stored or calculated in the current browser. Use sample passenger details when trying the booking flow.

Guests can sign in with any nonblank name and sample password. The demo admin uses `admin` for both fields.

## Deploy to Vercel

1. Import this GitHub repository as a new Vercel project.
2. Leave the Root Directory set to the repository root and deploy. `vercel.json` selects the Other preset, skips the build command, and serves `public/`.

The app needs no environment variables or package installation. The homepage is available at `/`, and `/index-2.html` redirects there. Photos, fonts, and the 3D viewer depend on external services.

## Run locally

From the repository root, run `python -m http.server 8000 --directory public` and open `http://localhost:8000`.
