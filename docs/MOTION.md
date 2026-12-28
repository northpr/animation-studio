# Motion standard: fun and lively by default

Owner's rule, 2026-12-28: every card, scene and character is lively as a matter of course. Nobody has to ask for a wagging tail or moving stars; leaving them out is the exception and needs a reason.

## What every piece includes

1. **Characters are never still.** Each one breathes (a slow, small scale), blinks at random intervals, wags its tail and now and then twitches an ear or tilts its head.
2. **The scene is alive.** Stars twinkle, a shooting star passes sometimes, clouds drift, grass sways, lights glow and pulse, small things float by (hearts, paw prints, sparkles).
3. **Nothing just appears.** Every element enters and leaves with motion: a pop with a little overshoot, a slide, a flip, an unfold. Lists of things arrive one after another, not all at once.
4. **Every tap gets an answer.** The thing tapped squashes or bounces, and a moment worth celebrating (opening, the gift, copying a code) gets a burst of hearts, paws or sparkles, with sound when the piece has sound.
5. **Moments are staged.** One big beat per screen (the envelope opens, the paper flips), with the small motions running quietly around it.

## How it should feel

- Ease out with a small overshoot; no linear moves.
- Squash and stretch on jumps, landings and taps.
- Anticipation before a big move, follow through after it: tail and ears lag behind the body.
- Random intervals and slightly different speeds, so loops never look mechanical.
- Fast when happy: the tail wags faster when something good happens.

## Move like a real dog

A happy dog is busy even when it sits. These are the motions every dog of ours can play, and what each one says. Use two or three at a time, never all of them.

| Motion | How it looks | When |
|---|---|---|
| Pant | Mouth open, the tongue swings and bobs with fast, small breaths; the chest moves with it | Happy, after a run, waiting |
| Head tilt | The head leans to one side and holds for a moment, ears follow late | Curious, listening, looking at the viewer |
| Look | The head turns to a thing, then back to the viewer | Showing what matters: "this is for you" |
| Ear twitch | One ear flicks, alone and at random | Idle, a sound |
| Ears up, ears back | Up when alert, back and low when shy or sorry | A beat changes mood |
| Wag | From the base; slow when calm, fast and wide when excited; the whole rear joins in at full joy | Always some, more on good moments |
| Wiggle | A quick shake from the shoulders to the tail | Arriving, cannot wait |
| Play bow | Front down, rear up, tail high | Inviting the viewer to act |
| Sniff | Nose down, small quick moves | Finding or checking a thing |
| Settle | Sits or lies down with a small bounce, a breath out | The story rests |

Rules for these:
- The head leads, the body follows, the ears and tail arrive last.
- Nothing loops at one fixed speed: vary the timing a little each round.
- The tongue and the ears never stop completely while the dog is awake.
- A motion needs its part. No tongue part, no pant: say so on the ticket and do not fake it by moving the whole picture.

## How we build it

- Draw characters in parts (body, head, tongue, tail, ears, paws, eyelids) so code can move each one. One flat picture cannot wag. Every dog is cut into the same parts with the same names, so one motion works for all of them.
- Motions belong to the character, places to the scene, the order to the story: see `SCENE.md`.
- Drive motion in code: sine waves for idle loops, springs or tweens for moments, small particle bursts for celebrations. No new library just for motion.
- Small details can be drawn in code over the art (a blink is a patch and an arc).

## Limits that always hold

- Reduced motion setting on the phone: idle loops and bursts are off, moments become a simple fade.
- Smooth on a mid-range phone: animate position, rotation, scale and opacity only; pause when the page is hidden.
- Motion never covers text or buttons, never delays reading, never flashes.
- The piece still works with no WebGL.

## Check before a PR

- Is any character standing completely still? Fix it.
- Does anything appear or vanish with no motion? Fix it.
- Does every button answer a tap?
- Is there at least one celebration moment?
- Watched with reduced motion on, and on a short screen?
