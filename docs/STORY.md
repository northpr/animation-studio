# Story standard: every piece tells one small story

A card or a clip is not a row of effects. It is one small story the viewer can follow without words: something is coming, it arrives, it is handed over, the viewer opens it. This doc is read together with `MOTION.md` (how things move) and `STYLE.md` (how things look).

The rule came from the first card. It opened with a button "tap to open the card", and only after the tap did Sunny run in to deliver that card. The viewer was asked to open something that had not arrived yet. Each part looked good; the order told no story.

## The five rules

1. **Cause before effect.** Nothing is offered before it exists in the scene. The letter must arrive before anyone is asked to open it. A gift must be handed over before it is unwrapped.
2. **The tap is an action in the story.** The viewer taps the thing itself (the envelope on the ground, the door, the gift), not a general button beside it. The words of a hint name that thing: "tap the envelope", not "continue".
3. **One idea per beat.** Each beat shows one thing and gives it time to land. Two things at once (fireworks while the dog arrives while text fades in) read as noise.
4. **Someone wants something.** The character has a reason to be there: Sunny is delivering a letter and is proud of it. The pose, the eyes and the idle motion all point at that reason. After the handover Sunny looks at the letter, then at the viewer.
5. **End on the payoff, then rest.** The best moment is the last big one (the letter opens, the gift shows). After it the scene calms down so the viewer can read. Nothing new starts while they read.

## The beats

Most of our pieces fit this shape. Write the piece as these beats before any art or code.

| Beat | What it does | Card example |
|---|---|---|
| 1. Hook | Something is about to happen. A sound, a wiggle, a line of text. | A bell rings: someone is at the door |
| 2. Arrival | The character comes in, with a reason. | Sunny runs in, the envelope in the mouth |
| 3. Handover | The thing is given to the viewer. | Sunny drops the envelope, sits, wags |
| 4. Invitation | The scene waits and shows what to tap. | The envelope wiggles, a hint appears |
| 5. Payoff | The viewer acts and gets the reward. | Tap: the envelope opens, the letter comes out |
| 6. Afterglow | A second, smaller surprise, then rest. | The paper flips to the gift |

## Timing

- Hook to invitation: about 4 seconds, never more than 6. The viewer has done nothing yet, so keep it short.
- Tap to something readable: about 3 seconds.
- The invitation waits as long as the viewer wants. The hint shows after about 1 second and the object repeats a small motion every few seconds. It never opens by itself.
- A tap during the arrival skips to the invitation. It never opens the thing: one careless tap must not spend the payoff.

## Hints

- Show, then tell. First the object itself moves (a wiggle, a glow, the character looks at it). Words come second and are short.
- The whole object is the tap target, at least 48 px, with a button role and a label for screen readers.
- The hint goes away the moment the viewer acts.

## Sound follows the story

- Browsers play no sound before the first tap. So the hook must work with no sound: a bell that swings, lines that show ringing, a short text. Sound joins at the first tap and never carries a beat alone.
- Each sound belongs to something the viewer sees at that moment (the envelope opens, a firework bursts). No sound without a picture.

## The other paths tell the same story

- **Reduced motion:** no run and no drop. The scene opens on the handover (the character sits beside the object) with the hint. Same order, told in still pictures.
- **Second visit:** start at the handover, with a way to watch the arrival again.
- **No WebGL or a slow phone:** the story still plays with plain images, or opens on the handover. It never opens on the reward.
- **Skip:** always there, and it lands on the invitation or the payoff, never on an empty screen.

## Before building: the beat sheet

Every new piece gets a beat sheet on its ticket before art or code. One row per beat:

| Beat | The viewer sees | The viewer hears | The viewer does | Seconds |
|---|---|---|---|---|

Then one storyboard image (a frame per beat, at phone size) for the owner to approve. Build after the yes.

## Check before a pull request

- Can a person who reads no Thai follow what happened with the sound off?
- Is anything offered before it has arrived?
- Is every tap on a thing in the scene?
- Does one careless tap skip the payoff?
- Do reduced motion, second visit and the fallback tell the same story in the same order?
- Is the time from the first frame to the invitation under 6 seconds?
