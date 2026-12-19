# Everrealm browser deployment

## GitHub Pages (free static hosting)
A deploy workflow is included at `.github/workflows/deploy-pages.yml`.

One-time repository owner setup:
1. Open repository Settings → Pages.
2. Under Build and deployment, choose **GitHub Actions** as the source.
3. Ensure Actions are allowed to deploy Pages in repository/organization policy.
4. Push to `main` or manually run the **Deploy Everrealm to GitHub Pages** workflow.
5. Wait for the build and deploy jobs to pass. The action reports the final site URL.

Expected project site URL is `https://prodbyquinnn.github.io/Everrealm/`, subject to the repository owner and Pages settings. Do not claim it is live until the deployment workflow succeeds and the URL is browser-tested.

## What static hosting supports
- React/Vite app, guest character creation, local simulation, browser local save, JSON save export/import, and offline shell.
- No server account, cloud save, multiplayer, server-authoritative economy, or synchronized shared world.
- Player saves remain on each player's own browser/device. Static hosting does not receive save contents.

## Local development
`npm install`, `npm run dev`, `npm test`, `npm run build`.

## Release safety
Before public release, test the deployed URL on mobile/desktop, install/offline behavior, save recovery/export/import, keyboard navigation, reduced motion, browser console errors, and age/privacy disclosures. A green CI build is not the same as a real browser playtest.
