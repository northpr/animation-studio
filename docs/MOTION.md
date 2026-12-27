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

## How we build it

- Draw characters in parts (body, head, tail, ears, paws, eyelids) so code can move each one. One flat picture cannot wag.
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
