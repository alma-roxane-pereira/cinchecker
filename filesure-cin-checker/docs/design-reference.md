# Visual reference research and redesign rationale

**30 December 2026 · frontend redesign of the CIN & LLPIN Checker**

The brief was to make this tool read as a native member of FileSure's Free Tools family
rather than a generic SaaS page. This records what was actually observed on the live site,
what was built from it, what deliberately diverges, and what was verified.

## 1. Method

The reference pages were opened in a real Chrome session and inspected directly —
rendered screenshots plus computed styles and `:root` custom properties read from the
live stylesheets. Nothing here is recalled or assumed.

| Page | Accessed | Used for |
|---|---|---|
| `https://www.filesure.in/` | Yes | Palette, header, hero texture, dropdown, type scale |
| `https://www.filesure.in/tools/compliance-check` | Yes | Tool-page template, sections, accordion, footer |
| `https://www.filesure.in/tools/xbrl-viewer` | Not opened | Covered by the two above; dropdown entry confirmed |

An earlier attempt to fetch the site through a plain HTTP client returned **403**; the
browser session succeeded. The site exposes **334 CSS custom properties**, so the token
values below are FileSure's own published values, not colour-picked approximations.

No FileSure source code, stylesheet, font file or image was copied. The implementation is
original CSS written against the observed values. Geist and Geist Mono were already
self-hosted in this project under their own licence and happen to be the same families the
reference site uses.

## 2. Observed design system

**Colour** — `--lavender-500 #a860b9` (brand), `--lavender-600 #864d94`,
`--lavender-200 #f6eff8`, `--lavender-400 #e4cee9`; rust accent `--rust-500 #a75707`,
`--rust-tint #fff6ed`, `--rust-dot #e07000`; ink `#192839`, body `#545454`, muted `#6b6e78`;
surfaces `#fff`, `#fafafa`, `#f9fafb`, `#f2f2f2`; border `#e5e7eb`, input border `#d1d5db`;
success `#15803d` on `#ecfdf3`; footer `#0a0d12`.

The pre-existing stylesheet already used `#a860b9`, `#864d94`, `#f6eff8`, `#e4cee9`,
`#192839`, `#545454`, `#6b6e78`, `#a75707` and `#fff6ed`. The palette was already correct;
what was missing was the page chrome and the surrounding content structure.

**Type** — Geist / Geist Mono. Scale 12/18, 14/20, 16/24, 20/26, 24/32, 32/38.
Weights 400/500/600/700. Measured `h1` 32px/600, tracking −1.2px; `h2` 32px/600, −0.6px.
Section eyebrows are 12px/600 uppercase at 0.08em in rust.

**Shape and space** — 4/8/12/16/24/32/40/48. Radii 6 control, 7 header button, 10 field,
14 card, pill. `--shadow-card: 0 2px 20px 0 #0000000a`.

**Chrome** — sticky 60px header, white, 1px bottom border, inner container **1280px**,
24px gutter. Active nav section shown as a lavender pill. Free Tools dropdown rows are
icon + bold title + two-line grey description. Footer is near-black with caps column
headings over short rules and an inset disclaimer panel with an info icon.

**Tool-page template** — left-aligned two-column hero (copy + live preview card), stat row,
`WHAT YOU GET` card grid, centred three-step `HOW IT WORKS`, `QUESTIONS`, and a
code-chip accordion whose expanded body is an inset `#f9fafb` panel of caps label/value pairs.

**Breakpoints** — 1200, 1050, 1024, 900, 880, 768, 700, 640, 480, 429, 389, 359.
This redesign uses 1024 / 880 / 768 / 640 / 430 / 359, plus the pre-existing 960px
table-to-cards switch.

## 3. What was built

Twelve required elements, all present:

1. Sticky header with Free Tools dropdown (`aria-expanded`, Escape closes and restores focus, click-outside closes).
2. Rust `Free tool · No account required` pill, two-tone hero heading, description.
3. Input, Check button, and clickable example chips that append to the textarea.
4. In-place results with valid / invalid / needs-review states — unchanged engine output.
5. **Segmented identifier anatomy** (`Anatomy.tsx`) labelling each field with its character positions.
6. Decoded fields plus the existing position-specific diagnostics.
7. Preview card in the hero, rendered by running the real engine on the example.
8. `What you get` — six cards.
9. `How it works` — three steps.
10. FAQ accordion — six questions, headed buttons with `aria-controls`.
11. `The formats` — CIN, LLPIN and code-coverage reference.
12. Dark footer with an explicit prototype disclaimer.

**The validation engine was not touched.** `src/domain/**` and `src/utils/**` are byte-for-byte
unchanged; all 166 domain tests pass without modification.

### Files

| File | Change |
|---|---|
| `src/SiteHeader.tsx` | New — header, nav, Free Tools dropdown |
| `src/SiteFooter.tsx` | New — footer, link columns, prototype notice |
| `src/Content.tsx` | New — preview card, what-you-get, how-it-works, FAQ, format guide, accordion |
| `src/Anatomy.tsx` | New — segment model and rendering |
| `src/App.tsx` | Rewritten composition; form markup and handlers preserved |
| `src/styles.css` | Rewritten against the observed tokens |
| `src/Icon.tsx` | Eight icons added; component signature extended with `size` |
| `src/ResultsList.tsx` | Anatomy inserted into both layouts; rendering logic otherwise unchanged |
| `src/Results.tsx` | Wrapped in the shared container; filter/paging logic unchanged |
| `index.html` | Title and meta description |
| `tests/browser.mjs` | Focus-order assertion extended (see below) |
| `src/domain/**`, `src/utils/**` | **Unchanged** |

### Honest-presentation rules in the new UI

The anatomy strip could easily mislead, so it is deliberately conservative:

- Segments render **only** when the text is exactly the length its shape requires.
- They are **suppressed** when a structural fault on the separator or overall length shifts
  every boundary after it. Without this, `AB-10000` labelled `AB-` as the prefix and `1` as
  the separator — confidently wrong. Caught in QA and fixed.
- The separator cell prints the **actual** character. An early version substituted a
  lookalike glyph (U+2010) for an ASCII hyphen, which is indefensible in a tool whose error
  messages are precise about codepoints.
- Faulty segments carry a visually hidden "has an error", so the state is not colour-only.

## 4. Deliberate divergences from the reference

| Divergence | Reason |
|---|---|
| Button fills use `#864d94`, not `#a860b9` | White on `#a860b9` measures **4.17:1** — below AA for 14px text. `#864d94` is FileSure's own `--brand-hover` and reaches ~6:1, so contrast is met without leaving the palette. `#a860b9` is retained for accents, icons and the heading. |
| Stat labels and segment positions use `#6b6e78`, not `#a4a4a4` | `#a4a4a4` on white is **2.5:1**. |
| No "Developers" menu, no `Ctrl K` search, no "Book a demo"/"Get Started" | These are real product surfaces. Reproducing them would be dead links or fake actions. A single honest `Open FileSure` link replaces them. |
| Stat row states facts about this tool's reference data | The brief forbids inventing coverage statistics. "43 jurisdiction codes" is a property of this repository's own table, verified by enumeration. |
| FAQ and formats are accordions | The reference lists Q&A flat; the brief asked for an accessible accordion. The expanded styling follows the reference's own accordion. |
| No app-store badges, social icons or company CIN in the footer | They would imply this prototype is operated by FileSure. |

## 5. Verification actually executed

Everything below was run; nothing is asserted on inspection alone.

| Check | Command | Result |
|---|---|---|
| Types | `npm run typecheck` | Pass |
| Domain tests | `npm test` | **166/166 pass**, unmodified |
| Production build | `npm run build` | Pass — 20.1 kB CSS (4.8 kB gzip), 260.8 kB JS (82.1 kB gzip) |
| Browser suite | `npm run test:browser` | Full pass at 1440/1024/768/390/360 |
| Zero network / storage | browser suite | 0 action-triggered requests, no storage, reload empty |
| Performance | browser suite | 10,000 CINs → first page in ~71 ms valid, ~81–94 ms malformed (target: under 2 s) |
| Responsive sweep | Playwright 320–1920 | No horizontal scroll, no overflowing element, header one row throughout |
| Above-the-fold | browser suite | Check button reachable without scrolling at all five tested viewports |
| Contrast | Playwright, alpha-composited | **0 failures** across 73 distinct text styles |
| Keyboard | Playwright | Focus order correct; dropdown Escape restores focus; accordion toggles `aria-expanded` |
| Semantics | Playwright | One `h1`, ordered headings, 0 `aside`, all `svg` `aria-hidden`, all `target=_blank` carry `rel=noopener` |
| Engine parity | Playwright, 11 cases | Verdicts and messages identical to the pre-redesign baseline |

### Regressions found during QA and fixed

1. Header overflowed the viewport at 390px — `html` scrolled horizontally. Compacted the header.
2. `Free Tools` wrapped to two lines on mobile, doubling header height. Added `white-space: nowrap`.
3. That fix then overflowed at 320–360px. "Open" is now visually clipped but kept in the accessible name, and the logotype collapses to its mark below 359px.
4. Anatomy mislabelled segments for a displaced hyphen. Suppressed when boundaries shift.
5. Lookalike hyphen glyph in the separator cell. Now prints the real character.
6. Seven contrast failures. All fixed; re-measured at zero.

### One intentional test change

`tests/browser.mjs` previously asserted that the first four Tab presses reach
`Try sample → textarea → Clear → Check identifiers`. A site header is requirement 1, and
navigation necessarily precedes the form in the document. The assertion was **extended, not
removed**: it now walks the four header controls first and then the four form controls,
still requiring a visible focus ring on every one. Coverage went up, not down.

## 6. Limitations

- `filesure.in/tools/xbrl-viewer` was not opened individually.
- Mobile reference screenshots of the live site were not captured — the automated window
  would not resize below ~1674px. Responsive behaviour was derived from the site's own
  media-query list instead, and this build's own responsive behaviour was measured directly
  from 320 to 1920.
- Contrast was measured programmatically with alpha compositing, not with a certified
  auditor, and no screen-reader session was run. Semantics were inspected via the DOM and
  the accessibility-relevant attributes only.
- Firefox and Safari were not tested; all runs used Chrome 159.
- This is a prototype and is not affiliated with FileSure India Private Limited. It performs
  no MCA lookup and makes no claim about whether any company or LLP exists or is active.
