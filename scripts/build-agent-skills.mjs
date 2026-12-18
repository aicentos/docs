// 生成 /.well-known/agent-skills/index.json（Agent Skills Discovery RFC v0.2.0）。
// 读取 public/.well-known/agent-skills/*/SKILL.md 的 frontmatter，计算 SHA-256 摘要。
// 零依赖，构建前运行；生成的 index.json 随 public/ 一同进入静态产物。
import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SKILLS_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', '.well-known', 'agent-skills');
const INDEX_PATH = join(SKILLS_DIR, 'index.json');
const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://docs.aicentos.com').replace(/\/+$/, '');

/** 解析 SKILL.md 顶部 frontmatter 的单行键值（name/description），值可带引号。 */
function frontmatterField(content, key) {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return null;
  const line = match[1].split(/\r?\n/).find((entry) => entry.startsWith(`${key}:`));
  if (!line) return null;
  return line.slice(key.length + 1).trim().replace(/^["']|["']$/g, '');
}

const entries = [];
for (const item of await readdir(SKILLS_DIR, { withFileTypes: true })) {
  if (!item.isDirectory()) continue;
  const filePath = join(SKILLS_DIR, item.name, 'SKILL.md');
  let content;
  try {
    content = await readFile(filePath);
  } catch {
    continue;
  }
  const text = content.toString('utf8');
  const name = frontmatterField(text, 'name') ?? item.name;
  const description = frontmatterField(text, 'description') ?? '';
  entries.push({
    name,
    type: 'skill-md',
    description,
    url: `${SITE_URL}/.well-known/agent-skills/${item.name}/SKILL.md`,
    digest: `sha256:${createHash('sha256').update(content).digest('hex')}`,
  });
}

entries.sort((a, b) => a.name.localeCompare(b.name));

const index = {
  $schema: 'https://schemas.agentskills.io/discovery/0.2.0/schema.json',
  skills: entries,
};

await writeFile(INDEX_PATH, `${JSON.stringify(index, null, 2)}\n`);
console.log(`agent-skills: 已生成 ${INDEX_PATH}（${entries.length} 个技能）`);
