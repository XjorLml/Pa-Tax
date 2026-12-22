# 001 · Real layers get one soft shadow

**Blocking status:** `TOUCHES-DS` (the site's token block in `src/TaxBuddy.Web/Styles/app.css`, the prototype's `taxbuddy.css`, and the DESIGN Shapes row). Not `REQUIRES-APPROVAL`: see the provenance note below.

Canon `public-2026.11.06-1` (checksum `2ff9cedd…ab78f`). Rules **KR-5** "Shadow for layers, border for state" and **DEC-4** "Shadows only for real layers"; judgement, no detector binding. Severity: **High**. Audit of 2026-12-17.

## Problem

Since F02 BD22 (2026-12-17) the site's two elevation tokens are `none`, so three real layers have no shadow and look flat against what they cover:

- [app.css](../src/TaxBuddy.Web/Styles/app.css) lines 56–57 (`:root`):
  ```css
    --elev: none;
    --elev-hover: none;
  ```
- `app.css:3721–3727`, the bottom sheet (report and block dialogs on phones):
  ```css
    .sheet {
      …
      box-shadow: var(--elev);
    }
  ```
- `app.css:4154–4168`, the toast after a redirect:
  ```css
    .toast {
      …
      box-shadow: var(--elev-hover);
      transform: translateX(-50%);
  ```
- `app.css:3144–3156`, the chat's More menu popover:
  ```css
    .thread-menu-list {
      position: absolute;
      …
      box-shadow: var(--elev-hover);
    }
  ```

The prototype (the design origin) still gives the sheet and the toast a shadow in the quiet identity:

- [prototypes/index.html](../prototypes/index.html) line 388: `.sheet{…box-shadow:var(--shadow)}`. Line 394: `.toast{…box-shadow:var(--shadow);…}`.
- `--shadow` is defined on lines 10–11: light `0 10px 30px rgba(20,24,28,.18)`, dark `0 10px 30px rgba(0,0,0,.5)`.

So the site's sheet and toast differ from the prototype. The prototype's More menu, `.opt-more-menu` in [taxbuddy.css](../prototypes/taxbuddy.css) line 490, uses `var(--elev-hover)`. That is `none` in quiet, so the prototype has the same gap as the site.

**Provenance.** The owner's BD22 brief said to remove the **carbon** shadows, BD21's hard ink offsets on panels, and to "use plain panels with one quiet border instead". A sheet, a toast and a popover menu are not panels: they float above the page. The DESIGN Shapes row's word "menus" was written by the agent while carrying out BD22, not by the owner, so it is not an owner decision (unslop Hard Rule 6). Cards and panels stay flat.

## Target

- One new semantic token, `--shadow`, holding the prototype's values:
  - `:root`: `--shadow: 0 10px 30px rgba(20, 24, 28, .18);`
  - both dark blocks (`/* dark-tokens: system */` and `/* dark-tokens: chosen */`): `--shadow: 0 10px 30px rgba(0, 0, 0, .5);`
- `.sheet`, `.toast` and `.thread-menu-list` use `box-shadow: var(--shadow);`.
- In the prototype, `.opt-more-menu` uses `box-shadow:var(--shadow)`.
- `--elev` and `--elev-hover` stay `none`. Cards, panels and hover states are unchanged.

## Repo conventions

Tokens live in one block per theme, and the two dark blocks must be identical. `ThemeSwitchTests` checks this, for example `--ok-soft: #20362A;` at `app.css:87` and again at `app.css:115`. Follow the existing pattern: a token in `:root` plus the same line in both dark blocks.

## Steps

1. **Prototype first.** In [prototypes/taxbuddy.css](../prototypes/taxbuddy.css) line 490, change `box-shadow:var(--elev-hover)` in `.opt-more-menu` to `box-shadow:var(--shadow)`. `--shadow` is already defined on the prototype root (index.html lines 10–11). Leave `.sheet` and `.toast` in index.html as they are; they already use it.
2. In [app.css](../src/TaxBuddy.Web/Styles/app.css) `:root`, add `--shadow: 0 10px 30px rgba(20, 24, 28, .18);` directly after `--elev-hover: none;` (line 57). Add the comment `/* Only for layers above the page: sheet, toast, menu (prototype --shadow; unslop KR-5). */`.
3. In the `/* dark-tokens: system */` block (from line 60), add `--shadow: 0 10px 30px rgba(0, 0, 0, .5);` as its last declaration, before the closing braces.
4. Add the same line, in the same position, to the `/* dark-tokens: chosen */` block (from line 91). The two dark blocks must stay character-for-character identical.
5. `.sheet` (around line 3727): change `box-shadow: var(--elev);` to `box-shadow: var(--shadow);`.
6. `.toast` (around line 4165): change `box-shadow: var(--elev-hover);` to `box-shadow: var(--shadow);`.
7. `.thread-menu-list` (around line 3156): change `box-shadow: var(--elev-hover);` to `box-shadow: var(--shadow);`.
8. **[docs/DESIGN.md](../docs/DESIGN.md), Shapes and devices row:**
   - Remove "and menus" from the list of plain panels.
   - Add one sentence: "Layers above the page (the bottom sheet, the toast and the chat's More menu) keep one soft shadow, `--shadow` (`0 10px 30px`; 18 % in light, 50 % black in dark), as the prototype does (unslop audit 2026-12-17, KR-5)."
9. Add a line to the F02 spec's BD22 section ([spec.md](../specs/brand-design-refresh/spec.md)) recording the same deviation from the BD22 text.

## Scope bounds

- Do not touch `--elev` or `--elev-hover`. Do not touch `.card`, `.panel`, `.work-panel`, hover rules or `.pic-menu`. The prototype's `.pic-menu` has its own literal shadow; leave it.
- Do not edit `wwwroot/app.css` by hand; it is generated by the build.
- No new motion.

## Verification

- **Prototype:** `. ~/.nvm/nvm.sh; node tools/check_prototype.mjs ~/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell <outdir>` reports every check passing (480/480 on 2026-12-17). Open `prototypes/index.html?identity=quiet`, open a chat's More menu, and see the shadow in light and dark.
- **Build:** `PATH=$HOME/.dotnet:$PATH dotnet build TaxBuddy.slnx -c Release` gives 0 warnings and 0 errors.
- **Dark blocks:** `PATH=$HOME/.dotnet:$PATH dotnet test tests/TaxBuddy.Web.Tests --filter "FullyQualifiedName~ThemeSwitchTests"`. The `Both_dark…` test passes.
- **Rendered styles:** in the running site, `getComputedStyle(document.querySelector('.thread-menu-list')).boxShadow` contains `30px` in both themes (signed in, chat thread, open More). Same for `.toast`, after any action that redirects with a notice, for example saving the profile, and for `.sheet` (phone width, report dialog).
- **Screenshots** at 390 and 1440 px, light and dark: the thread with More open, a toast, and the phone report sheet. Compare with the prototype's same screens.
- **Not covered by this plan:** signed-in pages need the local database route (see [SETUP](../docs/SETUP.md)).
