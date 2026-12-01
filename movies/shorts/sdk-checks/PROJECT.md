# SDK checks

Minimal productions that play AutoMovie's shipped motion templates through the installed SDK, so their delivered frames can be inspected. Each film is one check a template owner requested: one shipped action or composition on the stock average man (`src/entities/cast/average-man/AverageMan.ts`), with the archetypes it acts on, under a fixed camera.

This production has no screenplay and delivers nothing. A check passes when its frames show no popping, penetration, flicker or missed handoff, and when the shipped motion verdicts read clean.

## Sources

- Motion, bodies and objects come only from the package entries of `@automovie/motions`, `@automovie/human`, `@automovie/archetypes`, `@automovie/engine` and `@automovie/interface`.
- The type-check reads the checkout's built declarations through `../../../tsconfig.sdk.json`.
- `src/composition/films/checkFilm.ts` turns a check's stage into a film; each other file in that folder is one check film, registered in `src/composition/films/index.ts`.

## Capturing

Run commands from this folder.

```powershell
pnpm run capture --subject <film> --from <s> --to <s> --rate <n>
pnpm run capture --subject <film> --events <s>,<s> --window 3
```

Frames land in `media/capture/<film>`. Inspect them, then delete the folder with `cmd /c rd /s /q media\capture`; nothing of a capture is kept.
