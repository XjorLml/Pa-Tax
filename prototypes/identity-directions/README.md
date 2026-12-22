# Identity directions (proposed 2026-12-16, F02 BD20)

Three proposals for giving Tax Buddy an identity of its own. Each one has its own colours, type, shapes and a chibi animal mascot. **None of them is adopted.**

- The prototype keeps the current design (Paper & Forest) by default.
- [DESIGN.md](../../docs/DESIGN.md)'s tables stay as they are until the owner chooses.
- Nothing under `src/` uses these files.

The record is the [F02 spec, BD20](../../specs/brand-design-refresh/spec.md#identity-directions-2026-12-16-bd20). The reasoning is in [DESIGN-DIRECTIONS.md](../DESIGN-DIRECTIONS.md#identity-directions-proposed-2026-12-16).

## Where to look

- **[index.html](index.html):** the comparison page. It shows:
  - Current, A, B and C side by side, or one at a time;
  - six screens: directory, sign-in, empty state, error, service workspace and chat thread;
  - the desktop or phone frame, in light or dark;
  - for each direction: its concept, colour jobs with measured contrast, type, mascot sheet, placement rules, copy samples, trade-offs and the recommendation.
- **The prototype itself:** [../index.html](../index.html) with the **Identity** control, or `?identity=resibo|kaya|kalasag`. The prototype's README lists every URL setting.

| | A · Resibo ("receipt") | B · Kaya Natin ("we can do this") | C · Kalasag ("shield") |
|---|---|---|---|
| Mascot | Linaw ("clarity"), a Philippine tarsier | Bitbit ("to carry"), an ant | Kupkop ("to shelter"), a Philippine pangolin |
| Idea | Paperwork made friendly | We carry the heavy part | Your papers stay between you and your accountant |
| Typeface | Quicksand (kept) | Rubik | Bricolage Grotesque |
| Character brief | [resibo/character-brief.md](resibo/character-brief.md) | [kaya/character-brief.md](kaya/character-brief.md) | [kalasag/character-brief.md](kalasag/character-brief.md) |

## Files

- **`identity.css`:** for each direction, the light and dark tokens, the local `@font-face` rules, the mascot slots and the direction's signature devices. Every rule is scoped to `.device[data-identity="…"]`, so with Identity set to Current none of it applies. `../index.html` links it after `taxbuddy.css`.
- **`generate.py`:** draws the mascots as SVG from shared parts. A pose changes only the face, arms, prop and small extras, so every pose stays on-model.
- **`<direction>/main.svg`, `greet.svg`, `empty.svg`, `success.svg`, `sorry.svg`, `head.svg`:** the mascot poses. All are 240 × 240 except the head, which is cropped.
- **`fonts/`:** the Latin and Latin Extended subsets of Rubik and Bricolage Grotesque, with their licences.

To rebuild the mascots:

```sh
python3 prototypes/identity-directions/generate.py
```

The script needs only the Python standard library. It overwrites the six SVGs in each direction's folder.

## Provenance and licences

- **Mascots:** original vector art, drawn in code with `generate.py` on 2026-12-16. Nothing was downloaded, traced or adapted from other artwork. They are a model sheet for an illustrator, not finished art.
- **Rubik:** Copyright 2015 The Rubik Project Authors. Licensed under the SIL Open Font License 1.1 ([fonts/OFL-Rubik.txt](fonts/OFL-Rubik.txt)).
- **Bricolage Grotesque:** Copyright 2022 The Bricolage Grotesque Project Authors. Licensed under the SIL Open Font License 1.1 ([fonts/OFL-BricolageGrotesque.txt](fonts/OFL-BricolageGrotesque.txt)).
- **How the fonts were obtained:** downloaded on 2026-12-16 from the Google Fonts CSS2 API as woff2 subsets, with the licence files taken from the google/fonts repository.
- **Requests:** the pages make no requests to other sites. The only URLs in these files are SVG namespace identifiers.

## Names and animals that changed during the survey (2026-12-16)

A public web survey on 2026-12-16 compared the names, animals and colours with existing brands. It is not trademark clearance (PRD D01). The sources are listed in the [evidence record](../../docs/delivery/evidence/2026-12-16-prototype-identity-directions.md).

- **The carabao was dropped from B:**
  - Lista, a Philippine bookkeeping app, introduced "Finn the Carabao" in 2023, in a similar yellow and charcoal.
  - The ant Bitbit replaced it.
  - B's colours moved to slate, apricot and clay, with mango kept as a small accent.
- **The tarsier "Silip" became Linaw:**
  - *silip* means peeping, and is also the title of a 1985 sexploitation film.
  - Tarsi, a Philippine budgeting app, uses a green tarsier peeking over an edge, so Linaw doesn't peek and isn't green.
- **The pangolin "Tong" became Kupkop:**
  - *tong* is slang for bribe money.
  - "Ingat" was rejected because Biogesic and a public campaign already use it.
  - "Tibay" was rejected because a milk brand's campaign already uses it.
  - C's scales moved from gold and copper to olive taupe, away from the Pangolin crypto exchange's palette.
