# Orbital Atlas — implementation plan

Date: 2026-09-08

## Outcome
A complete locally runnable browser app: galaxy context → solar-system exploration → individual planets → labeled illustrative interiors. Deliver source, local preview, production build, science notes and image provenance.

## Visual direction
Refined observatory atlas: warm ivory navigation and information surfaces around a large dark navy 3D space canvas. Clear editorial typography, restrained burnt-orange accent, thin dividers, spacious hierarchy. Main app UI in English, reports in Korean. Desktop side rail, mobile stacked controls. Interactive visuals are semantic UI + real WebGL, never a screenshot of an interface.

## Scope and scientific contract
- React + Vite + Three.js, responsive layout and accessible DOM controls.
- Eight selectable planets, visible orbit paths and actual traveled trails, pause, reset, simulation speed, pointer orbit/zoom and smooth camera transitions.
- Newtonian Sun–planet or full N-body integration using AU/day/solar-mass units and a bounded fixed-step symplectic integrator. Explicitly disclose approximations and initial epoch. No pretending to show live ephemerides.
- Source radii, masses and orbital elements from NASA/JPL; link sources in app and documentation.
- Default illustrative view compresses distances and enlarges planets. True-scale mode uses common distance/radius scaling, selection markers clearly distinguished from physical bodies. Galaxy and cutaways are illustrative, always labeled.
- Every planet gets an inspectable labeled interior, with model uncertainty for gas/ice giants and illustrative layer thicknesses.
- Higgsfield-generated planet surface textures and supporting galaxy visual with stored provenance. Generated textures must be labeled artistic interpretations, not scientific maps.
- Small update-history button dated 2026-09-08. Important exploration actions receive restrained gi-pulse emphasis, respecting reduced motion. No VoiceOver implementation or testing; no audio.

## Work split
1. Orchestrator writes plan, checks scientific sources, commissions Higgsfield assets, reviews and exercises app.
2. gpt-5.6-luna implementation agent writes app/source/docs and meaningful physics tests, integrates supplied images, installs dependencies and builds. Keep each code file under 500 lines.
3. Iterate on concrete browser and numerical findings, then deliver preview and complete source. No GitHub/public deployment unless requested or needed and available; local preview is deliverable.

## Acceptance
- Clean build and physics numerical tests (orbit/energy convergence, bounded steps, finite values).
- Browser renders WebGL; inspect planets; cutaway labels; galaxy/system transitions; pause/speed/reset; scale-mode disclosure; trail toggle; keyboard controls and narrow screen layouts.
- Source/provenance modal and README explain physical model, scale transformations and run/build commands.
