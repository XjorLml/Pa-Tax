# Prototype identity directions execution evidence

## Identity and attribution

- **Date:** 2026-12-16, Asia/Manila (+08). The final checker run's `observedAt` is `2026-12-16T04:36:39.282Z`.
- **Observer:** agent-observed (Claude Code). One independent agent also critiqued the screenshots. It was given only the brief and the images, not the author's conclusions.
- **Instruction:** the user asked for "new color theory, theme and design to make it playful but professional" and "a mascott a chibi of an animal that represents this app because my website looks so generic and ai slop so i want an identity". The agent turned this into a brief, which the user pasted back as the request; the user then approved the plan.
- **Scope:** [F02 BD20](../../../specs/brand-design-refresh/spec.md#identity-directions-2026-12-16-bd20), status Proposed. It covers presentation only. DESIGN's tables, `src/`, the logo files and the favicon are unchanged.
- **Source:** HEAD `f932413` on `develop`. The tree was clean apart from an untracked `.claude/` folder. These changes sit on top, uncommitted. SHA-256 prefixes:

  | File | SHA-256 prefix |
  |---|---|
  | `prototypes/index.html` | `068273de53329214` |
  | `prototypes/identity-directions/identity.css` | `df144ffc7504d8c1` |
  | `prototypes/identity-directions/generate.py` | `a64d965292217bc6` |
  | `prototypes/identity-directions/index.html` | `650f414bff43bc23` |
  | `tools/check_prototype.mjs` | `8d8a82bd9ce87038` |
  | `docs/delivery/evidence/2026-12-16-prototype-identity-directions/results.json` | `81d92736748c933f` |
  | `docs/delivery/evidence/2026-12-16-prototype-identity-directions/contrast-identities.json` | `211fdc1a0e299ac1` |

  The checker's own `sourceHashes` in `results.json` match these files.
- **Environment:**
  - WSL2 on Windows;
  - Linux Node 24.16.0;
  - Playwright's Chromium headless shell 159.0.8154.6 (`HeadlessChrome/159.0.8154.6`), for the checker and the screenshots;
  - Python 3 standard library, for the mascots and the contrast arithmetic.
- **Fixtures:** the prototype's synthetic personas and data only.

## What changed

- **Prototype:** in `prototypes/index.html`:
  - an **Identity** control and the `identity` setting;
  - a `dir=normal|slow|empty|error` setting;
  - the `IDENTITIES` map, with sample wording for the introduction;
  - the helpers `identityOn`, `wordmarkSVG`, `mascotHTML` and `statePose`.

  The mascot replaces the art box in the visitor's introduction, the app symbol at sign-in, and the icon in states drawn by `stateHTML`. Palette is disabled while an identity is on.
- **Styles:** `prototypes/identity-directions/identity.css`, linked after `taxbuddy.css`. Every rule is scoped to `.device[data-identity="…"]`.
- **Mascots:** `prototypes/identity-directions/generate.py` writes five poses and a head for each mascot, 18 SVG files in all (240 KB).
- **Fonts:** Rubik and Bricolage Grotesque as local woff2 subsets, with their OFL licences.
- **Comparison page:** `prototypes/identity-directions/index.html`. Its colour values and ratios are read from `identity.css` on the page.
- **Character briefs and the folder README.**
- **Checker:** 136 new checks in `tools/check_prototype.mjs`, plus `contrast-identities.json`.
- **Records:**
  - the F02 spec, plan and tasks;
  - DESIGN-DIRECTIONS;
  - the prototype and tools READMEs;
  - STATUS and the documentation index.

## Diagnosis of the current design

Screens checked in the browser before any change: the directory, sign-in, an empty workspace, the error page, a workspace and a chat, at 1440 and 390 px, light and dark. The findings, also listed in [DESIGN-DIRECTIONS](../../../prototypes/DESIGN-DIRECTIONS.md#why-the-current-design-looks-generic):

1. One hue at one strength.
2. Template devices:
   - an uppercase eyebrow;
   - a slogan headline;
   - the art box's "A little clarity. A good conversation.";
   - a lock trust line;
   - a three-step "How it works".

   The workspace repeats them ("YOUR PRIVATE WORKSPACE / Your people. Your next steps.").
3. Every surface is the same 1 px box.
4. Flat Quicksand 500.
5. No character.
6. Grey icon-in-a-circle states.
7. A stock dark mode.
8. A lone sign-in card.

## Web survey (not clearance)

Public pages only, read on 2026-12-16 with generic search terms. No personal or project details were sent. This is not a trademark or name search (PRD D01 stays open), and IPOPHL and WIPO were not searched.

| Finding | Source | Effect |
|---|---|---|
| TaxBuddy PH uses blue `#0049B1`, orange `#FF5F0E` and yellow, with a friendly device character | [taxbuddyph.com](https://taxbuddyph.com) | No direction uses blue with orange |
| TaxBuddy India uses teal `#00A4BF` and navy | [taxbuddy.com](https://www.taxbuddy.com) | Listed against C, whose deep teal is near it |
| Lista, a Philippine bookkeeping app, introduced "Finn the Carabao" in 2023, in yellow `#FBFC56` and plum charcoal | [Marketech APAC](https://marketech-apac.com/ph-based-finance-app-lista-unveils-bold-rebranding-shifts-focus-to-personal-finance/), [lista.com.ph](https://www.lista.com.ph) | B's carabao dropped for the ant Bitbit; B's colours moved to slate, apricot and clay |
| Tarsi, a Philippine budgeting app, uses a green tarsier peeking over an edge. Bohol's "Nosy Tarsee" is a tarsier character too | [tarsi.cloud](https://www.tarsi.cloud), [Daily Tribune](https://tribune.net.ph/2025/07/29/how-nosy-tarsee-took-on-a-journos-hat) | A's tarsier doesn't peek and isn't green; the overlap is listed as a trade-off |
| *Silip* means peeping, and is the title of a 1985 sexploitation film | [Wikipedia: Silip](https://en.wikipedia.org/wiki/Silip) | A's tarsier renamed Linaw ("clarity") |
| *Tong* is Tagalog slang for bribe money | [Kaikki (Wiktionary data)](https://kaikki.org/dictionary/Tagalog/meaning/t/to/tong.html) | C's pangolin renamed Kupkop ("to shelter") |
| "Ingat" is Biogesic's long-time word and the 2020 "Ingat Angat" campaign; "Tibay" is Bear Brand's campaign theme | [Unilab](https://unilab.com.ph/balitang-unilab/articles/biogesics-say-it-with-ingat-advocacy-campaign-wins-silver-at-the-2025-araw-values-awards), [ABS-CBN News](https://news.abs-cbn.com/business/10/09/20/watch-philippines-biggest-firms-join-forces-for-ingat-angat-campaign), [Philstar](https://www.philstar.com/lifestyle/health-and-family/2022/06/13/2185814/bear-brand-celebrates-batang-matibay-world-milk-day) | Neither used as a name |
| Pangolin, a crypto exchange, uses a pangolin with gold `#CC9D54`, cream and copper | [pangolin.exchange](https://www.pangolin.exchange) | C's scales use olive taupe, with no gold or copper; the accent is sea glass |
| Violet sits near Tonik `#785AFF` and GoTyme `#4A0BE8` | [tonikbank.com](https://tonikbank.com/), [gotyme.com.ph](https://www.gotyme.com.ph) | A moved to a darker carbon indigo `#3B3486` |
| GCash blue `#007CFF`, Maya mint `#2FF19E` and green, MariBank orange (SeaBank renamed MariBank in 2025) | [gcash.com](https://www.new.gcash.com), [maya.ph](https://www.maya.ph), [maribank.ph](https://www.maribank.ph/), [Philstar](https://www.philstar.com/business/2025/09/17/2473275/seabank-completes-rebrand-maribank-philippines/amp/) | No direction leads with these hues |

## Execution

| Procedure / command | Expected result | Actual observation | Outcome |
|---|---|---|---|
| The inline scripts of `prototypes/index.html` and the comparison page extracted, then `node --check`; `node --check` on `prototypes/service-workspace.js` and `tools/check_prototype.mjs` | No syntax errors | No errors, after the last change to each file | Pass |
| `python3 prototypes/identity-directions/generate.py`, then every SVG parsed with `xml.etree.ElementTree` | 18 files that parse | Rerun after each redraw. Final run: "wrote resibo, kaya, kalasag", and the 18 SVG files parse | Pass |
| `grep` for URLs in the mascots, `identity.css` and the comparison page | No request to another site | Only SVG namespace identifiers (`http://www.w3.org/2000/svg`) | Pass |
| Contrast arithmetic for the planned tokens (WCAG formula, Python) | Text 4.5:1, control edges 3:1 | One failure, B light `--muted` on `--hero-art` at 4.27:1. `--hero-art` changed to `#FFCC99`, giving 4.74:1; then 0 failures | Pass after fix |
| `node tools/check_prototype.mjs <chrome-headless-shell>`, run 1 | All pass | "Check failed: resibo: failed directory shows the apology pose with its words and retry". The checks before it passed. A dump of the page showed the right markup; the check had run before the 700 ms simulated load finished. The checker now waits for the state | Fail (checker timing) |
| Run 2 | All pass | "PASS: 450 prototype checks; HeadlessChrome/159.0.8154.6": 314 earlier checks and 136 new | Pass |
| Final run, after the critique's fixes | All pass | "PASS: 450 prototype checks; HeadlessChrome/159.0.8154.6", with 136 identity checks and no errors. `observedAt` 2026-12-16T04:36:39.282Z; [`results.json`](2026-12-16-prototype-identity-directions/results.json), [`contrast-identities.json`](2026-12-16-prototype-identity-directions/contrast-identities.json) | Pass |
| Screenshots viewed by the agent, each direction: the directory at 1440, 700, 390 and 320 px, sign-in, empty, error, workspace and chat, light and dark | Readable, on-model, nothing clipped | Findings and fixes below | Pass after fixes |
| Independent critique of 34 screenshots and 3 mascot sheets | An outside view of the brief | It picked A · Resibo, as the author had. It found problems in all three mascots, most in Kupkop and Bitbit. It also found weak hierarchy in B, a mascot lost on C's band, a muddy dark highlighter in A and gaps in the checker's screenshots. Each finding and what changed is below. | See below |

The weakest measured pairs in the final run:

| Direction and theme | Pair | Ratio | Minimum |
|---|---|---|---|
| C · Kalasag, light | `--ctl` on `--hero` | 3.02:1 | 3:1 |
| A · Resibo, light | `--ctl` on `--app-bg` | 3.08:1 | 3:1 |
| B · Kaya Natin, light | `--muted` on `--hero-art` | 4.74:1 | 4.5:1 |
| C · Kalasag, light | `--ctl` on `--app-bg` | 3.30:1 | 3:1 |
| B · Kaya Natin, light | `--muted` on `--hero` | 4.96:1 | 4.5:1 |

The highlighted words measured: A · Resibo light 9.9:1, A · Resibo dark 7.66:1, B · Kaya Natin light 14.23:1, B · Kaya Natin dark 13.9:1, C · Kalasag light 7.7:1, C · Kalasag dark 8.42:1. Each direction and theme has 36 pairs, 216 in all, and none fails.

Fixes made after the agent's own review of the screenshots:

- **Specificity:**
  - A shared rule had hidden Resibo's highlighter and its uppercase stamp. The shared rules now use `:where()`.
  - Kalasag's tags stayed square under the base look's rule; they are now pills.
- **Resibo's receipt:** the receipt barely separated from the page, and its torn edge showed a doubled row of teeth. The page became a darker "desk", `#F3EDE1`, and the carbon shadow now falls straight down and to the right.
- **Kaya:**
  - the highlighted phrase "carry it" split across two lines into two stickers. It now stays together;
  - its dark introduction looked muddy brown. It became slate `#28313D`.
- **Kalasag:** the sign-in medallion's gradient was inverted.
- **Sign-in:** Kaya's and Kalasag's sign-in pages had no colour band, because the selector named the wrong container. Both now show their band.
- **320 px phones:** the mascot squeezed the subtitle into a thin column. A smaller mascot did not help enough; the critique's fix is below.
- **Wording:** two first hero lines read as claims about the accountants, which Tax Buddy doesn't check: "who reads every receipt" and "in safe hands". They became "Bring your receipts. Find your accountant." and "Your papers stay between the two of you."
- **Records:** the evidence and the comparison page first named the BIR among the brands the colours were compared with. The survey didn't cover the BIR, so it was removed.

Screenshots kept from the final run: the directory of each direction. They show the prototype's control bar above the frame. The other screenshots stayed in the scratch folder.

| Direction | Desktop | Phone |
|---|---|---|
| A · Resibo | [desktop, light](2026-12-16-prototype-identity-directions/identity-resibo-directory-desktop-light.png) | [phone 390 px, dark](2026-12-16-prototype-identity-directions/identity-resibo-directory-phone-390-dark.png) |
| B · Kaya Natin | [desktop, light](2026-12-16-prototype-identity-directions/identity-kaya-directory-desktop-light.png) | [phone 390 px, dark](2026-12-16-prototype-identity-directions/identity-kaya-directory-phone-390-dark.png) |
| C · Kalasag | [desktop, light](2026-12-16-prototype-identity-directions/identity-kalasag-directory-desktop-light.png) | [phone 390 px, dark](2026-12-16-prototype-identity-directions/identity-kalasag-directory-phone-390-dark.png) |

## Independent critique and what changed

The critic was a fresh agent. It got the brief, 34 screenshots and the three mascot sheets, but not the author's conclusions. Its findings, in its order, and what was done:

| Finding | Change | Status |
|---|---|---|
| **Kupkop:** the dark snout tip read as a wide, wailing mouth | A short, rounded snout that ends inside the face, with a nose and a small mouth under it | Fixed |
| **Kupkop:** the skin-coloured arms looked off-model | Arms in the scale colour, ending in cream paws | Fixed |
| **Kupkop:** reads as "a child in a pinecone costume"; at 32 px the scales turn to noise | Scale tips on the forehead were tried and reverted, because they read as a fringe | Open: listed as a trade-off and left to the illustrator |
| **Bitbit:** antenna tips and hands in the body colour made four balls | Small dark tips; when a load is overhead the antennae stay short, in front of it | Fixed |
| **Bitbit:** a gloss streak on the head | Removed | Fixed |
| **Bitbit:** in the apology the antennae framed the head like a headband | Short, wilted antennae | Fixed |
| **Bitbit:** scribbly legs | The middle pair removed: two arms and two legs | Fixed |
| **Bitbit:** the empty folder, held low, read as a belt | Lifts the empty folder overhead and looks up at it | Fixed |
| **Bitbit:** the 16 px head is a red dot | None | Open: listed as a trade-off (an icon would need a light plate or a simpler drawing) |
| **Linaw:** closed eyes in the success pose lose the tarsier | The eyes stay open in every pose | Fixed |
| **Linaw:** three dots floating beside the head in the empty pose | The dots sit in a small speech bubble | Fixed |
| **A:** at 320 px the subtitle is squeezed into a thin column | Under 340 px the subtitle takes the full width and an 84 px mascot stands on the search panel | Fixed |
| **A:** indigo with lavender risks reading as the stock "AI product" purple | None to the colours | Open: listed as a trade-off and in the recommendation; lavender stays in shadows |
| **A:** the dark-mode highlighter is a muddy maroon | A full-height pink `#FF8DB8` under dark ink, 7.66:1 | Fixed |
| **A:** "Free to browse" appears twice, in the stamp and the trust line | The stamp says "Independent accountants" | Fixed |
| **B:** no hierarchy, because everything is outlined | Ink outlines and solid shadows only on the introduction, cards, the main button and the chosen chip. Fields and chips use the control-edge colour, the bars the border colour, and the eyebrow lost its outline | Fixed |
| **B:** the three workspace stats use three unrelated pastels | One tint for all three | Fixed |
| **B:** outlined chat bubbles feel heavy | The base look's bubbles | Fixed |
| **B:** in dark mode the black shadows are invisible | A warm brown shadow, `#5C4330` | Fixed |
| **B:** on dark sign-in the ant vanishes into its disc | The mango sun disc in dark mode | Fixed |
| **B:** the sun disc is cut off at the sides | The disc fits its box | Fixed |
| **B:** the full stop sits outside the "carry it" sticker | Inside: "carry it." | Fixed |
| **C:** the mascot blends into the band, and into the sign-in medallion | A pale moon behind Kupkop on the band and in dark-mode states; a pale medallion with a night-teal ring at sign-in | Fixed |
| **C:** the highlighted words look like a link (mint, underlined) | No underline; sea-glass words on a small scallop. The first scallop drew as tick marks and was redrawn; the "How it works" divider had the same fault | Fixed |
| **C:** the eyebrow's arc reads as a loading spinner | A small filled shield | Fixed |
| **C:** outside the hero it looks close to the current design | None | Open: listed as a trade-off |
| **Checker:** the empty-state screenshots show only the hero | The checker scrolls the state into view first | Fixed |
| **Phones:** the search box falls below the fold | At 390 × 844 the search box is above the fold in all three directions | No change needed |
| **Workspace:** a box around the "My accountants" heading | Not seen in the final screenshots. Probably the existing focus ring: on desktop the prototype moves focus to the page title (`#screen-title`) after navigation | Existing behaviour, not changed |
| **Phones:** one-sided shadows make the introduction look off-centre | On phones, A's cards and introduction and B's introduction cast their shadow straight down | Fixed |
| **Error page:** the title wraps with "side" alone on the last line | Balanced wrapping for state headings and introductions | Fixed |

After these changes every screen was screenshotted again and viewed by the agent: the directory at 1440 and 390 px in both themes and at 320 px, sign-in in both themes, the empty, error, workspace and chat screens, and the heads at 32 and 16 px on light and dark. The checker was then run once more (the final run above).

## Restoration and limits

- **Clean-up:** the checker ran on the repository's files and wrote its artifacts to the session's scratch folder. It removed its isolated browser profile itself. Screenshots, crops and montages stayed in the scratch folder, except the ones kept here. No browser or device setting was changed.
- **Not exercised:**
  - real phones and other browsers;
  - screen readers;
  - zoom and reduced motion beyond the existing checks;
  - the comparison page itself, beyond screenshots (the checker doesn't cover it);
  - user testing with clients or accountants;
  - trademark, name or character clearance;
  - illustrator-quality art. The mascots are a model sheet drawn in code.
- **Historical evidence reused:** none. The 314 earlier checks were rerun here, not carried over.
- **Acceptance:** pending. The owner hasn't chosen a direction.

## Later the same day

The owner chose A · Resibo and it was applied to the prototype and the site ([F02 BD21](../../../specs/brand-design-refresh/spec.md#resibo-applied-to-the-prototype-and-the-site-2026-12-16-bd21), [evidence](2026-12-16-f02-resibo-site.md)). That work changed `prototypes/index.html`, `identity.css`, the comparison page and the checker, so the SHA-256 prefixes above describe this record's run only. The prototype's default is now Resibo, not the design before, which became `identity=forest`.
