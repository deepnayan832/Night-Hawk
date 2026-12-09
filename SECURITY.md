# Security Policy

## Supported versions

The `main` branch is the only supported version. There are no tagged releases
yet, so fixes land on `main` rather than in a patch branch.

## Reporting a vulnerability

Please report suspected vulnerabilities privately through
[GitHub's private vulnerability reporting](https://github.com/deepnayan832/Night-Hawk/security/advisories/new).

Do not open a public issue, and do not paste scan results, MAC addresses,
SSIDs, credentials, or database files into an issue or pull request.

Please include the affected file or endpoint, the steps to reproduce, and the
impact you believe it has. This is a single-maintainer project, so expect a
best-effort response rather than a guaranteed turnaround.

## How NightHawk is intended to run

These properties define the threat model. A report that shows one of them to
be false is a security issue worth filing.

- **Loopback only.** `start.ps1` starts `uvicorn` with
  `--host 127.0.0.1 --port 8765`, so the API is not reachable from the local
  network. Network-adjacent Wi-Fi and ARP data is meant to stay on the
  machine that collected it.
- **Local data store.** Scan history is a SQLite file at
  `~/.nighthawk/nighthawk.sqlite3`. Set `NIGHTHAWK_DATA_DIR` to relocate it.
  The directory is git-ignored and must not be committed.
- **No accounts, no telemetry.** There is no authentication layer, no remote
  service, and no third-party analytics. The app assumes a single trusted
  local user, which is why it binds to loopback instead of adding auth.

## Data that should never be committed

Wi-Fi scans produce BSSIDs, SSIDs and client MAC addresses, and device
discovery produces local IP and hardware addresses. Treat exported capture
files, `.db` files and generated heatmap data as personal data about both the
operator and bystanders on the surveyed network.

The repository ignores `data/`, `*.db` and `nighthawk.db` for this reason. If
you find those patterns missing from `.gitignore`, that is a bug.

## Automated checks

`.github/workflows/ci.yml` compiles the Python sources, runs the unit test
suite, rebuilds the bundled Three.js renderer, and syntax-checks the frontend.
`.github/workflows/codeql.yml` runs code scanning.

If these workflows report a failure before any step runs, the cause is at the
account level rather than in this repository.
