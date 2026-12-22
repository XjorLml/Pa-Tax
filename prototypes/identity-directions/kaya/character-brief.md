# Character brief: Bitbit the ant (direction B · Kaya Natin)

> **Proposal, 2026-12-16 (F02 BD20).** Bitbit is one of three candidate mascots for Tax Buddy. Nothing here is adopted.
> If the owner chooses this direction, this brief goes to an illustrator, who redraws the character by hand.
> The SVGs in this folder are the model sheet. They were drawn in code as a guide and are not finished art.

## Who Bitbit is

- **Name:** Bitbit, Tagalog for "to carry (in hand)".
- **Animal:** an ant. Ants carry many times their own weight and work together, so Bitbit stands for "kaya natin 'to", meaning "we can do this".
- **Role:** Bitbit is the "Buddy" in Tax Buddy. The logo carries "Tax". Bitbit greets people, keeps them company while a page is empty, cheers a finished step and apologises when the site fails.
- **Personality:** cheerful, sturdy and a bit proud of how much it can lift. Never rushed. Shows up with the folder already sorted.
- **What Bitbit stands for:** we carry the heavy part with you. Bitbit usually lifts a folder full of papers.
- **What Bitbit never does:**
  - vouch for an accountant;
  - promise a tax outcome;
  - joke about penalties or money trouble.

  Tax Buddy doesn't check licences, so Bitbit must never look as if it approves anyone.
- **History:** this direction started with a carabao. It was dropped on 2026-12-16, because Lista, a Philippine bookkeeping app, introduced "Finn the Carabao" in 2023 with a similar yellow and charcoal.

## Proportions and construction (240 × 240 canvas)

- **Chibi build:** the head is about 60 % of the figure's height, and the whole figure is about two heads tall.
- **Head:** a big round head with two large white oval eyes. Each eye has a dark pupil and a white highlight. Small mouth, warm blush.
- **Antennae:** two antennae with small, dark round tips. The tips are never in the body colour, so they can't be mistaken for a second pair of hands. The antennae curve up when Bitbit greets, stay short and point outwards in front of a load held overhead, and wilt short when it's sorry.
- **Body:** an ant's three parts, softened: the big head, a small round thorax under it, and a larger oval abdomen behind with two dark-clay stripes.
- **Limbs:** four thin tubes with round hands and feet: two arms and two legs. A real ant has six legs; the middle pair is left out on purpose, because it turned into scribble at small sizes.
- **Prop:** a mango-yellow folder with white papers sticking out. In the main pose Bitbit holds it overhead with both hands at its corners. In the empty pose the folder is empty; in the success pose it has a check.

## Colour

Use flat colours with one ink outline. No gradients, textures or soft shadows.

| Part | Hex |
|---|---|
| Outline and pupils (ink) | `#262B33` |
| Body (clay) | `#C8613A` |
| Abdomen and shading (dark clay) | `#9C4426` |
| Eye whites, highlights, papers | `#FFFFFF` |
| Blush | `#F7A58A` |
| Mouth, tongue | `#6E2330`, `#F08A8A` |
| Folder front and sparkles (mango) | `#FFC23D` |
| Folder back (dark mango) | `#E5A92E` |
| Paper rules | `#C9CDD4` |

The outline is 4 units on the 240-unit canvas. In the page, Bitbit stands in front of a mango sun in the introduction (`#FFC23D`, or `#E0A52A` in dark mode). At sign-in and in states it sits on a peach disc (`#FFE3C7`), or on the mango sun in dark mode, where a dark disc would swallow the clay body.

## Expressions

The face changes only through the eyes, brows, mouth, antennae, arms and prop. The head and body shapes and the colours never change.

| Pose | File | What it shows |
|---|---|---|
| Main | `main.svg` | Lifts a full folder overhead with both hands. Proud smile. |
| Greet | `greet.svg` | Waves with one hand, open smile and antennae up. Shown at sign-in. |
| Empty | `empty.svg` | Lifts an empty folder overhead and looks up at it: nothing to carry yet. |
| Success | `success.svg` | Lifts a folder with a check overhead, eyes closed happily, sparkles. |
| Apology | `sorry.svg` | Antennae wilted, worried brows, one hand at its cheek, a sweat drop. Sheepish, not tragic. |
| Head | `head.svg` | Head and antennae only. Must read at 32 px and be recognisable at 16 px. |

## Placement rules

- **Shown:**
  - the visitor's directory introduction, beside the heading and in front of the sun;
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
  - Bitbit is always a decorative image (`alt=""`, `aria-hidden="true"`). Every message stays in the page's words.
  - One mascot per screen.
  - No animation.
- **With the logo:** Bitbit stands beside the logo's content and never inside the bubble-T. In this direction the logo bubble is clay (`#C8613A`). The head is a candidate app icon only; the favicon doesn't change.

## Do and don't

- **Do:**
  - keep Bitbit round and friendly, more toy than insect;
  - keep the folder big, because the weight is the joke;
  - check every pose on the light page (`#FFF8EF`), on the apricot block (`#FFD2A6`) and on the dark page (`#16191E`).
- **Don't:**
  - draw mandibles, hair, a waist that pinches to a thread, or any other realistic insect detail;
  - make Bitbit red and black like a fire ant;
  - draw a carabao, or add a carabao, horns or a farm;
  - draw Bitbit holding money or coins.

## Deliverables

- Six vector files with flat fills and outlines converted to shapes:
  - the five poses on a 240 × 240 artboard;
  - the head on its own artboard.
- A 16, 32, 64 and 128 px check sheet, on light, apricot and dark.
- Source files and a licence that lets Tax Buddy use, change and register the character.
