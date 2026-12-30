# FileSure | CIN & LLPIN Checker

**Product requirements · Draft for review · 30 December 2026 · Three-hour build**

## Problem and objective

People checking a column of Indian company and LLP identifiers need to find mistakes without losing their place in the source document. In one paste, let them decode each entry, see which lines need correction and understand what requires a registry lookup.

**Trust boundary.** Show this beside the results, including on mobile. “This checks identifier formats only. It does not confirm registration or current status with the Ministry of Corporate Affairs (MCA).”

## User stories

- As a chartered accountant, I can match each result to its spreadsheet line, including repeated entries.
- As a corporate lawyer, I can distinguish encoded company details from facts that require official records.
- As a business owner, I can check one number on my phone and understand how to correct a typo.
- As a compliance professional, I can review all problems on a line in one pass and continue through a large batch.

## Mandatory experience

1. Open a public page without signing in. Show a labelled multiline input, “One CIN or LLPIN per line”, examples of both formats and a primary **Check identifiers** button. Keep the form visible on first load.
2. Start with no results or errors. On empty or whitespace-only submission, focus the input and ask for at least one identifier. Editing input clears outdated results. **Clear** resets the page and returns focus to the input.
3. Accept Windows and Unix line breaks. Ignore blank lines but retain original line numbers starting at 1. Trim surrounding whitespace and uppercase English letters. Preserve leading zeros, order and duplicates. Never split on commas, remove internal spaces or silently fix lookalike characters.
4. Return one result per nonblank line. Show line number, identifier, format verdict, entity, listing, state or territory, incorporation year, company type and any issues. Show normalised values for accepted entries and preserve malformed text for comparison. Count every occurrence in the total.
5. Keep independent rows usable when one fails. For malformed entries show the likely entity only when clear, otherwise **Unknown**. Withhold unreliable decoded values. For unidentifiable input, show both expected formats.

## Mandatory validation and assumptions

**Verdict.** Use **Valid format** or **Invalid format** for structural checks. Add a prominent **Needs review** warning for an unfamiliar code or disputed meaning. A well-shaped unknown code passes syntax only. State which field is unresolved and suggest checking MCA. This separates the assignment’s binary format verdict from incomplete historical code coverage.

| Field, positions counted from 1 | Required behaviour |
|---|---|
| CIN overall | Exactly 21 characters. Apply the field rules below using A–Z and 0–9 only. Entity is Company. |
| Listing, 1 | L means listed, U means unlisted. Reject any other value. Do not infer listing from company type. |
| Industry, 2–6 | Five digits. Preserve zeros. Do not reject a code merely because it is absent from a current industry catalogue. |
| State, 7–8 | Two letters. Decode the research mapping, including PN → Maharashtra, TZ → Tamil Nadu, UR/UT → Uttarakhand and DD/DN for the merged territory. For JK flag possible Ladakh ambiguity. Never guess an unknown location. |
| Year, 9–12 | Four digits. Reject 0000 and years beyond the current year in India as plausibility errors. No arbitrary minimum year. |
| Type, 13–15 | Three letters. Decode PLC public limited, PTC private limited, OPC one person, GOI central government, SGC state government, NPL nonprofit, FTC foreign-linked private, GAP/GAT public/private association and ULL/ULT public/private unlimited liability. Flag FLC for review because published definitions conflict. |
| Registration, 16–21 | Six digits. Retain leading zeros. Flag 000000 for review without assuming it was never issued. |
| Domestic LLPIN | Three letters, ASCII hyphen at position 4, four digits. Recognise a missing hyphen and explain where it belongs. Flag suffix 0000 for review without rejecting solely on that basis. |

For LLPINs display **LLP** as entity, **Not applicable** for CIN listing and company type, and **Not encoded** for state and year. Never interpret serial digits as a year. No documented checksum was found for either identifier.

**Errors.** Give field, position, expected value and observed value where possible. Report every independent error and warning in position order. If length or separators shift field boundaries, give the reliable length or separator diagnosis first and suppress speculative field errors. For overlong lines show actual length and a bounded preview. Keep the original input editable.

## Mandatory quality requirements

- **Desktop and phone.** Use a compact table on wide screens and labelled, stacked results on narrow screens. Keep identifiers legible, wrap long text and place errors beside the affected entry. Use restrained typography and text labels for status.
- **Accessibility.** Use semantic controls, table headers, visible focus and a logical keyboard sequence. Announce the result count or empty-input error to screen readers. Meet 4.5:1 contrast for normal text. Never rely on colour alone.
- **Performance.** Process the full batch locally. For long lists display 50 entries per page with accessible navigation, total count and visible range. Never silently truncate. If processing fails, preserve input and suggest a smaller batch.
- **Privacy.** Keep entries in page memory only. Send no identifiers to servers, analytics, logs or URLs. Render input as plain text. Do not persist history.

## Acceptance checks

All checks below are release targets. The batch size and timing are proposed engineering benchmarks, not FileSure limits.

| Test | Pass condition |
|---|---|
| Mixed paste | Paste the four lines below, including the blank line. Exactly three results appear on lines 1, 3 and 4. Both CINs decode to listed public limited companies in Maharashtra, incorporated in 1973. The LLP shows no inferred year or state. |
| Empty and reset | Whitespace alone yields one actionable prompt and zero rows. Clear removes all input and results. |
| Multiple issues | X17A10MH1973PLC01978B reports exactly three errors at positions 1, 4 and 21. AAA1234 identifies the missing hyphen. |
| Historical and uncertain | L99999MH1863PLC000002 passes. U60231TZ1978PTC000801 returns Tamil Nadu. L17110XX1973PLC019786 flags XX for review without assigning a state. |
| Batch | In current desktop Chrome on a typical laptop, 10,000 standard-length lines show the first 50 and total within 2 seconds of checking. The last page ends at row 10,000. Record test hardware and timing. |
| Usability | At 360 and 1440 CSS pixels, no page-level horizontal scrolling or clipped fields. At 200% zoom, all controls remain reachable. Complete check, navigation and reset by keyboard alone. |
| Trust | Open the live link in a private window without login. Check and clear a batch with zero network requests triggered by either action. The MCA limitation remains visible with results. |

**Mixed paste fixture**

```text
  l17110mh1973plc019786

AAA-2020
L17110MH1973PLC019786
```

## Optional enhancements

Only after all mandatory acceptance checks pass, build these enhancements in priority order.

| Feature | Priority | Scope and behaviour |
|---|---|---|
| Batch summary with clickable status filters | High | Show counts for **All**, **Valid**, **Invalid**, **Needs review** and **Duplicates** across the batch. Valid and Invalid reflect the format verdict. Review and duplicate flags can overlap either verdict. Reset to page 1 on filter change and announce the updated count to screen readers. |
| Duplicate badges with original line references | High | Match normalised identifiers. Preserve order and totals. Label each repeat with its first occurrence, e.g. `Duplicate of line 1`. Count only repeats as duplicates. |
| Load sample data | High | Populate the input in one click with the mixed-paste fixture and examples covering historical codes, a missing hyphen, FLC and JK. |
| Safe CSV export | High | Export all pages of the active filter, or the full batch under All, using a local `Blob` with zero network requests. Escape CSV fields and prefix values starting with `=`, `+`, `-` or `@` with an apostrophe to reduce spreadsheet formula risk. |
| Visual CIN/LLPIN breakdown | If time permits | Expand a row to see labelled segments such as `L · 17110 · MH · 1973 · PLC · 019786`. Identify faulty segments in text as well as colour. |
| Copy cleaned column | If time permits | Copy normalised identifiers to the clipboard in one click for Excel or Google Sheets. Preserve original order and blank lines for spreadsheet alignment. |

## V2 roadmap (post-launch)

Keep processing entirely in the browser. These features fall outside the three-hour build.

- **CSV and Excel file uploads.** Support local drag-and-drop of `.csv` and `.xlsx` files, column selection and appended validation results.
- **Hidden and lookalike character inspector.** Explain en dashes, non-breaking spaces and letters such as O in digit positions without silently correcting them.
- **Jump-to-line navigation.** Add “Go to line #” and “Next error” controls across pages.

## Out of scope

Live MCA verification or scraping, company names and financials, current legal status, foreign registration formats, industry-name lookup, automatic typo correction, accounts, databases, paid APIs and server-side processing. Deploy as a public static page on a free host.

## Research references

- [Government ASI manual, CIN structure and ownership codes](https://delhiplanning.delhi.gov.in/sites/default/files/Planning/asi_instruction_manual_2015-16.pdf#page=24)
- [FIU India reporting manual, format rules and conflicting ownership terminology](https://fiuindia.gov.in/pdfs/quicklinks/User_Manual_Reports_FINGate_Portal.pdf#page=70)
- [MCA historical LLP registration examples](https://www.mca.gov.in/Ministry/pdf/List%20of%20LLPs-2009.pdf)
