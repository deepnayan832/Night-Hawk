# NightHawk

**Local Wi-Fi Intelligence · RF Surveying · 3D Indoor Mapping**

Measure your wireless environment. Draw your floors. Inspect measured and modelled coverage.

<p align="center">
  <a href="https://deepnayan832.github.io/Night-Hawk/" target="_blank">
    <img src="https://img.shields.io/badge/Project_Site-GitHub_Pages-00f0ff?style=for-the-badge&logo=googlechrome&logoColor=black" alt="Project Site" />
  </a>
  <a href="https://github.com/deepnayan832/Night-Hawk/actions/workflows/ci.yml" target="_blank">
    <img src="https://img.shields.io/badge/CI-Passing-22c55e?style=for-the-badge&logo=githubactions&logoColor=white" alt="CI Status" />
  </a>
  <a href="https://github.com/deepnayan832/Night-Hawk/actions/workflows/codeql.yml" target="_blank">
    <img src="https://img.shields.io/badge/CodeQL-Enabled-181717?style=for-the-badge&logo=github" alt="CodeQL" />
  </a>
  <a href="LICENSE" target="_blank">
    <img src="https://img.shields.io/badge/License-MIT-22c55e?style=for-the-badge" alt="License" />
  </a>
</p>

<p align="center">
  <a href="ARCHITECTURE.md">Architecture</a> ·
  <a href="HARDWARE_REQUIREMENTS.md">Hardware Guide</a> ·
  <a href="IMPLEMENTATION_STATUS.md">Implementation Status</a> ·
  <a href="https://github.com/deepnayan832/Night-Hawk/issues">Issues</a>
</p>

---

## What NightHawk does

NightHawk is a local-first Windows application for WLAN discovery, floor-plan based RF surveying, multi-floor coverage estimates, and 3D visualization. The desktop app runs locally on your Windows PC. GitHub Pages hosts the project information site only — it cannot run the Python service or access your local Wi-Fi adapter.

> **Measurement integrity:** live adapter signal quality, manually entered measurements, interpolated heatmaps, theoretical RF estimates, and archived/imported datasets are different data sources. NightHawk labels their origin. It does not provide Wi-Fi X-ray vision or infer wall structure from ordinary router signals.

## Current application features

| Module | Capability |
|---|---|
| **Windows Wi-Fi scanner** | Lists visible SSIDs/BSSIDs, signal quality, channel, authentication, and live interface details via `netsh wlan` |
| **Network interfaces** | Discovers physical WLAN adapters with GUID, MAC, radio type, state, and hardware link rates (Rx/Tx Mbps) |
| **Gateway & network info** | Detects local IP, subnet mask, default gateway, DNS servers, gateway ping latency, and internet status |
| **Local device discovery** | Passive subnet device discovery via the Windows ARP table with vendor identification |
| **Channel spectrum & overlap** | Analyzes 2.4 GHz and 5 GHz channel congestion, co-channel interference, and adjacent-channel overlap recommendations |
| **Scan history & comparisons** | Persists Wi-Fi scans in SQLite; diffs scans to track newly appeared, lost, and delta-RSSI access points |
| **Scan data export** | Exports historical scan records to CSV and JSON |
| **Signal quality** | Windows signal percentage and true hardware RSSI (dBm) where exposed; otherwise labelled as an approximate conversion |
| **Home survey** | Create sessions, click a position on the floor plan, save a reading, export CSV |
| **Multi-floor plans** | Add floors with dimensions, elevations, wall geometry, and floor-loss assumptions |
| **Floor-plan editor** | Draw/remove material-labelled walls, edit room dimensions, place the router on a selected floor |
| **Three.js room view** | Bundled Three.js/WebGL geometry with 3D Orbit, Top-Down 2D Orthographic, and Room Walk camera modes |
| **Measured coverage** | Per-floor inverse-distance-weighting (IDW) interpolation using saved survey samples |
| **Predicted coverage** | Per-floor free-space-path-loss model, target-floor wall intersections, simplified floor-slab attenuation |
| **3D RF surface** | Three.js surface mesh with signal strength represented by elevation and colour |
| **Router placement** | Per-floor grid-search ranking using the simplified RF model |
| **ESP32 CSI** | Optional live serial reader; parses ESP32-CSI-Tool CSV vectors into I/Q-derived amplitude and phase |
| **CSI analysis** | Live subcarrier amplitude plot and rolling amplitude variance (not a validated people detector) |
| **Volumetric dataset viewer** | Import `x,y,z,rssi_dbm` CSV data, persist in SQLite, display as a Three.js point cloud |
| **Scan waypoint planner** | Export a bounded serpentine x/y/z waypoint CSV for manual or external scanning |
| **Project backup** | JSON project import/export |
| **Local storage** | SQLite database under the user's home directory (`%USERPROFILE%\.nighthawk\`) |

## What still requires external equipment or validation

- CSI capture requires a compatible ESP32 board flashed with compatible firmware, connected by USB serial.
- The physical motorized scanner is not driven by this release. The waypoint planner exports a scan path; it does not command motors.
- The Windows WLAN scanner should be tested on the actual PC and adapter that will run NightHawk.
- RF wall-loss constants are indicative assumptions; calibrate against measurements for a particular building.
- Floor-to-floor attenuation is a simplified slab-loss allowance, not a full 3D ray tracer.
- Detailed antenna patterns, multipath, furniture, and neighbouring-network interference are not fully modelled.
- No architectural through-wall imaging is provided.

## Requirements

- Windows 10/11 x64
- Python 3.10 or newer
- Node.js 20+ and npm (used once to bundle Three.js locally)
- PowerShell 5.1 or PowerShell 7
- A Wi-Fi adapter with a working Windows WLAN driver for live scanning
- Optional: a compatible ESP32 CSI device and firmware for live CSI serial data

Windows may require **Settings → Privacy & security → Location → Let desktop apps access your location** to enumerate nearby BSSIDs.

## Quick start

Open PowerShell in the project directory.

### 1. Clone the repository

```powershell
git clone https://github.com/deepnayan832/Night-Hawk.git
Set-Location Night-Hawk
```

### 2. Install and build

```powershell
Set-ExecutionPolicy -Scope Process Bypass
.\setup.ps1
```

The setup script creates a local Python virtual environment, installs Python dependencies (FastAPI, Uvicorn, pyserial), installs the local Three.js/esbuild frontend dependencies, builds the bundled Three.js renderer, compiles Python source, and runs the unit tests.

### 3. Start the local app

```powershell
.\start.ps1
```

Open [http://127.0.0.1:8765](http://127.0.0.1:8765). Stop it with `.\stop.ps1`.

Check your machine and adapter with `.\diagnose.ps1`.

## First-use workflow

1. Open **Wi-Fi Scanner** and run a scan.
2. Open **Floor Plan & 3D**, create floors, set elevations and dimensions, then draw internal walls with approximate materials.
3. Choose the floor containing the router and place it on that floor.
4. Open **Home Survey**, create a session, select the floor, walk to a real location and click that point on the plan.
5. Save multiple readings around the home. Use manual dBm input only when you have an actual reading from a suitable instrument or driver.
6. In **Coverage Maps**, compare the measured IDW surface with the theoretical RF model.
7. Use the router optimizer as a candidate-ranking aid, then validate a position with another real walk survey.

## CSI hardware workflow

1. Use a supported ESP32 board and flash a compatible ESP32-CSI-Tool firmware build.
2. Connect the board by USB data cable and confirm Windows exposes a COM port.
3. Open **CSI Sensing**, refresh ports, select the COM port and baud rate, then connect.
4. The default CSI vector column is 25, matching the documented ESP32-CSI-Tool serial plotting layout. Change it when using a firmware fork with different columns.
5. Inspect live amplitude and rolling variance. No person classification or room imaging is performed.

## Volumetric data workflow

The **Volumetric Data** view accepts CSV files with these required headers:

```csv
x,y,z,rssi_dbm
0,0,1.0,-48
1,0,1.0,-56
1,1,1.0,-63
```

Coordinates are in metres and signal values in dBm. Imported points are stored locally in SQLite and rendered as a 3D point cloud. The scan waypoint planner exports a serpentine CSV for an external/manual scanning workflow; it does not move a rig.

## RF model and limitations

NightHawk keeps measurement and modelling separate:

- **Measured coverage:** IDW interpolation over saved samples on the selected floor.
- **Predicted coverage:** free-space path loss, 2D wall-segment crossings on the target floor, and a simplified slab-loss allowance for each floor crossed.
- **Router ranking:** coarse candidate search using the same theoretical model.

The model does not include calibrated antenna radiation patterns, detailed 3D ray tracing, furniture, doors/windows as openings, dynamic interference, or measured material attenuation. Treat predictions as planning estimates, not guaranteed signal levels.

Windows often exposes signal quality as a percentage rather than calibrated RSSI. The approximate display conversion is:

```
estimated_dBm = (signal_percent / 2) - 100
```

The app stores a measurement-source label so estimated and manually entered values are not silently mixed.

## Privacy and local data

- Default data directory: `%USERPROFILE%\.nighthawk\`.
- Database: `nighthawk.sqlite3`.
- Override storage with `NIGHTHAWK_DATA_DIR` (see [`.env.example`](.env.example)) before starting the app.
- FastAPI binds to `127.0.0.1` only, enforces `TrustedHostMiddleware` + local `Origin` CSRF checks on mutating requests, sets strict `Content-Security-Policy` and `X-Frame-Options` headers, and neutralizes spreadsheet formula injection in CSV exports.
- SSIDs/BSSIDs can identify your home network. Review CSV files before sharing them.
- Wi-Fi discovery uses Windows WLAN commands; it does not crack passwords, inject packets, or deauthenticate clients

## System architecture

```mermaid
flowchart LR
    UI["Browser UI (HTML/CSS/JS + Bundled Three.js)"] <-->|"127.0.0.1:8765 (REST + Static)"| API["FastAPI Server (main.py)"]
    API --> WIFI["wifi.py (Windows netsh WLAN)"]
    API --> NET["network_intel.py (ipconfig / ARP / Channel Overlap)"]
    API --> RF["rf.py (FSPL, Wall Loss, IDW, 3D Slab)"]
    API --> CSI["csi.py (Optional ESP32 Serial)"]
    API --> VOL["volumetric.py & scanplan.py"]
    API <--> DB[("SQLite WAL (db.py)")]
```

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | API and database status |
| GET | `/api/hardware/status` | Platform and hardware capability status |
| GET | `/api/wifi/scan` | Windows WLAN scan (with optional auto-persistence) |
| GET | `/api/wifi/history` | List archived Wi-Fi scans from SQLite |
| GET / DELETE | `/api/wifi/history/{scan_id}` | Retrieve or delete a specific historical scan |
| GET | `/api/wifi/history/compare` | Compare two scans (new APs, dropped APs, Δ dBm) |
| GET | `/api/wifi/history/export.csv` | Export scan history to sanitized CSV |
| GET | `/api/wifi/history/export.json` | Export scan history to JSON |
| GET | `/api/network/interfaces` | Wireless network interfaces and hardware link rates |
| GET | `/api/network/info` | Local IP, subnet, gateway latency, DNS, and reachability |
| GET | `/api/network/devices` | Local subnet ARP table discovery with vendor OUI lookup |
| GET | `/api/network/channels` | 2.4 GHz & 5 GHz channel congestion and overlap scoring |
| GET / PUT | `/api/project` | Read/save multi-floor project |
| GET | `/api/project/export.json` | Download project JSON |
| POST | `/api/project/import` | Validate/import project JSON |
| GET / POST | `/api/surveys` | List/create survey sessions |
| DELETE | `/api/surveys/{session_id}` | Delete a survey session and its points |
| GET / POST | `/api/surveys/{session_id}/points` | Read/save measurement points |
| GET | `/api/surveys/{session_id}/export.csv` | Export survey samples to sanitized CSV |
| GET | `/api/coverage/measured` | Per-floor measured IDW coverage |
| GET | `/api/coverage/predicted` | Per-floor simplified 3D RF estimate |
| GET | `/api/router/optimize` | Per-floor router-position ranking |
| GET | `/api/csi/ports` | Detect serial ports |
| POST | `/api/csi/start` `/api/csi/stop` | Start/stop live CSI collection |
| GET | `/api/csi/status` `/api/csi/frames` | CSI collector state and recent frames |
| POST | `/api/volumetric/import` | Import measured CSV point cloud |
| GET | `/api/volumetric/points` | Read saved point cloud |
| GET | `/api/volumetric/scan-plan.csv` | Export bounded serpentine waypoints |
| GET | `/docs` | Interactive FastAPI documentation |

## Tests and CI

The GitHub Actions workflow checks:

- Python compilation
- RF formula and interpolation tests
- SQLite persistence tests
- WLAN parser fixture tests
- CSI CSV parsing tests
- Volumetric CSV and scan-plan validation tests
- FastAPI integration tests for multi-floor coverage and imports
- Node.js syntax validation and local Three.js bundle build
- Windows local application smoke test

A green CI run validates code paths in the CI environment. It does not substitute for testing on a real Windows Wi-Fi adapter or with physical ESP32/motor hardware.

## Project documentation

- [Implementation status](IMPLEMENTATION_STATUS.md)
- [System architecture](ARCHITECTURE.md)
- [Hardware requirements](HARDWARE_REQUIREMENTS.md)
- [Upstream research audit](REPOSITORY_AUDIT.md)
- [License notes](LICENSE_AUDIT.md)
- [Contributing guidelines](CONTRIBUTING.md)
- [Security policy](SECURITY.md)

## License

The original NightHawk source is licensed under [MIT](LICENSE). Referenced upstream projects retain their own licenses and terms. The motorized controller and optional hardware protocols are not bundled as third-party code.

---

<div align="center">
  <strong>NightHawk — measure first. Model second. Never fake the signal.</strong>
</div>
