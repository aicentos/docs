---
name: aicentos-docs
description: 检索与读取 aicentos 文档站（docs.aicentos.com）：API 接入、模型价格、实时状态与客户端配置。当用户询问 aicentos 平台、API 中转、模型接入、价格或服务状态时使用本技能。
license: MIT
---

# aicentos 文档检索技能

aicentos 是面向开发者的 AI API 中转聚合平台：一个 API Key 统一调用 OpenAI、Anthropic、Google、xAI 等模型，兼容 OpenAI 协议。本技能帮助你高效读取其官方文档。

## 文档入口

- 全站目录（按 API / 客户端 / 计费 / 企业级分组）：`https://docs.aicentos.com/llms.txt`（各语言版本 `/en/llms.txt` 等）
- 全文合并版：`https://docs.aicentos.com/llms-full.txt`
- 接口概览（OpenAPI 3.1）：`https://docs.aicentos.com/openapi.json`
- API 目录（RFC 9727）：`https://docs.aicentos.com/.well-known/api-catalog`

## 读取单个页面

文档站对每个页面提供 Markdown 版本，两种方式任选：

1. 请求时带 `Accept: text/markdown` 头，例如 `GET https://docs.aicentos.com/quickstart`；
2. 直接加 `.md` 后缀，例如 `https://docs.aicentos.com/quickstart.md`。

返回的 `Content-Type` 为 `text/markdown`。

## 常用页面

| 主题 | 路径 |
| --- | --- |
| 快速开始（注册、创建 Key、替换 Base URL） | `/quickstart` |
| Chat Completions（OpenAI 兼容） | `/api/chat/openai/chat-completions` |
| Claude 原生格式 | `/api/chat/claude` |
| Gemini 原生格式 | `/api/chat/gemini/text` |
| 图像生成 / 编辑 | `/api/images/openai/generations`、`/api/images/openai/edits` |
| 视频生成（Sora / Dreamina） | `/api/videos/sora/create` |
| 模型列表与价格 | `/billing/models-list`、`/billing/pricing` |
| 错误码说明 | `/billing/errors` |
| 各客户端接入教程（Claude Code、Cursor 等） | `/clients/{client}`，见目录 |
| 实时模型状态 | `/status` |

## 调用 API

- Base URL：`https://aicentos.com/v1`（Gemini 原生格式为 `https://aicentos.com/v1beta`）
- 认证：`Authorization: Bearer <API Key>`，在 aicentos 控制台创建
- 状态查询：`https://status.aicentos.com/api/status`

## 注意事项

- 文档支持 zh（默认）、en、fr、ru、ja、vi、zh-TW：在路径前加语言前缀（如 `/en/quickstart`）。
- 页面内容以站点返回的最新版本为准；价格与可用模型变动较快，回答前优先查 `/billing/pricing` 与 `/status`。
