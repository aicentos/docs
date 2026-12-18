# 参与贡献 / Contributing

感谢你愿意改进 aicentos 文档。无论是修错别字、补客户端教程，还是翻译新语言，都欢迎。

Thanks for helping improve the aicentos docs — typo fixes, new client guides and translations are all welcome.

## 快速开始 / Getting started

需要 Node.js 22+ 与 npm 10.9.8：

```bash
npm install --global npm@10.9.8
npm ci
npm run dev
```

默认分支为 `main`，PR 请提交到该分支。

The default branch is `main`; please target your PRs there.

## 改文档 / Editing docs

- 正文在 `content/`（MDX），根目录为简体中文，其余语言在对应子目录（`en/`、`zh-TW/`、`ja/`、`fr/`、`ru/`、`vi/`）。
- 写作与格式遵循 [`STYLE_GUIDE.md`](STYLE_GUIDE.md)：术语统一（aicentos 小写、API Key、Base URL）、中英文之间加空格、frontmatter 规范、代码块标注语言。
- 改中文原文时，尽量同步其他语言版本；做不到时在 PR 描述里注明哪些语言待同步。
- 示例中的密钥一律用占位符 `sk-你的-API-Key`，不要提交真实 API Key、账号信息或内部地址。
- 双协议口径不要写反：OpenAI 格式 `https://aicentos.com/v1`，Claude / Anthropic 格式 `https://aicentos.com`（不带 `/v1`）。
- 新增页面后检查对应目录的 `meta.json` 导航是否需要登记。

## 改站点代码 / Editing site code

- 站点代码在 `src/`，静态资源与 Worker 在 `public/`，构建脚本在 `scripts/`。
- 提交前跑：

```bash
npm run lint
npm run types:check
```

- 改 API 端点文档时，同步更新 `public/.well-known/api-catalog` 与 `public/openapi.json`。
- `_headers` / `_redirects` 的路径通配符只能出现在路径末尾，中间通配会导致 Cloudflare 部署失败。

## 提交 PR / Pull requests

1. Fork 本仓库，从 `main` 切出你的分支。
2. 一个 PR 只做一件事，标题说明改了什么（如 `docs: 修正 Codex 接入页 Base URL`）。
3. PR 描述写清改动范围、涉及语言，以及本地验证结果（lint / types:check / dev 预览）。
4. CI 会跑 lint、类型检查与完整构建；请确保通过后再请求 review。

## 报告问题 / Reporting issues

文档错误、死链、翻译问题请开 Issue，附上页面 URL 与期望内容。安全漏洞不要开公开 Issue，按 [`SECURITY.md`](SECURITY.md) 私下报告。

For docs errors or dead links, open an issue with the page URL. For security vulnerabilities, follow [`SECURITY.md`](SECURITY.md) instead of filing a public issue.

## License

提交即表示你同意你的贡献以 [MIT](LICENSE) 许可发布。
By contributing, you agree that your contributions are licensed under the [MIT License](LICENSE).
