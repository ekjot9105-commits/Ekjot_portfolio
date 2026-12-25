# Phase 1 — Ridge to doorway

Branch phase/01-blockout. First implementation commit on this branch. Node 24.11.0 and npm 11.6.1. Manually scaffolded Vite in place. No Blender needed.

Production build and navigation unit test passed. Headless Chrome with software WebGL passed desktop (1440×900) and simulated phone (390×844) journeys including Skip, Escape, return, reduced motion and a separate WebGL-disabled test. Screenshots regenerate under test-results with npm run test:e2e using installed Chrome. Lint reported two style warnings. The lazy 3D bundle exceeds the default Vite chunk advisory, about 245 KB compressed.

Still to verify on real hardware: touch feel, performance and camera motion. Primitive geometry is deliberate. No interior, custom assets or sound yet. Next step is Phase 2 terrain and exterior.

## Phase 2 — Alpine ridge

Branch phase/02-ridge. See [arrival](views/ridge.png) and [crossing](views/bridge.png). A generated 2.37 MB alpine panorama on a sky dome supplies distant peaks. Three procedural ridge layers, terrain outcrops, vegetation, bridge and observatory are real geometry. Procedural instancing replaces the planned GLB export. Shadows are baked into a static shadow map at first render. The moving dish and wind do not recast them.

Production build, unit test and three Chrome tests passed including 1440×900 and 390×844 emulation. During development at 920×575 the ridge reported 15–16 calls, about 372k triangles, six textures and sampled frame intervals around 16–17 ms via ?stats. Approximate compressed production payload 2.7 MB including the sky. Physical mobile performance remains untested. Foreground rock and tree silhouettes still need refinement for photorealism.
