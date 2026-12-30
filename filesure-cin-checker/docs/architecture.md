# Local checker architecture

The static application uses React 19, strict TypeScript, Vite and plain CSS. The [approved scope](approved-amendments.md) governs implementation. The [original diagram](architecture.webp) is retained for provenance and includes deferred options.

## From paste to result

1. [App](../src/App.tsx) keeps the editable text and last submitted batch in React state. The counter skips lines containing only ASCII spaces and tabs. Try sample fills the input. Editing or clearing dismisses the previous results.
2. On submission, the caller reads [kolkataYear()](../src/utils/date.ts) once and calls [processBatch(text, year)](../src/domain/processBatch.ts). An empty batch returns focus to the input with an alert.
3. The engine preserves raw lines, duplicates, order and one-based source positions. It normalizes, [classifies](../src/domain/classify.ts) and [validates](../src/domain/validateIdentifier.ts) using [local reference data](../src/domain/reference.ts). The domain has no React, DOM, clock or network dependency.
4. Each row carries reliable fields and structured issues. `statusOf(row)` derives validity and review independently. The complete batch summary counts each nonblank occurrence once. A warning can overlap an error.
5. [Results](../src/Results.tsx) filters before slicing up to 50 rows and resets pagination on a filter change. The whole-batch counts and MCA notice stay visible. Keyboard focus moves to the heading after submission and to the updated range after paging.
6. [ResultsList](../src/ResultsList.tsx) selects a table at 960 CSS pixels and above or labelled cards below. Both render the same data, including state notes and all diagnostics. React renders identifiers as text. Long malformed lines have bounded previews.

## Operational limits

The main thread processes the full batch in memory. Pagination bounds DOM work. Larger inputs still require more computation and memory. The app does not put identifiers in requests, URLs, analytics, logs or persistent storage. Vite builds static assets including self-hosted fonts. No server, API keys or registry access are needed.

See the [setup and commands](../README.md#test-and-build), [test plan](test-plan.md), [production browser measurements](frontend-qa.md) and [release checklist](release-checklist.md).
