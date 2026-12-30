# Test plan and acceptance criteria

Local engine and production browser verification completed 30 December 2026. Public hosting checks remain open. Use synthetic data except for attributed examples.

## Unit and integration fixtures

Expected status: V = Valid under supported rules, I = Invalid, R = Valid with review warning. Use a fixed current IST year of 2026 for year-sensitive fixtures. These follow the approved policy in [validation-specification.md](validation-specification.md).

| ID | Input | Expected | Assertions |
|---|---|---|---|
| C01 | `L17110MH1973PLC019786` | V | Company; listed; Maharashtra; 1973; public limited; reg 019786 |
| C02 | `U62011KA2020PTC123456` | V | Unlisted private; Karnataka; 2020 |
| C03 | `U62011KA2020PLC123456` | V | Unlisted public company is not inherently invalid |
| C04 | `U62011KA2020OPC123456` | V | One Person Company |
| C05 | `X17110MH1973PLC019786` | I | LISTING_INVALID, position 1 |
| C06 | `X17A10MH1973PLC01978B` | I | Exactly 3 errors, positions 1, 4, 21 |
| C07 | `L17110MH1973PLC01978` | I | 20 characters; no speculative shifted fields |
| C08 | `U62011ZZ2020PTC123456` | I | Unknown jurisdiction; no guessed state |
| C09 | `U62011KA2020XYZ123456` | I | Unknown type; no guessed class |
| C10 | `U62011KA2099PTC123456` | I | Future year; syntax passes |
| C11 | `U62011KA0000PTC123456` | I | YEAR_ZERO |
| C12 | `U62011KA2026PTC123456` | V | Current year accepted |
| C13 | `U62011KA2020PTC000000` | R | All-zero registration warning |
| C14 | `L99999MH1863PLC000002` | V | MCA historical R3; legacy industry and year |
| C15 | `U00000WB1918PLC001406` | V | MCA historical R3; industry zeros |
| C16 | `U74999RJ1857PLC000649` | V | MCA historical R3; no arbitrary minimum |
| C17 | `U22211PN1872PTC000006` | V | MCA historical R3; Maharashtra under approved PN map |
| C18 | `U60231TZ1978PTC000801` | V | Research R7/R8; Tamil Nadu |
| C19 | `U62011KA2020FLC123456` | R | Public limited, subtype warning |
| C20 | `U62011JK2020PTC123456` | R | Historical jurisdiction ambiguity |
| C21 | `U62011KA2009OPC123456` | V | Do not assume year of incorporation equals date of conversion |
| C22 | `U62011TG1900PTC000001` | V | Do not reject based on creation date of state |
| C23 | `U62011KA0001PTC123456` | R | Preserve 0001 and warn under D3 |
| C24 | `U62011KA20A0PTC123456` | I | Year digits invalid |
| C25 | `U74999LH2021GOI011282` | V | [R11 Ladakh](https://cdnbbsr.s3waas.gov.in/s395192c98732387165bf8e396c0f2dad2/uploads/2023/09/20230927302296646.pdf) |
| C26 | `U40109UR2001SGC025867` | V | [R12 Uttarakhand](https://cdnbbsr.s3waas.gov.in/s3cf05968255451bdefe3c5bc64d550517/uploads/2026/02/20260212487974534.pdf) |
| C27 | `U40101DN2022GOI005707` | V | [R13 merged territory](https://sansad.in/getFile/loksabhaquestions/annex/1711/AU629.pdf?source=pqals) |
| C28 | `U62011KA1856PTC123456` | R | Last early warning year |
| C29 | `U62011ZZ2020XYZ123456` | I | Two independent domain errors |
| C30 | `U62011ZZ2099FLC000000` | I | Domain errors and review warnings coexist |
| L01 | `AAA-1234` | V | LLP; listing/type not applicable; state/year not encoded |
| L02 | `AAA-0001` | V | Official historical R4; leading zeros |
| L03 | `AAA-2020` | V | 2020 is a serial, not year |
| L04 | `AAA-0000` | R | Zero serial warning |
| L05 | `ZZZ-9999` | V | Shape valid, issuance unverified |
| L06 | `AAA1234` | I | Specific missing hyphen error |
| L07 | `AAA-12345` | I | Incorrect length |
| L08 | `AA1-1234` | I | Prefix character error |
| L09 | `AAA-12O4` | I | Serial character error; no automatic repair |
| L10 | `AAA_1234` | I | Incorrect separator |
| L11 | `AAA–1234` | I | Unicode en dash rejected |
| L12 | `AAA-１２３４` | I | Full-width digits rejected |
| L13 | `АAA-1234` | I | First letter Cyrillic U+0410, not Latin A |
| U01 | `HELLO` | I | Unknown entity; both expected formats shown |
| U02 | `12345678` | I | Unknown, not LLP solely by length |
| U03 | `AAA-1234,BBB-1234` | I | One identifier per line; no comma splitting |
| U04 | `U62011 KA2020PTC123456` | I | Internal whitespace not silently removed |
| U05 | `<script>alert(1)</script>` | I | Plain text; no execution |

Additional parameterized checks: all supported jurisdiction/type dictionary entries, all CIN segments with invalid characters, all lengths adjacent to 21/8, Unicode zero-width characters (U+200B), Unicode case-folding characters (e.g. U+017F), unavailable and unresolved fields, year rollover in IST. Never make all tests tautological by deriving expected values from the same mapping under test; include independent literal expected examples.

## Batch fixtures

```text
  l17110mh1973plc019786

AAA-2020
L17110MH1973PLC019786
```

Expected: rows for source lines 1, 3, 4; all format-valid; line 4 repeats line 1 and counts as a separate occurrence. Mixed CRLF/LF and standalone CR should not alter line numbering. Additional fixtures: empty/whitespace-only; valid + malformed + valid; multiple repeated identical and case-normalized values; all invalid; unknown codes; 10,000 identifiers. Confirm no row is silently dropped, summary matches counts, and results are cleared on input edit.

Use independent expected literals, including all company types. R11–R13 are historical observations only. Exercise valid and malformed 10,000-row batches separately. Domain timing excludes rendering.

## UI, security, accessibility and performance

The [production QA report](frontend-qa.md) records 22/22 functional checks, 7/7 responsive and visual checks, eight automated accessibility scans with zero violations and zero action-triggered requests. The [Playwright script](../tests/browser.mjs) covers critical workflows including page boundaries 50/51 and edits from the final page. Public access (E01) still requires deployment. See the [release checklist](release-checklist.md) for the clean rerun and remaining checks.

| ID | Procedure | Pass criterion |
|---|---|---|
| E01 | Open live app in private browser | Public, no auth; input, examples, check visible immediately |
| E02 | Submit empty; then valid; then Clear | One actionable empty error; focus input; results and raw input reset |
| E03 | Edit after checking | Previous results cleared |
| E04 | Check mixed paste | Correct line numbers, decoded fields, messages and trust notice |
| E05 | Test 360 and 1440 CSS px | No page-level horizontal scrolling/clipped controls; mobile stacked layout |
| E06 | Browser zoom 200%, keyboard only | Check, navigate, clear reachable; focus visible |
| E07 | Accessibility audit | Labels, headers, text status, live announcement, normal text contrast 4.5:1; record any limitations |
| E08 | Check 10,000 standard-length lines | First 50 and total in ≤2s on documented laptop/Chrome; 200 pages, last row 10,000; no silent truncation |
| E09 | Inspect network after app loads | Zero requests caused by Check/Clear; identifiers not logged or in URLs/storage |
| E10 | Paste HTML/script or huge single line | No execution; bounded diagnostic preview; raw input remains editable |
| E11 | Change filter while on page 2+ | Reset to page 1; announced count; correct range |
| E14 | Reload page | No previous identifiers in app storage/history |

Performance procedure: run a production build, record hardware, browser/version, exact fixture size, time from Check event to visible first page and total (not just pure function runtime), repeat at least three times and report measurements. If slower than target, profile validation vs rendering before considering worker or limits. Do not assert the target is met without results.

## Initial test execution record

This historical record covers the initial shell. The remediation and integrated browser results supersede it for release decisions.

| Check | Actual result | Evidence / command | Status |
|---|---|---|---|
| Strict TypeScript and production shell | No type errors, Vite transformed 26 modules | `npm.cmd run typecheck` and `npm.cmd run build` | Passed |
| Domain and batch | 129 passed, 0 failed in two files | `npm.cmd test` | Passed |
| Browser QA | TBD | Record viewport and test outputs | Not run |
| Domain throughput | See below | In-memory Vite library build under Node | Measured |
| Large batch UI (E08) | Pending interface | Chrome rendering | Not run |
| Privacy/accessibility | TBD | Network observations and audit | Not run |
| Public deployment | TBD | URL and private-window check | Not run |


## Local verification details

The first test-first run stopped at a missing processBatch function. The initial implementation passed 110/112 checks. Two failures for a supplementary character plus a malformed serial exposed an overly strict LLP classifier. Added tests for misplaced separators then failed three cases (125/128 passed). After fixing classification and adding the shifted CIN case, all 129 passed.

Windows x64 10.0.26300, Intel Core i7-12700H (20 logical processors), 31.7 GiB RAM, Node 24.9.0, npm 11.6.0, Vitest 4.1.12, TypeScript 5.9.3 and Vite 7.3.8. The React shell intentionally does not import the engine. For the separate domain benchmark, bundle src/domain/processBatch.ts in memory using Vite library mode (ES), import into Node and time only processBatch(input, 2026) with performance.now(). Each fixture repeats the single value 10,000 times with LF separators and no trailing LF. Warm up once per fixture, run five times, check totals outside the timed interval.

| Fixture | Times in ms | Median in ms |
|---|---|---|
| L17110MH1973PLC019786 | 60.82, 56.11, 51.81, 48.72, 45.18 | 51.81 |
| X17A10MH1973PLC01978B | 63.42, 60.23, 53.74, 57.09, 56.62 | 57.09 |

These figures exclude page rendering and cannot establish E08.

## Targeted remediation

30 December 2026. The original suite passed 129 tests before the changes. Added 28 independently specified cases and replaced the three negative CT, TS and OD expectations with published positive examples. Before changing production code, 20 of 154 tests failed (16 batch and four reference cases). The remaining 134 passed. A later focused test required the word “whitespace” as well as the code point. Both shift cases failed that assertion until the message was clarified.

| Case | Reproduced behaviour | Required regression result |
|---|---|---|
| FIX-001 | `AB-10000` yielded serial 0000, two character errors and an incorrect warning. The old check required three letters and four digits after removing hyphens. | One separator error identifying actual position 3 and expected 4. No serial or review warning. Also cover a late hyphen, an intact substituted separator and aligned zero serials. |
| FIX-002 | `AAA-1234BBB-5678` triggered a length error. The old check required a delimiter and accepted arbitrary trailing text, including `AAA-1234,B`. | One unchanged row and one `ONE_PER_LINE` issue for all four adjacent kind combinations and complete separated forms. Reject partial matches, junk after an 80-character prefix and unrelated strings as evidence of multiple identifiers. |
| FIX-003 | `U6201KA2020 PTC123456` produced speculative errors at 6, 8 and 12. Only a shortened registration had a shift check. | One alignment error at 12 with U+0020. Also test a tab with FLC and zero registration, no decoded fields or warnings. Aligned `X17A10MH1973PLC01978B` retains errors at 1, 4 and 21. |
| REF-001–003 | Four published examples failed the dictionary lookup. | CT 2010, TS 2023, TS 1998 and OD 2024 decode using the literal [R15–R18 examples](research.md). Preserve all four years. |
| REF-004–005 | JK already warned without a date cutoff. | JK 1998 and R19's 2024 CIN both warn. Existing CG, UT, TG, OR and historical examples stay supported. LA and XX remain unresolved with position 7 diagnostics. |
| Mixed batch | Misaligned zeros inflated the review count. | Mixed CRLF, CR and LF input retains both occurrences of `AB-10000`. Source lines 1, 3, 4, 5, 6, 7 and 8 yield 7 total, 2 valid, 5 invalid and 1 review. |

Additional in-memory check under Node found one `ONE_PER_LINE` issue for 100,000 adjacent `AAA-1234` shapes on one line. Adding trailing junk prevented that diagnosis. Both previews stayed at 80 code points.

Final verification from the project directory on 30 December 2026

| Command | Result |
|---|---|
| `npm.cmd test` | 154 passed, 0 failed in two files (559 ms) |
| `npm.cmd run typecheck` | Passed with no diagnostics |
| `npm.cmd run build` | TypeScript passed again. Vite 7.3.8 built the existing shell in 743 ms, transforming 26 modules. |

This run preceded frontend integration. The production interface now imports the engine.

### Before and after domain timing

Same Windows, processor, Node and Vite environment as above. Used the same in-memory library build and 10,000-line fixtures, with one warm-up followed by nine timed runs per fixture on each revision. Checked total, invalid and review counts outside the timed region. Median milliseconds follow.

| Repeated input | Before (070d913) | After | Difference |
|---|---:|---:|---:|
| `L17110MH1973PLC019786` | 48.87 | 48.35 | −0.52 |
| `X17A10MH1973PLC01978B` | 51.91 | 50.85 | −1.06 |
| `AAA-1234` | 23.03 | 24.05 | +1.02 |

The LLPIN runs ranged from 19.10 to 26.60 ms before and 19.40 to 25.90 ms after. No material regression was observed in these fixtures. The subsequent [browser benchmark](frontend-qa.md) measured 55.6 ms for valid CINs and 68.1 ms for malformed CINs, each the median time to display totals and the first page of a 10,000-line batch.
