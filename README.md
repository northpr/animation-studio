# Animation Studio

Animation work for WUUF's mascot, Wuufy: greeting cards, motion on storefront pages, short clips.

Tickets: Plane project `ANIMES` (workspace `north`).

## Status (2026-12-27)

This repo holds the character art and the notes. There is no app code here yet.

The first piece, a personal greeting card page, is being built inside the storefront repo (`northpr/wuuf-configurator`, branch `wuuf-30-greeting-card`, page `/card`, ticket WUUF-30, mirrored as ANIMES-1). It ships from the storefront first. Its code is kept in one template, one stylesheet, `app/static/js/card/` and one art folder so it can be lifted into this repo later.

## What is here

| Path | What |
|---|---|
| `art/wuufy/refs/` | The brand's real golden retriever (logo run pose, play bow). Every new drawing starts from these. |
| `art/wuufy/poses/` | Wuufy drafts the owner approved on 2026-12-27: run, run with letter, wave, sit, jump. |
| `art/wuufy/first-sheet-2026-12-27.jpg` | The first sheet of 11 drafts with the two references. |
| `art/card-v1/` | The approved art sheet for the first card. |
| `docs/CHARACTER.md` | Who Wuufy is and how to draw new poses. |
| `docs/CARD-V1.md` | What the first card does and how the example that inspired it is built. |
| `docs/ROADMAP.md` | The six milestones, from the first 2.5D card to the full 3D experience. |

## Next

See `docs/ROADMAP.md`. In short: the first card ships as 2D art in a 2.5D scene, then Wuufy becomes a puppet, then a 3D character in a 3D world, and in the end a voiced, playable card like the reference.
