# Wuufy

The owner named the character on 2026-12-27.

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

1. Always attach the real references from `art/wuufy/refs/` (and an approved pose from `art/wuufy/poses/` when one is close). A text-only prompt gives a generic cartoon dog: two round eyes, smooth fur. That was tried on 2026-12-27 and rejected by the owner as looking "so much AI".
2. Ask for the exact dog from the references in the new pose, then repeat the style rules above. `art/wuufy/prompt-run-example.txt` is a working prompt.
3. Make two or three drafts per pose. The owner picks. Fix a picked draft by editing it, not by generating again from text.
4. Poses close to an existing reference (run, run with a letter) come out faithful. Poses with no reference (sitting toward the viewer, jumping) drift: the face gets rounder, ears double. Check each draft against the references before showing it.
5. Approved drafts go into `art/wuufy/poses/` so the next run can use them as references.

The generator and the house styles live in the admin repo (`wuuf-ui/main/tools/gemini/` and `content_gen/brand/original-wuuf/gen.py`). A draft costs about 2.5 THB. Keep drafts local; do not upload them to the production bucket without the owner's yes.

## Fonts

Text next to Wuufy uses the storefront's font, IBM Plex Sans Thai (owner decision 2026-12-27), including text drawn as particles.
