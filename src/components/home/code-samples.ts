import { highlight } from 'fumadocs-core/highlight';
import type { CodeTab } from './code-window';

/**
 * Hero 代码窗口的三份接入示例。模型名取自线上定价接口的在售模型；
 * Key 一律从环境变量读取，与 STYLE_GUIDE 的 AICENTOS_API_KEY 约定一致。
 */
const SAMPLES = [
  {
    label: 'cURL',
    lang: 'bash',
    code: `curl https://aicentos.com/v1/chat/completions \\
  -H "Authorization: Bearer $AICENTOS_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "model": "claude-sonnet-5",
    "messages": [
      { "role": "user", "content": "Hello, aicentos!" }
    ]
  }'`,
  },
  {
    label: 'Python',
    lang: 'python',
    code: `import os
from openai import OpenAI

client = OpenAI(
    base_url="https://aicentos.com/v1",
    api_key=os.environ["AICENTOS_API_KEY"],
)

reply = client.chat.completions.create(
    model="claude-sonnet-5",
    messages=[{"role": "user", "content": "Hello, aicentos!"}],
)
print(reply.choices[0].message.content)`,
  },
  {
    label: 'Node.js',
    lang: 'javascript',
    code: `import OpenAI from "openai";

const client = new OpenAI({
  baseURL: "https://aicentos.com/v1",
  apiKey: process.env.AICENTOS_API_KEY,
});

const reply = await client.chat.completions.create({
  model: "claude-sonnet-5",
  messages: [{ role: "user", content: "Hello, aicentos!" }],
});
console.log(reply.choices[0].message.content);`,
  },
] as const;

/** 构建期高亮（静态导出，浏览器不加载 shiki）。窗口两种主题下都是深色，主题固定 */
export async function getHeroCodeTabs(): Promise<CodeTab[]> {
  return Promise.all(
    SAMPLES.map(async (sample) => ({
      label: sample.label,
      code: sample.code,
      node: await highlight(sample.code, { lang: sample.lang, theme: 'github-dark' }),
    })),
  );
}
