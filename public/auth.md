# aicentos 身份与认证说明（auth.md）

本文件向 AI Agent 与自动化客户端说明 aicentos 文档站及 API 的认证方式。

## 文档站

`https://docs.aicentos.com` 全部内容公开可读，无需认证。机器可读入口：

- 文档目录：`/llms.txt`（各语言 `/en/llms.txt` 等）
- 接口概览（OpenAPI 3.1）：`/openapi.json`
- API 目录（RFC 9727）：`/.well-known/api-catalog`
- 任意页面的 Markdown 版本：请求带 `Accept: text/markdown`，或加 `.md` 后缀

## API 认证（API Key）

aicentos API（`https://aicentos.com/v1`，Gemini 原生格式为 `https://aicentos.com/v1beta`）使用 Bearer API Key 认证：

```http
Authorization: Bearer <你的 API Key>
```

- API Key 在 aicentos 控制台（https://aicentos.com ）的「API Keys」页面创建，详见[快速开始](https://docs.aicentos.com/quickstart)。
- 请求与错误格式兼容 OpenAI 协议；错误码说明见 https://docs.aicentos.com/billing/errors 。

## OAuth 与 Agent 注册

当前平台不提供 OAuth 2.0 / OpenID Connect 授权服务器，也未开放动态客户端注册（DCR）；因此本站不发布
`/.well-known/oauth-authorization-server`、`/.well-known/oauth-protected-resource` 等发现元数据。
Agent 如需访问 aicentos API，请引导用户在控制台创建 API Key 后按上述 Bearer 方式使用。

## 联系方式

- 文档与 API 咨询：https://docs.aicentos.com/enterprise/support
- 服务状态：https://status.aicentos.com
