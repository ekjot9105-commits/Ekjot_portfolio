# BEYOND

[Development roadmap](docs/BEYOND_PLAN.md)

An interactive portfolio in seven orbits. [Watch the flight](docs/beyond/tour.mp4) or [preview the opening](docs/beyond/origin.jpg).

Run npm ci and npm run dev. Run npm run build, npm test and npm run test:e2e for production checks.

Begin expedition follows a guided route. Move the pointer during travel to bank the ship. The arrow keys change destinations when the page has focus. Escape skips travel. The orbit selector and EKO flight log support direct transfers. The log stores progress for the browser session. Header links open the content immediately. Motion off and Lightweight view remain available.

The spacecraft, stations and orbital debris use procedural geometry. Distances, lighting, planets and flight paths are artistic interpretations. Surface map files come from the [Three.js planet example assets](https://github.com/mrdoob/three.js/tree/dev/examples/textures/planets). Review individual texture redistribution rights before public deployment. Space Grotesk and IBM Plex Mono are bundled through Fontsource.

The original mountain design and planning records remain in the older docs for reference. The production website is unchanged until a separate deployment.

## Exploring the orbital scene

Drag the open sky to orbit the spacecraft. Scroll to zoom or click a planet or station for a closer look. Use the reset arrow to centre the camera. Click the ship or use Cockpit to enter the pilot view. Escape returns to the portfolio.

Audio is optional. Engine noise follows flight state, stereo position follows the pointer and a filtered radio burst marks a destination change. The moving moon casts an approximate shader shadow. The controls are designed for exploring a guided scene, with compressed distances.
