# CIN & LLPIN Checker

Check Indian company and LLP identifiers in batches, decode supported fields, see each identifier split into labelled segments, and locate errors by source line and character position. The application runs in the browser. It cannot verify issuance, registration or current status with the MCA.

**Public demo pending** · [Application guide and validation policies](filesure-cin-checker/README.md) · [Design reference and redesign notes](filesure-cin-checker/docs/design-reference.md) · [QA report](filesure-cin-checker/docs/frontend-qa.md) · [Release checklist](filesure-cin-checker/docs/release-checklist.md)

![Desktop checker showing a mixed batch and decoded results](filesure-cin-checker/docs/qa/desktop.png)

[Mobile results](filesure-cin-checker/docs/qa/mobile.png) · [Detailed diagnostics](filesure-cin-checker/docs/qa/invalid-result.png)

## Run locally

Use Node.js 24 and npm. From the Git root of the release checkout, run

```sh
cd filesure-cin-checker
npm ci
npm run dev
```

Open the address printed by Vite, select **Try sample**, then **Check identifiers**. The six lines produce four valid and two invalid results. One valid entry also needs review. The page below the checker explains the CIN and LLPIN formats, what a valid result does and does not prove, and which jurisdiction and company type codes are recognised.

## Verification

In the application directory, run the following with Chrome or Playwright Chromium available for the browser check.

```sh
npm test
npm run typecheck
npm run build
npm run test:browser
```

The frontend was rebuilt against FileSure's published design system in December 2026. The reference pages were opened in a real browser and their rendered tokens read directly, so the palette, type scale and spacing are the site's own values. See the [design reference](filesure-cin-checker/docs/design-reference.md) for the capture, the twelve page sections, two deliberate contrast divergences and the full verification log. **The validation engine was not touched**, and its tests pass unmodified.

The latest local run passed 166 domain tests and the full browser regression script at 1440, 1024, 768, 390 and 360 CSS pixels. A sweep from 320 to 1920 found no page-level horizontal scrolling and no overflowing element. Contrast was measured across 73 distinct text styles with none below the WCAG AA threshold. Median time to show the first page for 10,000 CINs was about 71 ms for valid input and 81 to 94 ms for malformed input across two clean runs, modestly slower than the 55.6 ms and 68.1 ms recorded before each row gained a segment strip. The tested production preview made zero action-triggered requests and wrote no browser storage.

These checks do not establish full WCAG compliance, physical phone behaviour or Firefox and Safari compatibility, and automated accessibility scanning has not been repeated since the redesign. See the [application guide](filesure-cin-checker/README.md) for the React and TypeScript architecture, research sources, AI-assisted workflow and limitations.
