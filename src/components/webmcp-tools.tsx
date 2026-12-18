'use client';

import { useEffect } from 'react';

/**
 * WebMCP（webmachinelearning/webmcp）：在支持 document.modelContext 的浏览器中，
 * 把文档站的读取能力注册为页面工具，供浏览器内的 AI Agent 直接调用。
 * 不支持该 API 的浏览器零副作用；工具只做只读 fetch，不带用户凭证之外的数据。
 */

/** 当前提案的类型尚未进入 TS DOM 库，按注册需要声明最小结构。 */
type ModelContext = {
  registerTool: <Args>(
    name: string,
    tool: {
      description: string;
      inputSchema: Record<string, unknown>;
      execute: (args: Args) => Promise<{ content: Array<{ type: 'text'; text: string }> }>;
    },
    options?: { signal?: AbortSignal },
  ) => Promise<unknown>;
};

export function WebMcpTools() {
  useEffect(() => {
    const modelContext = (document as Document & { modelContext?: ModelContext }).modelContext;
    if (!modelContext) return;

    const controller = new AbortController();
    const options = { signal: controller.signal };
    const textResult = async (response: Response) => ({
      content: [{ type: 'text' as const, text: await response.text() }],
    });

    // 全站文档目录；llms.txt 每行一个 Markdown 链接，Agent 可据此选页。
    modelContext
      .registerTool(
        'aicentos_docs_index',
        {
          description:
            '获取 aicentos 文档站的全站目录（llms.txt，含各页面 Markdown 链接，按 API/客户端/计费/企业级分组）',
          inputSchema: { type: 'object', properties: {}, additionalProperties: false },
          execute: async () => textResult(await fetch('/llms.txt')),
        },
        options,
      )
      .catch(() => {});

    // 单页正文：走 Accept: text/markdown 协商，返回 Markdown。
    modelContext
      .registerTool(
        'aicentos_docs_page',
        {
          description: '读取 aicentos 文档站指定页面的 Markdown 正文',
          inputSchema: {
            type: 'object',
            properties: {
              path: { type: 'string', description: '站内文档路径，如 /quickstart、/billing/pricing、/api/chat/claude' },
            },
            required: ['path'],
            additionalProperties: false,
          },
          execute: async ({ path }: { path?: string }) => {
            if (typeof path !== 'string' || !path.startsWith('/')) {
              throw new Error('path 必须是以 / 开头的站内路径');
            }
            const response = await fetch(path, { headers: { Accept: 'text/markdown' } });
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            return textResult(response);
          },
        },
        options,
      )
      .catch(() => {});

    // 实时模型状态：本站 Worker 代理的公开 JSON（模型可用率/延迟）。
    modelContext
      .registerTool(
        'aicentos_status',
        {
          description: '查询 aicentos 各模型实时可用率、响应延迟与在线状态（公开状态接口的 JSON）',
          inputSchema: { type: 'object', properties: {}, additionalProperties: false },
          execute: async () => {
            const response = await fetch('/proxy/status', { headers: { Accept: 'application/json' } });
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const payload = await response.json();
            return { content: [{ type: 'text' as const, text: JSON.stringify(payload) }] };
          },
        },
        options,
      )
      .catch(() => {});

    return () => controller.abort();
  }, []);

  return null;
}
