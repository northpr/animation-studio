# The small planet dog park card

A greeting card for a phone: a little planet with a dog park. The reader picks who carries the letter, walks to the club house, reads it, then plays (ball, five hidden bones, fireworks, a group picture).

Built from one JSON file into one HTML file and into a folder for hosting.

## Install

Needs Node 22 or newer and Google Chrome (it takes the picture shown to phones without 3D). ImageMagick (`magick`) and `cwebp` are needed for photos in a letter and for a cast with a changed bandana or a pet without a drawn loader picture.

    cd planet
    npm ci

`CHROME=<program>` picks another browser. `NOSTILL=1` builds without the picture for phones without 3D.

## Build

    npm run sample                                             # letter.json -> out/sample/
    npm run card -- --card cards/sample.json --out out/pudding  # one card, only into that folder
    npm run samples                                            # every card of cards/ -> out/cards/<name>/
    node cards.mjs --cards <folder> --out <folder> [name..]    # every *.json of a folder

Each card folder gets `planet-park.html` (one file, opens without a server) and `dist-park/` (for hosting: the loader paints first, the big parts are separate files; needs a web server). Hosted files carry a hash of their content in the name, only `index.html` does not, so put `index.html` online last. The page uses no inline `style` attributes; the build stops if one slips in.

A real letter never goes into `cards/` or `letter.json`. Keep it and its build in `private/`, which git ignores.

## The card file

| Field | What |
|---|---|
| `to`, `from` | Top and bottom of the letter. |
| `letter` | A list of paragraphs (or one string). Needed. |
| `reader` | Who reads the letter aloud: a role, a name or a model. Default the one who is steered. |
| `keep` | Words that must not be broken over two lines. More of them can go in `<out folder>/keep.json`. |
| `title` | Page title. Default the title of the theme. |
| `replyTo` | Gives the button "send to <name>" under the group picture. At most 24 letters. |
| `photos` | 1 to 4 of `{"file": "a.jpg", "caption": "..."}`, paths from the card file. Turned upright, made small, all metadata removed. |
| `quiet` | `true`: a comfort for somebody whose pet has died. The pet in `waits` is the one it is about. Softer light and voices, no bones, hats, fireworks, confetti or tricks. No `act`, no `with`. |
| `pictureWords` | Needed with `quiet`: at most 40 letters, under the group picture. |
| `sample` | `true` marks a made-up card: the page title starts with the Thai word for "sample". |
| `cast` | Who plays, see below. What is left out stays the default. |

### Cast

Roles:

| Role | Where | Default |
|---|---|---|
| `hero` | steered by the reader | `niji` |
| `friend` | joins on the way, explains the games | `kumo` |
| `keeper` | at the mailbox | `sunny` |
| `waits` | at the house, the letter is for its home | `niji` |
| `with` | optional: a small person beside the one who waits. Only next to a person. | none |

Each role is a model name (`"waits": "sunny"`) or an object:

| Key | What |
|---|---|
| `model` | A key of `pets.js` (or of `private/pets.json`). |
| `name` | Shown in the talk box and labels. |
| `size` | Height in planet units, .5 to 1.3 (a person up to 1.9). Niji is .63, Sunny .94, Kumo 1.13. |
| `bandana` | A colour like `#1E9089`, or `false` for none. Only models whose bandana is its own part (material `cloth`) can change it: of the three here, Sunny. The build says so otherwise. |
| `voice` | Overrides of the made-up voice (`f`, `speed`, ...), see `pets.js`. |
| `act` | One word or a list. For `waits`: `wave` (default), `zoomies` (runs round everybody on arrival), `slowBlink` (a slow blink, then rubs along), `kiss` (a person only). For anybody but the hero: `zoomiesEnd` (runs round once the letter is closed). |

Niji and Kumo have walk, trot and run clips made for the card, and so does Sunny. Any pet may be steered; one without those clips runs slower or faster instead.

## Private pets

Only Niji, Kumo and Sunny are in git. Any other pet or person lives in `private/` (ignored), or in another folder named by `PLANET_PRIVATE`:

    private/pets.json        {"pets": {"<key>": {...}}, "defaults": {"waits": "<key>"}}
    private/models/<key>.glb

An entry has the same fields as in `pets.js` (`voice` written out in full, JSON has no constants). `defaults` says who takes a role when a card does not. Without the folder, a card that names a private pet stops with "no pet".

## Add a pet

1. Make `<key>.glb`: same bone names and clips as the others (`idle`, `run`, `sit`, `wave`, `happy`, best also `walk`, `dash`, `shake`, `bow`), see `model-kit/README.md`.
2. Public pet: put it in `models/` and add one line to `pets.js`. Anybody else's: `private/models/` and `private/pets.json`.
3. Give it `from` (any word), so that its height is measured from the model and its party hat fits. `like` names who stands in while the model is missing; the build prints a line with `!` then. Look for those before a card goes out.

## Check

    npm run sample && npm run check                          # plays the sample from start to group picture at 390x844
    node checks/play.mjs out/pudding/planet-park.html --pick Kumo --shots out/check-pudding

It fails on any console error and leaves a picture of each beat. A run takes about a minute and a half. It does not cover quiet cards, people, the ball or change of character; play those by hand. `planet-park.html#q=light` or `#q=full` holds one quality level.

## What is where

| Path | What |
|---|---|
| `build.mjs`, `cards.mjs`, `pack.mjs`, `pictures.mjs`, `open.mjs` | The build (runs in Node). |
| `main.js`, `world.js`, `toon.js`, `talk.js`, `text.js`, ... , `page.html` | The page. |
| `cast.js`, `pets.js` | Roles and pets. |
| `themes/` | The dog park: scene, pieces and their Blender scripts (`themes/README.md`). |
| `models/` | Niji, Kumo, Sunny. |
| `model-kit/` | The Blender scripts that make them. |
| `fonts/`, `loader/` | Letters, and the running dogs of the loading screen. |

## Licences of third party parts

- **IBM Plex Sans Thai** (`fonts/*.woff2`, subsets): SIL Open Font License 1.1, copyright IBM Corp., reserved font name "Plex". Text in `fonts/OFL-plex.txt`, which the build copies to the hosted folder.
- **Built into the page:** three.js (MIT, its licence comment stays in the bundle) and the meshoptimizer decoder (MIT, copyright Arseny Kapoulkine).
- **Build tools only:** esbuild, glTF-Transform, meshoptimizer (MIT), playwright-core (Apache 2.0).
- Models, pieces, drawings and sounds are made in this project. Sounds are generated in code; there are no audio files. No bought or downloaded models or textures.
