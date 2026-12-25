# Phase 1 — Ridge to doorway

Branch phase/01-blockout. First implementation commit on this branch. Node 24.11.0 and npm 11.6.1. Manually scaffolded Vite in place. No Blender needed.

Production build and navigation unit test passed. Headless Chrome with software WebGL passed desktop (1440×900) and simulated phone (390×844) journeys including Skip, Escape, return, reduced motion and a separate WebGL-disabled test. Screenshots regenerate under test-results with npm run test:e2e using installed Chrome. Lint reported two style warnings. The lazy 3D bundle exceeds the default Vite chunk advisory, about 245 KB compressed.

Still to verify on real hardware: touch feel, performance and camera motion. Primitive geometry is deliberate. No interior, custom assets or sound yet. Next step is Phase 2 terrain and exterior.
