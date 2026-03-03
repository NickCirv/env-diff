#!/usr/bin/env node
/**
 * env-diff — Compare environment variables between .env files
 * Zero external dependencies. Node 18+. ES modules.
 * SECURITY: Values are NEVER written to output — only key names and status.
 */

import { readFileSync, readdirSync, statSync, existsSync } from 'fs';
import { resolve, join, basename } from 'path';
import { env as processEnv } from 'process';

// ─── ANSI Colors ───────────────────────────────────────────────────────────

const c = {
  reset:  '\x1b[0m',
  dim:    '\x1b[2m',
  bold:   '\x1b[1m',
  green:  '\x1b[32m',
  red:    '\x1b[31m',
  yellow: '\x1b[33m',
  cyan:   '\x1b[36m',
  gray:   '\x1b[90m',
};

const NO_COLOR = processEnv.NO_COLOR !== undefined || processEnv.TERM === 'dumb';
const clr = (color, str) => NO_COLOR ? str : `${color}${str}${c.reset}`;

// ─── .env Parser ───────────────────────────────────────────────────────────

/**
 * Parse a .env file into a Map<string, string>.
 * Handles:
 *   - KEY=VALUE
 *   - KEY="quoted value"
 *   - KEY='single quoted'
 *   - inline comments after value
 *   - multiline values via backslash continuation
 *   - export KEY=VALUE syntax
 *   - blank lines and # comments skipped
 * SECURITY: Returns a Map — values never written to stdout.
 */
function parseEnvFile(filepath) {
  const abs = resolve(filepath);
  if (!existsSync(abs)) {
    throw new Error(`File not found: ${abs}`);
  }

  const raw = readFileSync(abs, 'utf8');
  const map = new Map();
  const lines = raw.split(/\r?\n/);
  let i = 0;

  while (i < lines.length) {
    let line = lines[i].trim();
    i++;

    // Skip blank lines and comments
    if (!line || line.startsWith('#')) continue;

    // Handle line continuation
    while (line.endsWith('\\') && i < lines.length) {
      line = line.slice(0, -1) + lines[i].trim();
      i++;
    }

    // Strip export prefix
    if (line.startsWith('export ')) {
      line = line.slice(7).trim();
    }

    // Split on first = only
    const eqIdx = line.indexOf('=');
    if (eqIdx === -1) continue;

    const key = line.slice(0, eqIdx).trim();
    if (!key || !/^[A-Za-z_][A-Za-z0-9_]*$/.test(key)) continue;

    let val = line.slice(eqIdx + 1);

    // Strip inline comments (outside of quotes)
    val = stripInlineComment(val);

    // Strip surrounding quotes
    val = unquote(val);

    map.set(key, val);
  }

  return map;
}

function stripInlineComment(val) {
  val = val.trim();
  if (val.startsWith('"') || val.startsWith("'")) return val;
  const commentIdx = val.search(/\s+#/);
  if (commentIdx !== -1) val = val.slice(0, commentIdx).trim();
  return val;
}

function unquote(val) {
  val = val.trim();
  if (
    (val.startsWith('"') && val.endsWith('"')) ||
    (val.startsWith("'") && val.endsWith("'"))
  ) {
    val = val.slice(1, -1);
  }
  return val;
}

// ─── Diff Engine ───────────────────────────────────────────────────────────

/**
 * Compare two Maps. Returns categorised results.
 * SECURITY: Actual values are used only for equality comparison.
 * The result object never contains actual values.
 */
function diffMaps(mapA, mapB, labelA = 'file1', labelB = 'file2') {
  const onlyA   = [];   // keys only in A
  const onlyB   = [];   // keys only in B
  const changed = [];   // keys in both but different values
  const same    = [];   // keys in both with identical values

  const allKeys = new Set([...mapA.keys(), ...mapB.keys()]);

  for (const key of [...allKeys].sort()) {
    const inA = mapA.has(key);
    const inB = mapB.has(key);

    if (inA && !inB) {
      onlyA.push(key);
    } else if (!inA && inB) {
      onlyB.push(key);
    } else {
      // Both present — compare values internally, NEVER expose them
      if (mapA.get(key) === mapB.get(key)) {
        same.push(key);
      } else {
        changed.push(key);
      }
    }
  }

  return { onlyA, onlyB, changed, same, labelA, labelB };
}

// ─── Formatters ────────────────────────────────────────────────────────────

function formatText(result, opts = {}) {
  const { onlyA, onlyB, changed, same, labelA, labelB } = result;
  const lines = [];

  if (opts.header !== false) {
    lines.push('');
    lines.push(clr(c.bold, `Comparing: ${labelA} ↔ ${labelB}`));
    lines.push(clr(c.dim, '─'.repeat(50)));
  }

  for (const key of onlyA) {
    lines.push(`  ${clr(c.green, '➕')} ${clr(c.green, key)}  ${clr(c.dim, `[only in ${labelA}]`)}`);
  }
  for (const key of onlyB) {
    lines.push(`  ${clr(c.red, '➖')} ${clr(c.red, key)}  ${clr(c.dim, `[only in ${labelB}]`)}`);
  }
  for (const key of changed) {
    lines.push(`  ${clr(c.yellow, '⚡')} ${clr(c.yellow, key)}  ${clr(c.dim, '[value changed]')}`);
  }
  if (opts.showSame) {
    for (const key of same) {
      lines.push(`  ${clr(c.gray, '✓')} ${clr(c.gray, key)}  ${clr(c.gray, '[identical]')}`);
    }
  }

  if (opts.count !== false) {
    lines.push('');
    const parts = [];
    if (onlyA.length)   parts.push(clr(c.green, `+${onlyA.length} added`));
    if (onlyB.length)   parts.push(clr(c.red,   `-${onlyB.length} removed`));
    if (changed.length) parts.push(clr(c.yellow, `~${changed.length} changed`));
    if (same.length && opts.showSame)
      parts.push(clr(c.gray, `=${same.length} identical`));
    if (parts.length === 0) {
      lines.push(clr(c.green, '  ✓ No differences found.'));
    } else {
      lines.push('  ' + parts.join('  '));
    }
    lines.push('');
  }

  return lines.join('\n');
}

function formatCountOnly(result) {
  const { onlyA, onlyB, changed } = result;
  return [
    `added: ${onlyA.length}`,
    `removed: ${onlyB.length}`,
    `changed: ${changed.length}`,
  ].join('  ');
}

/**
 * JSON format — key names + status only. NEVER includes actual values.
 */
function formatJson(result) {
  const { onlyA, onlyB, changed, same, labelA, labelB } = result;
  const output = {
    summary: {
      added:   onlyA.length,
      removed: onlyB.length,
      changed: changed.length,
      same:    same.length,
    },
    differences: [
      ...onlyA.map(key   => ({ key, status: 'added',   source: labelA })),
      ...onlyB.map(key   => ({ key, status: 'removed',  source: labelB })),
      ...changed.map(key => ({ key, status: 'changed' })),
    ],
    identical: same.map(key => ({ key, status: 'identical' })),
  };
  return JSON.stringify(output, null, 2);
}

/**
 * GitHub Actions annotation format.
 * SECURITY: Never includes values.
 */
function formatGitHub(result, fileContext = '') {
  const { onlyA, onlyB, changed } = result;
  const lines = [];

  for (const key of onlyA) {
    lines.push(`::warning file=${fileContext}::Key missing in target: ${key}`);
  }
  for (const key of onlyB) {
    lines.push(`::warning file=${fileContext}::Extra key not in source: ${key}`);
  }
  for (const key of changed) {
    lines.push(`::warning file=${fileContext}::Value changed for key: ${key}`);
  }
  if (lines.length === 0) {
    lines.push(`::notice file=${fileContext}::No env differences detected`);
  }
  return lines.join('\n');
}

// ─── Mode: Compare two files ───────────────────────────────────────────────

function modeCompare(file1, file2, opts) {
  const mapA = parseEnvFile(file1);
  const mapB = parseEnvFile(file2);
  const result = diffMaps(mapA, mapB, basename(file1), basename(file2));

  printResult(result, opts, file1);

  const hasDiff = result.onlyA.length + result.onlyB.length + result.changed.length > 0;
  return hasDiff ? 1 : 0;
}

// ─── Mode: Template check ─────────────────────────────────────────────────

function modeTemplate(envFile, templateFile, opts) {
  const envMap      = parseEnvFile(envFile);
  const templateMap = parseEnvFile(templateFile);

  // missing = in template but not in .env
  // extra   = in .env but not in template
  const result = diffMaps(templateMap, envMap, basename(templateFile), basename(envFile));

  // Relabel for clarity
  result.labelA = basename(templateFile) + ' (template)';
  result.labelB = basename(envFile)      + ' (env)';

  printResult(result, opts, envFile);

  const hasDiff = result.onlyA.length + result.onlyB.length + result.changed.length > 0;
  return hasDiff ? 1 : 0;
}

// ─── Mode: Directory diff ─────────────────────────────────────────────────

function findEnvFiles(dir) {
  const abs = resolve(dir);
  if (!existsSync(abs)) throw new Error(`Directory not found: ${abs}`);

  return readdirSync(abs)
    .filter(f => f.startsWith('.env') || f.endsWith('.env'))
    .filter(f => {
      try { return statSync(join(abs, f)).isFile(); } catch { return false; }
    })
    .sort()
    .map(f => join(abs, f));
}

function modeDirs(dir1, dir2, opts) {
  const files1 = findEnvFiles(dir1);
  const files2 = findEnvFiles(dir2);

  const names1 = new Set(files1.map(f => basename(f)));
  const names2 = new Set(files2.map(f => basename(f)));
  const allNames = new Set([...names1, ...names2]);

  let exitCode = 0;

  for (const name of [...allNames].sort()) {
    const f1 = files1.find(f => basename(f) === name);
    const f2 = files2.find(f => basename(f) === name);

    if (!f1) {
      console.log(clr(c.red, `  ➖ ${name} — only in ${dir2}`));
      exitCode = 1;
    } else if (!f2) {
      console.log(clr(c.green, `  ➕ ${name} — only in ${dir1}`));
      exitCode = 1;
    } else {
      const mapA = parseEnvFile(f1);
      const mapB = parseEnvFile(f2);
      const result = diffMaps(mapA, mapB, `${dir1}/${name}`, `${dir2}/${name}`);
      printResult(result, { ...opts, header: true }, f1);
      if (result.onlyA.length + result.onlyB.length + result.changed.length > 0) {
        exitCode = 1;
      }
    }
  }

  return exitCode;
}

// ─── Mode: Live process.env diff ─────────────────────────────────────────

function modeLive(envFile, opts) {
  const fileMap = parseEnvFile(envFile);

  // Build a sanitized Map from process.env — keys only matter here
  // SECURITY: Values from process.env are loaded into a Map but NEVER output
  const liveMap = new Map(Object.entries(processEnv));

  const result = diffMaps(fileMap, liveMap, basename(envFile), 'process.env (live)');

  printResult(result, opts, envFile);

  const hasDiff = result.onlyA.length + result.onlyB.length + result.changed.length > 0;
  return hasDiff ? 1 : 0;
}

// ─── Output dispatcher ────────────────────────────────────────────────────

function printResult(result, opts, fileContext = '') {
  const fmt = opts.format || 'text';

  if (fmt === 'json') {
    console.log(formatJson(result));
  } else if (fmt === 'github') {
    console.log(formatGitHub(result, fileContext));
  } else if (opts.countOnly) {
    console.log(formatCountOnly(result));
  } else {
    console.log(formatText(result, {
      showSame: opts.showSame,
      header:   opts.header,
      count:    true,
    }));
  }
}

// ─── Help ─────────────────────────────────────────────────────────────────

function printHelp() {
  console.log(`
${clr(c.bold, 'env-diff')} — Compare environment variables between .env files
${clr(c.dim,  'Zero dependencies. Values never shown. CI-friendly.')}

${clr(c.bold, 'USAGE')}

  ${clr(c.cyan, 'env-diff <file1> <file2>')}
      Compare two .env files directly.

  ${clr(c.cyan, 'env-diff --env <file> --template <file>')}
      Check .env against a template — find missing/undocumented keys.

  ${clr(c.cyan, 'env-diff --dirs <dir1> <dir2>')}
      Diff all .env files across two directories.

  ${clr(c.cyan, 'env-diff --live [--env <file>]')}
      Compare .env file against actual process.env.

${clr(c.bold, 'OPTIONS')}

  --show-same       Also show keys with identical values
  --count           Summary only (X added, Y removed, Z changed)
  --format text     Default human-readable output
  --format json     JSON output (keys + status, never values)
  --format github   GitHub Actions annotation format

${clr(c.bold, 'EXIT CODES')}

  0   No differences found
  1   Differences detected (CI-friendly)

${clr(c.bold, 'EXAMPLES')}

  env-diff .env .env.production
  env-diff --env .env --template .env.example
  env-diff --dirs staging/ production/
  env-diff --live
  env-diff .env .env.production --format json
  env-diff .env .env.staging --count

${clr(c.bold, 'SECURITY')}

  Env values are compared internally but ${clr(c.yellow, 'NEVER written to output')}.
  Output shows only: key names and [ADDED/REMOVED/CHANGED] status.
`);
}

// ─── Arg Parser ───────────────────────────────────────────────────────────

function parseArgs(argv) {
  const args = argv.slice(2);
  const opts = {
    showSame:  false,
    countOnly: false,
    format:    'text',
    live:      false,
    positional: [],
  };

  let i = 0;
  while (i < args.length) {
    const a = args[i];
    switch (a) {
      case '--help':
      case '-h':
        opts.help = true;
        break;
      case '--show-same':
        opts.showSame = true;
        break;
      case '--count':
        opts.countOnly = true;
        break;
      case '--live':
        opts.live = true;
        break;
      case '--format':
        opts.format = args[++i] || 'text';
        break;
      case '--env':
        opts.envFile = args[++i];
        break;
      case '--template':
        opts.templateFile = args[++i];
        break;
      case '--dirs':
        opts.dir1 = args[++i];
        opts.dir2 = args[++i];
        break;
      default:
        if (!a.startsWith('--')) opts.positional.push(a);
        break;
    }
    i++;
  }

  return opts;
}

// ─── Main ─────────────────────────────────────────────────────────────────

function main() {
  const opts = parseArgs(process.argv);

  if (opts.help || process.argv.length <= 2) {
    printHelp();
    process.exit(0);
  }

  let exitCode = 0;

  try {
    if (opts.live) {
      // --live mode: compare .env vs process.env
      const envFile = opts.envFile || opts.positional[0] || '.env';
      exitCode = modeLive(envFile, opts);

    } else if (opts.templateFile) {
      // --template mode
      const envFile = opts.envFile || opts.positional[0] || '.env';
      exitCode = modeTemplate(envFile, opts.templateFile, opts);

    } else if (opts.dir1 && opts.dir2) {
      // --dirs mode
      exitCode = modeDirs(opts.dir1, opts.dir2, opts);

    } else if (opts.positional.length >= 2) {
      // positional: env-diff file1 file2
      exitCode = modeCompare(opts.positional[0], opts.positional[1], opts);

    } else if (opts.envFile && !opts.templateFile && !opts.live) {
      console.error('Error: --env requires --template or --live');
      process.exit(2);

    } else {
      printHelp();
      process.exit(0);
    }

  } catch (err) {
    console.error(clr(c.red, `Error: ${err.message}`));
    process.exit(2);
  }

  process.exit(exitCode);
}

main();
