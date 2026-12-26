import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));

function git(args, allowFail = false) {
  try {
    return execFileSync('git', args, {
      cwd: root,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', allowFail ? 'ignore' : 'pipe'],
    }).trim();
  } catch (err) {
    if (allowFail) return '';
    throw err;
  }
}

function parseArgs(argv) {
  const opts = { tag: '', repo: '', notesOut: 'release/RELEASE_NOTES.md', updateReadme: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--tag') opts.tag = argv[++i] || '';
    else if (a === '--repo') opts.repo = argv[++i] || '';
    else if (a === '--notes-out') opts.notesOut = argv[++i] || opts.notesOut;
    else if (a === '--update-readme') opts.updateReadme = true;
  }
  return opts;
}

function categorize(subject) {
  const s = subject.trim();
  if (/^feat(\(.+?\))?!?:/.test(s)) return 'feat';
  if (/^fix(\(.+?\))?!?:/.test(s)) return 'fix';
  if (/^(perf|refactor|style)(\(.+?\))?!?:/.test(s)) return 'improve';
  if (/^docs(\(.+?\))?!?:/.test(s)) return 'docs';
  if (/^(ci|chore|build|test)(\(.+?\))?!?:/.test(s)) return 'chore';
  return 'other';
}

const GROUPS = [
  ['feat', '✨ 新增功能'],
  ['fix', '🐛 问题修复'],
  ['improve', '⚡ 优化与重构'],
  ['docs', '📝 文档更新'],
  ['chore', '🔧 工程与自动化'],
  ['other', '📦 其他变更'],
];

const opts = parseArgs(process.argv.slice(2));
const tag = opts.tag || git(['describe', '--tags', '--exact-match'], true) || 'Unreleased';
const repo = opts.repo || process.env.GITHUB_REPOSITORY || 'chenshiyi947-dotcom/sand-rush';
const date = new Date().toISOString().slice(0, 10);

const tagExists = Boolean(git(['rev-parse', '-q', '--verify', `refs/tags/${tag}`], true));
const targetRef = tagExists ? tag : 'HEAD';
const prevTag = git(['describe', '--tags', '--abbrev=0', `${targetRef}^`], true);
const range = prevTag ? `${prevTag}..${targetRef}` : targetRef;

const rawLog = git([
  'log',
  range,
  '--no-merges',
  '--pretty=format:%h%x09%s%x09%an',
]);

const commits = rawLog
  ? rawLog
      .split('\n')
      .map(line => {
        const [hash, subject, author] = line.split('\t');
        return { hash, subject: (subject || '').trim(), author: (author || '').trim() };
      })
      .filter(c => c.subject && !c.subject.includes('[skip ci]') && !c.subject.startsWith('docs: sync README for '))
  : [];

const grouped = Object.fromEntries(GROUPS.map(([k]) => [k, []]));
for (const c of commits) {
  grouped[categorize(c.subject)].push(c);
}

const statSummary = prevTag
  ? git(['diff', '--shortstat', `${prevTag}..${targetRef}`], true)
  : git(['show', '--shortstat', '--format=', targetRef], true);

const releaseUrl = `https://github.com/${repo}/releases/tag/${tag}`;
const compareUrl = prevTag
  ? `https://github.com/${repo}/compare/${prevTag}...${tag}`
  : `https://github.com/${repo}/commits/${tag}`;

function renderChangeLines(includeHash) {
  const sections = [];
  for (const [key, title] of GROUPS) {
    const items = grouped[key];
    if (!items.length) continue;
    sections.push(`### ${title}`);
    for (const c of items) {
      const suffix = includeHash ? ` (\`${c.hash}\`)` : '';
      sections.push(`- ${c.subject}${suffix}`);
    }
    sections.push('');
  }
  if (!sections.length) {
    sections.push('- 本次版本包含维护性更新与打包发布。', '');
  }
  return sections.join('\n').trimEnd();
}

const releaseNotes = [
  `## 🚀 Sand Rush ${tag} (${date})`,
  '',
  `> 本版本由 GitHub Actions 自动校验构建、通过全部回归测试并打包发布。`,
  '',
  '### 📦 下载附件',
  `- **单文件离线版**：\`sand-rush-${tag}.html\`（双击即可在浏览器离线游玩）`,
  `- **完整压缩包**：\`sand-rush-${tag}.zip\`（含游戏本体、说明文档与开源协议）`,
  `- **校验文件**：\`SHA256SUMS.txt\``,
  '',
  '## 📋 变更汇总',
  '',
  renderChangeLines(true),
  '',
  '### 📊 变更统计',
  `- 对比范围：[${prevTag ? `${prevTag}...${tag}` : tag}](${compareUrl})`,
  `- 收录提交：${commits.length} 条${statSummary ? `（${statSummary}）` : ''}`,
  '',
].join('\n');

const outPath = new URL(`../${opts.notesOut}`, import.meta.url);
mkdirSync(new URL('.', outPath), { recursive: true });
writeFileSync(outPath, releaseNotes, 'utf8');
console.log(`Generated release notes at ${opts.notesOut} (${commits.length} commits).`);

if (opts.updateReadme) {
  const START = '<!-- RELEASE_SECTION_START -->';
  const END = '<!-- RELEASE_SECTION_END -->';
  const readmeUrl = new URL('../README.md', import.meta.url);
  const readme = readFileSync(readmeUrl, 'utf8').replace(/\r\n/g, '\n');

  const topCommits = commits.slice(0, 8);
  const highlightLines = topCommits.length
    ? topCommits.map(c => `- ${c.subject} (\`${c.hash}\`)`)
    : ['- 维护性更新与离线单文件打包发布。'];
  if (commits.length > topCommits.length) {
    highlightLines.push(`- ……共 ${commits.length} 项变更，详见 [完整发布说明](${releaseUrl})。`);
  }

  const block = [
    START,
    '## 最新版本',
    '',
    `- **当前版本**：[${tag}](${releaseUrl})（发布日期：${date}）`,
    `- **离线下载**：前往 [Releases 页面](${releaseUrl}) 下载 \`sand-rush-${tag}.html\` 或 \`sand-rush-${tag}.zip\``,
    `- **变更对比**：[${prevTag ? `${prevTag}...${tag}` : tag}](${compareUrl})`,
    '',
    '**本版主要更新：**',
    ...highlightLines,
    END,
  ].join('\n');

  let updated;
  if (readme.includes(START) && readme.includes(END)) {
    updated = readme.replace(new RegExp(`${START}[\\s\\S]*?${END}`), block);
  } else {
    updated = `${readme.trimEnd()}\n\n${block}\n`;
  }

  writeFileSync(readmeUrl, updated, 'utf8');
  console.log(`Updated README.md with release ${tag}.`);
}
