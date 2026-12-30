# Validation specification

[Approved amendments](approved-amendments.md) govern this contract. [Research](research.md) distinguishes definitions from observed records.

## Input and classification

Split CRLF, CR and LF. Keep one-based source lines, duplicates, raw text and order. Trim only ASCII space and horizontal tab at both ends. Ignore lines empty after this step. An empty batch has zero counts and the interface prompts for input. Uppercase ASCII a–z only. Never repair internal whitespace, Unicode lookalikes, separators or leading zeros.

Count Unicode code points from one in the normalized candidate, including invisible characters. Show code points for non-ASCII and control characters. Bound previews to 80 code points and report actual length. Never split comma-separated identifiers.

Prefer exact shapes. Diagnose multiple identifiers on one line. Classify near matches using aligned CIN segments or LLP prefix, separator and serial signatures. Length alone is insufficient. For CIN diagnostics use at least three matching aligned segments including a numeric and an alphabetic segment, or a strong listing/industry prefix or state-through-registration suffix. LLP diagnostics use combinations of prefix, separator and serial, including displaced hyphens. A correctly placed hyphen with at least two prefix letters and three serial digits is sufficient for a near match. Unknowns show both expected forms. For shifted boundaries give a length, separator or spacing diagnosis before attempting field decoding. For aligned input report independent problems in position order, with one diagnosis per bad character. Run domain checks only on structurally intact segments.

### Diagnosing layout before decoding

- FIX-001. For an otherwise recognizable LLPIN with a displaced ASCII hyphen, report its actual position and the expected position 4. This includes an eight-character line with two letters and five digits such as `AB-10000`. Withhold the serial and any serial warning. A substituted separator at position 4 with intact boundaries still permits serial decoding.
- FIX-002. Emit one structural `ONE_PER_LINE` issue only if two or more complete CIN or LLPIN shapes cover the entire normalized line. They can touch or have comma, semicolon or whitespace separators. Check structure only, including beyond the preview. Return one unknown row with its original text, no decoded fields and no individual verdicts. An incomplete suffix or unrelated text does not establish a second identifier.
- FIX-003. A 21-character CIN candidate can have a misplaced separator and a shortened field. When the other groups fit, diagnose a four-digit industry with a later separator or a five-digit registration with an earlier separator. Report `CIN_ALIGNMENT` with the offending position and character. Identify whitespace explicitly. Withhold decoded fields and suppress downstream issues. A character substituted within an aligned field still receives its own positional error.

## Results

- Structural issues cover unknown forms, layout and invalid characters. Domain issues cover unsupported codes and zero/future years. Both invalidate the row. Unsupported codes must explain incomplete historical coverage.
- Warnings independently trigger review, including on invalid rows. Derive valid and needsReview from issues. Valid plus invalid equals total. Review overlaps both.
- An absent or undefined field means unavailable because structure or value is unreliable. An unsupported code is unresolved. LLP listing and company type are not applicable. State and year are not encoded for LLP. Retain intact decoded fields. Kind determines entity (CIN company, LLPIN LLP, otherwise unknown).
- Never imply registration, non-issuance, fraud or present legal status.

## CIN

Exactly 21 ASCII characters. Use the [supported maps](research.md).

| Positions | Requirement |
|---|---|
| 1 | L listed or U unlisted |
| 2–6 | Five digits including 00000 and 99999 |
| 7–8 | Two letters, supported jurisdiction. Keep historical DD/DN context and warn for JK at every year, including 2024. |
| 9–12 | Four digits preserved as text. Reject 0000 and years after the supplied Asia/Kolkata year. Warn for 0001–1856. |
| 13–15 | Three letters, supported classification. FLC decodes to public limited with a subtype warning. |
| 16–21 | Six digits, warn on 000000 |

Accept CG and CT for Chhattisgarh, TG and TS for Telangana, OR and OD for Odisha. Preserve the supplied code in the identifier. Never infer the current registered location from JK or reject a code because the year predates a jurisdiction change. [Research R15–R19](research.md#jurisdiction-review) records the evidence and limitations.

No arbitrary hard minimum, checksum, industry catalogue or cross-field restrictions.

## Domestic LLPIN

Exactly eight characters. Positions 1–3 are ASCII letters, 4 is U+002D and 5–8 are ASCII digits. Give an insertion message for a missing hyphen after the prefix and identify wrong separators. Warn on 0000. No issuance or series check. Never infer a date or jurisdiction from the serial.
