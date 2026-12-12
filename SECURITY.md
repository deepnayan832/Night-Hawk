# Security Policy

## Security Posture

NightHawk is a **local-first** Windows Wi-Fi survey and 3D RF visualization platform:

- **Local-Only Binding**: The FastAPI backend binds to `127.0.0.1` by default and does not expose RF telemetry to the public internet.
- **CSV Injection Protection**: Untrusted broadcast SSIDs and metadata exported to CSV are neutralized via `sanitize_csv_cell()` to prevent spreadsheet formula execution.
- **Bounded Uploads**: Volumetric CSV point-cloud imports enforce a strict 10 MB payload ceiling (`HTTP 413`) and finite coordinate/RSSI range validation.
- **Security Headers**: Responses include `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Permissions-Policy`.

## Reporting a Vulnerability

Please report vulnerabilities privately via GitHub Security Advisories on this repository.
