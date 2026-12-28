# Scene standard: three layers, built apart

A piece is made of three layers that know as little about each other as possible:

| Layer | What it is | Its doc |
|---|---|---|
| **Character** | A dog cut into parts, plus a set of motions it can play | `CHARACTER.md`, `MOTION.md` |
| **Scene** | The place: background layers, props, ambient life, named marks | this doc |
| **Story** | The order of beats: who does what, where, when | `STORY.md` |

Why apart: a new dog should work in every scene, a new scene should work with every dog, and a new card should be a new story on top of what exists. When the three are mixed in one file, every new card starts from zero.

## What a scene is

A scene is a place that is alive before any character enters it.

1. **Layers, back to front.** Sky, far (moon, clouds), middle (houses, hills), ground, front (grass, flowers). Each layer is its own image, so it can move by itself.
2. **Depth.** Layers near the viewer move more than far ones when anything shifts (a drift, a tilt of the phone, a slow push in). The far layers are paler and have less detail.
3. **Ambient life.** Stars twinkle, clouds drift, smoke rises, grass sways. This belongs to the scene, not to the story, and runs the whole time.
4. **Marks.** Named places where things stand or happen: `enter-left`, `enter-right`, `center`, `drop` (where a thing lands), `sky` (where fireworks or text go). A mark is a position on the ground line plus a scale, so a character at a far mark is drawn smaller.
5. **Mood.** One time of day and one light per scene (night with a warm moon, a bright beach noon). The palette comes from `STYLE.md`; the scene picks a few colours from it, not all.
6. **Props.** Things the story can use (an envelope, a gift, a bell). A prop lives in the scene until a character or the viewer takes it.

## Rules

- **The scene knows no story.** It offers layers, marks and props. It never contains "at 2.4 seconds the dog sits".
- **The story knows no pixels.** It says "Sunny runs from `enter-left` to `center`, then drops the envelope at `drop`". Positions come from the scene's marks.
- **The character knows no scene.** It can stand, sit, run, pant, tilt its head, wag. It is told where and when.
- **Text and buttons have reserved space.** Each scene marks a zone that stays calm and dark or light enough to read on. Ambient life stays out of it.
- **Every scene fits a phone first.** Tall and narrow, the ground line in the lower third, the main mark near the centre. Wide screens show more sky and ground, never a stretched picture.
- **A scene works alone.** With no character and no story it is still a pleasant, moving picture. That is also its loading state.
- **One scene, many pieces.** A scene is named and kept (`night-village`, later `beach`, `office`). A new card picks one; it does not redraw one.

## A scene's files

Each scene is a folder with its layer images and one description that lists, in order: the layers and how far each moves, the ambient effects, the marks, the reading zone and the palette. The description is data, so a scene can be changed without touching the story.

## Building order for a new piece

1. Story: the beat sheet and storyboard (`STORY.md`), approved by the owner.
2. Scene: pick an existing one, or draw a new one and name its marks.
3. Characters: pick the dogs; add a motion only if the story needs one that does not exist yet.
4. Put them together and tune timing last.

## Check before a pull request

- Does the scene look alive with no character in it?
- Can the dog be swapped for another without changing the scene or the story?
- Is every position in the story a mark, not a number?
- Is the reading zone free of moving things?
- Does it hold on a short phone and on a wide screen?
