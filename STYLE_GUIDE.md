# 文档风格指南

全站 MDX（`content/`）的写作与格式标准。新页面照此写，改旧页面照此归一。

## 1. 术语表（统一写法）

| 统一写法 | 不要写 |
| --- | --- |
| aicentos（小写） | AiCentos / AICENTOS（环境变量名除外） |
| API Key | API key / apikey（代码、错误信息原文除外） |
| Base URL | Base Url / BaseURL |
| 模型广场、控制台 | 其他叫法 |

环境变量（`AICENTOS_API_KEY`、`ANTHROPIC_BASE_URL`）与界面原文（如按钮上的英文）保持原样，不受上表约束。

## 2. 标点与空格

- 中文与英文/数字之间加一个半角空格（盘古之白）：`创建 API 密钥`、`87 个模型`。
- 中文语境用全角标点：`，。：；？！`。代码、路径、URL 内除外。
- 全角标点后再空一格接英文时，不加多余空格。

## 3. Frontmatter

```mdx
---
title: "快速开始"            # 无句尾句号
description: "三步接入：注册账户 → 创建 API 密钥 → 在客户端填上 Base URL 和 Key"   # 无尾句号
icon: "Rocket"              # lucide 图标名；子页面与所在分组风格一致
---
```

- `description`：一句话讲清这页讲什么、怎么用，**不带尾句号**。
- `icon`：客户端页用 `/icons/clients/*.png`，其余用 lucide 名称。

## 4. 页面骨架

**客户端接入页**（`content/clients/`）默认骨架，环节按语义增删：

```mdx
## 准备工作          ← 账号 / 版本 / 前置说明
## 需要填写的配置     ← Key、Base URL 等参数表
## 配置步骤          ← 主体
## 测试              ← 验证接入成功
## 注意事项          ← 坑与限制
## 相关链接          ← 官方文档等外链
```

- 标题名不要同义漂移：用「测试」不用「验证/验证步骤」，用「准备工作」不用「安装前准备」。
- 短教程可省略环节，但**不要发明同义新标题**。

**API 接口页**（`content/api/`）固定开头：紧跟 frontmatter 一行端点代码 span（`` `POST /chat/completions` ``），随后鉴权、参数、请求/响应示例。

## 5. 代码块

- 命令必须标注语言：```` ```bash ````；JSON 用 `json`、TOML 用 `toml`。
- 纯输出内容可不标语言。
- SDK 示例统一读取 `AICENTOS_API_KEY`：Python 使用 `import os` 和 `os.environ["AICENTOS_API_KEY"]`，Node.js 使用 `process.env.AICENTOS_API_KEY`。客户端规定的变量名及 JSON/TOML 凭证字段按工具要求保留，不能直接替换为 shell 变量。
- cURL 的 Bearer 鉴权统一写作 `-H "Authorization: Bearer $AICENTOS_API_KEY"`，并在示例或前置步骤中设置 `export AICENTOS_API_KEY="sk-你的-API-Key"`。请求头使用双引号，确保 shell 展开变量；协议格式说明中的密钥占位符不代表环境变量。
- 占位符写法统一：`sk-你的-API-Key`、`你的模型名`，不要混用 `<YOUR_KEY>`、`xxx`。

## 6. 链接

- 站内链接用根相对路径（`/billing/models-list`），不要写 `/models-list` 这类死链。
- 站外链接 `target="_blank" rel="noreferrer noopener"`。
- 不要用编号指引（「见二、」），标题改名后编号会失义。
