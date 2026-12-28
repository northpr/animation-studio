# Sunny

The owner named the mascot Sunny on 2026-12-28. For one day before that it was called Wuufy, so older tickets, drafts and some file names outside this repo still say Wuufy.

- Who: WUUF's golden retriever, the dog in the logo. Happy, always running toward you, tongue out.
- Signature item: a plain orange triangle bandana (#E4632B), no pattern, no text.
- Signature pose: running, smiling, tongue out.

## The look ("Original WUUF" style)

- Flat vector sticker, side view, facing right.
- Thick uniform black outline with rounded line ends. Flat fills only: no gradients, no shading, no texture.
- Coat golden yellow #F9B429, tongue orange-red #F05C23, black rounded nose.
- Face: the near eye is a closed happy upward arc, the far eye a small solid black dot, open smiling mouth.
- Fur is drawn by the outline: wavy tufts on the ears, chest, belly, back of the legs and tail. The top of the back is smooth. One or two short curved strokes on the shoulder.
- A real dog: it carries things in its mouth and rests its paws, it never holds things like hands.

## How to draw a new pose

1. Always attach the real references from `art/sunny/refs/` (and an approved pose from `art/sunny/poses/` when one is close). A text-only prompt gives a generic cartoon dog: two round eyes, smooth fur. That was tried on 2026-12-27 and rejected by the owner as looking "so much AI".
2. Ask for the exact dog from the references in the new pose, then repeat the style rules above. `art/sunny/prompt-run-example.txt` is a working prompt.
3. Make two or three drafts per pose. The owner picks. Fix a picked draft by editing it, not by generating again from text.
4. Poses close to an existing reference (run, run with a letter) come out faithful. Poses with no reference (sitting toward the viewer, jumping) drift: the face gets rounder, ears double. Check each draft against the references before showing it.
5. Approved drafts go into `art/sunny/poses/` so the next run can use them as references.

The generator and the house styles live in the admin repo (`wuuf-ui/main/tools/gemini/` and `content_gen/brand/original-wuuf/gen.py`). A draft costs about 2.5 THB. Keep drafts local; do not upload them to the production bucket without the owner's yes.

## How to cut a pose into parts

For the puppet (`MOTION.md`), a pose is cut into parts that code can move: body, head, tongue, ears, tail, paws. What a test on the sitting pose showed (ANIMES-3, 2026-12-28):

- **Edit the approved pose in place.** Attach the pose and ask for the same picture with one change: "reproduce image 1 exactly, change only this: remove the head and draw the neck and bandana complete behind it". One edit per part: no tongue, no head, no tail, no ear. These come back in the same place and scale, so the parts stack back into the pose.
- **Do not ask for a part drawn alone.** A head or a tail on an empty background comes back in another direction, scale and style. Four of four were unusable.
- **Fix the colours.** Edits come back a little darker. Snap them to the pose's flat colours.
- **Build in overlap.** Parts cut edge to edge show a seam once they turn more than about 5 degrees. Ask for the head with the neck drawn a little further down, and the ear and the tongue root drawn a little further in, so the hidden part covers the turn.
- **Save a rig file** beside the parts: each part's pivot point and the drawing order. Every part sits on the same canvas as the pose.
- Every dog is cut into the same parts with the same names.
- The black outline almost disappears on the night blue. On dark scenes give the dog a light border.

## Fonts

Text next to Sunny uses the storefront's font, IBM Plex Sans Thai (owner decision 2026-12-27), including text drawn as particles.

## The cast

Other dogs in the same house style. Each has one approved master drawing (standing, side view, facing right); every other pose and every puppet part is made from that master.

| Dog | Who | Colours | Bandana | Files |
|---|---|---|---|---|
| Sunny | The brand's golden retriever | Golden #F9B429 | Orange #E4632B | `art/sunny/` |
| Niji | Chocolate dapple dachshund | Browns only, no grey: chocolate #6B3E27, dark #4A2713, light #8A5A3C, small tan points #C98A4B. Dapple on the head and ear, plain body. | Orange #E4632B | `art/cast/niji/` |
| Kumo | Large cream goldendoodle | Warm cream #F3E2B8, ears #E2C88F, black nose. Coat shown by a scalloped outline. Drawn larger than Sunny in a scene. | Purple #7C5CBF | `art/cast/kumo/` |
| Nyla | Black and tan dachshund | Dark charcoal #2E2A2B (not pure black, so the outline still reads), small tan points #C98A4B. Eyes drawn in light cream #F0C98E, because black eyes vanish on a dark coat. Same build and pose as Niji. | Teal #1FA39A | `art/cast/nyla/` |

All approved by the owner on 2026-12-28. Nyla was drawn without a photo, as a recolour of Niji's master. Sunny and Niji share the orange bandana; revisit the shade only if they appear in one scene.

What we learned making them:

- Put one dog per reference photo. A photo with two dogs makes the model mix their markings, so crop first.
- Say where markings go and where they must not go. Without that the model spreads patches over the whole body.
- An "add only this" edit still redraws details. Write "reproduce image 1 exactly, change nothing else", and compare every result with the master.
- On a dark coat, a tan rim around the eye reads as a frown. Draw the arc eye and the dot eye as solid light cream.
- A reference image in a running pose pulls a standing master into a run. Say "standing still, do not run".
- The owner's photos of his dogs stay local (`art/cast/photos/` is ignored by git).
