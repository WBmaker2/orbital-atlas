# Orbital Atlas

Orbital Atlas is a browser based 3D solar system explorer built with React, Vite and Three.js. It opens in a broad illustrative galaxy view, then lets you enter the solar system, focus a celestial body, inspect source data, and reveal an educational interior cutaway for the eight planets or the Sun.

## Published version

The production build is published through GitHub Pages at [wbmaker2.github.io/orbital-atlas](https://wbmaker2.github.io/orbital-atlas/). Every push to `main` runs the test suite, builds the Vite app, and deploys the `dist` artifact through GitHub Actions.

## Run locally

Use Node.js 22.12+ with npm. The installed Vite 8.2.2 toolchain declares support for Node 22.12+, Node 24, or Node 26+.

```bash
npm ci
npm run test
npm run build
npm run dev
```

The shared workspace version runs on `http://localhost:5183/` so it does not compete with the root project on port 5173.

## Controls

- Select a planet from the bottom strip or click a body in the scene.
- `Focus` animates the camera toward the selected planet. Orbit, pan and zoom with the pointer.
- `Space` pauses or resumes; `R` resets to J2000.0; `G` opens galaxy context; `S` returns to the solar system.
- Playback values are simulated days per real second. `1 d/s` means one simulated day advances per second.
- `Trails` shows the actual traveled path from the current run. Predicted orbit lines are separate and dimmer.
- `Illustrative` enhances visibility. `True scale` applies a common distance and radius scale, so the planets become much smaller relative to their orbits.
- The Sun is selected from the first `천체` chip, stays at the origin, and has no orbital elements or simulated orbit of its own.

## Science contract

The initial state uses JPL approximate orbital elements at J2000.0. Mean anomaly is computed as `M = L - longitude of periapsis`; the argument of periapsis is `longitude of periapsis - longitude of ascending node`. The model uses AU, days and solar-mass units with the Gaussian gravitational constant, and advances each planet with fixed-step velocity Verlet under solar gravity.

This is an educational approximation. It omits planet–planet perturbations, relativistic corrections, spacecraft ephemerides and live updates. The Earth state uses the JPL Earth–Moon barycenter approximation. The displayed date is the simulation date measured forward from J2000.0, not a live sky position.

Physical radii are JPL mean radii. The inspector labels the mass, orbital period and sidereal period values used by the app. Negative sidereal periods are shown as retrograde for Venus and Uranus. Interior cutaways are illustrative models: Earth’s mantle is represented as mostly solid rock that flows slowly; Jupiter’s center is shown as a dilute/fuzzy model with no confirmed sharp solid-core boundary; ice giants use “ices” as a chemical class for a hot dense fluid of water, ammonia and methane, not frozen material.

The Sun inspector uses a 695,700 km radius and 1.9884 × 10³⁰ kg mass, approximate photosphere and core temperatures in °C, and differential rotation values of about 25 days at the equator and 36 days near the poles. The Sun cutaway shows the core, radiative zone, convection zone and photosphere; the chromosphere, transition region and corona are described as the outer atmosphere. The Sun texture is a generated false-color visualization with granulation and sunspots, not an observational photograph.

## Sources

- [JPL approximate positions, Table 1](https://ssd.jpl.nasa.gov/planets/approx_pos.html)
- [JPL astronomical constants](https://ssd.jpl.nasa.gov/astro_par.html)
- [JPL planetary physical parameters](https://ssd.jpl.nasa.gov/planets/phys_par.html)
- [NASA Sun facts](https://science.nasa.gov/sun/facts/)
- [NASA Sun fact sheet](https://nssdc.gsfc.nasa.gov/planetary/factsheet/sunfact.html)
- [JPL astronomical parameters](https://ssd.jpl.nasa.gov/astro_par.html)
- [Mercury facts](https://science.nasa.gov/mercury/facts/)
- [Venus facts](https://science.nasa.gov/venus/venus-facts/)
- [Earth facts](https://science.nasa.gov/earth/facts/)
- [Mars facts](https://science.nasa.gov/mars/facts/)
- [Jupiter facts](https://science.nasa.gov/jupiter/jupiter-facts/)
- [Saturn facts](https://science.nasa.gov/saturn/facts/)
- [Uranus facts](https://science.nasa.gov/uranus/facts/)
- [Neptune facts](https://science.nasa.gov/neptune/neptune-facts/)
- [Oxford 2024 Uranus and Neptune colour re-evaluation](https://www.ox.ac.uk/news/2024-01-05-new-images-reveal-what-neptune-and-uranus-really-look-0)

## Visual assets

The current asset drop contains the original Higgsfield generated `public/assets/earth.jpg`, `jupiter.jpg`, `mars.jpg`, and `galaxy.jpg`, plus five OpenAI (ChatGPT native image generation) UV textures for Mercury, Venus, Saturn, Uranus and Neptune. The eight planet paths are loaded through the same texture allowlist and missing assets fall back safely to generated procedural textures. The supplied images are normalized UV projections; they are artistic and are not factual cartographic maps. Uranus and Neptune keep pale greenish-blue contrast consistent with the 2024 colour re-evaluation.

Asset provenance belongs beside the supplied files. The app’s Sources & method panel identifies the asset treatment and the update-history control records the current science and UI revision.

## Project shape

`src/data` contains sourced content and display metadata. `src/physics` is pure AU/day simulation logic with Vitest coverage. `src/scene` owns visual scale transforms and the Three.js scene boundary. `src/components` contains the UI panels, cutaway, controls and scene host. Each code file is kept below 500 lines.
