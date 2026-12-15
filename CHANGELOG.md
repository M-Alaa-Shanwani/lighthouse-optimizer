# Changelog

All notable changes to **Lighthouse Optimizer** will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-12-15

### Added
- **`lighthouse-optimizer` Agent Skill (`skills/lighthouse-optimizer/`):** Structured audit-to-remediation workflow targeting 100/100 across Performance, Accessibility, Best Practices, SEO, and any additional Lighthouse categories for both mobile and desktop.
- **Measurement & Remediation Playbooks:** Detailed guides in `references/measurement.md` and `references/remediation.md` covering Core Web Vitals (FCP, LCP, TBT/INP, CLS, Speed Index), accessibility tree & contrast fixes, security/best-practices checks, and dynamic-site SEO.
- **Zero-Dependency Node Helper (`scripts/audit.mjs`):**
  - `run`: Sequential multi-run mobile + desktop Lighthouse execution with `.audit-plan` batch integrity manifest.
  - `report`: Offline aggregation (median, min, max, weighted audit failures, crawl checks, privacy-preserving URL/setting fingerprints).
  - `compare`: Enforces matched route, device, version, and settings signatures before computing score and metric deltas.
- **Offline Test Suite (`tests/audit.test.mjs`):** 10 unit tests covering device separation, URL/header redaction, even-sample medians, error handling, and credentialed URL rejection.
- **SEO Landing Page & CI/Release Automation:** GitHub Actions cross-platform test workflow, `v*.*.*` skill release packaging, and GitHub Pages site (`docs/`).
