# BEYOND

[Ekjot Singh’s portfolio](https://ekjot9105-commits.github.io/Ekjot_portfolio/) · [Recruiter overview](https://ekjot9105-commits.github.io/Ekjot_portfolio/#overview) · [Roadmap](docs/BEYOND_PLAN.md)

BEYOND is an interactive portfolio built with React, TypeScript, Three.js and React Three Fiber. The header jumps directly to a chapter. Begin expedition follows a guided route across seven destinations.

## Run locally

Use Node.js and npm. Run `npm ci`, then `npm run dev`. Open the URL Vite prints.

## Controls

- Choose Explore to hide the text. Return restores the current chapter. Map shows visited destinations for the current tab.
- Drag open space to orbit. Scroll or pinch to zoom. Reset recentres the camera.
- Select the ship to enter Cockpit. Escape exits the cockpit, skips a flight or leaves Explore depending on the current view.
- Audio is opt-in. Motion off reduces animation. Lightweight view works without WebGL.

## Checks and deployment

Run `npm run lint`, `npm test`, `npm run build` and `npm run test:e2e`. The Playwright suite uses Google Chrome. It starts a dedicated preview on port 4197 and closes it after the suite. Rebuild before testing the preview.

The GitHub Pages workflow checks the main branch before publishing. To run its browser checks locally, stop any Vite preview, set the environment variable `PAGES_PREVIEW` to `1` and run `npx playwright test tests/release.spec.ts`. Unset the variable before running the full suite. The build uses relative asset paths for hosting under the repository name.

## Maintenance

Edit portfolio data in `src/content.ts` and chapter copy in `src/main.tsx`. Keep the résumé and surface maps in `public/`. The project gallery imports its three screenshots from `src/gallery/`.

Surface maps come from the [Three.js planet examples](https://github.com/mrdoob/three.js/tree/dev/examples/textures/planets). Review individual texture redistribution rights before reuse. Fonts are Space Grotesk and IBM Plex Mono via Fontsource.
