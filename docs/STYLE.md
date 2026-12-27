# WUUF look and voice

The brand look and voice for anything made in this repo, so you do not need the shop's code (northpr/wuuf-configurator, private). Character rules are in `CHARACTER.md`, motion rules in `MOTION.md`, the first card in `CARD-V1.md`. This file does not repeat them.

## Colours

| Name | Hex | Where it is used |
|---|---|---|
| Night sky | #2A2550 | Card page and scene background |
| Cream paper | #FBF3E2 | Text on night, paper, tags, light buttons |
| WUUF orange | #E4632B | Primary brand colour, main button fill, Sunny's bandana |
| Orange hover | #D05520 | Hover state of orange |
| Outline black | #121212 | Outlines, text on cream, hard shadows |
| Golden | #F9B429 | Sunny's coat (CHARACTER.md) |
| Tongue red-orange | #F05C23 | Sunny's tongue (CHARACTER.md) |
| Mustard | #D4A017 | Glow of lit windows on the hills |
| Badge red | #B02418 | Warning banner, red accents |
| Brand green | #1B8A48 | Positive and success green, shirt ink |
| Deep green | #1B5E3A | Darker green ink |

Sources: card.css and tokens.css (the card's CSS, read from the shop's dev branch), the shop's design system doc, and CHARACTER.md for the two Sunny colours. The greens of the hills and grass are painted inside the scene images, not set in CSS, so no exact hex was found. Take them from the art files. Rule of thumb from the shop: two or three colours per piece.

## Type

- One family for Thai and Latin: IBM Plex Sans Thai, fallback Noto Sans Thai, then sans-serif.
- Weights 500 (body) and 700 (headings, buttons, captions). Nothing else.
- Body line height 1.9 so Thai vowel and tone marks have room. Buttons 1.8, titles 1.6.
- Sizes on the card: title 1.75rem, big name up to 3.5rem, body 1.05rem, small 0.9rem, button 1.1rem.
- Text over the night scene is cream with a hard 2px black shadow under it plus a soft dark glow.
- Centred text, one short column about 28rem wide.

## Shapes and line

- Outlines are 3px solid black (#121212). Coupon code box is 3px dashed.
- Corner radii: 8px small, 12px medium, 20px for cards, tags and captions, 50px (pill) for buttons.
- Flat fills. Cards and buttons use a hard offset shadow with no blur: 0 6px 0 black on cards, 0 4px 0 black on buttons.
- Buttons are pills, at least 48px tall, full width, 3px outline. Primary is orange, secondary is cream. On tap the button moves down 3px and its shadow shrinks to 1px.
- Spacing steps: 0.25, 0.5, 1, 1.5, 2, 3 rem.

## Scene art rules

- Flat vector sticker look, drawn the same way as Sunny: thick uniform dark outline, rounded line ends, flat fills.
- Use the same outline weight as the characters so props and scenery do not look pasted on.
- No gradients, shading or photo textures in the art. The only exceptions in the card are glows added in code (the moonlight ring and the lit windows), which are soft light on top of the flat art, not part of it.
- Build back to front: sky, moon, clouds, far hills, middle hills with lit windows, grass, characters, then words.
- Draw layers separately and wide enough to tile (the card repeats hills and grass, alternate copies mirrored) so code can move them.
- Night mood: dark violet sky, cream moon, warm lights.

## Voice

Cute, funny, warm. Thai in messages and cards, English on shirts. Like a friendly dog talking, not a shop talking. Polite particles "ค่ะ" and "นะคะ" end most lines. Short lines. One small joke is enough.

Real lines from the card:
- "จาก Sunny กับทีม WUUF"
- "โฮ่ง! มีจดหมายมาส่งค่ะ"
- "เสื้อทุกตัวเราทำด้วยความรัก (และขนน้องหมานิดหน่อย)"
- "ปีใหม่นี้ขอให้ได้เที่ยวกับน้องเยอะ ๆ หลับสบาย ขนน้องไม่ติดเสื้อดำ (อันนี้ยากหน่อยนะคะ)"

Avoid:
- Hard selling. The card is a gift first, the shop button comes last.
- Formal corporate tone ("ทางบริษัทขอแจ้ง..."). Sunny never writes like that.
- Long paragraphs. Two short sentences at most per block.

## Before you ship

1. Colours come from the table, outlines are 3px black, nothing has a gradient or a soft shadow.
2. All text is IBM Plex Sans Thai at 500 or 700, and Thai lines are not clipped (check tone marks).
3. Buttons are pills with a hard shadow and answer a tap.
4. Every line sounds like Sunny: Thai, polite particle, short, warm, no hard sell.
5. Motion rules in `MOTION.md` pass, and the owner has said yes before anything reaches a customer.
