# Security Policy

## Reporting a Vulnerability

If you discover a security vulnerability in **Lighthouse Optimizer** (such as command injection, unsafe URL/CLI handling, or accidental credential/PII leakage in `audit.mjs` output), please **do not** open a public issue.

Instead, report it privately via [GitHub Security Advisories](https://github.com/M-Alaa-Shanwani/lighthouse-optimizer/security/advisories/new) so it can be reviewed and fixed before disclosure.

## Security & Privacy Design

- **No bundled secrets:** No API keys, tokens, or credentials are bundled in this repository.
- **URL & credential guards:** `audit.mjs` rejects non-HTTP(S) URLs and URLs containing embedded credentials (`user:pass@`), and hashes URLs/settings into fingerprints rather than echoing raw private query strings or custom headers.
- **Trusted CLI boundary:** `audit.mjs run` executes only an explicitly provided Lighthouse CLI JavaScript entry point (`--cli` or `LIGHTHOUSE_CLI`) with `shell: false`.
- **Report hygiene:** Keep raw Lighthouse JSON/HTML reports and screenshots outside the repository (`.gitignore` excludes `*.report.json`, `*.report.html`, and `.lighthouseci/`).
