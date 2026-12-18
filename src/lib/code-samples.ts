// 模型详情页 API 板块:按端点类型 × 语言生成可复制的调用示例。
// 端点路径来自 pricing.supported_endpoint(如 openai -> /v1/chat/completions)。
// 参考 new-api model-details-api.tsx 与 docs/new-api/AI模型接口.openapi.json 的真实请求结构。

/** 支持的语言,LANGS 的 key 即 Lang 的取值来源 */
export const LANGS = [
  { key: 'curl', label: 'cURL' },
  { key: 'python', label: 'Python' },
  { key: 'typescript', label: 'TypeScript' },
] as const;

/** 示例语言标识:curl / python / typescript */
export type Lang = (typeof LANGS)[number]['key'];

/** 生成示例所需的上下文 */
export type Context = {
  /** 站点基址(不带结尾斜杠),如 https://aicentos.com */
  baseUrl: string;
  /** 存放 API Key 的环境变量名,如 AICENTOS_API_KEY */
  keyEnv: string;
  /** 模型名,如 gpt-5 */
  model: string;
  /** 端点类型:openai / openai-response / anthropic / gemini / embeddings / image-generation 等 */
  type: string;
  /** 已解析(替换过 {model} 占位符)的端点路径 */
  path: string;
};

const USER_MSG = 'Explain quantum entanglement in one paragraph.';

// 把 {model} 占位符替换成真实模型名(Gemini 路径用)
export function resolvePath(path: string | null | undefined, model: string): string {
  return (path || '').replace('{model}', encodeURIComponent(model));
}

// —— OpenAI 兼容(chat/completions 与 responses) ——
function openaiSample(lang: Lang, ctx: Context): string {
  const url = `${ctx.baseUrl}${ctx.path}`;
  const isResp = ctx.type.startsWith('openai-response');
  const fn = isResp ? 'responses.create' : 'chat.completions.create';
  const body = isResp
    ? { model: ctx.model, input: USER_MSG }
    : { model: ctx.model, messages: [{ role: 'user', content: USER_MSG }] };
  const bodyJson = JSON.stringify(body, null, 2);

  if (lang === 'curl') {
    return [
      `curl ${url} \\`,
      `  -H "Authorization: Bearer $${ctx.keyEnv}" \\`,
      `  -H "Content-Type: application/json" \\`,
      `  -d '${bodyJson.replace(/\n/g, '\n     ')}'`,
    ].join('\n');
  }
  if (lang === 'python') {
    return [
      'import os',
      'from openai import OpenAI',
      '',
      `client = OpenAI(`,
      `    base_url="${ctx.baseUrl}/v1",`,
      `    api_key=os.environ["${ctx.keyEnv}"],`,
      ')',
      '',
      isResp
        ? `resp = client.${fn}(\n    model="${ctx.model}",\n    input="${USER_MSG}",\n)\n\nprint(resp.output_text)`
        : `completion = client.${fn}(\n    model="${ctx.model}",\n    messages=[{"role": "user", "content": "${USER_MSG}"}],\n)\n\nprint(completion.choices[0].message.content)`,
    ].join('\n');
  }
  // typescript
  return [
    `import OpenAI from 'openai'`,
    '',
    `const client = new OpenAI({`,
    `  baseURL: '${ctx.baseUrl}/v1',`,
    `  apiKey: process.env.${ctx.keyEnv},`,
    `})`,
    '',
    isResp
      ? `const resp = await client.${fn}({\n  model: '${ctx.model}',\n  input: '${USER_MSG}',\n})\n\nconsole.log(resp.output_text)`
      : `const completion = await client.${fn}({\n  model: '${ctx.model}',\n  messages: [{ role: 'user', content: '${USER_MSG}' }],\n})\n\nconsole.log(completion.choices[0].message.content)`,
  ].join('\n');
}

// —— Anthropic 原生(/v1/messages) ——
function anthropicSample(lang: Lang, ctx: Context): string {
  const url = `${ctx.baseUrl}${ctx.path}`;
  if (lang === 'curl') {
    const body = JSON.stringify(
      { model: ctx.model, max_tokens: 1024, messages: [{ role: 'user', content: USER_MSG }] },
      null,
      2,
    );
    return [
      `curl ${url} \\`,
      `  -H "x-api-key: $${ctx.keyEnv}" \\`,
      `  -H "anthropic-version: 2023-06-01" \\`,
      `  -H "Content-Type: application/json" \\`,
      `  -d '${body.replace(/\n/g, '\n     ')}'`,
    ].join('\n');
  }
  if (lang === 'python') {
    return [
      'import os',
      'import anthropic',
      '',
      `client = anthropic.Anthropic(`,
      `    base_url="${ctx.baseUrl}",`,
      `    api_key=os.environ["${ctx.keyEnv}"],`,
      ')',
      '',
      `message = client.messages.create(`,
      `    model="${ctx.model}",`,
      `    max_tokens=1024,`,
      `    messages=[{"role": "user", "content": "${USER_MSG}"}],`,
      ')',
      '',
      'print(message.content[0].text)',
    ].join('\n');
  }
  return [
    `import Anthropic from '@anthropic-ai/sdk'`,
    '',
    `const client = new Anthropic({`,
    `  baseURL: '${ctx.baseUrl}',`,
    `  apiKey: process.env.${ctx.keyEnv},`,
    `})`,
    '',
    `const message = await client.messages.create({`,
    `  model: '${ctx.model}',`,
    `  max_tokens: 1024,`,
    `  messages: [{ role: 'user', content: '${USER_MSG}' }],`,
    `})`,
    '',
    `console.log(message.content[0].text)`,
  ].join('\n');
}

// —— Gemini 原生(:generateContent) ——
function geminiSample(lang: Lang, ctx: Context): string {
  const url = `${ctx.baseUrl}${ctx.path}`;
  if (lang === 'curl') {
    const body = JSON.stringify({ contents: [{ parts: [{ text: USER_MSG }] }] }, null, 2);
    return [
      `curl "${url}?key=$${ctx.keyEnv}" \\`,
      `  -H 'Content-Type: application/json' \\`,
      `  -d '${body.replace(/\n/g, '\n     ')}'`,
    ].join('\n');
  }
  if (lang === 'python') {
    return [
      'import os',
      'from google import genai',
      '',
      `client = genai.Client(`,
      `    api_key=os.environ["${ctx.keyEnv}"],`,
      `    http_options={"base_url": "${ctx.baseUrl}"},`,
      ')',
      '',
      `resp = client.models.generate_content(`,
      `    model="${ctx.model}",`,
      `    contents="${USER_MSG}",`,
      ')',
      '',
      'print(resp.text)',
    ].join('\n');
  }
  return [
    `import { GoogleGenAI } from '@google/genai'`,
    '',
    `const ai = new GoogleGenAI({`,
    `  apiKey: process.env.${ctx.keyEnv},`,
    `  httpOptions: { baseUrl: '${ctx.baseUrl}' },`,
    `})`,
    '',
    `const resp = await ai.models.generateContent({`,
    `  model: '${ctx.model}',`,
    `  contents: '${USER_MSG}',`,
    `})`,
    '',
    `console.log(resp.text)`,
  ].join('\n');
}

// —— Embeddings ——
function embeddingSample(lang: Lang, ctx: Context): string {
  const url = `${ctx.baseUrl}${ctx.path}`;
  const text = 'The food was delicious and the waiter…';
  if (lang === 'curl') {
    const body = JSON.stringify({ model: ctx.model, input: text }, null, 2);
    return [
      `curl ${url} \\`,
      `  -H "Authorization: Bearer $${ctx.keyEnv}" \\`,
      `  -H "Content-Type: application/json" \\`,
      `  -d '${body.replace(/\n/g, '\n     ')}'`,
    ].join('\n');
  }
  if (lang === 'python') {
    return [
      'import os',
      'from openai import OpenAI',
      '',
      `client = OpenAI(base_url="${ctx.baseUrl}/v1", api_key=os.environ["${ctx.keyEnv}"])`,
      '',
      `resp = client.embeddings.create(model="${ctx.model}", input="${text}")`,
      'print(resp.data[0].embedding[:8])',
    ].join('\n');
  }
  return [
    `import OpenAI from 'openai'`,
    '',
    `const client = new OpenAI({`,
    `  baseURL: '${ctx.baseUrl}/v1',`,
    `  apiKey: process.env.${ctx.keyEnv},`,
    `})`,
    '',
    `const resp = await client.embeddings.create({`,
    `  model: '${ctx.model}',`,
    `  input: '${text}',`,
    `})`,
    '',
    `console.log(resp.data[0].embedding.slice(0, 8))`,
  ].join('\n');
}

// —— 图像生成 ——
function imageSample(lang: Lang, ctx: Context): string {
  const url = `${ctx.baseUrl}${ctx.path}`;
  const prompt = 'A serene koi pond at sunset, ukiyo-e style.';
  if (lang === 'curl') {
    const body = JSON.stringify({ model: ctx.model, prompt, size: '1024x1024', n: 1 }, null, 2);
    return [
      `curl ${url} \\`,
      `  -H "Authorization: Bearer $${ctx.keyEnv}" \\`,
      `  -H "Content-Type: application/json" \\`,
      `  -d '${body.replace(/\n/g, '\n     ')}'`,
    ].join('\n');
  }
  if (lang === 'python') {
    return [
      'import os',
      'from openai import OpenAI',
      '',
      `client = OpenAI(base_url="${ctx.baseUrl}/v1", api_key=os.environ["${ctx.keyEnv}"])`,
      '',
      `resp = client.images.generate(`,
      `    model="${ctx.model}",`,
      `    prompt="${prompt}",`,
      `    size="1024x1024",`,
      `    n=1,`,
      ')',
      '',
      'print(resp.data[0].url)',
    ].join('\n');
  }
  return [
    `import OpenAI from 'openai'`,
    '',
    `const client = new OpenAI({`,
    `  baseURL: '${ctx.baseUrl}/v1',`,
    `  apiKey: process.env.${ctx.keyEnv},`,
    `})`,
    '',
    `const resp = await client.images.generate({`,
    `  model: '${ctx.model}',`,
    `  prompt: '${prompt}',`,
    `  size: '1024x1024',`,
    `  n: 1,`,
    `})`,
    '',
    `console.log(resp.data[0].url)`,
  ].join('\n');
}

/** 示例生成函数签名 */
export type SampleGenerator = (lang: Lang, ctx: Context) => string;

/** 端点类型 -> 生成器;表外的类型统一走 openaiSample 兜底 */
export const GENERATORS: Readonly<Record<string, SampleGenerator>> = {
  openai: openaiSample,
  anthropic: anthropicSample,
  gemini: geminiSample,
  embeddings: embeddingSample,
  'jina-rerank': embeddingSample,
  'image-generation': imageSample,
};

/**
 * 按端点类型挑选生成器。
 * 未知类型(含 openai-response / openai-response-compact)回退到 openaiSample。
 */
export function generatorFor(type: string): SampleGenerator {
  return GENERATORS[type] ?? openaiSample;
}

/**
 * 生成一段代码示例。
 * @param lang curl | python | typescript
 * @param ctx  { baseUrl, keyEnv, model, type, path }
 */
export function buildSample(lang: Lang, ctx: Context): string {
  return generatorFor(ctx.type)(lang, ctx);
}
