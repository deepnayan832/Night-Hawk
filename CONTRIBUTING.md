# Contributing to NightHawk

Thank you for helping improve NightHawk!

## Development Workflow

1. Fork the repository and create a topic branch from `main`.
2. Run setup and baseline verification:
   ```powershell
   pwsh -File .\setup.ps1
   ```
3. Make focused changes while preserving NightHawk's measurement integrity rules:
   - Never fabricate hardware telemetry or present modelled estimates as measured readings.
   - Keep the backend bound strictly to loopback (`127.0.0.1`).
4. Run the Python backend tests and Three.js build checks:
   ```powershell
   Push-Location nighthawk-backend
   ..\.venv\Scripts\python.exe -m compileall -q .
   ..\.venv\Scripts\python.exe -m unittest discover -s tests -v
   Pop-Location
   Push-Location nighthawk-ui
   npm run build
   Pop-Location
   node --check nighthawk-backend/static/app.js
   node --check nighthawk-backend/static/three-scene.js
   ```
5. Open a pull request describing your changes and test results.
