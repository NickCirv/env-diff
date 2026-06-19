<div align="center">

# env-diff

**Spot missing, extra, or changed .env keys across environments — values never leave your machine**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?labelColor=0B0A09)](LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-brightgreen.svg?labelColor=0B0A09)](package.json)
[![Node.js 18+](https://img.shields.io/badge/node-%3E%3D18-brightgreen.svg?labelColor=0B0A09)](package.json)

</div>

## Install

```bash
npx github:NickCirv/env-diff
```

## Usage

```bash
# Compare two .env files
npx github:NickCirv/env-diff .env .env.production

# Check your .env against a template
npx github:NickCirv/env-diff --env .env --template .env.example

# Compare against live process.env (presence only — no values read)
npx github:NickCirv/env-diff --live

# Diff all .env files across two directories
npx github:NickCirv/env-diff --dirs ./staging ./production
```

```
Comparing: .env ↔ .env.production
──────────────────────────────────────────────────────
  ➕ NEW_FEATURE_FLAG   [only in .env]
  ➖ OLD_API_KEY         [only in .env.production]
  ⚡ DATABASE_URL        [value changed]

  +1 added  -1 removed  ~1 changed
```

| Flag | Description |
|------|-------------|
| `--show-same` | Also show identical keys |
| `--count` | Summary counts only |
| `--format json` | JSON output — keys and status, no values |
| `--format github` | GitHub Actions annotation format |

## What it does

env-diff parses two `.env` files (or a file against a template, a directory pair, or live `process.env`) and reports which keys are missing, extra, or have changed values. Actual values are used only for an internal equality check — they are never written to stdout, files, or logs. Exits `0` when environments match, `1` on differences, `2` on error — making it drop-in safe for CI pipelines and pre-commit hooks.

---
<sub>Zero dependencies · Node 18+ · MIT · by <a href="https://github.com/NickCirv">NickCirv</a></sub>
