![env-diff — Nicholas Ashkar repository collection](assets/nicholas-ashkar/banner.png)

# env-diff

Compare environment-file keys and changed values without printing the values in the report.


<a id="usage"></a>

## What it does

Supports two-file, template, directory and live-process comparisons, with text, JSON and GitHub annotation formats. --count prints a summary and --show-same includes unchanged keys. See the pinned [implementation](https://github.com/NickCirv/env-diff/blob/06852c69d0bcd39305444cdc859fd77d30948a95/index.js).


<a id="install"></a>

## Quickstart

Node requirement from the inspected manifest: **`>=20`**. Exit 1 indicates differences; input or invocation errors exit 2. Keep environment inputs local.

The following example is **source-inspected, not executed**. It uses a pinned checkout; npm package publication is not assumed. Replace project paths or provide the stated input fixtures before running it.

```bash
git clone https://github.com/NickCirv/env-diff.git
cd env-diff
git checkout 06852c69d0bcd39305444cdc859fd77d30948a95
npm install --ignore-scripts
node index.js ../your-project/.env ../your-project/.env.example --format json
```

Dependencies are installed with lifecycle scripts disabled in this recipe. Read the package scripts before enabling any lifecycle step required by your environment.

## Usage and reference

`env-diff` | `ediff` are the executable names declared by the package. [Command reference](docs/REFERENCE.md) covers source-backed options and entry points.

| Control | Behavior in the inspected implementation |
| --- | --- |
| `FILE_A FILE_B` | Compare two environment files |
| `--live` | Compare file values against process.env in memory |
| `--format json` | Emit keys and statuses without values |
| `--count` | Print only counts |

## Limits and operational notes

Live mode reads process.env values into memory and compares them; the former presence-only description was inaccurate. The parser is deliberately simpler than a shell and does not resolve arbitrary variable expansion.

## Development

No runtime checks were executed for this documentation review. The committed smoke test checks entrypoint JavaScript syntax; it does not exercise the command behavior.

| Script | Declared command |
| --- | --- |
| `test` | `node --test` |

Work from the pinned source, keep changes focused, and reproduce the affected behavior with a small fixture before proposing a change. Existing contribution and security policies remain authoritative where present.

## Research and status

[Research record](docs/RESEARCH.md) identifies the inspected revision, source evidence, documentation disposition and verification gaps. Static inspection supports the descriptions here; runtime behavior, dependency installation and current hosted services remain unverified.

## License and author

[License](https://github.com/NickCirv/env-diff/blob/06852c69d0bcd39305444cdc859fd77d30948a95/LICENSE)

[Nicholas Ashkar](https://nicholashkar.com) · Applied AI, systems and consulting.
