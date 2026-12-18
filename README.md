<p align="center">
  <img src="public/logo.png" alt="aicentos" width="96" />
</p>

<h1 align="center">aicentos 文档</h1>

<p align="center">
  一把 Key，跑遍所有大模型 —— aicentos AI API 平台的官方文档站源码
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
  <a href="https://docs.aicentos.com">在线文档</a> ·
  <a href="https://aicentos.com">aicentos 官网</a> ·
  <a href="README.en.md">English</a> ·
  <a href="CONTRIBUTING.md">参与贡献</a>
</p>

---

## 这是什么

本仓库是 [docs.aicentos.com](https://docs.aicentos.com) 的源码：基于 Next.js 16、React 19 与 Fumadocs 的静态文档站，介绍如何用一把 aicentos API Key 接入 OpenAI、Anthropic、Google、xAI、DeepSeek 等主流厂商的大模型。

文档内容覆盖：

- **快速开始**：注册、创建 API Key、三步接入
- **客户端接入**：Claude Code、Codex、Cursor、Centfox 等工具的配置教程
- **API 参考**：聊天、图像、视频、模型列表等端点（OpenAI 兼容协议 + Anthropic 协议）
- **计费**：模型定价、充值、用量与账单
- **企业级**：团队、额度管控与审计
- **常见问题** 与模型状态监控说明

> 双协议口径：OpenAI 格式 Base URL 为 `https://aicentos.com/v1`；Claude / Anthropic 格式为 `https://aicentos.com`（不带 `/v1`），同一把 Key 通用。

## 七种语言

全站文档提供七种语言版本，搜索索引按语言本地生成（ZBSearch），无需外部搜索服务：

| 语言 | 目录 | 入口 |
| --- | --- | --- |
| 简体中文（默认） | `content/` | https://docs.aicentos.com |
| English | `content/en/` | https://docs.aicentos.com/en |
| 繁體中文 | `content/zh-TW/` | https://docs.aicentos.com/zh-TW |
| 日本語 | `content/ja/` | https://docs.aicentos.com/ja |
| Français | `content/fr/` | https://docs.aicentos.com/fr |
| Русский | `content/ru/` | https://docs.aicentos.com/ru |
| Tiếng Việt | `content/vi/` | https://docs.aicentos.com/vi |

除 HTML 页面外，站点还提供 Markdown 正文、llms 目录与全文、RSS、站点地图与分享图片，方便 AI Agent 与自动化客户端直接读取（`/.well-known/api-catalog`、`/openapi.json`、`/auth.md` 等入口见 `public/`）。

## 本地开发

需要 Node.js 22 或更新版本、npm 10.9.8（CI 使用 Node.js 24）。依赖以 `package-lock.json` 为唯一安装依据，仓库 `.npmrc` 固定官方 registry。

```bash
npm install --global npm@10.9.8
npm ci
npm run dev
```

安装会自动生成 Fumadocs 配置。常用命令：

```bash
npm run dev           # 开发服务器
npm run lint          # oxlint
npm run types:check   # 生成类型后做 TypeScript 检查（不完整构建）
npm run build         # 静态导出到 out/（含搜索索引与机器可读文档）
```

可选环境变量见 [`.env.example`](.env.example)。写作规范见 [`STYLE_GUIDE.md`](STYLE_GUIDE.md)，贡献流程见 [`CONTRIBUTING.md`](CONTRIBUTING.md)。

## 部署

静态导出产物 `out/` 可部署到 Cloudflare Pages（正式站）或 GitHub Pages：

```bash
npm run build
npm run deploy:cf     # 构建后用 Wrangler 部署到 Cloudflare Pages 项目 aicentos-docs
```

push 到 `main`（命中内容/源码路径）会触发 `.github/workflows/deploy-cf.yml` 自动构建并部署；需先在仓库 Settings → Secrets and variables → Actions 配置 `CLOUDFLARE_API_TOKEN`（Pages Edit 权限）与 `CLOUDFLARE_ACCOUNT_ID`，未配置时部署步骤跳过并给出提示。

| 部署目标 | `PUBLIC_PATH` | `NEXT_PUBLIC_STATUS_API` |
| --- | --- | --- |
| Cloudflare Pages | 默认 `/` | 不设置，浏览器走本站 Worker 代理 `/proxy/status` |
| GitHub Pages | 默认 `/`，项目站可设子路径 | 显式设置上游，浏览器直连 |

注意：构建时会把路径与状态接口配置写入客户端资源，两种目标的产物不能直接互换；`NEXT_PUBLIC_SITE_URL` 配置 SEO 资源使用的正式地址。Cloudflare 侧的 Markdown 内容协商、Link 响应头与状态接口代理由 `public/_worker.js`（Advanced mode）实现，GitHub Pages 不运行 Worker，正式入口以 docs.aicentos.com 为准。

CI：PR 执行 lint、类型检查与完整构建；`centfox` 分支推送按路径触发 lint 与类型检查，完整构建与发布由 Pages 工作流执行。

## 仓库结构

```
content/            文档正文（MDX），根目录为简体中文，其余语言为子目录
src/                站点代码（app 路由、components、lib）
public/             静态资源、_worker.js、.well-known 发现入口、openapi.json
scripts/            构建辅助脚本（agent-skills 索引、IndexNow）
STYLE_GUIDE.md      文档写作与格式标准
```

## aicentos 生态

- [aicentos.com](https://aicentos.com) —— AI API 平台（一把 Key，跑遍所有大模型）
- [Centfox](https://centfox.aicentos.com) —— Aicentos 桌面 AI Agent 客户端，[文档](https://centfox.aicentos.com/docs) · [GitHub](https://github.com/aicentos/centfox)
- [CentCanvas](https://canvas.centfox.aicentos.com) —— AI 画布创作工作台
- [GitHub 组织](https://github.com/aicentos) —— 全部开源仓库

## 参与贡献

发现文档错误、想补客户端教程或翻译？欢迎提 Issue / PR，先看 [`CONTRIBUTING.md`](CONTRIBUTING.md)。安全问题请按 [`SECURITY.md`](SECURITY.md) 私下报告，不要公开披露。

## License

[MIT](LICENSE) © Aicentos
