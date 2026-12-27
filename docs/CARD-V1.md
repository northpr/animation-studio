# Card v1: a letter from Wuufy

A personal greeting card as a web page. The owner sends each link by hand in an Instagram DM. Full record: Plane WUUF-30 (decisions, council, contract) and ANIMES-1.

## What the customer sees

1. Gate: a name tag "ถึง {name}", from Wuufy and the WUUF team, a button to open.
2. Scene (three.js with flat 2D art): the name as fireworks, Wuufy runs in with a letter, drops it and waves.
3. Final card: the letter, a coupon code, a button to the shop. The code goes into the cart by itself.

The gate and the final card are plain HTML. The scene is a layer on top. If WebGL is missing or slow, the card skips to the final screen.

## Owner decisions (2026-12-27)

- three.js with flat 2D art, not a real 3D model, for the first version.
- Ends with a coupon: one code per customer, one use, made in the admin.
- Sent on Instagram, so it must work in Instagram's in-app browser.
- No music in the first version. Thai only.
- Default letter: an evergreen thank-you, with a New Year line as a swap.
- Link: `/card#to=<name>&c=<CODE>&m=<optional line>&s=<optional season>`. The name and message stay in the URL fragment; no server stores them.

## How the example that inspired it is built

The owner's reference is https://christmas-card.tenxor.sh/ (by Capy Studio by Tenxor), a 3D Christmas card. What we learned from its public files, as notes for our own build:

- The mascot is a rigged 3D model with 35 bones and no stored animations. Every pose is code that turns bones with sine waves. A light model is served to phones.
- The inked, painted look is a custom shader pipeline, not a stock three.js material.
- The recipient's name as fireworks: the name is drawn on a hidden canvas, up to about 500 points are sampled from it, and sparks fly to those points. Card v1 uses the same trick.
- Voice: prerecorded lines with a mouth curve every 50 ms for lip sync.
- The card's fields are packed into the URL fragment. A device speed test picks the light or the full version.

## Later

- A real 3D Wuufy: image-to-3D and auto-rigging services exist for four-legged characters, but flat cartoon art needs cleanup, and the outline look needs a toon material plus an outline pass. Estimated 3 to 6 weeks.
- Spoken name, music, a form to make a card for a friend, more occasions.
