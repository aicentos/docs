# 安全政策 / Security Policy

## 报告漏洞 / Reporting a vulnerability

如果你发现本仓库或 docs.aicentos.com 的安全问题（例如 XSS、配置泄露、Worker 代理绕过等），请**不要**开公开 Issue，也不要在公开渠道披露细节。

If you find a security issue in this repository or on docs.aicentos.com (e.g. XSS, leaked configuration, Worker proxy bypass), please do **not** open a public issue or disclose details publicly.

请通过以下方式私下联系我们：

- 邮箱：aicentos.ai@gmail.com（标题注明 `[security] docs`）
- 或在 GitHub 上使用本仓库的 **Security → Report a vulnerability**（私密漏洞报告，如已启用）

报告请尽量包含：受影响的 URL / 文件、复现步骤、影响范围。我们会尽快确认并修复，修复上线后可在征得你同意的情况下致谢。

Please include the affected URL or file, reproduction steps, and impact. We will acknowledge, fix, and — with your permission — credit you after the fix ships.

## 范围 / Scope

- 本仓库代码与文档内容、docs.aicentos.com 站点及其 Cloudflare Worker（`public/_worker.js`）。
- aicentos 平台本身（aicentos.com 控制台、API 网关）的问题也欢迎通过同一邮箱报告，标题注明 `[security] platform`。

## 不在范围内 / Out of scope

- 需要真实 API Key 才能利用、且仅影响自己账号的问题（请直接联系客服）。
- 社交工程、物理攻击、第三方服务自身的漏洞。
- 文档中的占位符示例（如 `sk-你的-API-Key`）不是真实凭证。

## 凭证提醒 / Credential hygiene

不要把真实 API Key 提交到 Issue、PR 或任何公开位置。若你不慎泄露了自己的 Key，请立即在 aicentos 控制台吊销并重新签发。

Never post real API keys in issues, PRs or anywhere public. If you leak your own key, revoke and reissue it immediately in the aicentos console.
