# Animation Studio

Animation work for WUUF's mascot, Sunny: greeting cards, motion on storefront pages, short clips.

Tickets: Plane project `ANIMES` (workspace `north`).

## Status (2026-12-28)

This repo holds the character art, the sound notes, the standards and the source of the 3D planet card (`planet/`).

The first piece is a personal greeting card, the page `/card` in the storefront repo (`northpr/wuuf-configurator`). Its code is kept in one template, one stylesheet, `app/static/js/card/`, one art folder and one sound folder, so it can be lifted into this repo later.

| Step | Ticket | State |
|---|---|---|
| Card v1: name as fireworks, Sunny, a letter, a coupon | WUUF-30, ANIMES-1 | On the storefront's `dev` branch |
| v1.1: living background, envelope | ANIMES-2 | On `dev` |
| v1.2: the letter comes out, Sunny holds it, the paper flips to the gift | ANIMES-6 | On `dev` |
| Sound: one music loop, three effects, a mute button | ANIMES-5 | On `dev` |
| v1.3: the story in order (Sunny arrives, drops the envelope, the tap opens it) | ANIMES-8 | Being built |
| Sunny as a puppet: tongue, head, ears, tail move apart | ANIMES-3 | Next. A parts test on the sitting pose is done |
| The cast in the card: Niji, Kumo, Nyla | ANIMES-4 | After the puppet. Masters approved |
| A character per best-selling breed | ANIMES-7 | Later |

Nothing above is on the production site until the owner releases it.

From 2026-12-28 this work is planned from a session opened in this repo. Shop work stays with the WUUF workspace.

## What is here

| Path | What |
|---|---|
| `docs/STYLE.md` | WUUF's colours, type, shapes and voice. |
| `docs/CHARACTER.md` | Sunny and the cast, how to draw new poses and how to cut a pose into parts. |
| `docs/MOTION.md` | Fun and lively by default, and how a real dog moves. |
| `docs/SCENE.md` | Character, scene and story as three layers built apart. |
| `docs/STORY.md` | One small story per piece: the beats, the beat sheet, the storyboard. |
| `docs/CARD-V1.md` | What the first card does and how the example that inspired it is built. |
| `docs/ROADMAP.md` | The six milestones, from the first 2.5D card to the full 3D experience. |
| `art/sunny/refs/` | The brand's real golden retriever (logo run pose, play bow). Every new drawing starts from these. |
| `art/sunny/poses/` | Sunny poses the owner approved: run, run with letter, wave, sit, jump. |
| `art/cast/` | The approved masters of Niji, Kumo and Nyla. |
| `art/card-v1/` | The approved art sheet for the first card. |
| `art/*/outputs/` | Drafts and tests. Local only, ignored by git. |
| `planet/` | The 3D "small planet dog park" card: app, theme, models of Niji, Kumo and Sunny, checks. Builds from a fresh clone, see `planet/README.md`. |
| `planet/model-kit/` | The Blender scripts that make those three dogs. |
| `planet/private/` | Other pets and their models. Local only, ignored by git. |

## Next

See `docs/ROADMAP.md`. In short: the first card ships as 2D art in a 2.5D scene, then Sunny becomes a puppet, then a 3D character in a 3D world, and in the end a voiced, playable card like the reference.
