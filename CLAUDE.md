# CLAUDE.md

Animation Studio: animation work for WUUF's mascot, Sunny. Personal project (GitHub `northpr`, Plane `ANIMES`).

- Read `README.md` for the status and `docs/CHARACTER.md` before drawing or generating anything with Sunny.
- The first card is built in `northpr/wuuf-configurator` (ticket WUUF-30). That repo's rules apply there, including its production safety rules.
- Anything a customer sees needs the owner's yes before it goes out. Claude never sends cards or messages to customers.
- New Sunny art always starts from the real references in `art/sunny/refs/`. Never from a text-only prompt.
- Before drawing, writing copy or building a scene, read the five style docs: `docs/STYLE.md` (WUUF colours, type, shapes, voice), `docs/CHARACTER.md` (the dogs), `docs/MOTION.md` (how they move), `docs/SCENE.md` (how a place is built) and `docs/STORY.md` (the order of beats). When the owner decides something new about style, write it into the matching doc in the same session.
- Every piece tells one small story in order (`docs/STORY.md`): nothing is offered before it arrives, the viewer taps the thing itself, and a beat sheet plus a storyboard go on the ticket before art or code.
- Character, scene and story are built apart (`docs/SCENE.md`): any dog works in any scene, and a new card is a new story on top of what exists.
- Fun and lively is the default, not an extra: every card, scene and character follows `docs/MOTION.md` (idle motion, a living scene, animated entrances, an answer to every tap) without being asked.
- No secrets in this repo. No customer names or messages in files, tests or screenshots; use made-up names.
- No em dashes or en dashes in copy, docs or commit messages.
- While the repo holds only docs and art, a change may go to `main` with the owner's yes. App code goes through a ticket branch (`animes-2-short-slug`) and a pull request.
- This repo is meant to be public: write every file as if strangers read it.
