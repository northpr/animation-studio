# CLAUDE.md

Animation Studio: animation work for WUUF's mascot, Sunny. Personal project (GitHub `northpr`, Plane `ANIMES`).

- Read `README.md` for the status and `docs/CHARACTER.md` before drawing or generating anything with Sunny.
- The card's code lives in `northpr/wuuf-configurator` (page `/card`; on this machine the `wuuf-platform` workspace beside this folder). That repo's rules apply there. Read that workspace's `CLAUDE.md` section 0 (production safety) before running anything in it.
- Card pull requests go into that repo's `dev` branch. The Lead checks each one on its test merge (`make check`, `pytest -m "not slow"`, `make test-js`), reads the diff, then merges into `dev`. A release to production and anything in the admin repo always ask the owner first.
- Animation work (Plane `ANIMES`) is planned from a session in this repo. Shop work (Plane `WUUF`) stays with the WUUF workspace session; a ticket that touches both, such as a per-order card, is agreed on its ticket before either side builds.
- Order for a new piece: story (beat sheet and storyboard, the owner's yes), then scene, then characters, then the build.
- The main session plans and checks. Image generation, image checking, sound and research go to sub-agents, with a cap on images stated in the brief. Drafts go under an `outputs/` folder, which git ignores.
- Anything a customer sees needs the owner's yes before it goes out. Claude never sends cards or messages to customers.
- New Sunny art always starts from the real references in `art/sunny/refs/`. Never from a text-only prompt.
- Before drawing, writing copy or building a scene, read the five style docs: `docs/STYLE.md` (WUUF colours, type, shapes, voice), `docs/CHARACTER.md` (the dogs), `docs/MOTION.md` (how they move), `docs/SCENE.md` (how a place is built) and `docs/STORY.md` (the order of beats). When the owner decides something new about style, write it into the matching doc in the same session.
- Every piece tells one small story in order (`docs/STORY.md`): nothing is offered before it arrives, the viewer taps the thing itself, and a beat sheet plus a storyboard go on the ticket before art or code.
- Character, scene and story are built apart (`docs/SCENE.md`): any dog works in any scene, and a new card is a new story on top of what exists.
- Fun and lively is the default, not an extra: every card, scene and character follows `docs/MOTION.md` (idle motion, a living scene, animated entrances, an answer to every tap) without being asked.
- Keys stay in `.env` here or in the WUUF workspace, never in chat, tickets or commits, and are never printed. Image runs are local only.
- No secrets in this repo. No customer names or messages in files, tests or screenshots; use made-up names.
- No em dashes or en dashes in copy, docs or commit messages.
- While the repo holds only docs and art, a change may go to `main` with the owner's yes. App code goes through a ticket branch (`animes-2-short-slug`) and a pull request.
- This repo is meant to be public: write every file as if strangers read it.
