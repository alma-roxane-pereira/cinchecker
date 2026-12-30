# Repository instructions for Codex

## Current phase — local validation engine

Read docs/assessment.md for FileSure requirements and docs/approved-amendments.md for the owner's decisions. Preserve the supplied PRD.md and assessment.md unchanged. The approved amendments supersede conflicting draft policies. Read the derived architecture, research, validation specification, test plan, ADRs and release checklist. The original WebP is historical.

Local dependency installation, a minimal Vite shell and tested validation engine are authorized. Stop before full UI development. No commits, public pushes, deployment or publication without separate permission. Do not touch ai-chats. Raise new unresolved conflicts with the owner.

## Engineering constraints

- Use React, strict TypeScript, Vite, plain CSS, Vitest and later Playwright for critical browser workflows.
- Follow the approved strict reference checks and warning rules. Derive statuses from issues. No registry calls or automatic identifier repairs.
- Pure, independently testable validation functions; typed local reference data with source notes. No UI/network dependencies in domain logic.
- Preserve line numbers, leading zeros, duplicate rows, original text and blank-line alignment as specified. Never silently repair invalid identifiers or infer LLP state/year.
- Distinguish format validation from registration verification; keep trust notice visible.
- Mandatory features first. Do not add dependencies, state libraries, services or optional features without practical justification.
- Privacy: no input telemetry, logs, persistent storage, URLs or network transmission. Render user text safely; secure exports if implemented.
- Run relevant tests after implementation; report actual commands, results and blockers. Do not claim tests passed unless they ran successfully. Record benchmark environment and timing.
- Keep changes focused and explain the trade-offs. Do not fabricate sources, legal rules, test outcomes, live URLs or chat histories.
- Do not push, publish or deploy unless requested. Do not overwrite user-provided docs without approval.
- Preserve genuine Codex session history for the mandatory `ai-chats/` submission. Never generate a substitute transcript or enter credentials into chats.
