# The Last Signal — Development plan

**Owner** Ekjot Singh · **Status** Phase 2.5 environment implemented · **Target** An interactive 3D portfolio that a freelance client or ML recruiter can use immediately.

## The experience

A signal pulses in a silent mountain valley. A traveler in an orange jacket stands at the ridge, facing a distant observatory. Follow the signal across a suspension bridge. At the station, EKO, a small maintenance robot, wakes up and guides you to a workbench, an archive and a radio. In the final room, the jacket hangs beside a window overlooking the bridge you crossed.

The visitor controls when to travel. A real perspective camera moves between authored viewpoints. No scrolling through stacked scenes, forced introduction, compulsory game mechanics or flat illustration used as a substitute for geometry. Long project details can scroll inside accessible reading panels.

### Two equally important paths

| Visitor | First choice | What success looks like |
| --- | --- | --- |
| Curious explorer | Enter station | Cross the bridge, inspect an object, reach the radio and return to the ridge |
| Freelance client | Work or Hire me | See a real interface, what Ekjot built and how to request a similar project |
| Recruiter | Projects, Open source or Résumé | Verify a contribution or open a reviewed résumé without watching a cinematic |
| Keyboard, reduced-motion or low-power visitor | Quick navigation or lightweight view | Reach the same content and contact links without operating a 3D camera |

Keep Work, Contact and a clearly labeled menu available from the first usable frame. Name the owner and services in plain language. Confirm availability before publishing. The title and story should never obscure the offer.

## How to use this plan

Work in order. Check a box only after verifying it. For every phase, record the commit, browser, device, viewport, test results and outstanding issues in docs/progress.md. Include a short video of camera work and screenshots of static layouts. Label simulated devices separately. End each phase with a runnable build and a small commit. Keep main usable.

| Phase | Deliverable | Estimated focused days | Depends on |
| --- | --- | ---: | --- |
| 1 | Navigable blockout | 2–4 | Clean repository |
| 2 | Art-directed ridge | 5–8 | 1 |
| 3 | Playable bridge crossing | 3–5 | 2 |
| 4 | EKO animation | 3–5 | 3 |
| 5 | Station and room navigation | 5–8 | 3, integrate 4 |
| 6 | Project archive | 3–5 | 5, verified content |
| 7 | Workshop and radio | 3–5 | 5–6 |
| 8 | Atmosphere and sound | 2–4 | 7 |
| 9 | QA and release | 4–7 | 8 |

**Planning range** 30–51 focused days for one developer. Re-estimate after Phase 3 using measured progress. Custom modelling and gathering product evidence are the largest uncertainties. Collect real project screenshots, demo footage and permission to display material while building the first scene.

## Phase 1 — Prove the camera and controls

**Goal** Make the entire ridge → bridge → doorway route work with simple geometry before investing in art.

- [x] Create branch phase/01-blockout. Check Node, npm and Blender availability. Blender is optional for the blockout. No Blender executable was found on PATH during planning.
- [x] Set up Vite React TypeScript directly in the repository while preserving existing files. Commit package-lock.json.
- [x] Install three, @react-three/fiber, @react-three/drei, gsap and zustand. Add @types/three, Vitest and Playwright as development dependencies. Pin compatible versions in the lockfile. Keep the first scene independent of remote assets.
- [x] Render a semantic HTML header and content links immediately. Lazy-load one full-viewport canvas behind the interface. Provide a lightweight view even if WebGL fails to initialize.
- [x] Model a ridge, valley floor, bridge deck, two towers, observatory cylinder, door and dish with primitive meshes. Use metres, Y up, forward toward negative Z. Start with a 30 m bridge and a 2 m high doorway for scale.
- [x] Mark four camera poses with position, focus point and field of view. Build Enter, Skip, Back and Reset. Use one animation clock and cancel old transitions before starting new ones.
- [x] Implement keyboard activation, Escape, pointer drag with constrained yaw and pitch, and tap-versus-drag detection. Do not capture the scroll wheel. Disable automatic camera drift under reduced motion.
- [x] Add scripts for dev, build, preview, lint, test and test:e2e. Test navigation state separately from rendering.

**Pass when** A fresh install builds, the camera crosses the bridge and returns without clipping, repeated clicks cannot start overlapping transitions, and disabling WebGL still provides working contact and project links. Test at 1440×900 and 390×844.

## Phase 2 — Build the ridge

**Goal** Make a single real-time view compelling enough to be the homepage.

- [x] Create an original silhouette with a dark forested cliff on the left, a warm sky, a vermilion station on the right and a clear path across the valley. Keep overlay text in HTML.
- [x] Sculpt or generate terrain at three detail levels. Add distance fog, a sky gradient, a warm directional light and cool ambient fill. Verify depth by moving the camera sideways.
- [x] Build the exterior as reusable meshes. Separate dish pivot, door leaves, beacon, railings, windows and catwalk. Verify scale and pivot positions directly in procedural meshes.
- [x] Add bridge supports, hanging cables, planks and anchor points. Instance repeated vegetation and deck pieces. Animate only visible wind, beacon and dish elements.
- [x] Create separate wide and portrait camera compositions. On phones keep the station and the traveler legible above the controls. Check text contrast against the brightest sky.
- [x] Record initial network transfer, draw calls, triangles, frame times and GPU memory indicators before adding postprocessing.

**Pass when** The station is recognizable from two distinct camera angles, foreground and distant objects show real parallax, and key actions stay legible on portrait and landscape screens.

## Phase 2.5 — Environmental realism

- [x] Replace repeated rock forms with continuous granite cliffs.
- [x] Add fir and pine clusters, grasses, wildflowers and distant forests.
- [x] Inspect the mist, mountain layers and landing at the ridge and mid-crossing. Verify portrait layout.

## Phase 3 — Direct the crossing

**Goal** Deliver the first independently usable release candidate.

| Approximate time | Camera cue | Implementation check |
| --- | --- | --- |
| 0–0.8 s | Leave the ridge past the traveler | Ease in, keep the horizon level |
| 0.8–2.4 s | Follow the bridge over the valley | Sample a smooth curve by distance, clear rails and cables |
| 2.4–3.4 s | Rise toward the entrance | Aim at the door, ease out, preload the landing |
| 3.4–4.0 s | Doors open and camera settles | Enable interactions only at a stable destination |

- [ ] Drive separate position and look-at curves from one timeline. Clamp frame deltas on tab resume. Avoid sudden roll, camera shake or large FOV changes.
- [ ] Add a visible Skip control. Reduced motion jumps directly to the destination. Back during travel cancels cleanly. A slow asset download holds the camera at a safe pose and offers retry or lightweight mode.
- [ ] Add a doorway view with a working project index and contact action. Do not expose unfinished room controls.
- [ ] Test enter, skip, back, repeat, resize, rotate, background tab and failed asset load. Run ten crossings and inspect memory and frame timing.

**Stop and review** Verify a production build on a laptop and a real phone. Save a short recording and performance numbers. If the crossing stutters, simplify shadows, vegetation, textures and render resolution before building the station. If it feels disorienting, shorten travel and stabilize the aim. Do not start additional rooms until the crossing is reliable.

## Phase 4 — Give EKO a personality

- [ ] Sketch a small ivory and orange robot with a lens, antenna and two mechanical legs. Model movable parts around local pivots. Use named joints for head, lens, legs and antenna.
- [ ] Implement sleeping, waking, idle, tracking and guiding states. Smooth and clamp head tracking. Add a blink and a short acknowledgment on tap.
- [ ] Author a short walk with planted feet and a body weight shift. Place EKO on a tested path clear of geometry. Stop updates when offscreen.
- [ ] Make EKO optional. Provide all guidance as ordinary labels. Reduced motion uses resting poses.

**Pass when** EKO reacts to a click or tap, returns to idle, never blocks navigation and can be removed entirely without losing functionality.

## Phase 5 — Open the station

- [ ] Reuse one interior shell and lighting setup. Create four principal environments across the whole site: exterior, hub with archive, workshop and radio room. Treat research and skills as objects in these rooms.
- [ ] Build a central table, journal, archive reader, workbench and radio. Give each interactive object a generous invisible hit mesh and a matching keyboard-accessible HTML control.
- [ ] Assign stable destinations such as #ridge, #hub, #work, #work/drishti, #services and #contact. Resolve deep links without forcing a replay. Restore focus to the originating control after closing a panel.
- [ ] Load neighboring assets while idle. Keep a single renderer. Dispose of unneeded geometries, materials and textures only when no active room shares them.
- [ ] Add a station map, Back to hub and an always-available lightweight view. Check browser Back and Forward through every route.

**Pass when** Every destination is reachable without a mouse, the URL can reopen a project directly, and walking away from an object cannot leave stale labels or an invisible overlay.

## Phase 6 — Make the archive persuasive

- [ ] Store content in typed project records shared by the 3D reader and HTML view. Include problem, intended user, personal role, design decision, evidence, limitation, repository and next action.
- [ ] Animate a cartridge sliding into the terminal once. Let users jump straight to a readable panel. Place real interface captures before implementation details.
- [ ] Prepare the following evidence. Exclude incomplete entries from publication.

| Entry | Interactive treatment | Evidence required |
| --- | --- | --- |
| DRISHTI | Toggle detections on a short clip | Privacy-safe footage, actual model output, hardware and measured latency if claimed |
| Lecture assistant | Select a sample question and inspect retrieved passages | Real source excerpts with permission and saved results, clearly marked as prerecorded |
| Lexora | Inspect a highlighted clause | Synthetic example document and a genuine product capture |
| FLN | Expand a contribution to see the issue and fix | Link upstream PRs 864, 873, 877 and 878 in vicharanashala/fln, describe personal scope |

- [ ] Present a real responsive website or dashboard case study for clients. If there is no commissioned example yet, show this portfolio's design process as a self-initiated case study.
- [ ] Add the journal with education, interests and a reviewed résumé. Confirm public contact details and role wording before uploading a PDF.

**Pass when** A client can identify what was designed and built, and a recruiter can verify at least one engineering contribution without leaving the page to search. Never imply that a recorded example is live inference.

## Phase 7 — Turn interest into an inquiry

- [ ] Place responsive web design, dashboard development and AI integration examples on the workbench. Each service needs one example, a concrete deliverable and an inquiry link.
- [ ] Build the closing sunset composition with the radio, jacket, window, cup and EKO. Reuse the exterior landmarks to make the return view spatially consistent.
- [ ] Use an interactive radio dial to reveal contact details. Offer a visible email address, copy button with failure feedback, mailto link and GitHub link independently of the dial.
- [ ] Keep the first version backend-free. Never show a sent confirmation for opening a mail client. Add a form only when delivery, abuse protection and error handling can be tested.

**Pass when** A visitor can contact Ekjot from the opening screen in one action and from a case study with the relevant service identified.

## Phase 8 — Atmosphere and sound

- [ ] Add small movements that reinforce location: wind on the ridge, distant birds, workshop indicator lights and drifting steam in the radio room. Budget each effect independently.
- [ ] Introduce optional licensed or original ambience only after a user gesture. Default to silent, expose mute and persist the preference. Stop sound when hidden.
- [ ] Tune material roughness, baked indirect light, fog and color balance before adding bloom. Disable expensive effects on the low tier. Avoid flashing signals.
- [ ] Remove unexplained controls, compulsory wait times and decorative labels that compete with project information.

**Pass when** The journey remains understandable in silence and with reduced motion. Check the performance targets again after each added effect.

## Phase 9 — Verify and release

- [ ] Run npm ci, npm run lint, npm test, npm run test:e2e and npm run build from a clean checkout. Serve dist through npm run preview and inspect the production build.
- [ ] Test desktop Chrome, Firefox and Safari where available, Android Chrome and iPhone Safari. Record what was physically tested and what remains unverified.
- [ ] Exercise keyboard-only use, screen reader navigation, 200% zoom, reduced motion, small screens, slow network, blocked audio, lost WebGL context and a missing GLB. Ensure readable fallback and no keyboard traps.
- [ ] Check every external URL, contact action, social preview, metadata, favicon, error state, asset license and résumé. Keep secrets and personal source documents out of the bundle.
- [ ] Prepare a preview deployment for review before public release. Record the last good commit and a rollback procedure. Verify deep links and asset caching from the hosted URL before announcing it.

**Pass when** All essential paths work on the tested devices, any remaining limits are documented and the release can be rolled back to a known good build.

## Technical reference

### Suggested layout after Phase 1

~~~text
src/
  app/          route state, capability detection and preferences
  world/        persistent canvas, lighting, loading and scene ownership
  camera/       poses, paths and interruption handling
  scenes/       ridge, hub, workshop and radio
  actors/       EKO, door mechanism and dish
  ui/           HTML navigation, project reader and lightweight view
  content/      typed project, service and contact records
public/assets/  optimized runtime models, textures and demo media
tests/          navigation, accessibility and browser checks
docs/           progress log, asset register and performance measurements
~~~

**Navigation contract** Keep current destination, requested destination, transition state and overlay state separate. Only one controller writes the camera. Start a trip after required assets resolve. Ignore stale load results. Skip commits the destination pose, Back restores the previous stable pose, and a failed load leaves a usable menu. Update browser history once per deliberate navigation.

**Asset workflow** Model in metres, apply transforms and name moving parts. Keep editable originals backed up separately from runtime files. Record creator, source, license, allowed use, file size and destination in docs/assets.md. Verify an uncompressed export first, then compare Meshopt geometry and KTX2 textures on target devices. Load decoders only when needed. Never commit unreviewed third-party art.

### Performance targets to test

| Metric | Initial target | How to check |
| --- | --- | --- |
| Initial transfer through usable ridge | ≤ 5 MB compressed, excluding later rooms | Cold-cache browser network log |
| First usable scene | ≤ 5 s at 10 Mbps and 100 ms latency | Three cold runs, report median and device |
| Desktop camera travel | 60 FPS target | Record frame times across ten crossings, inspect 95th percentile |
| Mobile camera travel | 30 FPS minimum target | Same route on a real phone after warm-up |
| Interaction | No compulsory intro or camera wait | Open contact and project links during loading |
| Repeat visits | No sustained memory growth | Compare renderer counters after ten complete trips |

These are targets, not measured results. If the budget is missed, cap device pixel ratio, reduce shadow map sizes, lower particle counts and defer distant details. Preserve object readability and navigation. Provide an explicit quality selector and a lightweight option.

## First session finish line

A browser opens on a simple mountain, bridge and station. Pressing Enter moves the camera to the doorway. Skip, Back and Contact work. Reloading the page returns a usable view. Commit this small version before spending time on materials, robot details or atmospheric effects.

## Portfolio review · December 25, 2026

The original checklists are planning notes. This review accounts for the later decision to use six unobstructed chapter views. Keep the chapter links, skippable journey and lightweight reading mode. Retire the desk, workbench and radio controls from the release requirements.

| Phase | Current assessment | Remaining work |
| --- | --- | --- |
| 1, 2 and 2.5 | Core ridge, controls and terrain implemented | Measure on real hardware during release testing. |
| 3 | Crossing works | Repeat ten crossings, check memory and frame time, interrupt loading and rotate a phone. |
| 4 | EKO has not been built | Optional after launch. Test a small guide only if it helps people find work. |
| 5 | Six linked chapters replace the original hub | Test keyboard focus and history. The interiors use layered artwork with WebGL effects. Full 3D rooms are a separate scope decision. |
| 6 | Project summaries, limitations and FLN links are present | Lead with a privacy-safe DRISHTI recording. Add a real Lecture AI retrieval example, a Lexora comparison and a responsive design case study. Review a public résumé before publishing it. |
| 7 | Email and social links work as navigation | Add direct work and inquiry actions on the ridge, a relevant inquiry link in each case study and copy-email feedback. |
| 8 | Visual atmosphere implemented | Keep sound optional. Tune mobile effects against measurements. |
| 9 | Build and Chrome checks exist | Verify an independent checkout, accessibility, physical phones, browser coverage, performance, links, asset rights, metadata and preview deployment. |

### Recommended order

1. Show the product first. Let someone see a flagged event, inspect its timeline and view a report before reading the stack. Label recorded examples clearly.
2. Give clients a short route. Pair each service with a deliverable, an example and an email action. Keep Enter Station for visitors who want the tour.
3. Test the release before more visual work. Use the performance targets above. Check the mobile project panel for clipped actions and make the next step easy to discover.
