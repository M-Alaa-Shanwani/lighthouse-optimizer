# Contributing to Lighthouse Optimizer

Thank you for contributing to **Lighthouse Optimizer**!

## Development Setup

1. Ensure you have **Node.js 22+** and **Git** installed.
2. Fork and clone the repository:
   ```bash
   git clone https://github.com/M-Alaa-Shanwani/lighthouse-optimizer.git
   cd lighthouse-optimizer
   ```
3. Run the offline helper test suite (zero external dependencies required):
   ```bash
   node --test tests/audit.test.mjs
   ```

## Repository Layout

- `skills/lighthouse-optimizer/SKILL.md` — Core agent skill instructions and workflow.
- `skills/lighthouse-optimizer/references/` — Measurement and remediation playbooks.
- `skills/lighthouse-optimizer/scripts/audit.mjs` — Zero-dependency Node CLI helper for running, summarizing, and comparing Lighthouse/PageSpeed JSON reports.
- `skills/lighthouse-optimizer/agents/openai.yaml` — Agent interface metadata.
- `tests/audit.test.mjs` — Offline unit tests using `node:test`.

## Guidelines

- Keep `audit.mjs` zero-dependency (Node.js built-ins only) and keep raw URLs, headers, cookies, and credentials out of summarized output.
- Never include raw `.report.json`, `.report.html`, screenshots, or private site URLs in commits or pull requests.
- Add unit tests in `tests/audit.test.mjs` for any change to `audit.mjs` and ensure `node --test tests/audit.test.mjs` passes.
