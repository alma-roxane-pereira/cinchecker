# Frontend QA and release verification

See [section 11](#11-targeted-corrections) for the latest local build. Sections 1–10 record the earlier approved baseline.

**Project:** CIN & LLPIN Checker — FileSure take-home assessment

**Date:** 30 December 2026

**Local production verdict — GO for deployment.** All 22 UI checks and seven visual checks passed after four frontend corrections. Manual screen-reader speech is unverified. Public hosting and submission checks remain open.

**Evidence** · [Desktop](qa/desktop.png) · [Mobile](qa/mobile.png) · [Detailed diagnostics](qa/invalid-result.png) · [200% zoom](qa/zoom-viewport.png) · [Regression script](../tests/browser.mjs)

## 1. Scope and evidence

This record supplements the [test plan](test-plan.md) and follows the [assessment](assessment.md) and [approved amendments](approved-amendments.md). All browser results below use Vite production output served on loopback. The final run independently reproduced the three domain errors in `U12345ZZ9999XYZ123456` and checked the preserved and withheld fields. The [jurisdiction research](research.md) still limits the interpretation of supported codes. This review did not verify individual registrations.

The [execution record](#9-execution-record-and-defect-reporting) separates observed failures and corrections from final results. No engine changes were necessary.

### Domain performance baseline (reported)

10,000 identifiers, one warm-up and nine measured runs; median processing time after remediation:

| Workload | Median |
| --- | ---: |
| Valid CIN | 48.35 ms |
| Malformed CIN | 50.85 ms |
| Valid LLPIN | 24.05 ms |

Environment: Windows x64, Intel Core i7-12700H, 31.7 GiB RAM, Node 24.9.0, Vite 7.3.8. These measurements exclude rendering, layout and paint and do not establish the two-second browser target.

## 2. Execution setup

**Environment** · 30 December 2026 IST, Windows x64 10.0.26300, Intel Core i7-12700H (20 logical processors), 31.7 GiB RAM, Node 24.9.0, npm 11.6.0, Vitest 4.1.12, TypeScript 5.9.3, Vite 7.3.8, Playwright 1.56.1. The main browser was headless desktop Chrome 159.0.8154.113. Zoom used headless Chromium 151.0.7922.34 with its own disposable profile.

**Build identity** · Working tree based on `070d91360ad3bd1eb31b0540aeb4bb40b54f93eb` with uncommitted remediation and frontend work. The commit alone does not contain the tested frontend. Initial assets were `index-rePPxS0p.js` and `index-Cr2DFTz-.css`. Final assets were `index-RVnJcyv6.js` and `index-ATMgzzEf.css`. SHA-256 comparisons before and after QA found no changes in the engine, clock adapter or two domain test files.

Final commands from the repository root in PowerShell

```powershell
Set-Location filesure-cin-checker
npm.cmd test
npm.cmd run typecheck
npm.cmd run build
npm.cmd run test:browser
git diff --check
```

The browser script starts Vite's preview API on 127.0.0.1, serves `dist/`, runs the checks, writes fresh captures under `test-results/` and closes the preview. Selected final captures are copied into `docs/qa/`. A separate clean directory received the manifests, source, tests, public assets and configuration. `npm.cmd ci --offline --no-audit --no-fund` installed 102 packages from cache and `npm.cmd run build` produced byte-identical JS and CSS. Vitest discovered the copied tests on one intermediate run. That run was discarded and the copy removed before the final two-file run.

The zoom, axe and rendered contrast checks were supplemental local probes, separate from the browser script. No scanner or zoom extension ships in the application. The [retained scan probe](../tests/scan.mjs) runs with `node tests/scan.mjs` from the application directory after building and preparing the isolated axe-core folder described below. It requires Chrome and the locked Playwright version's internal PNG utility. Inspect the printed violations and contrast results directly. The script reports findings without failing the process for each violation.

## 3. Priority fixtures and expected results

All synthetic identifiers below are format test fixtures, not claims of registry issuance. Year-sensitive expectations assume current Indian year 2026; use a fixed year for automated domain tests and adapt browser tests at year rollover.

### Fixture A — mixed sample

```text
L17110MH1973PLC019786
U74999LH2021GOI011282
AAA-1234
U62011ZZ2020PTC123456
AAA-0000
AB-10000
```

Expected: **6 total, 4 valid, 2 invalid, 1 needs review**. Rows 1–6 remain in source order. The LLP has no inferred state/year. Row 4 has an unsupported jurisdiction; row 5 has a zero-serial warning; row 6 has a displaced hyphen at position 3 with no unreliable serial warning. Review is independent of validity.

### Fixture B — source alignment and duplicates

Paste with the blank line and leading spaces intact:

```text
  l17110mh1973plc019786

AAA-2020
L17110MH1973PLC019786
```

Expected: **3 total, 3 valid, 0 invalid, 0 review**. Source lines 1, 3 and 4. The first and last CIN normalize to the same identifier; both remain. Preserve `019786`. `2020` in the LLPIN is a serial, not an incorporation year.

### Fixture C — diagnostics and independent warnings

```text
U12345ZZ9999XYZ123456
X17A10MH1973PLC01978B
U62011ZZ2099FLC000000
AAA-1234BBB-5678
U6201KA2020 PTC123456
```

Expected: **5 total, 0 valid, 5 invalid, 1 needs review**.

- Row 1: three independent domain errors, with reliable listing and registration information preserved.
- Row 2: exactly three positional errors at 1, 4 and 21; reliable fields such as Maharashtra and 1973 remain available.
- Row 3: unsupported jurisdiction and future year, with FLC and all-zero serial warnings. Display both invalid and review status.
- Row 4: multiple identifiers on one line; no automatic splitting.
- Row 5: alignment/whitespace diagnosis without speculative decoding or warnings.

### Fixture D — reference regression

```text
U85110CT2010SGC022089
U86100TS2023PTC178306
U35105OD2024PTC044956
U74999LH2021GOI011282
U40109UR2001SGC025867
U40101DN2022GOI005707
U46593JK2024PTC016378
L99999MH1863PLC000002
U00000WB1918PLC001406
```

Expected: **9 total, 9 valid, 0 invalid, 1 needs review** under the reported supported reference set. Decode Chhattisgarh, Telangana, Odisha, Ladakh, Uttarakhand, the merged union territory and the other historical examples. Display the JK ambiguity caveat, including for the 2024 identifier. Do not imply present registered-address verification.

### Fixture E — Unicode and rendering safety

```text
AA😀-12O4
AAA–1234
АAA-1234
AAA-１２３４
AAſ-1234
<script>alert(1)</script>
```

Expected: all six invalid, no script execution, and no silent correction. The first row identifies positions 3 and 7 by Unicode code point. Also test appended U+200B, U+00A0 and U+FEFF separately; they must not be silently removed. Blank ASCII spaces/tabs alone should yield no rows.

## 4. Functional browser acceptance matrix

P0 indicates a release-critical check. P1 indicates a shipped enhancement. The [browser suite](../tests/browser.mjs) ran these against the corrected production build. Fixtures B–E ran at both 360px and 1440px.

| ID | Priority | Result | Observed behaviour |
| --- | --- | --- | --- |
| UI-01 | P0 | Pass | Fresh page showed the heading, label, examples and Check button with zero entries, no results and no error. |
| UI-02 | P0 | Pass | Empty and space/tab submissions each gave one prompt, zero rows and textarea focus. |
| UI-03 | P1 | Pass | Try sample loaded the exact six lines without submitting, including when replacing prior results. |
| UI-04 | P1 | Pass after F-01 | Sample counted six. A mix of NBSP, zero-width space and ASCII blanks counted two before submission. Deleting a large paste returned the count to zero. |
| UI-05 | P0 | Pass | [Fixture A](qa/desktop.png) gave 6 total, 4 valid, 2 invalid, 1 review. The misplaced hyphen was reported at 3 with expected position 4 and no serial or warning. Exact MCA text present. |
| UI-06 | P0 | Pass | B gave 3/3/0/0 in total/valid/invalid/review order. Lines 1, 3, 4 retained both matching CINs and 019786. LLP serial 2020 stayed separate from state and year. |
| UI-07 | P0 | Pass | [C](qa/invalid-result.png) gave 5/0/5/1. First row retained Company, Unlisted, 12345 and 123456 with ZZ, 9999 and XYZ errors. Second row kept Maharashtra and 1973 with positions 1, 4, 21. Third showed two errors and two warnings. Last two returned one unsplit-row issue and one whitespace issue at 12, respectively. |
| UI-08 | P0 | Pass | D gave 9/9/0/1. All nine state labels matched. DN kept its historical note, JK 2024 warned about Ladakh and the historical zero strings remained intact. |
| UI-09 | P0 | Pass | E gave 6/0/6/0. Raw text preserved, emoji and O reported at 3 and 7. Three additional suffix cases exposed U+200B, U+00A0 and U+FEFF. No executable script node or dialog. |
| UI-10 | P0 | Pass after F-01 | Edits from the final page removed old rows, filters, range and pager. The next batch began on All, page 1. |
| UI-11 | P0 | Pass | Clear removed input, results and alerts, restored zero count and focused the textarea. |
| UI-12 | P0 | Pass | 50 valid duplicates had no pager. At 51, Next showed only line 51. A separate leading blank moved the last source number to 52. |
| UI-13 | P0 | Pass | Traversed all 200 pages in each 10,000-row workload. Verified each source number in order, 50 rows per page and the issue count on every row. |
| UI-14 | P0 | Pass | A 100,000-character line remained editable with its full length, 80-character preview and no page overflow at any tested width. |
| UI-15 | P1 | Pass | C filtered to Valid showed no matches, unchanged counts and a Show all results action restoring five rows. |
| UI-16 | P1 | Pass | Invalid returned lines 4 and 6 of A, with full-batch counts. |
| UI-17 | P1 | Pass | Review returned line 5 of A. The mixed invalid FLC case also appeared in review. |
| UI-18 | P1 | Pass after F-02 | Page 2 to Valid on 51 entries reset to 1–50 of 51. Navigation now focuses the updated range. |
| UI-19 | P0 | Pass | Reload after a populated batch produced an empty textarea, zero count, no alerts or results. |
| UI-20 | P0 | Pass | Valid format, Invalid format, Invalid under supported rules and independent Needs review labels all observed. No claim of registry confirmation. |
| UI-21 | P0 | Pass | Each LLP had two Not applicable and two Not encoded values. C showed Unresolved for unsupported codes and Unavailable for unreliable values. |
| UI-22 | P0 | Pass | Complete diagnostics, Pune and DN notes, independent warnings and trust notice visible. [Mobile issue details](qa/diagnostics-360.png) wrapped within the cards. |

## 5. Responsive and visual QA

Fixture A was checked with an empty form and again with results. Playwright measured the page, controls, data cells, cards, identifiers and notice for horizontal overflow. Static decorations stayed behind the introduction. Both result layouts used text-labelled statuses.

| ID | Viewport | Result and evidence |
| --- | --- | --- |
| VIS-01 | 1440 × 900 | Pass. [Empty form](qa/empty-1440.png) and [eight-column desktop table](qa/desktop.png). |
| VIS-02 | 1024 × 768 | Pass. [Table](qa/results-1024.png) retained all fields. Labels and diagnostics wrapped. |
| VIS-03 | 768 × 1024 | Pass. [Stacked results](qa/results-768.png) with five labelled fields per row. |
| VIS-04 | 390 × 844 | Pass. [Mobile form and results](qa/results-390.png) with a two-column filter grid. |
| VIS-05 | 360 × 800 | Pass. [Empty](qa/empty-360.png) and [populated](qa/mobile.png) states fit horizontally. |
| VIS-06 | 200% browser zoom | Pass. A local Chromium test extension used the tabs zoom API and read back 2.0. CSS viewport changed from 1418 × 846 to 709 × 423, device pixel ratio from 1 to 2. Check, filters, Next, Last and Clear worked. [Final page viewport](qa/zoom-viewport.png) shows record 51. |
| VIS-07 | All five widths | Pass. The 100,000-character malformed input produced a bounded preview. No overflow, clipping of controls or loss of editable source. |

## 6. Accessibility QA

| ID | Result | Evidence |
| --- | --- | --- |
| A11Y-01 | Pass after F-02 and F-03 | Tab reached Try sample, textarea, Clear and Check. Enter submitted from Check. From the focused results heading, Tab reached all four filters and Next, Space changed a filter and Enter advanced a page. The range at focus was 51–51 of 51. |
| A11Y-02 | Pass for semantics, speech untested | Chrome's accessibility tree exposed the textarea label and instruction. Enter in the textarea inserted a newline. A single alert was linked by `aria-describedby` after an empty submission. |
| A11Y-03 | Partial | The accessibility tree exposed the summary as the focused heading's description and the range as a polite status. Filter and page text updated correctly. No manual screen-reader session was performed. Actual speech, timing and absence of duplicate announcements remain unverified. |
| A11Y-04 | Pass | Desktop had a named table, eight scoped column headings and source row headers. The mobile DOM replaced it with one article per record and five term/value pairs. |
| A11Y-05 | Pass on sampled states after F-03 | Measured text contrast and keyboard outlines as described below. The badges have text, icons and colour. |
| A11Y-06 | Pass in browser emulation | Minimum observed sample button height 44 CSS px at 360 and 1440. Native 200% browser zoom reflowed to cards. No physical touchscreen test. |
| A11Y-07 | Pass after F-04, manual follow-up recorded | axe-core 4.11.1 reported zero violations across eight final scans. Its incomplete colour-contrast checks were followed up with rendered measurements. |

**Method.** Installed axe-core in an isolated ignored folder with `npm.cmd install --prefix test-results/qa-tools --no-save --ignore-scripts --no-audit --no-fund axe-core@4.11.1`. Injected the local scanner into a separate production preview. At 1440 and 360px, ran `axe.run()` on the initial form, empty-submit alert, fixture A and an empty Invalid filter. Before correction, all four results-bearing scans flagged the nested complementary landmark. After correction none did.

For fixture A at all five widths, compared computed text foregrounds to background pixels within the text bounds on a separate full-page capture with text fill temporarily transparent. The minimum sampled ratio was 4.755:1 for normal text and 3.647:1 for large text. White on the primary action measured 6.00:1. The textarea keyboard outline now uses the same dark lavender against white. This sampled check and the automated scan do not establish full WCAG conformance.

## 7. Privacy and security QA

**Pass for the tested local production workflows.** The isolated Chrome session loaded six same-origin resources initially (document, two WOFF2 fonts, CSS, JS and favicon). After network idle the browser recorded **zero requests** through input, Check, filters, pagination and Clear. There were no WebSockets, dialogs, page errors, application console messages or URL changes. Reload was assessed separately.

Local storage, session storage, IndexedDB database count, Cache Storage, service worker registrations and document-visible cookies were empty before and after reload. The page did not restore prior text or rows. Fixture E and a separate script-shaped payload rendered as inert text. There was no added script element, injected flag or alert. No data was sent to a registry. The large paste probe used a synthetic plain-text clipboard event without changing the operating system clipboard.

This evidence covers the tested app and browser session. It cannot assess policies, analytics or caching that a future public host might add.

## 8. Browser performance QA

Final production bundle, Chrome 159.0.8154.113 on the Windows laptop above, 1440 × 900. Each workload used 10,000 identical lines joined with LF, no trailing newline. The two-second target is an internal engineering goal.

| Repeated input | Run 1 | Run 2 | Run 3 | Median | Result |
| --- | ---: | ---: | ---: | ---: | --- |
| `L17110MH1973PLC019786` | 55.6 ms | 51.7 ms | 58.9 ms | 55.6 ms | Pass |
| `X17A10MH1973PLC01978B` | 61.0 ms | 68.1 ms | 70.6 ms | 68.1 ms | Pass |

One untimed warm-up preceded three measured runs per workload. Each trial cleared the previous batch, verified the empty state and pasted before timing. The page measured from immediately before the Check click using `performance.now()` until two successive animation frames showed 50 rendered entries, total 10,000, and the summary controls and first entry in the viewport. This measures browser readiness, including rendering, without counting input insertion or guaranteeing physical display timing.

Each run checked the first and last pages. A separate untimed traversal of all 200 pages per workload verified all 10,000 source lines in sequence. Every malformed row had three errors. Only 50 entries and 150 error messages were displayed on each malformed page. No stale rows accumulated on repeated submissions.

## 9. Execution record and defect reporting

| Area | Final result | Evidence |
| --- | --- | --- |
| Clean installation | Pass, matching production bundle | Section 2 |
| Current domain suite | 154 passed, 0 failed in 2 files, 604 ms | `npm.cmd test` |
| Strict TypeScript | Pass, zero diagnostics | `npm.cmd run typecheck` |
| Production build | Pass, 38 modules in 952 ms | `npm.cmd run build` |
| Browser suite | Pass, exit 0 | `npm.cmd run test:browser` |
| Whitespace check | Pass for tracked diff | `git diff --check` |
| UI-01–UI-22 | 22 passed after corrections | Section 4 |
| VIS-01–VIS-07 | 7 passed | Section 5 |
| Accessibility | Automated checks passed after fixes. Manual speech open | Section 6 |
| Privacy and security | Pass on local production build | Section 7 |
| Browser performance | Both workloads passed | Section 8 |
| Public deployment | Not run, outside this review | No public URL tested |

### Reproduced failures and corrections

The following failures occurred on the initial production assets identified in section 2. The corrected build passed the listed regressions.

| ID and severity | Steps, expected and observed | Cause, correction and retest |
| --- | --- | --- |
| F-01 High · stale submission after deletion | Start empty. Paste `AAA-1000` followed by LF 550 times. Select all, Backspace, then Check. Expected zero entries and the empty prompt. In Chrome and Chromium, an empty-looking field still counted 550 and Check restored and submitted those rows. | The large-paste handler used `setRangeText` and updated React state directly, bypassing React's tracked input change. Dispatching a bubbling input event after the replacement synchronizes the controlled field. Retests showed zero count, no restored input, focus on the field and no results. Replacement within a selection still preserved surrounding text. |
| F-02 Medium · stale range at keyboard focus | Check 51 copies of `AAA-1234`, Tab to Next and press Enter. Expected 51–51 of 51 at focus. The focus event read 1–50 of 51 before the text changed. | Page state had not committed when focus moved. Commit the page change with `flushSync` before focusing and scrolling. Chrome and Chromium focus listeners now read 51–51 of 51, including at 200% zoom. |
| F-03 Medium · weak textarea focus | Tab to the textarea or submit empty and inspect focus. The 3px pale outline was approximately 1.13:1 on white. The invalid border stayed red in both states. Expected a clearly distinct keyboard indicator. | A textarea focus override masked the general indicator. Removing it restores the shared 2px dark lavender outline at 6.00:1 with the error border intact. Computed colour and keyboard focus checks passed. |
| F-04 Low · nested complementary landmark | Check fixture A or open an empty filter at 1440 or 360px. Expected an in-context note. axe flagged `landmark-complementary-is-top-level` for the trust notice in four scans. | Replaced the nested aside with `role="note"`. All eight final scans returned zero violations. The exact notice text was preserved. |

## 10. Release gate

**GO for deployment of the tested production bundle.** No open release-critical functional, layout, privacy or performance failure was observed. This recommendation concerns deployment readiness only. Before claiming complete accessibility verification, listen to the empty alert, results summary, filters and pagination with a screen reader. Confirm public accessibility and runtime privacy on the actual host after authorized deployment.

- [x] Final tests, TypeScript check and production build passed.
- [x] All mandatory functional, responsive and local privacy checks executed successfully.
- [x] Both 10,000-line workloads met the two-second goal.
- [x] No unresolved critical or high-severity defect identified.
- [ ] Manual screen-reader verification of announcements remains open. Physical phones and non-Chromium browser engines were not tested.
- [ ] Public GitHub repository contains source, lockfile, documentation and genuine unedited AI exports.
- [ ] Public live link opens without sign-in in a private browser window.
- [x] [README](../README.md) updated with final test results and verified limitations. The [release checklist](release-checklist.md) records the separate clean rerun.
- [ ] Add the verified public deployment URL after authorized deployment.
- [ ] All task-related AI conversations exported faithfully to `ai-chats/`, with applicable share links and no credentials exposed.
- [ ] Approximately five-minute demonstration video recorded and access checked (maximum ten minutes).
- [ ] All required deliverables submitted through FileSure's portal by 2 January 2027, 11:59 pm IST.

## 11. Targeted corrections

On 30 December 2026 the owner reported a second independent Claude Code evaluation covering browser interaction, approximately 120 adversarial inputs, four personas and technical checks. The provisional score was 80–84/100 with a conditional GO. This is the owner's account of the evaluation. The original evaluation transcript was unavailable in this checkout. No score was recalculated.

### D-01 · Listing and company type

The evaluator questioned whether a listed indicator could be combined with a private company code. The indexed text of [FileSure's CIN guide](https://www.filesure.in/docs/help-documentation/what-is-cin) illustrates `L01631KA2010PTC096843`. The direct URL redirected to the homepage during this review. An illustrative combination establishes neither issuance nor a general allocation policy.

The proviso to [Companies Act 2013, section 2(52)](https://upload.indiacode.nic.in/showfile?actid=AC_CEN_22_29_00008_201318_1517807327856&filename=a2013-18.pdf&type=actfile) allows prescribed exceptions to listed-company classification for certain securities listings. It supplies no CIN coding rule. Without an authoritative CIN-specific restriction, this remains an evidence question. No high-severity defect was established. Listing and type remain independent. A regression checks that this example produces neither a rejection nor a warning.

### Changes and limits

| Finding | Correction |
| --- | --- |
| D-02 | Invalid rows identify the supplied text as the source of unverified fields. Readable segments and existing withholding rules are preserved on cards and in the table. |
| D-04 | Names for non-breaking spaces, zero-width spaces, BOM, full-width digits and dash variants accompany code points and positions. Existing expectations remain visible. Extra hidden characters get removal guidance. Appending an example preserves trailing characters in previous input. |
| D-05 | A short MCA limitation appears beside the form privacy text before submission. The full notice remains beside results. |
| D-07 | Years 0001–1856 prompt verification of an unusually early year. The existing zero and future year errors and the 1857 boundary are unchanged. |
| D-08 | Length messages and clipped previews use singular for one normalized character. |
| D-09 | The heading description uses the same Indian number grouping as the filters, including 10,000. |
| Supporting text | Examples identify CIN and LLPIN. Keyboard-accessible FAQ answers explain the four missing-field labels, structural and supported-rule failures, and independent review warnings. |

Duplicate detection and filter persistence would change batch handling or reset behaviour. Export would add a data transfer path. Dark mode and navigation changes expand the interface beyond the approved corrections. All five remain deferred.

### Production verification

Windows x64, Chrome 159.0.8154.113 on loopback. Vite 7.3.8 emitted `index-RmZeTdrv.js` and `index-Cs1_sJf4.css`. The earlier 22/22 and 7/7 totals belong to the baseline. The following results cover this targeted run.

- Before message changes, 11 new wording cases failed and 155 tests passed, including the new cross-field guard. After correction, `npm.cmd test` passed all 166 tests in two files. `npm.cmd run typecheck` passed. `npm.cmd run build` transformed 42 modules in 1.04 s. `git diff --check` passed with Windows line-ending notices.
- `npm.cmd run test:browser` passed at 1440, 1024, 768, 390 and 360 CSS pixels. Coverage included the six-line summary (4 valid, 2 invalid, 1 review), source order, duplicates, whitespace, paste and deletion, historical codes, diagnostics, empty states, filtering, stale edits, keyboard focus and pagination. Both result layouts passed the new FAQ, label and Unicode checks. The browser reported zero action-triggered requests, URL changes, console output, page errors or stored inputs.
- Using the section 2 production setup and the original timing method, the three valid 10,000-CIN trials took 85.4, 70.1 and 71.6 ms (median **71.6 ms**). Malformed trials took 106.9, 75.3 and 83.7 ms (median **83.7 ms**). Both medians rose from the earlier build and remained below the 2,000 ms target. Every trial met the target. Both traversals verified all 200 pages of 50 rows.
- `node tests/scan.mjs` reported zero axe violations in eight scans. Contrast required follow-up. Sampled minima across five widths were 4.618:1 for normal text and 3.417:1 for large text. The new field label rendered in #545454 on white. Chrome exposed the correct results heading description at 1440 and 360px. Screen-reader speech, physical devices and other browser engines remain unverified.

Visually inspected the [desktop form](qa/check-form-1440.png), [mobile form](qa/check-form-360.png), [desktop results](qa/check-results-1440.png) and [mobile results](qa/check-results-360.png). These section captures show the limitation before submission, error context, Unicode guidance and early-year warning.
