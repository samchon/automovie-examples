# automovie-examples

This workspace holds example films used to evaluate AutoMovie. Productions share skills, contracts and local packages. Each production's `PROJECT.md` records its commission.

## Film production

The commissioning viewer rejected the six AutoMovie 0.3.0 films on 19 November 2026. See the [review report](docs/benchmarks/0.3.0-film-review-return.md) and [archived productions](https://github.com/samchon/automovie-examples/tree/6cea562ca762addc3c6d837785905094ef0ef508/movies/shorts).

The [film tools](docs/direct-3d-tools.md) restore the offline English voices and Windows video probe used for these editions.

The [benchmark notes](docs/benchmarks/0.3.0-direct-3d.md) record what people could follow on screen, where a cut sent its screenplay back to the writer and which SDK capabilities the production exercised.

## Screenplays

| Production | Screenplays |
| --- | --- |
| Slam Dunk | [15-second short](movies/shorts/bench-basketball/docs/body/screenplay/one-step/010-gym.md) and [3-minute short](movies/shorts/bench-basketball/docs/body/screenplay/right-here/010-gym.md) |
| Knight | [Toll](movies/shorts/bench-knight/docs/body/screenplay/toll/010-mountain-path.md) |
| Malfoy | [Hogwarts Library](movies/shorts/bench-malfoy/docs/body/screenplay/night-margin/010-hogwarts-library.md) |

## Layout

| Path | Holds |
| --- | --- |
| `AGENTS.md`, `CLAUDE.md`, `.agents/skills` | The skills and bundled contracts every production follows |
| `movies/shorts/<name>` | A short production, written brief → screenplay |
| `movies/series/<name>` | A long production, written settings → treatments → scripts → screenplay |
| `packages/<name>` | The workspace's own libraries that several productions import |
| `pnpm-workspace.yaml` | Workspace members and the named `catalogs` of versions every production uses through `catalog:<name>` |

A production is the directory holding its `PROJECT.md`, `README.md`, `src`, `test`, `docs` and configuration, and its commands run there. Its own work and language contracts live in its `docs/contracts`.

## First run

Keep this workspace at `examples/` in an installed AutoMovie checkout. Run `pnpm run build` in that checkout to prepare its scaffold and SDK declarations. The workspace's `pnpm automovie add` runs that checkout's CLI and connects the new production to its [public SDK declarations](tsconfig.sdk.json). New productions resolve SDK libraries from the checkout's `packages/` directory.

With Node.js 22.23.2 or later and pnpm installed, run these commands from the workspace root. Replace `my-film` with the production name.

```powershell
pnpm install
pnpm automovie add shorts/my-film
pnpm install
```

`pnpm automovie add shorts/<name>` or `pnpm automovie add series/<name>` creates the production from the checkout's scaffold and fills any missing dependency catalog entries. Existing release pins and local package links keep their values. The package name is the lowercased, npm-safe form of `<name>`, unless you supply `--name <package>`. Run `pnpm install` again to link the production, then follow its README.

## Packages

Put code that several productions share in `packages/<name>` as an ordinary pnpm package with its own `package.json`, and depend on it from a production with `"<package>": "workspace:^"`. Code serving one production stays in that production.

## Commands

| Command | Purpose |
| --- | --- |
| `pnpm lint` | Check source and types across the whole workspace with root `tsconfig.json` |
| `pnpm run watch` | Run the single workspace `ttsc --watch` (never start per-production watches) |
| `pnpm evidence` | Every member's `evidence` |
| `pnpm test` | Every member's `test` |
| `pnpm --filter <name> <script>` | One member's script, such as `pnpm --filter <name> dev` |
