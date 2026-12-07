# Tandem-Wing eVTOL 3D Viewer

A modular, procedural Three.js (r160+) interactive 3D viewer for a tandem-wing electric VTOL aircraft with 8 counter-rotating ducted lift fans, nose tractor propeller, dynamic flight regimes, environments, inspection modes, and bilingual EN/AR (RTL) UI.

## Features
- **Procedural Tandem-Wing eVTOL**: Smaller forward wing + wider rear wing (`~2x` span), 8 embedded ducted lift fans (10 curved blades each, electric-blue inner ducts, counter-rotating neighbors), slender teardrop pearl-white fuselage with bronze accents, dark tinted canopy with interior seats/avionics, T-tail, retractable landing gear pods, and port/starboard/tail navigation lights.
- **Flight Regimes**: Smoothly eased **Hover**, **Transition**, and **Cruise** flight states driving rotor RPMs, aircraft attitude, banking, and escort formation flight.
- **Environments**: **Studio** (architectural apron + contact shadow), **Sky + Clouds**, **Ocean** (animated wave swells & normal maps), and **Terrain** (green canyon/valley with winding river).
- **Inspection & Render Tools**: Wireframe, X-Ray, and Edges modes; 6 animated camera presets (including Top-Down); click-to-pick part inspection with labels; 24h Time-of-Day lighting curve; PNG screenshot & 4K transparent-background export; English / Arabic (RTL) interface.

## Run Locally
```bash
npm install && npm run dev
```
