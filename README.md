# NightHawk

[![Python](https://img.shields.io/badge/Python-3.11%2B-3776AB?logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-Backend-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

## Website preview

![Map simulated signal terrain and load local 3D tools on demand](docs/workspace.jpg)

Open index.html for the simulated signal terrain and radar. Use the Windows setup guide below for the local dashboard, floor plan, coverage maps and point cloud viewer. The viewer loads the bundled Three.js code only when needed.

## Local Wi-Fi Intelligence · RF Surveying · 3D Mapping

Live Static Preview: [deepnayan832.github.io/Night-Hawk](https://deepnayan832.github.io/Night-Hawk/)

## Overview

NightHawk combines a FastAPI RF modeling backend with an interactive web visualizer to simulate multi-floor indoor Wi-Fi signal propagation (FSPL, wall attenuation, floor-slab loss, and inverse distance weighting), ingest volumetric RSSI CSV and CSI IQ captures, analyze channel congestion, and export scan history.

## Architecture

```mermaid
flowchart LR
  UI["Web Frontend (3D Floor & Volumetric UI)"] -->|"REST API"| API["FastAPI Backend (nighthawk-backend/main.py)"]
  API --> RF["RF Core (FSPL + Wall/Floor Loss + IDW)"]
  API --> VOL["Volumetric CSV & CSI Parsers"]
  API --> NET["Network Intel & Wi-Fi Scanner"]
  API --> DB[("SQLite Survey & Scan History Store")]
```

## Key Features

- **3D Multi-Floor RF Propagation**: Computes Free-Space Path Loss (FSPL), wall intersection attenuation, floor-slab loss, and IDW spatial interpolation from real survey points.
- **Volumetric CSV & CSI Parsing**: Validates `x, y, z, rssi_dbm` uploads with a `10 MB` payload ceiling, `100,000`-point cap, finite/range checks, and interleaved IQ amplitude/phase extraction for CSI data.
- **Network Intelligence**: Parses wireless interface hardware metadata, OUI vendor lookups, and channel congestion scores.
- **Scan Planning & History**: Generates bounded 3D waypoint grids, persists floor-scoped survey sessions in SQLite, and supports scan history exports with `sanitize_csv_cell()` formula-prefix escaping.

- **Interactive 3D Showcase & Themes**: Static GitHub Pages preview with Orbit/Top-Down views, 2.4 GHz vs 5 GHz attenuation toggle, motion pause/resume, Canvas 2D projection, Dark/Light themes, and strict `script-src 'self'` CSP.
- **Multi-Floor Plan & History UI**: Fixes 2D floor-plan coordinate projection (`height_m`), CSP-compliant history row event delegation, and WCAG 2.2 AA ARIA labels/contrast across all 10 application views.

## Getting Started

### Prerequisites

- Python `3.11+`

### Run Backend Locally

```bash
git clone https://github.com/deepnayan832/Night-Hawk.git
cd Night-Hawk
pip install -r requirements.txt
uvicorn main:app --app-dir nighthawk-backend --host 127.0.0.1 --port 8765
```

Open the [local NightHawk app](http://127.0.0.1:8765).

## Testing

```bash
cd nighthawk-backend
python -m unittest discover -s tests -v
```

The test suite covers FastAPI endpoints, 3D RF propagation math, CSI IQ parsing, volumetric CSV validation (size ceiling, formula-prefix escaping, range checks), SQLite persistence, scan waypoint planning, network intelligence, and Windows `netsh` parsing.

## Security & Authorized Use

See [SECURITY.md](SECURITY.md) for security controls and vulnerability reporting. Use NightHawk exclusively on networks and environments you own or are explicitly authorized to survey.

## License

MIT License — see [LICENSE](LICENSE).

The static preview supports light and dark themes. The local renderer runs on demand. Rebuild it with `npm install` and `npm run build` in `nighthawk-ui` after editing the Three.js source.
