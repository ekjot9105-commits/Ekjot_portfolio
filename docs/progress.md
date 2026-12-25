# Phase 1 — Ridge to doorway

Branch phase/01-blockout. First implementation commit on this branch. Node 24.11.0 and npm 11.6.1. Manually scaffolded Vite in place. No Blender needed.

Production build and navigation unit test passed. Headless Chrome with software WebGL passed desktop (1440×900) and simulated phone (390×844) journeys including Skip, Escape, return, reduced motion and a separate WebGL-disabled test. Screenshots regenerate under test-results with npm run test:e2e using installed Chrome. Lint reported two style warnings. The lazy 3D bundle exceeds the default Vite chunk advisory, about 245 KB compressed.

Still to verify on real hardware: touch feel, performance and camera motion. Primitive geometry is deliberate. No interior, custom assets or sound yet. Next step is Phase 2 terrain and exterior.

## Phase 2 — Alpine ridge

Branch phase/02-ridge. See [arrival](views/ridge.png) and [crossing](views/bridge.png). A generated 2.37 MB alpine panorama on a sky dome supplies distant peaks. Three procedural ridge layers, terrain outcrops, vegetation, bridge and observatory are real geometry. Procedural instancing replaces the planned GLB export. Shadows are baked into a static shadow map at first render. The moving dish and wind do not recast them.

Production build, unit test and three Chrome tests passed including 1440×900 and 390×844 emulation. During development at 920×575 the ridge reported 15–16 calls, about 372k triangles, six textures and sampled frame intervals around 16–17 ms via ?stats. Approximate compressed production payload 2.7 MB including the sky. Physical mobile performance remains untested. Foreground rock and tree silhouettes still need refinement for photorealism.

## Phase 2.5 — Environmental realism

Branch phase/02-5-environment. [Ridge](views/ridge.png) · [Crossing](views/bridge.png) · [Portrait](views/portrait.png)

Replaced stacked rocks with continuous, displaced cliff meshes, layered granite, planted slopes, small grasses, wildflowers and forested spurs. Both stone.webp and trees.webp were generated for this scene and WebP encoded. Fir and pine silhouettes use intersecting textured planes. Mist uses drifting sprites. Distant snowy peaks still use the Phase 2 dome. Static shadows do not recast with wind.

Production build, navigation unit test, Chrome at 1440×900 and 390×844 and disabled WebGL passed. Approximate initial compressed assets 4.35 MB. A 1024×640 headless sample reported about 495k triangles, 43–46 calls and 9 textures. Physical mobile performance remains unknown. Existing four style warnings and the large Three.js chunk advisory remain. Phase 3 has not started.

## Phase 2.6 — Station 07 and atmospheric motion

Rebuilt the cylindrical station as an offset lookout, antenna house and generator shed. Added warm glazing, service conduits, a lit porch, an articulated flock, exhaust and pollen. A textured 3D ridge adds parallax in front of the distant mountain panorama. Reduced motion freezes atmospheric animation.

The production build, navigation test, Chrome desktop and portrait journeys and no-WebGL fallback passed. Preview at 1088 × 680 sampled about 83 draw calls and 548k triangles. Real phone performance remains untested. Four existing lint warnings and the large lazy bundle advisory remain. Phase 3 camera work has not begun.

## Station chapters

The bridge now leads to a continuous 3D gallery with six viewpoints. Explore [Education](views/education.png), [Projects](views/projects.png), [Skills](views/skills.png), [Experience](views/experience.png), [Certifications](views/certifications.png) and [Contact](views/contact.png). The valley outside is generated artwork encoded as WebP. Exhibit diagrams illustrate workflows and do not represent live product output. Project routes such as #projects/lecture support direct visits.

Production build, navigation unit test and all five Chrome tests passed, including 1440×900 and 390×844 emulation, direct links, history and no WebGL. Physical phone performance remains unverified. Two CSS specificity warnings and a bundle-size advisory remain. The gallery is an initial implementation of later content phases. The continuous doorway animation, independent rooms and live product demonstrations remain future work.

## Cinematic passages

Enter station follows the bridge to two sliding panels and the valley reveal. Next and Previous play destination-specific camera moves. Direct hash links, the header, reduced motion and lightweight mode bypass them. Use Skip or Escape during an arrival.

The six locations use original generated scenic backgrounds, real-time foreground geometry, per-room light colors and particles. The doorway uses a valley texture and a light dissolve at the threshold. These are staged compositions, not freely navigable buildings. The five new WebP backgrounds load by destination with next-chapter preloading.

Browser verification covered a guided run, skipping, keyboard interruption, reduced motion, direct links and the no-WebGL fallback. The walkthrough is a silent Chrome recording. Physical mobile performance has not been measured.

## Unobstructed chapters

[Watch the updated 40-second tour](Station07-tour.mp4)

Removed the foreground furniture and instruments from all six views. The ridge retains its 3D landscape. Inside the station, scenic artwork supplies the architecture and terrain. Animated shaders provide streams, reflected light, mist, sparks, stars and beacons. The camera moves through particles and a flock of birds above the valley and lake.

Next and Previous play a 3.35-second reveal. Header links, history changes between locations and returns to the ridge use a shorter 1.08-second blend. A captured outgoing frame stays visible while the destination loads. Skip and Escape end a guided reveal. Reduced motion and lightweight mode bypass the transitions.

The production build, navigation test and seven Chrome tests passed. Checked the guided recording and sampled the rendered header transition in Chrome. Mobile checks used emulation.

## The signal between chapters

The bridge opens into valley mist. A rotating star chart reveals the observatory. Sparks travel across the forge, leaves blow through the campus and loose pages turn through the library arch. The signal opens along the lake horizon at sunset. Use Next or Previous for the complete sequence. The menu uses the shorter version without flying foreground elements.

The approach now has upward-facing mountain surfaces, denser rock geometry, broken snow lines and atmospheric shading. The chapter landscapes use a local contrast adjustment around the ridges. The full tour remains skippable.


## Phase 6 · Interactive project review

Open Projects and choose the action below a project title. DRISHTI uses a synthetic crossing and Lexora uses invented clauses. Replace these illustrations with a privacy-safe model run and an actual product capture before treating them as product evidence. Lecture AI compares the saved answer with paraphrases of three retrieved passages. Station 07 uses real browser screenshots. Each dialog links to the repository and opens a project-specific email draft.

The ridge camera responds to the pointer and the name has a gold highlight. Motion off disables the movement. Check these on desktop and use the project controls on touch screens. A reviewed public résumé is still pending.

## Station 07 release candidate

[Current walkthrough](Station07-tour.mp4) · [Public résumé draft](../public/Ekjot-Singh.pdf)

All six destinations share the same directional camera pan, drifting mist and airborne particles. The guided route takes 2.55 seconds per chapter. Direct links use a shorter 0.95-second movement. The optional EKO map uses an animated SVG with a stationary button. It replaces the planned walking 3D companion for this version.

The ridge includes project, contact and résumé shortcuts. The résumé is a new one-page summary of the portfolio. Review it before publishing. Contact offers three service examples, copy feedback and email drafts. Wind is synthesized locally on request and suspended when the tab is hidden.

Before release, verify the contact details, asset licenses and external links. Real product captures for DRISHTI and Lexora, physical phone performance, Safari and Firefox checks, a hosted preview and rollback verification are outstanding.
