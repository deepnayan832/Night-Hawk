# Contributing to NightHawk

Contributions to RF modeling, volumetric visualization, backend APIs, security hardening, and test coverage are welcome.

## Local Development

1. Fork the repository and create a branch from `main`:
   ```bash
   git checkout -b feat/your-change
   ```
2. Install Python backend dependencies:
   ```bash
   pip install -r nighthawk-backend/requirements.txt
   ```
3. Run the backend test suite before opening a PR:
   ```bash
   PYTHONPATH=nighthawk-backend python3 -m pytest nighthawk-backend/tests -v
   ```

## Guidelines

- Add unit tests under `nighthawk-backend/tests/` for parser, RF model, or API changes.
- Preserve strict input validation and payload ceilings for uploaded CSV/CSI data.
- Keep live demo assets working cleanly on GitHub Pages without hardcoded local backend credentials.
