# Character brief: Linaw the tarsier (direction A · Resibo)

> **Proposal, 2026-12-16 (F02 BD20).** Linaw is one of three candidate mascots for Tax Buddy. Nothing here is adopted.
> If the owner chooses this direction, this brief goes to an illustrator, who redraws the character by hand.
> The SVGs in this folder are the model sheet. They were drawn in code as a guide and are not finished art.

## Who Linaw is

- **Name:** Linaw, Tagalog for "clarity".
- **Animal:** a Philippine tarsier (*Carlito syrichta*). It's a tiny primate from Bohol, Samar, Leyte and Mindanao, known for its huge eyes.
- **Role:** Linaw is the "Buddy" in Tax Buddy. The logo carries "Tax". Linaw greets people, keeps them company while a page is empty, cheers a finished step and apologises when the site fails.
- **Personality:** attentive, gentle and a little shy. Linaw notices everything, says little and never judges a shoebox of receipts. The wide amber eyes do most of the talking.
- **What Linaw stands for:** paperwork read with care. Linaw usually holds a receipt.
- **What Linaw never does:**
  - vouch for an accountant;
  - promise a tax outcome;
  - joke about penalties or money trouble.

  Tax Buddy doesn't check licences, so Linaw must never look as if it approves anyone.

## Proportions and construction (240 × 240 canvas)

- **Chibi build:** the head is about 60 % of the figure's height, and the whole figure is about two heads tall. Linaw stands upright with the feet on the baseline.
- **Head:** a wide, soft circle. The two eyes take up about half the face, each with an amber iris, a dark pupil and two white highlights. The muzzle is a small cream oval with a tiny nose and mouth.
- **Ears:** large and rounded, set high, with pink inner ears. In the apology pose they droop.
- **Body:** a pear shape with a cream belly. The feet are flat ovals.
- **Hands:** long, thin fingers with round pads; a tarsier's fingers are its second feature after the eyes. Show the pads when Linaw holds something.
- **Tail:** long and thin, curling up behind on the right, with a darker tuft at the tip.
- **Prop:** a small white receipt with ruled lines and a zigzag torn edge. In the success pose it carries an indigo check stamp.

## Colour

Use flat colours with one ink outline. No gradients, textures or soft shadows.

| Part | Hex |
|---|---|
| Outline and pupils (ink) | `#25224F` |
| Fur | `#CFA57A` |
| Darker fur (tail tuft) | `#9E7550` |
| Face, belly, muzzle | `#F4E6CD` |
| Inner ears | `#EDB9A4` |
| Irises | `#E0A43A` |
| Blush | `#F4A3A0` |
| Mouth, tongue | `#7B2E45`, `#F08A8A` |
| Receipt paper, rules | `#FFFFFF`, `#B9B6D8` |
| Stamp | `#3B3486` |
| Sparkles (success only) | `#FF8DB8` |

The outline is 4 units on the 240-unit canvas. Keep it the same weight in every pose. Thin it only for the fingers and small details.

## Expressions

The face changes only through the eyes, brows, mouth, arms and prop. The head shape, ears and colours never change. The eyes stay open in every pose, even the happy one: they are what says "tarsier".

| Pose | File | What it shows |
|---|---|---|
| Main | `main.svg` | Holds a receipt in both hands and looks straight out. Calm smile. |
| Greet | `greet.svg` | Waves with one hand and has an open smile. Shown at sign-in. |
| Empty | `empty.svg` | Holds a blank receipt, head tilted and eyes looking aside, beside a small speech bubble with three dots: "nothing here yet". |
| Success | `success.svg` | Both hands up, eyes open and bright, a stamped receipt and pink sparkles. |
| Apology | `sorry.svg` | Scratches the back of its head, with worried brows, drooping ears and a sweat drop. Sheepish, not tragic: "that one's on us". |
| Head | `head.svg` | Head only, cropped. Must read at 32 px and still be recognisable at 16 px. |

## Placement rules

- **Shown:**
  - the visitor's directory introduction, beside the heading;
  - sign-in;
  - empty states, failed states and error pages;
  - one success moment.
- **Kept out:**
  - chat threads and service workspace content;
  - checklists and documents;
  - the profile editor;
  - legal pages;
  - accountant cards and profiles.
- **On a page:**
  - Linaw is always a decorative image (`alt=""`, `aria-hidden="true"`). Every message stays in the page's words.
  - One mascot per screen.
  - No animation.
- **With the logo:** Linaw stands beside the logo's content and never inside the bubble-T. The head is a candidate app icon only; the favicon doesn't change.

## Do and don't

- **Do:**
  - keep the eyes huge and friendly;
  - keep the receipt small;
  - check every pose on the light page (`#F3EDE1`) and the dark page (`#14122A`).
- **Don't:**
  - draw Linaw peeking over an edge: a Philippine budgeting app (Tarsi) uses a tarsier that peeks;
  - make Linaw green;
  - give Linaw clothes, glasses or a calculator;
  - draw Linaw holding money.

## Deliverables

- Six vector files with flat fills and outlines converted to shapes:
  - the five poses on a 240 × 240 artboard;
  - the head on its own artboard.
- A 16, 32, 64 and 128 px check sheet, on light and dark.
- Source files and a licence that lets Tax Buddy use, change and register the character.
