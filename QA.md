# Orbital Atlas review — 2026-09-08

## Browser evidence

Reviewed the local app at http://localhost:5183/ using ego-browser. The browser connected after sandbox escalation. These checks used real DOM controls, live layout measurements and the live WebGL context, not a mocked page.

- WebGL2 context created; no WebGL-unavailable fallback or Vite error overlay observed.
- All four bundled Higgsfield images loaded as scene resources.
- All eight planet selections changed the inspector. All eight Interior tabs displayed their corresponding layers and model caveats.
- Pause preserved the simulation date. Reset returned the date to 2000-01-01. Selecting 50 d/s and resuming advanced the simulated date. Numerical frame-rate invariance is separately tested in Vitest; the browser can throttle animation frames.
- Galaxy entry/return controls changed context; true-scale selection returned to Overview with the common distance/radius caption.
- Source dialog opened with NASA/JPL links, initially focused its close control, closed with Escape and restored focus. Update history opened with the dated initial release and science review.
- Trail toggle changed its enabled state. A code review caught Three.js fixed-size buffer truncation; trails now preallocate vertex capacity and use draw ranges, with regression coverage.
- At 1440×900 the canvas and its parent both measured 910×652, fixing the earlier device-pixel-ratio sizing mismatch.
- At 390px and 320px the document width equaled viewport width, with no page-level horizontal overflow. Mobile navigation and header became compact; playback and planet selection precede the inspector; controls have 40–44px heights; scale caveats and source access remain visible.
- Development-only scene diagnostics confirmed finite, radius-based focus distances, transition completion, true-scale Earth radius and an enlarged illustrative cutaway. Diagnostics are excluded from production builds.
- Final live diagnostics observed 255 accumulated trail vertices, approximately 166px Earth surface radius when focused, 199px illustrative cutaway radius, and 177px Earth radius after true-scale camera focus. Galaxy mode hid the solar trails. No runtime exceptions or warning/error console entries were observed in that final flow.

## Visual verification limitation

ego-browser screenshot capture failed three times (two CDP timeouts, then an unable-to-capture response after bringing the tab forward). Further screenshot attempts stopped and an alternative-browser choice was requested. No successful full-page screenshot or screenshot-based visual review is claimed. The supplied local preview remains available for direct human inspection.

## Scientific boundaries

JPL approximate J2000 elements initialize independent Sun–planet Newtonian integrations. This is not a live ephemeris or a full interacting planetary N-body model. Planet–planet perturbations and relativity are omitted. Earth uses the approximate Earth–Moon barycenter elements. Visual orbit compression, enlarged planet sizes, generated textures, galaxy context, and layer cutaways are labeled illustrative. True-scale surface viewing uses a common distance/radius conversion.

No VoiceOver testing or audio features were included. The production build is published through GitHub Pages at https://wbmaker2.github.io/orbital-atlas/.

## Final browser QA — 2026-09-08

The parent task verified the rebuilt app at `http://localhost:5183/` and the persistent production preview at `http://localhost:5193/`.

- Production decoded all nine JPG resources: eight planet textures plus the galaxy backdrop. WebGL canvas was active, with no fallback, runtime exception, or console error.
- Development diagnostics reported all eight `planetTextureStates` entries as `loaded: true, error: false`.
- Saturn reported `ringStatus: radial-bands-cassini-division` and `ringAxis: local-equator; inclination 26.7°; outer radius 2.35`.
- Mercury, Venus, Saturn, Uranus and Neptune each reached `following: true` with `transition: false`; desktop projected focus radii were 134, 167, 90, 171 and 171 px respectively.
- At 320 px viewport width, document `scrollWidth` stayed 320 px. Saturn's mobile ring extent was 132.3 px and fit the viewport; true-scale radius was 44.6 px with the correct scale caption.
- The parent verified the five planet source and focus notes, including the OpenAI image provider wording. No screenshot claim is made; the earlier capture limitation remains.

## Sun QA — 2026-09-08

The parent verified the live Sun flow at `http://localhost:5183/` and the persistent preview at `http://localhost:5193/` with real browser controls and canvas raycasting.

- Production decoded `sun.jpg`; development diagnostics reported all nine texture states loaded with `error: false`, including the Sun.
- A real CDP canvas-center click selected the Sun from the system overview. Sun selection reached `following: true`; the Sun interior reported `selectedRadius: 4.455`, `cameraDistance: 22.275`, `sunSurfaceVisible: false`, `sunHaloVisible: false`, and `sunCutawayVisible: true`.
- One click on the `태양계` navigation returned to system overview with `cameraDistance: 54`, `following: false`, the 기본 정보 tab, `sunSurfaceVisible: true`, `sunHaloVisible: true`, and `sunCutawayVisible: false`.
- The mobile check at 320 px kept document and viewport width equal with no horizontal overflow in both Sun overview and interior states.
- The eight planet selections and interior layers remained regression-clean. Existing orbit physics stayed at eight integrated planets, and the full Vitest suite passed all 15 tests; `npm run check` completed successfully.
- No runtime errors or console errors were observed. No VoiceOver or screenshot-based verification is claimed.

## GitHub Pages release — 2026-09-08

- Repository: `https://github.com/WBmaker2/orbital-atlas`
- Commit: `867924640b53a9580dae43b7bae0c7930897e002`
- Workflow: `https://github.com/WBmaker2/orbital-atlas/actions/runs/34221993859`
- Published app: `https://wbmaker2.github.io/orbital-atlas/`
- Public smoke check returned HTTP 200, showed `은하 전체 보기 / 01`, and transitioned to `태양계 / 01` after the `태양계로 들어가기` action. The deployed page requested the base-prefixed galaxy, eight planet, Sun and provenance assets.
