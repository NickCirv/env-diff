# env-diff — research record

## Revision and scope

- Repository: [NickCirv/env-diff](https://github.com/NickCirv/env-diff)
- Commit: `06852c69d0bcd39305444cdc859fd77d30948a95`
- Tree: `7fe6741ae49803650119d7becd97a7c276ee753b`
- Captured: 6 of 6 eligible text files (all eligible text files).
- Recursive tree truncated: `False`.
- Runtime verification: **unverified**; no repository code, installation or test command was executed.

The captured file inventory is broader than the semantic review. Authoring inspected package metadata, entrypoint/argument handling and implementation paths relevant to the claims below, plus test declarations. This is documentation research, not a line-by-line security audit. Generated/binary artifacts, lockfiles and file types outside the acquisition filter were not inspected.

## Claim and evidence

| Claim | Pinned evidence | Status |
| --- | --- | --- |
| Runtime requirement and executable mapping | [package.json](https://github.com/NickCirv/env-diff/blob/06852c69d0bcd39305444cdc859fd77d30948a95/package.json) | verified in manifest; installation unverified |
| Compare environment-file keys and changed values without printing the values in the report. | [implementation](https://github.com/NickCirv/env-diff/blob/06852c69d0bcd39305444cdc859fd77d30948a95/index.js) | partially verified by static implementation review |
| Operational limits and side effects | [implementation](https://github.com/NickCirv/env-diff/blob/06852c69d0bcd39305444cdc859fd77d30948a95/index.js) and source map in [reference](REFERENCE.md) | partially verified; runtime unverified |
| Test command definition | [package.json](https://github.com/NickCirv/env-diff/blob/06852c69d0bcd39305444cdc859fd77d30948a95/package.json) | verified as a declaration only |

## Findings carried into the rewrite

Live mode reads process.env values into memory and compares them; the former presence-only description was inaccurate. The parser is deliberately simpler than a shell and does not resolve arbitrary variable expansion.

No runtime checks were executed for this documentation review. The committed smoke test checks entrypoint JavaScript syntax; it does not exercise the command behavior.

## Documentation inventory and disposition

| Existing document | Disposition |
| --- | --- |
| [README.md](https://github.com/NickCirv/env-diff/blob/06852c69d0bcd39305444cdc859fd77d30948a95/README.md) | Rewritten overview; historical copy remains at this pinned URL. |

New supporting documents: `docs/REFERENCE.md` and `docs/RESEARCH.md`. No original source or protected legal/security file was changed.

## Protected-file evidence

- `LICENSE` SHA-256 `8edf13ba2a2e443fa49e42493414f6952a4a14b6c407983a7c95162ab37f6265`.

## Remaining verification

Clean installation, useful-command execution, malformed input, side-effect boundaries, platform compatibility and end-to-end tests remain unverified. Package-registry availability and live API destinations were not checked. No performance, customer-adoption, compliance or production-readiness claim is made.

## Captured evidence index

- [LICENSE](https://github.com/NickCirv/env-diff/blob/06852c69d0bcd39305444cdc859fd77d30948a95/LICENSE) · blob `481c289c06c96c07330f8c7dedd847c5c07ca384`.
- [README.md](https://github.com/NickCirv/env-diff/blob/06852c69d0bcd39305444cdc859fd77d30948a95/README.md) · blob `d56c9988b5232814a6770adec076f332713a5be0`.
- [package.json](https://github.com/NickCirv/env-diff/blob/06852c69d0bcd39305444cdc859fd77d30948a95/package.json) · blob `586cfc573631642a41fb7624f177692c43dcf11a`.
- [.github/workflows/ci.yml](https://github.com/NickCirv/env-diff/blob/06852c69d0bcd39305444cdc859fd77d30948a95/.github/workflows/ci.yml) · blob `44515034a394670de44454a7a1bd2c7ef0c9836e`.
- [index.js](https://github.com/NickCirv/env-diff/blob/06852c69d0bcd39305444cdc859fd77d30948a95/index.js) · blob `afc36e8a8c7793bf75523183508aa8454ec57341`.
- [test/smoke.test.js](https://github.com/NickCirv/env-diff/blob/06852c69d0bcd39305444cdc859fd77d30948a95/test/smoke.test.js) · blob `a2eba067c997f85dfb0e2dbaf147bbde33266e19`.

## Tree files outside the captured text set

These paths were mapped but their contents were not acquired in this research pass:

- `.gitignore`
- `banner.svg`
