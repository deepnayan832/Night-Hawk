# Security Policy

## Scope & Threat Model

NightHawk is a **local-first Windows diagnostic application** designed to bind strictly to `127.0.0.1:8765`.

- WLAN discovery uses standard Windows `netsh wlan` commands and passive OS ARP cache lookups (`arp -a`).
- NightHawk does **not** perform packet injection, deauthentication, brute-force attacks, or active network sweeps.
- CSV exports neutralize leading spreadsheet formula characters (`=`, `+`, `-`, `@`, `\t`, `\r`).
- Mutating API endpoints enforce `TrustedHostMiddleware` and local `Origin` validation, and responses include strict Content Security Policy headers.

## Supported Versions

| Version | Supported |
|---|---|
| `1.2.x` (`main`) | Yes |
| `< 1.2` | No |

## Reporting a Vulnerability

Please do not open a public GitHub issue for security vulnerabilities. Instead, report issues privately via GitHub Security Advisories on `deepnayan832/Night-Hawk` with reproduction steps, affected endpoints/files, and potential impact.
