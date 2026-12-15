#!/usr/bin/env node
/**
 * sync-projects — keeps the portfolio's Projects section in step with the repo.
 *
 * The site's Projects list is the PROJECTS array in portfolio/index.html. A
 * "project" is a top-level directory of this repository. This script is the
 * deterministic half of the weekly job: it finds directories that have no card
 * yet, guesses a language, and writes a new entry. Choosing the display name
 * and the one-line description is left to whoever runs it.
 *
 *   node portfolio/scripts/sync-projects.mjs check
 *   node portfolio/scripts/sync-projects.mjs add --dir foo --name "Foo" --desc "..." [--lang JavaScript]
 *
 * check exits 0 with {"new":[...]} on stdout, always. No network, no deps.
 */

import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, resolve, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(HERE, '..', '..');
const INDEX = join(REPO, 'portfolio', 'index.html');

/* Directories that are never a project card. portfolio is the site itself. */
const SKIP = new Set(['portfolio', 'node_modules', 'scripts', 'docs', 'assets']);

/* GitHub Linguist colours, for the dot beside the language name. */
const COLORS = {
  JavaScript: '#f1e05a', TypeScript: '#3178c6', Python: '#3572A5', HTML: '#e34c26',
  CSS: '#563d7c', Go: '#00ADD8', Rust: '#dea584', Ruby: '#701516', Java: '#b07219',
  'C#': '#178600', PHP: '#4F5D95', Shell: '#89e051', Swift: '#F05138',
  Kotlin: '#A97BFF', Vue: '#41b883', Svelte: '#ff3e00', Jupyter: '#DA5B0B',
  SQL: '#e38c00', Dart: '#00B4AB', Elixir: '#6e4a7e', 'C++': '#f34b7d',
};

const EXT_LANG = {
  '.js': 'JavaScript', '.mjs': 'JavaScript', '.cjs': 'JavaScript', '.jsx': 'JavaScript',
  '.ts': 'TypeScript', '.tsx': 'TypeScript', '.py': 'Python', '.html': 'HTML',
  '.css': 'CSS', '.go': 'Go', '.rs': 'Rust', '.rb': 'Ruby', '.java': 'Java',
  '.cs': 'C#', '.php': 'PHP', '.sh': 'Shell', '.swift': 'Swift', '.kt': 'Kotlin',
  '.vue': 'Vue', '.svelte': 'Svelte', '.ipynb': 'Jupyter', '.sql': 'SQL',
  '.dart': 'Dart', '.ex': 'Elixir', '.cpp': 'C++', '.cc': 'C++',
};

/* ---- read the page ---- */

function readIndex() {
  return readFileSync(INDEX, 'utf8');
}

/** The dir values already carded, straight off the PROJECTS array text. */
function cardedDirs(html) {
  const block = projectsBlock(html);
  return [...block.text.matchAll(/\bdir\s*:\s*'([^']+)'/g)].map(m => m[1]);
}

/** Locates `const PROJECTS = [ ... ];` and returns its bounds and body. */
function projectsBlock(html) {
  const start = html.indexOf('const PROJECTS = [');
  if (start === -1) throw new Error('PROJECTS array not found in portfolio/index.html');
  const open = html.indexOf('[', start);
  let depth = 0, i = open;
  for (; i < html.length; i++) {
    if (html[i] === '[') depth++;
    else if (html[i] === ']') { depth--; if (depth === 0) break; }
  }
  if (depth !== 0) throw new Error('PROJECTS array is not closed');
  return { open, close: i, text: html.slice(open, i + 1) };
}

/* ---- look at the repo ---- */

function topLevelDirs() {
  return readdirSync(REPO, { withFileTypes: true })
    .filter(e => e.isDirectory() && !e.name.startsWith('.') && !SKIP.has(e.name))
    .map(e => e.name)
    .sort();
}

/** Walks a directory and returns the language with the most source files. */
function guessLang(dir) {
  const tally = {};
  const walk = (p, depth = 0) => {
    if (depth > 6) return;
    let entries;
    try { entries = readdirSync(p, { withFileTypes: true }); } catch { return; }
    for (const e of entries) {
      if (e.name.startsWith('.') || e.name === 'node_modules' || e.name === 'dist') continue;
      const full = join(p, e.name);
      if (e.isDirectory()) walk(full, depth + 1);
      else {
        const lang = EXT_LANG[extname(e.name).toLowerCase()];
        if (lang) tally[lang] = (tally[lang] || 0) + 1;
      }
    }
  };
  walk(join(REPO, dir));
  const top = Object.entries(tally).sort((a, b) => b[1] - a[1])[0];
  return top ? top[0] : null;
}

/** First non-heading, non-badge line of the directory's README, if any. */
function readmeBlurb(dir) {
  for (const name of ['README.md', 'readme.md', 'Readme.md']) {
    const p = join(REPO, dir, name);
    try {
      if (!statSync(p).isFile()) continue;
      for (const raw of readFileSync(p, 'utf8').split('\n')) {
        const line = raw.trim();
        if (!line || line.startsWith('#') || line.startsWith('![') || line.startsWith('[!')) continue;
        return line.replace(/[*_`]/g, '');
      }
    } catch { /* no readme here */ }
  }
  return null;
}

/* ---- commands ---- */

function check() {
  const html = readIndex();
  const carded = new Set(cardedDirs(html));
  const fresh = topLevelDirs()
    .filter(d => !carded.has(d))
    .map(d => ({
      dir: d,
      lang: guessLang(d),
      readme: readmeBlurb(d),
      hasReadme: readmeBlurb(d) !== null,
    }));
  process.stdout.write(JSON.stringify({ carded: [...carded], new: fresh }, null, 2) + '\n');
}

function add(args) {
  const dir = args.dir;
  if (!dir) throw new Error('--dir is required');
  if (!args.name) throw new Error('--name is required');
  if (!args.desc) throw new Error('--desc is required');
  if (!topLevelDirs().includes(dir)) throw new Error(`no such top-level directory: ${dir}`);

  let html = readIndex();
  if (cardedDirs(html).includes(dir)) {
    process.stdout.write(`already carded: ${dir}\n`);
    return;
  }

  const lang = args.lang || guessLang(dir) || 'HTML';
  const q = s => String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'");

  /* The language dot reads its colour from LANG_COLOR, so make sure it is in there. */
  if (!new RegExp(`LANG_COLOR[^;]*['"\`]?${lang.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}['"\`]?\\s*:`).test(html)) {
    const color = COLORS[lang] || '#8b8b93';
    html = html.replace(/const LANG_COLOR = \{/, `const LANG_COLOR = { ${/[^A-Za-z0-9_$]/.test(lang) ? `'${q(lang)}'` : lang}:'${color}',`);
  }

  const entry =
    `\n  { name:'${q(args.name)}', dir:'${q(dir)}', lang:'${q(lang)}',\n` +
    `    desc:'${q(args.desc)}' },`;

  const block = projectsBlock(html);
  const body = block.text.slice(1, -1).replace(/\s+$/, '');
  const joined = body.replace(/,?$/, ',') + entry.replace(/,$/, '');
  html = html.slice(0, block.open) + '[' + joined + '\n]' + html.slice(block.close + 1);

  writeFileSync(INDEX, html);
  process.stdout.write(`added ${dir} (${lang})\n`);
}

/* ---- entry ---- */

const [cmd, ...rest] = process.argv.slice(2);
const args = {};
for (let i = 0; i < rest.length; i++) {
  if (rest[i].startsWith('--')) args[rest[i].slice(2)] = rest[++i];
}

try {
  if (cmd === 'check') check();
  else if (cmd === 'add') add(args);
  else {
    process.stderr.write('usage: sync-projects.mjs check | add --dir D --name N --desc T [--lang L]\n');
    process.exit(2);
  }
} catch (e) {
  process.stderr.write(`error: ${e.message}\n`);
  process.exit(1);
}
