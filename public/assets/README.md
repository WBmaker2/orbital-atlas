# Orbital Atlas asset drop

Place the generated planet outputs here using these names:

- `earth.jpg`
- `jupiter.jpg`
- `mars.jpg`
- `mercury.jpg`
- `venus.jpg`
- `saturn.jpg`
- `uranus.jpg`
- `neptune.jpg`
- `galaxy.jpg`
- `sun.jpg`

All eight planet paths are part of the texture contract. The app uses procedural fallbacks when a file is absent or fails to load, and exposes bounded development-only load states on the scene mount for QA. Record prompt, generation date, provider/model, job ID when the provider exposes one, source URL or source file, and SHA-256 in `provenance.json` for each downloaded image. Surface images are artistic UV projections and are never treated as scientific maps. `sun.jpg` is a native ChatGPT generated 2:1 false-color photosphere texture with granulation and small sunspot groups; it is an explanatory visualization rather than an observational photograph.
