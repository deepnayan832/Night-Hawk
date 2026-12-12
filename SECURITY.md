# Security Policy

## Local-First Privacy Architecture

**NightHawk** binds strictly to loopback (`127.0.0.1`) for the local Windows service and stores measurements only in the user's SQLite database (`%USERPROFILE%\.nighthawk\nighthawk.sqlite3` or `NIGHTHAWK_DATA_DIR`).
- Wi-Fi scanning uses read-only Windows `netsh wlan` discovery; it never injects frames, cracks credentials, or deauthenticates clients.
- Local network device discovery reads the host ARP table passively (`arp -a`).
- The static GitHub Pages showcase never hosts backend telemetry or processes local network data.

## Implemented Hardening Controls

- **Content Security Policy & Security Headers:** Local API sets `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, and strict CSP (`script-src 'self'`).
- **CSV Formula Injection Protection (`CWE-1236`):** Wi-Fi history CSV and survey CSV exports neutralize formula-triggering leading characters (`=`, `+`, `-`, `@`, tab, CR) on untrusted string metadata such as SSIDs and BSSIDs while preserving numeric RSSI values.
- **Streaming Upload Size Bounds:** `/api/volumetric/import` enforces a hard **10 MB** body limit via `Content-Length` pre-check and bounded stream chunk counting, plus a **100,000-point** row cap and finite coordinate/RSSI range checks.
- **No Unbounded Third-Party Script Dependencies:** Three.js is bundled offline into `nighthawk-backend/static/three-scene.js`; no runtime CDN script execution.

## Reporting a Vulnerability

Please report suspected vulnerabilities privately through GitHub Security Advisories on `deepnayan832/Night-Hawk`.
