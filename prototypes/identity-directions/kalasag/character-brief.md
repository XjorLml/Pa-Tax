# Character brief: Kupkop the pangolin (direction C · Kalasag)

> **Proposal, 2026-12-16 (F02 BD20).** Kupkop is one of three candidate mascots for Tax Buddy. Nothing here is adopted.
> If the owner chooses this direction, this brief goes to an illustrator, who redraws the character by hand.
> The SVGs in this folder are the model sheet. They were drawn in code as a guide and are not finished art.

## Who Kupkop is

- **Name:** Kupkop, Tagalog for "to shelter, to hold close and protect".
- **Animal:** the Philippine pangolin (*Manis culionensis*), found only in Palawan. It is critically endangered. A pangolin curls into its scales to stay safe, and the overlapping scales look like a stack of papers.
- **Role:** Kupkop is the "Buddy" in Tax Buddy. The logo carries "Tax". Kupkop greets people, keeps them company while a page is empty, cheers a finished step and apologises when the site fails.
- **Personality:** quiet, reassuring and careful. Kupkop listens more than it talks and holds close what it's given.
- **What Kupkop stands for:** your papers stay between you and your accountant. Kupkop usually holds a teal folder against its chest.
- **What Kupkop never does:**
  - vouch for an accountant;
  - promise a tax outcome;
  - promise more privacy than the site actually provides.

  Tax Buddy doesn't check licences, so Kupkop must never look as if it approves anyone.
- **Earlier name:** the first working name, "Tong", was dropped on 2026-12-16 because it is Tagalog slang for bribe money.

## Proportions and construction (240 × 240 canvas)

- **Chibi build:** the head is about 60 % of the figure's height, and the whole figure is about two heads tall.
- **Head:** a scale "hood" that is round at the crown. The cream face shows through a round window in the hood. A short, rounded snout ends inside the face, with a small dark nose at its tip and a small mouth under it. Keep the snout short: drawn longer, its dark tip read as a wide-open, wailing mouth.
- **Scales:** pointed arcs in overlapping rows, like roof tiles. A lighter tone sits on each scale's upper half. Keep about 4–5 rows on the head and 4 on the body, so they read as scales and not bricks.
- **Body:** rounded and scaled, with a cream belly behind the folder. Short arms in the scale colour, ending in cream paws with pale claws.
- **Tail:** long, scaled and tapering, curling up on the right.
- **Prop:** a teal folder with a white paper edge, held close. In the success pose it has a check.

## Colour

Use flat colours with one ink outline. No gradients, textures or soft shadows.

| Part | Hex |
|---|---|
| Outline and pupils (ink) | `#15323A` |
| Scales (olive taupe) | `#9C8A60` |
| Scale highlight | `#BDAE86` |
| Scale edge | `#685836` |
| Face, belly | `#F5E3CB` |
| Nose | `#4E3A3A` |
| Mouth, tongue | `#7A3A3A`, `#F08A8A` |
| Blush | `#F2A08F` |
| Claws | `#EFE2CC` |
| Folder, paper, rules | `#2E7D86`, `#FFFFFF`, `#B9D3D6` |
| Sparkles (success only) | `#8ED3C2` |

Gold, copper and bright brown are avoided on purpose: Pangolin, a crypto exchange, uses a pangolin with gold and copper. The outline is 4 units on the 240-unit canvas.

## Expressions

The face changes only through the eyes, brows, mouth, arms and prop. The hood, scales and colours never change.

| Pose | File | What it shows |
|---|---|---|
| Main | `main.svg` | Holds a folder close to its chest and looks straight out. Calm. |
| Greet | `greet.svg` | Waves with one paw and holds the folder with the other. Shown at sign-in. |
| Empty | `empty.svg` | Holds an empty folder, head tilted, eyes aside. |
| Success | `success.svg` | Both paws up, eyes closed happily, a folder with a check in front, sea-glass sparkles. |
| Apology | `sorry.svg` | Worried brows, one paw raised to the side of its head, the folder in the other, a sweat drop. Sheepish, not tragic. |
| Head | `head.svg` | Hood and face only. Must read at 32 px and be recognisable at 16 px. |

## Placement rules

- **Shown:**
  - the visitor's directory introduction, on the night-teal band, in front of a pale moon (`#F6F1E4`, or `#CFE3DD` in dark mode) so the outline reads;
  - sign-in, in a pale medallion with a night-teal ring;
  - empty states, failed states and error pages;
  - one success moment.
- **Kept out:**
  - chat threads and service workspace content;
  - checklists and documents;
  - the profile editor;
  - legal pages;
  - accountant cards and profiles.
- **On a page:**
  - Kupkop is always a decorative image (`alt=""`, `aria-hidden="true"`). Every message stays in the page's words.
  - One mascot per screen.
  - No animation.
- **With the logo:** Kupkop stands beside the logo's content and never inside the bubble-T. The head is a candidate app icon only; the favicon doesn't change.

## Do and don't

- **Do:**
  - keep the face open and kind;
  - keep the scales soft-edged;
  - check every pose on the light page (`#F6F3EC`), on the band (`#0F3F48`) and on the dark page (`#0C1A1E`). Straight on the band the ink outline and the scales disappear, which is why Kupkop always stands in front of the pale moon there.
- **Don't:**
  - draw a realistic long snout or tongue;
  - draw Kupkop curled into a ball as the main pose, because the face must show;
  - draw a shield, padlock or armour as props;
  - make jokes about the pangolin trade.

  A short conservation note is welcome on an "About" page, if the owner wants one.

## Deliverables

- Six vector files with flat fills and outlines converted to shapes:
  - the five poses on a 240 × 240 artboard;
  - the head on its own artboard.
- A 16, 32, 64 and 128 px check sheet, on light, the band and dark.
- Source files and a licence that lets Tax Buddy use, change and register the character.
