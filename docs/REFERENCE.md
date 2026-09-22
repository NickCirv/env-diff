# env-diff — command reference

[Overview](../README.md) · [Research record](RESEARCH.md)

Describes revision `06852c69d0bcd39305444cdc859fd77d30948a95`. Commands are source-inspected; no execution results are asserted.

## Workflow

Supports two-file, template, directory and live-process comparisons, with text, JSON and GitHub annotation formats. --count prints a summary and --show-same includes unchanged keys.

Exit 1 indicates differences; input or invocation errors exit 2. Keep environment inputs local.

```bash
node index.js ../your-project/.env ../your-project/.env.example --format json
```

## Commands and controls

| Control | Behavior in the inspected implementation |
| --- | --- |
| `FILE_A FILE_B` | Compare two environment files |
| `--live` | Compare file values against process.env in memory |
| `--format json` | Emit keys and statuses without values |
| `--count` | Print only counts |

## Interpretation and side effects

Live mode reads process.env values into memory and compares them; the former presence-only description was inaccurate. The parser is deliberately simpler than a shell and does not resolve arbitrary variable expansion.

## Implementation reference

- [package.json](https://github.com/NickCirv/env-diff/blob/06852c69d0bcd39305444cdc859fd77d30948a95/package.json)
- [index.js](https://github.com/NickCirv/env-diff/blob/06852c69d0bcd39305444cdc859fd77d30948a95/index.js)
- [test/smoke.test.js](https://github.com/NickCirv/env-diff/blob/06852c69d0bcd39305444cdc859fd77d30948a95/test/smoke.test.js)
