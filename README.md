![Banner](banner.svg)

# env-diff

Compare environment variables between `.env` files. Find missing, extra, or changed keys — **without ever exposing actual values**.

```
➕ NEW_KEY           [only in .env]
➖ REMOVED_KEY       [only in .env.production]
⚡ DATABASE_URL      [value changed]
```

## Features

- **Zero dependencies** — pure Node.js built-ins only
- **Security-first** — values are compared internally, never written to output
- **CI-friendly** — exit code 1 on differences, JSON and GitHub Actions output formats
- **Multiple modes** — file-to-file, template check, live process.env comparison, directory diff
- **Both commands** — `env-diff` and `ediff` (short alias)

## Install

```bash
npm install -g env-diff
# or run without installing:
npx env-diff .env .env.production
```

## Usage

### Compare two .env files

```bash
env-diff .env .env.production
ediff .env .env.staging   # short alias
```

Output:
```
Comparing: .env ↔ .env.production
──────────────────────────────────────────────────
  ➕ NEW_FEATURE_FLAG   [only in .env]
  ➖ OLD_API_KEY         [only in .env.production]
  ⚡ DATABASE_URL        [value changed]

  +1 added  -1 removed  ~1 changed
```

### Check against a template

```bash
env-diff --env .env --template .env.example
```

Flags keys that are required (in template) but missing from your `.env`, and keys present in your `.env` but undocumented in the template.

### Compare against live process.env

```bash
env-diff --live
env-diff --live --env .env.production
```

Checks which keys in your `.env` file are **not set** in the current environment. Values from `process.env` are never compared or displayed — presence only.

### Diff all .env files across two directories

```bash
env-diff --dirs ./staging ./production
```

### Options

| Flag | Description |
|------|-------------|
| `--show-same` | Also show keys with identical values |
| `--count` | Summary counts only (no key names) |
| `--format json` | JSON output — keys and status, no values |
| `--format github` | GitHub Actions annotation format |
| `--format text` | Default human-readable output |

## Exit Codes

| Code | Meaning |
|------|---------|
| `0` | No differences found |
| `1` | Differences detected |
| `2` | Error (file not found, bad arguments) |

## CI Integration

### GitHub Actions

```yaml
- name: Check env vars
  run: npx env-diff .env.example .env --format github
```

### Pre-commit hook

```bash
#!/bin/sh
npx env-diff .env.example .env --count
```

### Exit code check

```bash
env-diff .env .env.production || echo "Environments differ!"
```

## JSON Output

```bash
env-diff .env .env.production --format json
```

```json
{
  "summary": { "added": 1, "removed": 1, "changed": 2, "same": 14 },
  "differences": [
    { "key": "NEW_FLAG", "status": "added", "source": ".env" },
    { "key": "OLD_KEY",  "status": "removed", "source": ".env.production" },
    { "key": "DB_URL",   "status": "changed" }
  ],
  "identical": [
    { "key": "APP_NAME", "status": "identical" }
  ]
}
```

Values are **never** included in JSON output.

## Security

env-diff is designed to be safe to run in CI pipelines and shared environments:

- Actual env values are used **only for equality comparison** inside the process
- Nothing is ever written to stdout, files, or logs beyond key names and status labels
- `--live` mode only checks key **presence** in `process.env` — no value comparison at all
- No network calls, no telemetry, no external dependencies

## Requirements

- Node.js 18+
- Zero npm dependencies

## License

MIT
