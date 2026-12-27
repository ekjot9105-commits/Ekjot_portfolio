# BEYOND development roadmap

## Current experience

| Destination | Content | Guided approach |
| --- | --- | --- |
| Origin | Introduction | High return over Earth |
| Genesis | Education | Rise behind the engines |
| Kepler | Projects | Side tracking |
| Helios | Skills | Solar silhouette |
| Titan | Experience | Ice field dive |
| Atlas | Certifications | Bank over rings |
| Voyager | Contact | Slow approach through darkness |

## Implemented

- Phases 1–7 cover the orbital scene, ship and stations, typography, recruiter overview, project exhibits, contact and release checks.
- 8A–8D cover readable navigation, layered star fields, Voyager, planetary detail and guided flights. Explore stays active between destinations.
- 8E–8F cover texture preloading, mobile orbit controls, engine plumes, reflected light and dust. The experimental signal receiver was retired. The map tracks visits only.

## Phase 9 — Touch navigation

Support two-finger zoom in orbit and cockpit. Pinching must never select a ship or planet. Reset and destination changes clear camera offsets. Retain one-finger dragging and normal scrolling over text.

## Phase 10 — Release checks

The Pages workflow runs lint, unit tests, a production build and three Chrome release checks before uploading the site. The checks use the repository subpath. They cover the résumé bytes and version, the printable overview on A4 and Letter, all three gallery images and the direct work and contact links at two viewport sizes. The full browser suite separately covers navigation, WebGL fallback, motion settings and camera reset.

## Phase 11 — Performance and polish

The orbital scene reuses vectors for light direction, orbital axes and camera motion. The renderer skips updates for hidden planets and stations. Keep the texture and pixel density settings intact when comparing frame times. The 3D engine is lazy-loaded and the overview does not request its bundle.

## Phase 12 — Release verification

1. Verify frame pacing, memory, touch and readability on physical Android and iOS devices. Browser emulation covers interactions only.
2. Publish the approved changes and confirm the workflow passed. Verify the deployed JavaScript and résumé against the intended build and repeat the work and contact paths on the public URL.

## Phases 13 through 18

- Navigation and type. Origin returns to Earth. The printable overview remains at #overview. Scrollable chapter panels fade at the bottom until the reader reaches the end.
- Project evidence. Each exhibit shows an interactive example, a four-stage system diagram and a source link. Update the implementation path and pinned revision in src/content.ts together. Use verified demos and real captures when available.
- Flight direction. The camera, flight progress bar and passage lights share a normalized timeline. The direct route lasts 0.48 seconds and the guided flight lasts 4.65 seconds.
- Cockpit. The readout measures yaw and pitch relative to the initial view and reports the vertical camera field of view in degrees. Recenter restores the original sightline.
- Planet shading. Inspect the day-night boundary on Genesis, Kepler vents, Titan ice, Helios surface, Atlas ring shadow and Voyager aurora at rest and during travel.
- Opening. Start a fresh browser session at Origin to see the 2.8-second camera reveal. Pointer down, keyboard input or wheel movement ends it early. Direct chapter visits and reduced motion bypass the reveal.

### Follow-up evidence

Collect permission-cleared product captures for DRISHTI, Lecture AI and Lexora, a credential verification URL, and measured results with reproducible evaluation conditions. Keep sample interactions labeled separately from recorded production output.
