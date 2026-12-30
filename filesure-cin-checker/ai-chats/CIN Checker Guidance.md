**You:**

# CIN checker

Thank you for applying to FileSure. This is your take-home project: one task, about 3 hours.

FileSure (filesure.in) holds the official records of every Indian company and LLP: master data, directors, financials, filings and the original MCA documents. A small team builds it with the best AI tools available.

**Use AI. We expect it.** Claude, ChatGPT, Cursor, Copilot, anything you like. We are not testing whether you can work without AI. We are testing how well you work with it: how you prompt it, how you check it, and what you make with it.

There is one task. It takes about 3 hours. Send everything from the [Send your work](https://careers.filesure.in/project/send) tab by **Saturday, 2 January at 11:59 pm India time**.

## The task: build a CIN checker

Every Indian company has a 21-character Corporate Identity Number (CIN), for example L17110MH1973PLC019786. Every LLP has an LLPIN, for example AAA-1234. Build a web page where someone pastes a list of CINs and LLPINs, one per line, and gets back what each one means:

* Valid or not (and if not, exactly what is wrong)
* Company or LLP
* Listed or unlisted
* State
* Year of incorporation
* Company type (public, private, one-person company, government company, …)

Research the CIN format yourself. Then put the page online on any free host (GitHub Pages, Vercel, Netlify, …).

**How we assess the project.** AI steering 35 points, system architecture 20, functionality 20, presentation 15 and design 10. We use automated checks and AI to assess submissions and rank qualified projects for interview slots. Design it as if it were going live on filesure.in tomorrow, for CAs, lawyers and business owners. We will judge:

* How clear and pleasant it is to use, the first time, with no instructions
* Layout, typography, spacing and colour
* How it looks and works on a phone as well as on a laptop
* What it shows when the input is empty, wrong, or very long

## What to send

1. **Live link to the page.** It must open for anyone, without signing in.
2. **Code repository.** A public GitHub link, with all your code pushed.
3. **Your full AI chats.** Every conversation you had with AI for this task, unedited. We read them to see how you prompt. For Claude.ai or ChatGPT, share links to the chats, **and also save each chat as a Markdown file (.md)** in a folder named **ai-chats** in your repository. Use a chat-export browser extension: it saves the whole chat as Markdown in one click. We need Markdown, not PDF or screenshots. Open the file and check it shows your own messages in full. Don’t ask the AI to write out the chat for you: that is a rewrite, not the chat. We can’t always open share links, and a chat we can’t read counts as not sent. For Claude Code, Cursor or another editor, export the chat history into that same folder.
4. **A video where you show us your project,** as you would in a live interview. About 5 minutes, 10 at most. How to make it is just below.

**Without the AI chats and the video, the project is not reviewed.**

## What we look at

* **Does it work?** We’ll paste in tricky numbers.
* **Is it well designed?** Would a first-time visitor understand it and enjoy it?
* **How do you prompt?** Clear asks, good context, steering the AI when it goes wrong, not just accepting its first answer.
* **Do you understand what you built?** Can you explain it simply

So this is my assignment act as a senior prodcut manager and senior software engineer. Help me understand the assessment so that I can build and decide the tech stack

Show more

* * *

**ChatGPT:**

Alma, I would approach this assignment as building a **production-ready micro-tool for FileSure**, rather than treating it as a typical college coding assignment.

The actual coding is relatively straightforward. What will differentiate your submission is your product thinking, accuracy, architecture, attention to edge cases and ability to effectively steer AI tools.

Your goal should be to make FileSure's team feel that they could integrate your tool into their existing website with minimal changes.

# **1. Understanding the assessment**

## **Assessment breakdown — 100 points**

**AI steering**

35 points

**System architecture**

20 points

**Functionality**

20 points

**Presentation**

15 points

**Design**

10 points

Notice that **AI steering and system architecture together account for 55% of your score.** Spending the entire three hours making a beautiful website would be the wrong strategy.

|   Assessment   |   What I would focus on   |
| --- | --- |
|   AI steering — 35   |   Quality of prompts, research, iterative improvements, challenging AI-generated decisions and independent verification   |
|   Architecture — 20   |   Separation of concerns, maintainability, justified technology choices and testing   |
|   Functionality — 20   |   Correct decoding, precise validation, LLPIN support and tricky edge cases   |
|   Presentation — 15   |   Product demonstration, explanation of decisions and understanding of code   |
|   Design — 10   |   Professional UI, accessibility, responsiveness and ease of use   |

These are my interpretations of their published scoring criteria, not an internal FileSure marking rubric.

## **What they are actually testing**

They want to determine whether you can operate like a software engineer in a small, AI-enabled product team.

That means demonstrating that you can take an ambiguous business requirement, research it, identify its limitations, make engineering decisions, build a usable product, verify its correctness and deploy it independently.

# **2. Understand FileSure as a product**

I looked at [FileSure's website](https://www.filesure.in/?utm_source=chatgpt.com) and its [company search interface](https://www.filesure.in/search?utm_source=chatgpt.com).

FileSure already provides company master data, directors, financial records, compliance information and original MCA filings. Its existing search supports CINs, LLPINs and several other corporate identifiers.

FileSure+1

Your CIN checker should complement that ecosystem, not attempt to recreate it.

|   Target user   |   Problem your tool solves   |
| --- | --- |
|   Chartered accountant   |   Validates identifiers collected from multiple clients   |
|   Lawyer   |   Quickly understands a company's registered classification   |
|   Business owner   |   Understands an unfamiliar corporate identifier   |
|   Compliance professional   |   Identifies malformed entries in bulk records   |
|   Financial analyst   |   Extracts structured information from identifiers   |

**Product value proposition:** Paste multiple corporate identifiers and instantly understand what they contain, identify formatting mistakes and obtain structured results without manually decoding each one.

I would position the product as:

**CIN & LLPIN Checker**

_Validate and decode Indian corporate identification numbers in seconds._

# **3. Domain research: Understand CIN and LLPIN before coding**

This is where you can demonstrate strong AI steering. Don't ask Claude Code to immediately build the application. First establish the business rules.

## **A. CIN structure**

According to MCA's data documentation, a CIN contains six distinct segments.

mcacdm.nic.in

Example: Reliance Industries Limited[Image]

Entity

**Company**

Listing status

**Listed**

Registered state

**Maharashtra**

Incorporation year: **1973**

Company type

**Public limited**

Registration number: **019786**

|   Position   |   Length   |   Validation rule   |
| --- | --- | --- |
|   1   |   1   |   Must be L or U   |
|   2–6   |   5   |   Numeric industry code   |
|   7–8   |   2   |   Recognized state or UT code   |
|   9–12   |   4   |   Plausible incorporation year   |
|   13–15   |   3   |   Recognized company type code   |
|   16–21   |   6   |   Numeric registration number   |

Basic structural regular expression:

```
^[LU][0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6}$
```

However, **regex alone is not sufficient.** A CIN could match this pattern while containing an unknown state code or a future incorporation year.

## **B. Company classification codes**

Your validator should support more than just public and private companies.

|   Code   |   Meaning   |
| --- | --- |
|   PLC   |   Public limited company   |
|   PTC   |   Private limited company   |
|   OPC   |   One Person Company   |
|   GOI   |   Central government-owned company   |
|   SGC   |   State government-owned company   |
|   NPL   |   Not-for-profit company   |
|   FTC   |   Private subsidiary of a foreign company   |
|   GAP   |   General Association Public   |
|   GAT   |   General Association Private   |
|   ULL   |   Public company with unlimited liability   |
|   ULT   |   Private company with unlimited liability   |

Government reporting documentation supports several of these classifications, while other references also document OPC.

Financial Intelligence Unit+1

This is a starting list, not an exhaustive authoritative registry. For example, sources disagree about the expansion of FLC. You should investigate uncommon and historical codes before finalizing the mapping.

Similarly, state codes need research beyond a normal list of Indian states. Pay attention to historical abbreviations, renamed states, Telangana and reorganized union territories.

## **C. LLPIN structure — an important catch**

LLPINs follow this format:

# **AAA**

# **-**

# **1234**

Alphabetic seriesNumeric sequence

```
^[A-Z]{3}-[0-9]{4}$
```

Unlike a CIN, an LLPIN does not encode the state, incorporation year or listing status.

CS Pratik K Shah

Your output should therefore be:

|   Field   |   AAA-1234   |
| --- | --- |
|   Valid format   |   Yes   |
|   Entity   |   LLP   |
|   Listing status   |   Not applicable   |
|   State   |   Not encoded in LLPIN   |
|   Year   |   Not encoded in LLPIN   |
|   Entity type   |   Limited Liability Partnership   |

Do not hallucinate information or try to reverse-engineer the incorporation year from the serial number.

## **D. Format validation vs. actual verification**

This is one of the most important product decisions.

A structurally valid CIN does **not** prove that a company exists, is currently active or has the latest registered information.

There are two different problems:

* **Format validation:** Does the identifier satisfy the known rules?
* **Registry verification:** Does the identifier correspond to an actual MCA record?

The assignment primarily asks you to decode and validate the identifier. It does not explicitly require a live MCA database lookup.

Therefore, I recommend including this subtle disclaimer in your UI:

> This tool validates identifier formats and decodes embedded information. It does not verify registration or current company status against MCA records.

This demonstrates that you understand the responsibilities of a product handling corporate compliance information.

# **4. Deciding the tech stack**

My recommendation is a **fully client-side React application using TypeScript and Vite.**

![File:React-icon.svg - Wikimedia Commons](https://images.openai.com/static-rsc-4/tjuq8CSZsQxTIdZtFonmGxDMC9ab1kuxbAMTay7xUOjRnFzy6g3DFGnUmpXhbemPkyGR0_vElHKNIctox1iYcGqay3smAf4wC32agNSKIrsOtt8AiamAsaeUtHPTJ31PQ8fxzKCF2EoPNk1sxzHFAlF7n9f5TlmeZ-h4QMBDzyY?purpose=inline)

**React**

Component-based frontend

![Portfolio](https://images.openai.com/static-rsc-4/vBHLfYRQR-V3ZNJUIFcZ4bMZ_rylIH3-WLJW27VpQ2510QfQtCa-9KxXWoN2Dqc1cc-6_jiuvhtmK8enCgBdGD0jUWQQt9yn-Qqk-Uy4LIvFtr0TCycSCY_3UEr2kdAc9rlB96aGfw-SicMeeFncdnrvRwNDCUFJUSlQL-nW1f8?purpose=inline)

**TypeScript**

Type-safe validation and result models

![File:Vitejs-logo.svg - Wikimedia Commons](https://images.openai.com/static-rsc-4/DzpIumVztTaS7-mTAIOw5Lo5MFyY7rDQGjDtD137QwuFVxjMWuEo4c0-c-Y2AKqpUTxUnYnBYonjnn2qBD3_dW0fz9TT8BXdmEF-hNF4lvCP0Ams0FdVFUsrhs6uy9QlwDXnYCkJ2H6vwKyw_GODkacyRZKCQssXamtvYWEm3cg?purpose=inline)

**Vite**

Development server and static build

![Tailwind CSS Logo PNG Vector (AI,  SVG) Free Download](https://images.openai.com/static-rsc-4/hCunqWZtSTQOp6kyRy6etYyXPd4hgXgCzyX8xJ4lU5Afpi5X5R1-IRiOZnp4l7GyJ7cfpvqnsgI1Enss4MD3W12uAfvVfaNzZix938uaP-BA39hy-D_Y-glDNRx_NI09r3_Uhr1FI5ooexE7ImJgRF7zHMNC14HvZapPIE6qTkI?purpose=inline)

**Tailwind CSS**

Responsive styling and design consistency

![Vitest · GitHub](https://images.openai.com/static-rsc-4/CRg4-RUlP-T9ZFqvU7N-64XNXIPumgscwnfTsXesNX6dBH--pVjpXYdM_MupmdeHUmqXeGdJceB-Uxkr8uVdNTUq-r1-IpK7hWc16T403QR07NDn0Ih8ke29VyOJ_utn-X98mH7aaIxB7zXMf83DmM1tQXvWFO9ThoABLhz12TQ?purpose=inline)

**Vitest**

Automated validation unit tests

![Playwright - TESTEROPS](https://images.openai.com/static-rsc-4/dnBnlvZGE-lOImQSkhStx37-hayxqHwHAyHmUcfmBsUMONNGLj_NAOt245LXIH6w_3YsR1QCLeFpMkbug-If7mnTcAzXf5qNchRf_k4aUsU5bgcmIX3o15lgII4f2fqixdu23DnOrApCD5EAOUCDltOHFBEGLh7AV29X8P3QBVg?purpose=inline)

**Playwright**

End-to-end and mobile testing

![How to Use Vercel - Getting Started Guide (2026) | Delv](https://images.openai.com/static-rsc-4/II9DBEprjDf0_Y2RIUGxgZ4bjOULzr-2p-vKNBRgqy7HlRqGOMqEpPcOwUNksEJ5cF_VNDkA9VOZEQMGM7tEd68wU6Qq1Ie8oBMWk56TuhpHeXCmYhRbaAIW1gPry2H2caHr25d3R9XsGDeBbGjL3gVZdw_ZqTY_kipySshbK7A?purpose=inline)

**Vercel**

Public static deployment

Additional library: Lucide React for consistent interface icons.

## **Why not use a backend?**

You already have experience working with FastAPI, Python and backend development, so it might be tempting to build a full-stack application. But this task doesn't need one.

|   Approach   |   Assessment   |
| --- | --- |
|   HTML + CSS + JavaScript   |   Sufficient, lightweight   |
|   React + TypeScript + Vite   |   Best balance of maintainability and speed for this submission   |
|   Next.js   |   Works, but additional framework complexity is unnecessary   |
|   React + FastAPI   |   Unnecessary network and deployment overhead   |
|   Database   |   No persistent data requirement   |
|   LLM API   |   Deterministic rules are more accurate for identifier validation   |

A senior engineer doesn't select the most sophisticated architecture. They select the simplest architecture that satisfies the requirements reliably.

Client-side processing provides:

* No API latency or server cold starts.
* No database or backend hosting costs.
* No API credentials.
* User inputs need not leave the browser.
* Easy static deployment and scaling.
* Deterministic, reproducible results.

**Use AI to build the application, not as the application's validation engine.**

# **5. System architecture — 20 marks**

This is how I would structure the application.

[Image]All processing takes place inside the browser. Unrecognized or ambiguous identifiers also return structured error results.

## **Recommended folder structure**

```
cin-checker/
├── src/
│   ├── components/
│   │   ├── Header.tsx
│   │   ├── IdentifierInput.tsx
│   │   ├── ResultsSummary.tsx
│   │   ├── ResultsTable.tsx
│   │   ├── ResultCard.tsx
│   │   └── FormatGuide.tsx
│   ├── lib/
│   │   ├── normalize.ts
│   │   ├── validateCIN.ts
│   │   ├── validateLLPIN.ts
│   │   ├── parseIdentifiers.ts
│   │   └── exportCSV.ts
│   ├── constants/
│   │   ├── stateCodes.ts
│   │   └── companyTypes.ts
│   ├── types/
│   │   └── identifier.ts
│   ├── App.tsx
│   └── main.tsx
├── tests/
│   ├── cin.test.ts
│   ├── llpin.test.ts
│   ├── batch.test.ts
│   └── e2e/
├── docs/
│   ├── research.md
│   └── decisions.md
├── ai-chats/
├── README.md
├── package.json
└── .gitignore
```

The most important decision here is that **validation logic should be completely independent of the React UI**.

You should be able to test the entire validation engine without rendering a single web component.

Use a common, typed result model that contains original input, normalized identifier, line number, entity type, validity, decoded fields and an array of specific errors.

This makes the logic reusable if FileSure later decides to integrate it into an API, another website or its mobile application.

# **6. Product requirements and feature prioritization**

Think of this as your mini Product Requirements Document (PRD).

**Objective:** Enable users to validate and decode multiple Indian corporate identifiers quickly, accurately and without requiring technical knowledge.

|   Feature   |   Priority   |
| --- | --- |
|   Multiline CIN and LLPIN input   |   P0 — Essential   |
|   Entity identification   |   P0   |
|   CIN decoding   |   P0   |
|   LLPIN validation   |   P0   |
|   Specific validation errors   |   P0   |
|   Mobile responsiveness   |   P0   |
|   Empty and large input handling   |   P0   |
|   Automated tests   |   P0   |
|   Load example identifiers   |   P1 — Valuable   |
|   Valid/invalid results summary   |   P1   |
|   Filter valid and invalid results   |   P1   |
|   CSV download   |   P1   |
|   Visual CIN format explanation   |   P1   |
|   FileSure company search link   |   P1   |
|   Duplicate entry indicators   |   P2 — Optional   |
|   CSV file upload   |   P2   |
|   Dark mode   |   P2   |
|   Live MCA integration   |   Out of scope   |
|   Authentication   |   Out of scope   |

Finish all P0 features before moving to P1. Only implement P2 if everything else is working.

For a CA handling hundreds of corporate identifiers, CSV export is considerably more valuable than dark mode.

# **7. UI/UX design direction**

I recommend a clean, professional enterprise utility interface rather than a flashy AI startup landing page.

Here is a rough interactive product concept. It demonstrates the intended layout and states, not the complete validation engine.

## **Corporate Tools**

Free utility

# **CIN & LLPIN Checker**

Decode Indian corporate identifiers instantly.

Enter one CIN or LLPIN per line.

**Corporate identifiers**

Try example

L17110MH1973PLC019786  
U62013MH2023PTC411571  
AAA-1234  
X12345KA2020PTC123456

4 identifiers

Clear

Check identifiers

Processed: **4**

Valid format: **3**

Invalid: **1**

**Validation results**

Copy CSV

[x] All [ ] Valid [ ] Invalid

L17110MH1973PLC019786

Entity

Company

Listing

Listed

State

Maharashtra

Year: 1973

Public limited

U62013MH2023PTC411571

Entity

Company

Listing

Unlisted

State

Maharashtra

Year: 2023

Private limited

AAA-1234

Entity

LLP

Listing

—

State

—

Year

—

LLP

X12345KA2020PTC123456

Character 1 must be L or U.

Format validation only. Company registration and current status are not verified against MCA records.

## **Design system**

### **Recommended colour palette**

#0F172A

Primary text

#1D4ED8

Accent

#F8FAFC

Background

#15803D

Success

#B91C1C

Error

Typography — Inter or a native system font

# **CIN & LLPIN Checker**

### **Validation results**

Enter one corporate identifier per line.

L17110MH1973PLC019786

Use a desktop table for comparing multiple results and stacked cards on mobile. Keep the input area immediately visible without scrolling past a large hero section.

Avoid excessive gradients, glassmorphism, animations, decorative illustrations and unnecessary dashboards. This is a professional compliance utility.

# **8. Validation strategy and tricky test cases**

Their statement, _"We'll paste in tricky numbers,"_ is especially important.

I would create a test matrix before implementing the validation engine.

|   Input / scenario   |   Expected behaviour   |
| --- | --- |
|   `L17110MH1973PLC019786`   |   Valid format, listed public company   |
|   `U62013MH2023PTC411571`   |   Valid format, unlisted private company   |
|   `AAA-1234`   |   Valid LLPIN format   |
|   Lowercase identifier   |   Normalize to uppercase   |
|   Leading/trailing whitespace   |   Trim   |
|   Empty input   |   Helpful empty state   |
|   Blank lines between identifiers   |   Ignore blank lines   |
|   Windows CRLF line endings   |   Correctly parse   |
|   Duplicate identifiers   |   Preserve entries; optionally flag duplicates   |
|   `X17110MH1973PLC019786`   |   Invalid listing character   |
|   `L1711AMH1973PLC019786`   |   Invalid industry code format   |
|   `L17110ZZ1973PLC019786`   |   Unrecognized state code   |
|   `L17110MH2099PLC019786`   |   Future incorporation year   |
|   `L17110MH1973XYZ019786`   |   Unrecognized company type   |
|   `L17110MH1973PLC01978A`   |   Invalid registration digits   |
|   `AAA1234`   |   Missing LLPIN hyphen   |
|   `AA1-1234`   |   Invalid alphabetic prefix   |
|   `AAA-12B4`   |   Invalid numeric suffix   |
|   Multiple errors in one CIN   |   Report all identifiable errors   |
|   10,000 identifiers   |   Remain responsive or provide an explicit batch limit   |
|   HTML/script input   |   Render safely as plain text   |

Also investigate legacy codes, unusual years, zero-filled segments and logically inconsistent company classifications.

Don't introduce unsupported validation rules just because AI suggests them. For instance, restricting incorporation years to after the Companies Act, 1956 would incorrectly exclude older companies.

## **Error messages matter**

|   Poor error message   |   Good error message   |
| --- | --- |
|   Invalid CIN   |   Expected 21 characters; received 20.   |
|   Incorrect format   |   Character 1 must be L (listed) or U (unlisted).   |
|   Invalid state   |   State code ZZ is not recognized.   |
|   Invalid year   |   Incorporation year 2099 is in the future.   |
|   Invalid LLPIN   |   A hyphen is required after the first three letters.   |

For unknown historical codes, consider distinguishing an unrecognized code from a conclusively malformed identifier.

That level of precision is what makes the application feel production-ready.

# **9. How to use ChatGPT Plus and Claude Code — 35 marks**

Since AI steering is the highest-scoring category, I would use the two tools for different responsibilities.

|   AI tool   |   Responsibility   |
| --- | --- |
|   ChatGPT Plus   |   Product management, research, architecture, requirements, test design and independent review   |
|   Claude Code   |   Implementation, repository management, testing, debugging and refactoring   |
|   You   |   Final decisions, source verification, browser testing and acceptance   |

You don't need Codex as a third tool for this particular assignment. Two tools with clearly separated responsibilities are sufficient.

## **Recommended AI workflow**

01

**Requirements and research**

Understand the domain, verify sources and define scope.

02

**Architecture review**

Ask Claude Code to propose its approach before editing files.

03

**Test-driven validation**

Implement the parser and validate against independently researched cases.

04

**Frontend implementation**

Build components according to the agreed product and design requirements.

05

**Independent review**

Challenge assumptions, identify defects and review edge cases.

06

**Fix and retest**

Make targeted corrections rather than repeatedly regenerating the application.

07

**Deployment and acceptance**

Verify the public website, repository and submission materials.

Avoid starting Claude Code with a prompt like:

> Build me a beautiful CIN checker with all features.

That gives the AI most of the engineering decisions and leaves you with little evidence of your own reasoning.

Instead, demonstrate your ability to ask specific questions such as:

* Why did you choose this architecture?
* What authoritative source supports this validation rule?
* What valid identifiers might this regex incorrectly reject?
* Can the validation engine be tested independently of the frontend?
* What happens when a user pastes 10,000 identifiers?
* Are we presenting format validation as registration verification?
* Review this implementation without modifying any files.

The quality of your decisions matters more than the number of prompts.

# **10. Three-hour execution plan**

00:00 – 00:25: 25 minutes

**Research and requirements**

CIN/LLPIN specifications, domain rules, acceptance criteria.

00:25 – 00:40: 15 minutes

**Architecture and setup**

Initialize Git, Vite, TypeScript and testing.

00:40 – 01:15: 35 minutes

**Validation engine**

Implement normalization, parsing, mappings and unit tests.

01:15 – 02:00: 45 minutes

**Frontend development**

Build input, results, error states and responsive UI.

02:00 – 02:25: 25 minutes

**Testing and independent review**

Edge cases, accessibility, mobile and large batches.

02:25 – 02:40: 15 minutes

**Deployment**

Deploy publicly and verify the production build.

02:40 – 03:00: 20 minutes

**Submission preparation**

README, export AI chats, record demo and submit.

# **11. Presentation strategy — 15 marks**

Your five-minute video should demonstrate your engineering understanding, not just the finished website.

|   Duration   |   What to explain   |
| --- | --- |
|   0:00–0:30   |   Problem and target users   |
|   0:30–1:30   |   Demonstrate valid CINs and LLPINs   |
|   1:30–2:15   |   Demonstrate invalid, mixed and bulk inputs   |
|   2:15–3:00   |   Explain architecture and why no backend was needed   |
|   3:00–3:45   |   Explain research findings, LLPIN limitations and validation tests   |
|   3:45–4:30   |   Explain how you steered AI and corrected mistakes   |
|   4:30–5:00   |   Mobile experience, deployment and limitations   |

One of the strongest things you can explain in your video is why you deliberately excluded unnecessary technologies.

# **12. Final submission checklist**

### **Submission readiness**

0/13 completed

[ ] Public live website works without authentication

[ ] Public GitHub repository with complete source code

[ ] README with setup, features and architecture

[ ] Research sources and validation assumptions documented

[ ] Automated tests pass

[ ] Mobile and desktop layouts verified

[ ] Empty, invalid and large input scenarios tested

[ ] Full ChatGPT conversations exported as Markdown

[ ] Full Claude Code conversations exported to ai-chats/

[ ] Chat share links included

[ ] Exported chats checked for completeness and accidental credentials

[ ] Five-minute demonstration video recorded

[ ] All deliverables submitted through FileSure's portal

Submission deadline: **Saturday, January 2, 2027, at 11:59 PM IST.**

[FileSure submission portal](https://careers.filesure.in/project/send?utm_source=chatgpt.com)

Remember to export this conversation as well. It forms part of your product planning and AI steering evidence.

# **13. Research references**

Keep these in `docs/research.md`, along with the additional sources you verify during implementation.

|   Source   |   Purpose   |
| --- | --- |
|   [MCA Data Documentation](https://www.mcacdm.nic.in/docs/metadata.pdf?utm_source=chatgpt.com)   |   Official CIN structure   |
|   [FIU-IND Reporting Manual](https://www.fiuindia.gov.in/pdfs/quicklinks/User_Manual_Reports_FINGate_Portal.pdf?utm_source=chatgpt.com)   |   Format and classification rules   |
|   [RBI report on MCA21](https://rbi.org.in/SCRIPTs/PublicationReportDetails.aspx?FromDate=3%2F18%2F2009&SECID=21&SUBSECID=0&utm_source=chatgpt.com)   |   Historical CIN structure   |
|   [CIN and State Code Guide](https://learn.cspratik.com/docs/other-resources/state-codes-cin-format/?utm_source=chatgpt.com)   |   Supplementary decoding reference   |
|   [FileSure](https://www.filesure.in/?utm_source=chatgpt.com)   |   Product and interface reference   |

The government PDF text was accessible during research, but its rendered pages could not be retrieved for visual verification. The complete historical state and company code mappings still need to be cross-checked before implementation.

# **Final technology decision**

|   Layer   |   Technology   |
| --- | --- |
|   Frontend   |   React + TypeScript   |
|   Build tool   |   Vite   |
|   Styling   |   Tailwind CSS   |
|   Icons   |   Lucide React   |
|   Validation   |   Pure TypeScript functions   |
|   Reference data   |   Local typed constant mappings   |
|   Backend   |   None   |
|   Database   |   None   |
|   Unit testing   |   Vitest   |
|   Browser testing   |   Playwright   |
|   Hosting   |   Vercel   |
|   Version control   |   GitHub   |
|   AI tools   |   ChatGPT Plus + Claude Code   |

**Our next step should be Phase 1: Domain Research and Product Requirements — not coding.**

We should finalize the complete CIN and LLPIN validation specification, document the business rules, establish acceptance criteria and prepare the first carefully structured Claude Code prompt. That way, every engineering decision that follows has a clear justification.

* * *

**You:**

Updated frontend QA documentation

* * *

**ChatGPT:**

I've prepared the updated `frontend-qa.md`, aligned with your FileSure assessment, approved lavender design specification and latest validation-engine remediation.

Download frontend-qa.md

Place it inside your repository:

```
docs/
├── assessment.md
├── PRD.md
├── approved-amendments.md
├── architecture.md
├── research.md
├── validation-specification.md
├── test-plan.md
├── frontend-qa.md          # New
└── release-checklist.md
```

## **What's included**

|   Section   |   Coverage   |
| --- | --- |
|   Existing verification evidence   |   Reported 154 passing tests and resolved defects   |
|   Test fixtures   |   Mixed identifiers, historical records, malformed inputs and Unicode   |
|   Functional QA   |   22 acceptance checks   |
|   Responsive QA   |   Desktop, tablet, mobile and 200% zoom   |
|   Accessibility   |   Keyboard navigation, contrast, screen readers and focus   |
|   Privacy and security   |   Network requests, browser storage and unsafe input   |
|   Performance   |   10,000 valid and malformed identifiers   |
|   Defect reporting   |   Severity, reproduction steps and regression evidence   |
|   Execution record   |   Actual test results and evidence   |
|   Release gate   |   Final deployment and submission checklist   |

## **Next prompt for Codex**

Add the downloaded file to `docs/` and send this prompt:

Act as a senior frontend QA engineer conducting the final release verification of the CIN & LLPIN Checker.

Read `docs/frontend-qa.md`, the original assessment, approved amendments and existing implementation.

Execute the frontend QA checks against the actual production build.

Prioritize:

* Functional correctness.
* Accurate result and diagnostic presentation.
* Desktop and mobile responsiveness.
* Accessibility and keyboard navigation.
* Large-batch browser performance.
* Runtime privacy and security.
* Empty input, filtering, pagination and reset behaviour.

Use Playwright or available browser tooling wherever possible.

Capture desktop and mobile screenshots. Record actual test results, performance measurements, browser environment and reproducible defects in `docs/frontend-qa.md`.

Replace pending verification entries only with observed results. Never fabricate passing tests or screenshots.

Fix confirmed frontend defects with minimal changes. Preserve the existing validation engine unless a reproducible domain defect is established.

Re-run the complete automated test suite, strict TypeScript check and production build after corrections.

Finish with a release-readiness report containing passed checks, failed checks, unresolved limitations and a GO/NO-GO recommendation for deployment.

Do not introduce new product features, commit, push or deploy.

**Important:** The documentation retains the previously reported domain test results but marks unverified browser checks as pending. Codex must execute those checks before recording them as passed.

This should be your final QA phase before GitHub publication, Vercel deployment and video recording.

frontend-qa.md