# Security Policy

## Reporting a Vulnerability

If you identify a security issue in **NightHawk**, please report it privately via [GitHub Private Vulnerability Reporting](https://github.com/deepnayan832/Night-Hawk/security/advisories/new) with reproduction steps and impact details.

## Security Controls

- **Bounded Volumetric CSV Ingestion**: `parse_volumetric_csv()` enforces a `10 MB` payload ceiling (`MAX_CSV_BYTES`), `100,000`-point cap (`MAX_VOLUMETRIC_POINTS`), finite numeric validation, and coordinate/RSSI range bounds.
- **CSV Formula-Prefix Escaping**: `sanitize_csv_cell()` neutralizes leading `=`, `+`, `-`, `@`, `\t`, and `\r` characters for untrusted strings (such as scanned Wi-Fi SSIDs) before CSV export.
- **Path Traversal Prevention**: `safe_source_name()` strips directory components and truncates filenames before persisting source metadata.
- **Authorized Use Only**: NightHawk is intended strictly for authorized indoor RF coverage analysis, site surveys, and educational visualization on networks you own or have explicit permission to assess.

The supported branch is `main`. Please keep scan results, database files and device addresses out of public reports.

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

The API applies response headers against framing and content sniffing. Spreadsheet exports also escape formula prefixes preceded by whitespace.
