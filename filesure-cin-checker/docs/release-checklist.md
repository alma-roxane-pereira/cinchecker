# Release and submission checklist

**30 December 2026 · GO for the local build. Submission is pending.** Product features are frozen. Publication requires explicit authorization. The [assessment](assessment.md) deadline is **Saturday, 2 January 2027 at 11:59 pm IST**.

**Public deployment URL pending.**

## Latest targeted verification

- [x] Recorded the owner-reported second Claude Code evaluation (conditional GO, provisional 80–84/100), decisions and [current QA evidence](frontend-qa.md#11-targeted-corrections). D-01 remains unconfirmed. The published illustration and statutory definition supply no authoritative CIN-specific exclusion. Listing and type remain independent.
- [x] Applied D-02, D-04, D-05 and D-07 through D-09. Verified unverified-field labels, Unicode and year explanations, the first-load MCA limitation, character counts, accessible summaries, labelled examples and FAQ help.
- [x] 166/166 tests passed. Strict TypeScript, production build, Playwright and Git whitespace checks passed. Eight axe scans reported zero violations. Visually inspected desktop and mobile captures. Zero action-triggered requests were observed.
- [x] The 10,000-row medians were 71.6 ms valid and 83.7 ms malformed. Both workloads passed the two-second target and all 200 pages.
- [x] Kept duplicate detection and filter persistence out of the existing batch workflow. Export, dark mode and additional navigation remain outside the authorized scope.

The clean installation and 154-test record below describe the earlier baseline.

## Local release evidence

- [x] Complete local frontend, engine, tests, lockfile, Vite entry point, TypeScript configuration, fonts, licences and icon present. The [application guide](../README.md) covers setup, screenshots, policies and limitations.
- [x] Preserved the [original assessment](assessment.md), [PRD](PRD.md) and all existing [chat files](../ai-chats/) during the targeted corrections.
- [x] Reviewed tracked and untracked release files and the existing commit for common credential patterns and unrelated personal data. No private environment files or credential matches identified. The existing public commit includes an author email outside GitHub's noreply domain. Check the author identity before the next commit. Review new exports separately.
- [x] Dependency trees, builds, logs, browser output, local settings and Vercel state are excluded. Keep the ten [selected QA captures](qa/), [Playwright regression](../tests/browser.mjs) and [supplemental scan](../tests/scan.mjs) in the release.
- [x] [Approved production QA](frontend-qa.md) recorded 154 domain tests, 22/22 functional checks, 7/7 responsive and visual checks, and eight automated accessibility scans with zero reported violations. The tested preview made zero action-triggered requests.
- [x] Verified decoded fields, independent row errors and warnings, duplicate and line preservation, trust notice, filters, keyboard focus, page boundaries, stale-result invalidation and reset. The 10,000-line workloads met the two-second target.
- [ ] Manual screen-reader speech, physical devices, Firefox and Safari remain unverified. The automated checks do not establish full WCAG compliance.

### Clean verification

Run from `filesure-cin-checker/` on Node 24.9.0 and npm 11.6.0. Stop any local Vite process holding the Rollup binary before a Windows clean install. The first install encountered that lock. The retry succeeded after stopping the project server.

| Check | Observed result |
| --- | --- |
| `npm.cmd ci --offline --no-audit --no-fund` | 102 packages installed from cache. Use `npm ci` on a fresh machine with network access. |
| `npm.cmd ls --depth=0` | All eight direct packages resolved. Manifest and lockfile root declarations matched. |
| `npm.cmd test` | 154 passed, 0 failed in two files |
| `npm.cmd run typecheck` | Strict TypeScript passed without diagnostics |
| `npm.cmd run build` | Vite 7.3.8 transformed 38 modules. Final build took 1.02 s. JS and CSS filenames matched the approved build. |
| `npm.cmd run test:browser` | Passed in Chrome 159.0.8154.113 at 1440, 1024, 768, 390 and 360 CSS pixels. Verified all 200 pages of each workload. Zero unexpected or post-load requests. No page errors or stored inputs observed. |
| `node tests/scan.mjs` | Eight scans with the previously installed isolated axe-core 4.11.1 reported zero violations. Contrast required separate checks. Sampled minima were 4.755:1 for normal text and 3.647:1 for large text. See [setup and scope](frontend-qa.md). |
| `git diff --check` | Passed for tracked changes. Untracked text was checked separately for trailing whitespace and extra blank lines at EOF. Repeat on the staged release. |

The [benchmark method](frontend-qa.md) times Check to the settled first page and totals, excluding paste. Each figure below is a median of three measurements after warm-up.

| 10,000 rows | Approved QA | Clean rerun | Final repeat |
| --- | ---: | ---: | ---: |
| Valid CINs | 55.6 ms | 54.8 ms | 55.7 ms |
| Malformed CINs | 68.1 ms | 56.8 ms | 67.0 ms |

## Required evidence before submission

- [x] [GitHub repository](https://github.com/alma-roxane-pereira/CIN-CHECKER) verified public without authentication. At review, [main at 070d913](https://github.com/alma-roxane-pereira/CIN-CHECKER/commit/070d91360ad3bd1eb31b0540aeb4bb40b54f93eb) contained the engine phase only.
- [ ] Confirm completeness of the ChatGPT exports in [ai-chats](../ai-chats/). A Markdown file named `CIN Checker Guidance.md` is present.
- [ ] Confirm coverage of the two Codex session files and include any later sessions. The Claude Code implementation file is empty. The independent evaluation transcript could not be identified in this checkout. Preserve the original unedited export when available.
- [ ] Match each ChatGPT and any Claude.ai conversation to its share link and Markdown file. The [index](../ai-chats/chat-links.md) contains one ChatGPT link. Its accessibility and coverage remain unverified. Open links signed out and check that each export contains the complete user prompts and replies.
- [ ] Review original exports for secrets and unrelated private information before making them public. If sensitive material appears, stop and resolve the disclosure issue with the owner. Do not fabricate, summarize or silently edit the transcripts.
- [ ] Publish the complete reviewed release to GitHub and verify it signed out.
- [ ] Deploy and test a public production URL. Replace the pending text in both READMEs and this checklist with the actual URL after verification.
- [ ] Record a demonstration of about five minutes, maximum ten. No video or verified video link was found in this checkout. Show the mixed sample, invalid and review cases, mobile layout, architecture, tests, limitations and examples of AI steering. Verify viewer access.
- [ ] Submit the live page, repository, AI evidence and video through [Send your work](https://careers.filesure.in/project/send) before the deadline. The assessment requires both the AI chats and video for review.

## GitHub publication after authorization

Use the existing public repository and `origin`. From the Git root on `main`, check the remote, identity and working tree.

```sh
git status --short --branch --untracked-files=all
git remote get-url origin
git var GIT_AUTHOR_IDENT
git fetch origin
git rev-list --left-right --count origin/main...HEAD
```

The expected remote is `https://github.com/alma-roxane-pereira/CIN-CHECKER.git`. At review both counts were zero. If the first count is nonzero, reconcile the remote changes and retest before continuing. Never force-push. Confirm the release files and genuine exports are safe to share. Inspect the staged files locally.

```sh
git add -- .gitignore README.md filesure-cin-checker/README.md filesure-cin-checker/docs
git add -- filesure-cin-checker/index.html filesure-cin-checker/package.json filesure-cin-checker/package-lock.json filesure-cin-checker/tsconfig.json
git add -- filesure-cin-checker/public filesure-cin-checker/src filesure-cin-checker/tests
git add -- filesure-cin-checker/ai-chats
git diff --cached --name-status
git diff --cached --check
git diff --cached
```

Check for unexpected paths, credentials or alterations to the originals. Preserve exact exported chat content if it contains significant Markdown whitespace. Once authorized and reviewed, publish the release.

```sh
git commit -m "Prepare CIN and LLPIN checker release"
git push origin main
git rev-parse HEAD
git ls-remote origin refs/heads/main
```

Compare the two hashes. Open the public repository signed out and confirm that the frontend, screenshots, lockfile, tests and original chats are readable.

## Vercel deployment after authorization

1. In the [Vercel dashboard](https://vercel.com/new), choose **Add New → Project** if needed. Connect GitHub and import `alma-roxane-pereira/CIN-CHECKER`. Confirm the production branch is `main`.
2. Select the [Vite preset](https://vercel.com/docs/frameworks/frontend/vite). Set **Root Directory** to `filesure-cin-checker`, the folder containing `package.json`. Under [build settings](https://vercel.com/docs/builds/configure-a-build), use install command `npm ci`, build command `npm run build` and output directory `dist` relative to that folder. Use [Node.js 24.x](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions). No environment variables are needed.
3. Choose **Deploy**. Check the build log and confirm that the deployment uses the reviewed commit. Copy the assigned production domain from Vercel.
4. Open that address in a signed-out private window. Verify public access, local fonts, the six-line sample (4 valid, 2 invalid, 1 review), Clear, mobile layout and network activity after page load. Resolve any protection or privacy issue before submission.
5. Record the verified URL, update the release checklist and publish the documentation update only with authorization. Check the public page again after any automatic redeployment.
