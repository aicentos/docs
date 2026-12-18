<p align="center">
  <img src="public/logo.png" alt="aicentos" width="96" />
</p>

<h1 align="center">aicentos Docs</h1>

<p align="center">
  One key for every major LLM — source of the official documentation site for the aicentos AI API platform
</p>

<p align="center">
  <a href="https://docs.aicentos.com"><img alt="Docs" src="https://img.shields.io/badge/docs-docs.aicentos.com-blue" /></a>
  <a href="https://github.com/aicentos/docs/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/aicentos/docs/actions/workflows/ci.yml/badge.svg?branch=centfox" /></a>
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-green" /></a>
  <img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16-black?logo=next.js" />
  <img alt="React 19" src="https://img.shields.io/badge/React-19-61dafb?logo=react" />
  <img alt="Fumadocs" src="https://img.shields.io/badge/Fumadocs-16-orange" />
</p>

<p align="center">
  <a href="https://docs.aicentos.com/en">Documentation</a> ·
  <a href="https://aicentos.com">aicentos</a> ·
  <a href="README.md">简体中文</a> ·
  <a href="CONTRIBUTING.md">Contributing</a>
</p>

---

## What is this

This repository is the source of [docs.aicentos.com](https://docs.aicentos.com): a static documentation site built with Next.js 16, React 19 and Fumadocs. It explains how to reach models from OpenAI, Anthropic, Google, xAI, DeepSeek and other major providers with a single aicentos API key.

The docs cover:

- **Quickstart**: sign up, create an API key, integrate in three steps
- **Client guides**: setup for Claude Code, Codex, Cursor, Centfox and more
- **API reference**: chat, images, video and model endpoints (OpenAI-compatible + Anthropic protocols)
- **Billing**: model pricing, top-ups, usage and invoices
- **Enterprise**: teams, quota controls and auditing
- **FAQ** and model status monitoring

> Dual-protocol base URLs: OpenAI format uses `https://aicentos.com/v1`; Claude / Anthropic format uses `https://aicentos.com` (no `/v1`). The same key works for both.

## Seven languages

The full documentation is available in seven languages, with per-language local search indexes (ZBSearch) and no external search service:

| Language | Directory | Entry |
| --- | --- | --- |
| 简体中文 (default) | `content/` | https://docs.aicentos.com |
| English | `content/en/` | https://docs.aicentos.com/en |
| 繁體中文 | `content/zh-TW/` | https://docs.aicentos.com/zh-TW |
| 日本語 | `content/ja/` | https://docs.aicentos.com/ja |
| Français | `content/fr/` | https://docs.aicentos.com/fr |
| Русский | `content/ru/` | https://docs.aicentos.com/ru |
| Tiếng Việt | `content/vi/` | https://docs.aicentos.com/vi |

Beyond HTML, the site serves Markdown copies, llms index/full text, RSS, sitemaps and share images so AI agents and automated clients can read it directly (see `/.well-known/api-catalog`, `/openapi.json`, `/auth.md` under `public/`).

## Local development

Requires Node.js 22+ and npm 10.9.8 (CI uses Node.js 24). `package-lock.json` is the single source for installs; `.npmrc` pins the official registry.

```bash
npm install --global npm@10.9.8
npm ci
npm run dev
```

Install generates the Fumadocs config automatically. Common commands:

```bash
npm run dev           # dev server
npm run lint          # oxlint
npm run types:check   # type generation + TypeScript check (no full build)
npm run build         # static export to out/ (search index + machine-readable docs included)
```

Optional environment variables are documented in [`.env.example`](.env.example). Writing rules live in [`STYLE_GUIDE.md`](STYLE_GUIDE.md); contribution flow in [`CONTRIBUTING.md`](CONTRIBUTING.md).

## Deployment

The static export in `out/` deploys to Cloudflare Pages (production) or GitHub Pages:

```bash
npm run build
npm run deploy:cf     # build, then deploy to the aicentos-docs Cloudflare Pages project via Wrangler
```

| Target | `PUBLIC_PATH` | `NEXT_PUBLIC_STATUS_API` |
| --- | --- | --- |
| Cloudflare Pages | default `/` | unset — browser uses the site Worker proxy `/proxy/status` |
| GitHub Pages | default `/`, subpath for project sites | set explicitly — browser connects directly |

Build-time path and status-API settings are baked into client assets, so artifacts for the two targets are not interchangeable. `NEXT_PUBLIC_SITE_URL` sets the canonical address used by SEO resources. Markdown content negotiation, Link headers and the status proxy run in `public/_worker.js` (Advanced mode) on Cloudflare; GitHub Pages does not run the Worker — docs.aicentos.com is the canonical entry.

CI: pull requests run lint, type check and a full build; pushes to `centfox` run path-scoped lint and type checks, with the full build and publish handled by the Pages workflow.

## Repository layout

```
content/            MDX documentation; root is Simplified Chinese, other languages are subdirectories
src/                site code (app routes, components, lib)
public/             static assets, _worker.js, .well-known discovery entries, openapi.json
scripts/            build helpers (agent-skills index, IndexNow)
STYLE_GUIDE.md      documentation writing and formatting standard
```

## aicentos ecosystem

- [aicentos.com](https://aicentos.com) — AI API platform (one key for every major LLM)
- [Centfox](https://centfox.aicentos.com) — Aicentos desktop AI agent client, [docs](https://centfox.aicentos.com/docs) · [GitHub](https://github.com/aicentos/centfox)
- [CentCanvas](https://canvas.centfox.aicentos.com) — AI canvas creation workbench
- [GitHub organization](https://github.com/aicentos) — all open-source repositories

## Contributing

Found a docs error, want to add a client guide or a translation? Issues and PRs are welcome — start with [`CONTRIBUTING.md`](CONTRIBUTING.md). Report security issues privately per [`SECURITY.md`](SECURITY.md).

## License

[MIT](LICENSE) © Aicentos
