# Themes: the contract

One theme = one place on the same small planet, with the same story. `main.js` and `world.js` know no theme. The one theme here is the dog park (`park`). A theme is:

- `themes/<name>.js`: colours, sky, what falls, where things stand, what each thing does, sounds, talk box colours. Written by whoever owns the scene code.
- `themes/<name>/`: the pieces. A Blender script `props.py` that writes `themes/<name>/world-raw.glb` beside itself (`Blender --background --factory-startup --python themes/<name>/props.py`). Written by whoever makes the pieces.

The two meet only through the piece names and sizes below. `themes/park.js` and `themes/park/props.py` are the worked example. `themes/shared/` holds the envelope and note.

## Rules for a piece

| | |
|---|---|
| Units | dog units: Niji stands 0.6 high and is 1.0 long, Sunny about 0.95 high, Kumo about 1.1. The planet's radius is 5. |
| Axes in Blender | front is **-Y**, up is **+Z** (export with `export_yup=True`, so in the GLB front is +Z and up is +Y) |
| Origin | on the ground, in the middle of the foot. The ground falls away: at 1 unit from the origin it is 0.10 lower. So feet, posts and skirts go **0.15 below** zero (0.35 for a house or anything wider than 1 unit). |
| One piece | one mesh object, named exactly as below, transforms applied, one material (any), no texture, no UVs |
| Colour | vertex colour `Col`, float, linear values (convert from sRGB), flat per face. No gradients. |
| Glow | vertex colour **alpha 0** = this part is a light. It is drawn dark until the thing is lit, then in its own colour at full strength, without shade. Everything else alpha 1. |
| Normals | smooth, with sharp edges marked above about 40 degrees. The dark outline is made in the page: do not model it. |
| Shape | round, chunky, nothing thinner than 0.03. Closed meshes, no loose planes (the outline needs an inside). Bevel box edges 0.01 to 0.05. |
| Moving part | what falls off, opens or grows is its own piece with the **same origin** as its parent, named as below |
| Budget | whole theme at most 26,000 triangles as unique meshes and 1.2 MB raw. Per piece: see the table. About 20 trees are drawn, so the tree matters most. |

## Names every theme has (the roles)

| Name | What it is | Size (w x h) | Triangles |
|---|---|---|---|
| `mailbox` | the red mailbox. Slot faces the front, its middle at height 0.575, door open; the envelope sticks out 0.30 in front | 0.5 x 0.95 | 1,200 |
| `home` | where the last pet waits and the story ends. Door in the front, warm windows (glow) | 2.4 x 2.4 at most | 5,000 |
| `light` | the 13 things along the path that open one after the other at the end. Up to 1.7 high, foot at most 0.3 wide | 0.45 x 1.65 | 500 |
| `lightOn` | optional: the part of `light` that is not there until it is lit and then pops out (paper flags, a flower) | | 400 |
| `tree` | the tree, about 20 of them, turned and scaled 0.85 to 1.35 | 1.1 x 1.5 | 700 |
| `treeTop` | optional: what falls off a touched tree and grows back (snow, petals), lying on the tree | | 700 |
| `toyA` `toyB` `toyC` | small things beside the path that hop or roll when touched | 0.35 x 0.5 | 450 each |
| `sign` | arrow post pointing to its own left side (-X in Blender), towards the home | 0.65 x 0.9 | 560 |
| `edge` | small marker beside the path at the gate and near the home (candy cane, paw post) | 0.3 x 0.6 | 240 |
| `heap` | low filler on the open ground (snow heap, bush) | 1.0 x 0.3 | 540 |

The envelope and note (`envBody`, `envFlap`, `note`) are shared and come from `themes/shared/props.py`. Do not make them.

## Extra names per theme

A theme adds its own pieces.

Dog park (`themes/park/`), the names the scene will place:

| Name | What it is | Size (w x h) | Triangles |
|---|---|---|---|
| `home` | small wooden club house, a paw over the door | 2.4 x 2.2 | 5,000 |
| `gate` | park gate arch over the path at the start; the way through at least 1.5 wide and 1.5 high, path along Y | 2.2 x 1.9 | 1,500 |
| `light`, `lightOn` | post with a closed bud or rolled flag; `lightOn` is the open flower or paper flags | 0.45 x 1.5 | 500 + 400 |
| `tunnel` | agility tunnel, opening to the front and back, Kumo waits beside it | 1.0 x 0.9, 1.5 long | 1,200 |
| `toyA` | the ball. Origin on the ground; the ball itself round about its middle, radius 0.18, so it can roll | 0.36 | 450 |
| `toyB`, `toyC` | bone, frisbee or such | 0.35 x 0.4 | 450 each |
| `fountain` | round basin, spout top at height 0.75 (the page adds the water drops there) | 1.3 x 0.8 | 1,500 |
| `seesaw`, `seesawTop` | foot, and the plank. Origin of both on the ground; the plank tips about the height 0.35, long side along X | 1.9 x 0.5 | 400 + 400 |
| `flowers` | flower bed (butterflies come from height 0.35) | 1.0 x 0.4 | 900 |
| `hydrant` | red hydrant, nozzle to the front at height 0.35 | 0.35 x 0.65 | 700 |
| `bench` | park bench, front is where one sits | 1.2 x 0.7 | 600 |
| `fence` | one piece of low fence along X, ends meet when placed 0.95 apart | 0.95 x 0.5 | 300 |

A missing piece is no error: the scene leaves that thing out and says so in the build. If a size has to differ, write it in `themes/<name>/NOTES.md` and it will be placed to fit.

## Where the park differs from the contract

- No `gate` arch: the camera behind the dog would look straight at it. Instead `gatePost` twice and `gateLeaf` twice (a low leaf that swings).
- `light` is a tall flower with its bud shut, `lightOn` the open flower. Park lamps (`lamp`) stand only on the far side.
- `flowers` has a second part, `flowersOn`. `treeB` has `treeBTop`, its apples.
- Moving parts with the origin of their parent: `seesawTop`, `jumpTop`, `fountainTop`, `homeTop`. With their own pivot: `homeDoor`, `bunting`, `duck`, `wing`, `cloud`.
- Spout top of the fountain is at 0.92. The ball (`toyA`) has radius 0.14.

## Palette to stay in the family

Outline (page) #050304. Red #C9281F, orange #E4632B, mustard #F9B429, deep green #1F6E50 to #2C9166, teal #1E9089, cream #FBF3E2, wood #7A4A32 and #B9744A, glow #FFD26A. The day ground will be a soft yellow green around #A9D06B with a sand path #F0D9A2: keep pieces clearly darker, lighter or of another hue than those two.
