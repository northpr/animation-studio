# Roadmap

Where this is going: a card you open and step into. A small 3D world, Sunny alive in it, greeting you by name, with a letter and a gift at the end. The reference the owner picked on 2026-12-27 is this 3D Christmas card:

**https://christmas-card.tenxor.sh/** (by Capy Studio by Tenxor)

That is the level M6 aims for, in WUUF's own style and with Sunny, not a copy. See `docs/CARD-V1.md` for how it is built.

How we get there: start flat, ship early, and add one dimension at a time. The first version is 2D art in a 2.5D scene. Each milestone is something a customer can open, and each one keeps working on a slow phone.

| # | Milestone | Depth | What the customer gets |
|---|---|---|---|
| M1 | A letter from Sunny | 2.5D | The first card, sent by hand on Instagram |
| M2 | A home of its own | 2.5D | Cards for every occasion, with sound |
| M3 | Sunny comes alive | 2.5D | A puppet Sunny that blinks, wags, walks and reacts |
| M4 | Sunny in 3D | 3D character | The same dog as a real 3D model |
| M5 | Sunny's world | 3D world | A place to look around, with a camera journey |
| M6 | The full experience | 3D, voiced | Sunny says your name; play, photo, send one on |

## M1. A letter from Sunny (2.5D), in progress

Flat illustrated layers as planes at different depths in three.js. The customer's name as fireworks. Sunny as two drawn poses: running in with a letter, then waving. A final card with the letter and a coupon that drops into the cart.

- Built in the storefront (`/card`, ticket WUUF-30, ANIMES-1). Thai, no sound.
- Plain HTML for the first and last screen, so it never shows a blank page.
- Done when: a real customer opens a card from an Instagram DM and the coupon works.

## M2. A home of its own (2.5D)

- The card moves into this repo with its own site.
- A small form for the owner to make a link (name, message, code), so no link is typed by hand.
- Occasions as swappable sets of art and text: New Year, Chinese New Year, Valentine's Day, a dog's birthday, thank you.
- One music track and a few sound effects, off until the first tap.
- Counts of cards opened and shop clicks, with no personal data.
- Done when: the owner makes and sends a card for a new occasion without help.

## M3. Sunny comes alive (2.5D)

- Sunny as a cut-out puppet with separate parts: head, ears, tail, legs, tongue, eyes.
- A small library of moves: idle breathing, blink, tail wag, walk, run, sit, wave, jump, sleep.
- Reactions to taps (pet, throw a ball).
- A reusable "Sunny player" that the storefront can use on its own pages (order placed, order tracking).
- Done when: Sunny can be dropped into a new scene and animated from a short script, with no new drawings.

## M4. Sunny in 3D

- A rigged 3D model of Sunny that still looks like the flat drawing: flat colours, a black outline, the arc eye and the dot eye.
- Moves written as code on the bones (the reference does this: no stored animations), so new moves are cheap.
- A light model for phones and a full one for fast devices, chosen by a quick speed test.
- The 2.5D puppet stays as the fallback.
- Done when: the M1 card plays with the 3D Sunny on a mid-range Android phone inside Instagram's browser.

## M5. Sunny's world

- A small 3D place (a park, a street of houses, a beach) built from simple models in the same flat style.
- A camera journey through it, lighting for day and night, particles for weather and fireworks.
- The customer can look around and tap things.
- Done when: a card is a short walk through the world that ends at the letter.

## M6. The full experience

- Voice: prerecorded lines with lip sync, and the customer's name spoken.
- Things to do: walk around with Sunny, a small game, a photo with Sunny.
- "Make one for a friend", so customers send cards to each other.
- A shop mode: a gift to redeem, tied to a real order or a coupon.
- Done when: it stands next to the reference and feels like WUUF, not a copy.

## Rules for every milestone

- It must work inside Instagram's and LINE's in-app browsers, on mobile data, on a slow phone.
- The name and message stay in the link. No server stores them unless the owner decides otherwise.
- Sunny is always drawn or modelled from the real references in `art/sunny/refs/`.
- Anything a customer sees needs the owner's yes before it goes out.
