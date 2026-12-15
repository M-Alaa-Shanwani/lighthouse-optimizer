# Lighthouse Optimizer

An open-source agent skill and zero-dependency Node.js helper for improving real websites toward **100 in every applicable Lighthouse category** on mobile and desktop. Works with static sites, server-rendered pages, CMS themes, SPAs, and hybrid applications.

![Lighthouse Optimizer Demo](assets/demo.gif)

> 🌐 **Website:** https://m-alaa-shanwani.github.io/lighthouse-optimizer/ · 📦 **Latest Release:** [v1.0.0](https://github.com/M-Alaa-Shanwani/lighthouse-optimizer/releases/latest) · 💬 **[Discussions](https://github.com/M-Alaa-Shanwani/lighthouse-optimizer/discussions)**

A perfect score depends on the site, device, and test environment. Intentional restrictions such as `noindex` remain in place, and the skill reports unfinished work and score variation honestly.

---

## Try it

From a local checkout with the Skills CLI available, run the following command in the repository root. The global option makes the skill available across projects for your agent.

```sh
npx skills add . --skill lighthouse-optimizer --global
```

To install directly from GitHub:

```sh
npx skills add M-Alaa-Shanwani/lighthouse-optimizer --skill lighthouse-optimizer --global
```

Or download the packaged skill bundle from [GitHub Releases](https://github.com/M-Alaa-Shanwani/lighthouse-optimizer/releases/latest) and copy [the skill folder](skills/lighthouse-optimizer/) into the personal skills directory supported by your agent (e.g., `~/.codex/skills/lighthouse-optimizer/`). Keep `SKILL.md`, `scripts/`, `references/`, and `agents/` together.

## Example requests

> Use `$lighthouse-optimizer` to improve the home, listing, and detail pages on mobile and desktop. Preserve the design and checkout flow. Show the median and range before and after.

> Review my two PageSpeed reports. Explain the main bottleneck and which fixes belong in the application or at the CDN. Do not edit the code.

> استخدم `$lighthouse-optimizer` وحسّن نتائج الموبايل والديسكتوب مع الحفاظ على التصميم والبيانات الديناميكية. سيب الأرشفة مقفولة على نسخة التجربة.

## What gets measured

- Reads all categories reported by Lighthouse (**Performance**, **Accessibility**, **Best Practices**, **SEO**, and additional scored categories).
- Traces failing audits to the responsible serving layer (templates, bundler, assets, headers, or CDN) and verifies visual, keyboard, and post-hydration behavior after edits.
- Distinguishes field measurements from lab tests, and local runs from deployed production results.
- Uses the zero-dependency [Node helper](skills/lighthouse-optimizer/scripts/audit.mjs) to analyze saved JSON offline or orchestrate sequential mobile/desktop runs while keeping URLs, headers, and credentials private. See the [measurement guide](skills/lighthouse-optimizer/references/measurement.md) and [remediation playbook](skills/lighthouse-optimizer/references/remediation.md).

## Test the helper

Use Node.js 22+ with the built-in test runner. The offline tests use synthetic inputs and need no browser, external packages, or network access:

```sh
node --test tests/audit.test.mjs
```

Keep raw reports and screenshots outside this repository; they can include private URLs, headers, and page content.

---

## FAQ & Comparison

### Lighthouse Optimizer vs. running Lighthouse CLI or generic prompts
Running raw Lighthouse once produces noisy single-run scores, while generic AI prompts often mask failures, alter intentional SEO/consent behavior, or skip mobile vs. desktop parity. **Lighthouse Optimizer** enforces multi-run medians with min/max spread, strict before/after settings & route fingerprints, source-level root-cause fixes, and visual + keyboard verification.

### Does it fake 100/100 scores or hide failing elements?
No. The skill explicitly prohibits detecting the audit user-agent, hiding failing elements from assistive tech, suppressing errors, disabling zoom, or deferring critical work just past the measurement window.

### Are any private URLs, cookies, or headers leaked in reports?
No. `audit.mjs` hashes route URLs and settings into SHA-256 fingerprints, rejects URLs containing embedded credentials, and never echoes custom header values or query strings in JSON summaries.

---

## Suggested GitHub Topics

`lighthouse` `pagespeed` `web-performance` `core-web-vitals` `accessibility` `seo` `best-practices` `agent-skills` `ai-agents` `codex` `claude-code` `cursor` `automation` `audit-tool` `performance-optimization` `lcp` `cls` `inp` `nodejs` `open-source`

---

## Contributing, Changelog & Security

- Contributions are welcome! See [CONTRIBUTING.md](CONTRIBUTING.md) and our [Code of Conduct](CODE_OF_CONDUCT.md).
- Release history lives in [CHANGELOG.md](CHANGELOG.md).
- Found a security issue? Please check [SECURITY.md](SECURITY.md) before opening a public issue.
- Questions or ideas? Join [GitHub Discussions](https://github.com/M-Alaa-Shanwani/lighthouse-optimizer/discussions).
- Licensed under the [MIT License](LICENSE).
