# BEYOND development roadmap

Proposed work for the seven-orbit portfolio. The earlier mountain expedition remains documented in DEVELOPMENT_PLAN.md for historical reference.

## 1. Planetary realism (paused)

**Progress** The first shader pass is implemented locally across all seven orbits. Atlas was reviewed in Chrome at both target sizes. Terrain and weather reuse the sky noise texture. Atlas ice particles are visible only near that orbit. Existing Earth and Moon maps still load at startup. Adaptive texture loading and physical-device performance checks remain open.

Give each destination its own material and motion. Start with Atlas as the benchmark for station separation, ring shadows and fine atmospheric bands. Review it at 1024 × 960 and 390 × 844 before extending the treatment.

- Origin gets a cloud shadow pass, subtle polar auroras and occasional storms.
- Genesis gets crater rims, impact debris and exposed mineral strata.
- Kepler gets cooled basalt plates, emissive fractures and drifting ash.
- Helios gets turbulent granulation, darker spots and looping prominences.
- Titan gets fractured ice, subsurface blue light and sparse vapor plumes.
- Atlas gets storm systems and granular rings that resolve into debris on approach.
- Voyager gets deep ocean-blue cloud bands, a large vortex and polar light.

Load higher resolution maps only near the active planet. Keep reduced motion and lightweight access intact.

## 2. Spacecraft, passing ships and stations

**Phase 2** First hardware pass implemented. Defer all planetary changes until the final review.

### Mechanical construction

- Start with the hero ship in src/hardware.ts. Check its silhouette from the opening, chase and rear-quarter cameras. Preserve the swept wings and twin engines.
- Build overlapping armor plates with beveled lips, recessed fasteners, inspection hatches, locking lugs and panel gaps that follow the fuselage. Use geometry for silhouette changes and normal maps for small details.
- Give each engine nested nozzle petals, an insulated throat, cooling lines with clamps, heat shields and a gimbal collar. Anchor maneuvering jets to physical ports. Match short bursts to the direction of rotation and show a counter-burst as the ship levels.
- Add canopy seals, a layered reflective visor, a dim instrument panel and a seat silhouette. Include a small EKO serial stencil, rescue arrows and service markings at readable scales.
- Give the passing vessel a separate cargo frame with tank saddles, radiators and offset engines. Use a simpler mesh at distance. Give each station visible bearing housings, antenna feeds and maintenance access appropriate to its function.

### Material and lighting pass

- Separate satin ceramic paint, brushed aluminum, dark carbon composite, heat-stained titanium and coated glass. Use distinct metalness and roughness values, subtle directional normal detail and a low-cost environment reflection.
- Localize wear to panel lips, service areas and hot exhaust surfaces. Keep clean areas for contrast. Filter tiny seams and decals to avoid shimmer during flight.
- Let planet color softly illuminate the underside. Keep the hull readable during eclipses. Vary exhaust length and nozzle glow with thrust while keeping navigation lights distinct.
- Merge static geometry, instance repeated parts and remove fine hardware at distance. Compare frame times with the current build on the same device.

**Review gate** Capture the opening, a bank, an eclipse and the Atlas arrival on desktop and phone. Check for floating components, clipped wings, glare over text and station overlap. Keep docking disabled.

## Progress through Phase 5

- Phase 3 updated the type scale, focus states and header links. Moving to another orbit clears manual camera rotation and zoom.
- Phase 4 added a printable #overview route with direct links to projects, contributions and the r?sum?. Browser navigation is tested. The timed recruiter study is still pending.
- Phase 5 expanded four case studies with problem, implementation, outcome and limitations. The existing interactive exhibits remain available. Internship evidence and project descriptions draw on the supplied r?sum? and portfolio content.

## 3. Typography and navigation

Use Space Grotesk for the name and headings, a readable body face and IBM Plex Mono for telemetry. Test a new heading face against this baseline before adding another font download. Keep paragraph text at least 16 CSS pixels and reserve capitals for short labels. Put Projects, Experience, Résumé and Contact in the header with visible keyboard focus.

## 4. Recruiter experience and résumé alignment

Make the first screen useful in 30 seconds. Keep the expedition as an optional route.

- Show Ekjot Singh, the target role, a concrete example of work and availability. Place View projects and Résumé alongside Begin expedition. Keep both actions available while WebGL loads.
- Offer a Quick overview link to a lightweight, printable summary with selected work, internship, skills, education, credentials and contact. Reuse the same content source as the 3D chapters.
- Use plain section names alongside destination names. Direct links should open the requested content immediately, preserve browser history and work with motion disabled or WebGL unavailable.
- Verify role title, affiliation, dates and achievements against the supplied ML résumé. Distinguish open-source contributions from employment. Link individual pull requests and identify their actual status.
- Connect each skill to a project or contribution. Remove outdated mountain copy. Avoid unsupported performance numbers and proficiency percentages.

**Recruiter check** Ask a first-time visitor to identify the role, explain one project, find internship evidence and locate the résumé in 30 seconds. Record where they hesitate. Verify that résumé access takes one action and project evidence or contact takes at most two from home, including on mobile. Test keyboard-only navigation and 200% zoom.

## 5. Project evidence

Lead with DRISHTI and Lecture AI. Show the problem, personal contribution, stack, one screenshot or short demo, a verified result, a limitation and source link. Include a deep link for each case study. Give BEYOND its own concise rendering and performance breakdown.

## 6. Contact and footer

Show email, copy email, GitHub, LinkedIn, résumé and return to Earth. Keep internship inquiries separate from freelance project inquiries. Offer a short service list and a project brief shortcut without requiring a form.

## 7. Verification and release

Test desktop and mobile routes, the map, deep links, flight skip, reduced motion, keyboard focus, PDF delivery and WebGL fallback. Check for shader errors and broken external links. Compare loading time and frame times before and after the art pass. Verify the published résumé and live build after release.

### Phase 6 and 7 local results

Contact now separates internship inquiries from three freelance services. Both paths use editable email drafts. The contact footer includes the resume, social links and return navigation.

With motion disabled, the canvas redraws on demand. A Chrome software-rendering check at 390 by 844 recorded 120 WebGL clears before and 3 after over two idle seconds. This measures idle work only. The build, lint, unit test and 12 browser checks passed. The local PDF matched the supplied file. All eight GitHub project and PR links responded successfully. LinkedIn rejected automated verification. Physical-device profiling and live release verification remain pending.

## 8A. Navigation and readability

The first interaction pass adds a clear Explore view, larger mobile controls, tap picking, ship-centered camera movement and corrected overview text. Mobile destinations are available through Map.  Defer planet surface changes for a separate pass.

## 8B. Layered space environments

The sky now interpolates between seven orbital regions along the flight path. A foreground dust veil absorbs background starlight, with separate star clusters and procedural spiral galaxies behind it. The Atlas route reveals an amber-rimmed silhouette. This is a stylized shader effect. Reduced motion freezes time-driven changes while preserving pointer and route navigation. Planet surfaces remain unchanged.

## 8C. Voyager sky refinement

A blue dust filament and a pair of distant stars fade in after Atlas. Contact and Explore were checked at desktop and phone widths. This pass leaves all planet surfaces and the first six skies unchanged.

## Phase 8D - Guided flights and Explore

Explore stays active between planets, including map jumps and browser history. Return restores the current chapter. Escape skips an active flight first and exits Explore when idle.

Each guided approach has a camera path that settles back into orbit. Origin returns high, Genesis rises from below, Kepler tracks beside the ship, Helios frames a silhouette, Titan dives through ice, Atlas banks across the rings and Voyager coasts into darkness. Long jumps hide intermediate planets. Manual movement bypasses the shot offsets.

## Planet clarity review

[Compare the seven worlds in Chrome](beyond/surface-review.jpg). Both columns use the same camera crop and a controlled 125-second surface clock. The updated shaders were also inspected at 498 seconds. A shared 64 cubed volume replaces the flat projection for terrain and storms. Kepler loses its ring to expose the lava. Origin keeps its original day, night and cloud images. The sky and planet work remain local.

### Original review criteria

The first surface pass reduced perceived clarity on several worlds. Compare each destination against the published baseline at matching camera positions on desktop and mobile. Restore the earlier shading wherever the newer treatment loses detail. Check silhouettes, texture contrast, motion shimmer and ring visibility with stations present. Keep only improvements that read clearly at normal viewing distance. Follow with a final release check.
