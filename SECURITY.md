# Security Policy

## Reporting a Vulnerability

If you identify a security issue in **NightHawk**, please report it privately via [GitHub Private Vulnerability Reporting](https://github.com/deepnayan832/Night-Hawk/security/advisories/new) with reproduction steps and impact details.

## Security Controls

- **Bounded Volumetric CSV Ingestion**: `parse_volumetric_csv()` enforces a `10 MB` payload ceiling (`MAX_CSV_BYTES`), `100,000`-point cap (`MAX_VOLUMETRIC_POINTS`), finite numeric validation, and coordinate/RSSI range bounds.
- **CSV Formula-Prefix Escaping**: `sanitize_csv_cell()` neutralizes leading `=`, `+`, `-`, `@`, `\t`, and `\r` characters for untrusted strings (such as scanned Wi-Fi SSIDs) before CSV export.
- **Path Traversal Prevention**: `safe_source_name()` strips directory components and truncates filenames before persisting source metadata.
- **Authorized Use Only**: NightHawk is intended strictly for authorized indoor RF coverage analysis, site surveys, and educational visualization on networks you own or have explicit permission to assess.
