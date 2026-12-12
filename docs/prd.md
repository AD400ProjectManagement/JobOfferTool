# Joffer — Product Requirement Document

**Live site:** https://ad400projectmanagement.github.io/JobOfferTool/
**Repository:** https://github.com/AD400ProjectManagement/JobOfferTool

## Change History

| Version | Date | Comment |
| --- | --- | --- |
| v.1 | 10/7/2026 | Alexandra Cole |
| v.2 | 10/8/2026 | Alexandra Cole |
| v.3 | 10/9/2026 | Amber Renfroe, Melkam Worku |
| v.4 | 10/10/2026 | Alexandra Cole |
| v.5 | 10/11/2026 | Patience Kalanga |
| v.6 | 12/4/2026 | Patience Kalanga – Migrated to Markdown, rebranded to Joffer, updated for Sprint 2 (AD-38) |
| v.7 | 12/7/2026 | Amber Renfroe – Aligned PRD features, personas, and scoring details strictly with built MVP |
| v.8 | 12/7/2026 | Amber Renfroe – Updated folder references (`css/`, `js/`, `images/`, `docs/`), relocation scoring, and links to `projectcharter.md` and `sdd.md` |
| v.9 | 12/11/2026 | Amber Renfroe – Aligned PRD with Company pays relocation checkbox, Unlimited PTO toggle, unsaved row Delete action, required Company Name validation, $1 minimum annual salary, `Yes (Covered)` report label, and `⭐ Tied For Top Candidate ⭐` badge |

## Document Details

| Field | Value |
| --- | --- |
| Target Release | Sprint 2 – December 13, 2026 |
| Epic | [AD-36 – Documentation](https://greenteamad400.atlassian.net/browse/AD-36) |
| Document Status | Complete |
| Document Owner | Alexandra Cole |
| Designer | Melkam Worku |
| Tech Lead | Amber Renfroe |
| Technical Writer | Patience Kalanga |
| QA | Alexandra Cole |

## Objective

Create a client-side job offer evaluation and comparison tool based on user-selected priorities (`1–10` weights) and offer metrics that blends seamlessly with other CareerPath Solutions features.

## Success Metrics

| Goal | Metric |
| --- | --- |
| Improve Career Indecisiveness | At least 30% reduction on self-reported indecisiveness on exit survey |
| Decrease Time Compiling Offers | At least 30% reduction on time spent comparing job offers that meet the user's criteria and priorities |
| User Completion | At least 70% of users fully compare two offers at least once |

## Assumptions

- **Melkam Worku:** Users have two or more job offers to compare and need a clear, structured interface to weigh trade-offs side by side.
- **Patience Kalanga:** Users already know the details of their job offers—such as company name, job title, annual salary, work mode, PTO days (or Unlimited PTO), health benefits rating, retirement plan, employer match, and whether relocation is required and company-covered—and enter them manually.
- Joffer runs entirely in the browser (client-side HTML5, CSS3, and vanilla ES6 JavaScript across `index.html`, `css/style.css`, and `js/comparison.js`). No user account, backend service, or internal API is required.

## Competitive Analysis

Are there any other companies solving this problem? What are their strengths or weaknesses that we could capitalize on?

- **Melkam Worku – Indeed:** Indeed helps people find jobs and learn about companies. Its strength is having many job listings. Weakness is that users have to compare competing job offers manually outside the platform. Joffer focuses directly on side-by-side weighted offer evaluation.
- **Amber Renfroe – Glassdoor:** Strength: large amount of company reviews and salary estimates. Weakness: does not provide a personalized, multi-offer weighted comparison calculator.
- **Patience Kalanga – Levels.fyi:** Levels.fyi helps people compare compensation benchmarks at tech companies. Weakness: it does not let users enter their own competing offers across non-tech and tech roles and weight salary, work mode, benefits, PTO, and relocation coverage side by side.

## Personas

- **Melkam Worku – Work-Life Balance Seeker:** Compares work mode (`Remote`, `Hybrid`, `On-site`), paid time off (PTO days or Unlimited PTO), and benefits alongside pay to choose a role that fits personal and lifestyle priorities.
- **Amber Renfroe – Relocating Professional:** Weighs annual salary against relocation requirements and whether the company pays for relocation alongside work mode and benefits.
- **Patience Kalanga – Recent Graduate:** Evaluates initial career offers by weighing starting annual salary against health benefits, retirement plan/employer match, PTO days, and work mode.

## User Scenarios

- **Melkam Worku:** A candidate wants a role that supports work-life balance. They enter two offers into Joffer, set **Preferred Work Mode** to `Remote`, raise the weights on **Work Mode** and **Vacation/PTO**, and run **Evaluate Offers** to see which package aligns best with their lifestyle.
- **Amber Renfroe:** Sam has 3 job offers: one fully remote, one hybrid, and one on-site requiring relocation. Sam clicks **+ Add Another Offer**, toggles **Relocation Required?** to **Yes** on the third offer to mark whether **Company pays relocation**, and compares all three offers side by side.
- **Patience Kalanga:** Maria just graduated and has two offers—one with higher base pay and another with a stronger health benefits score, employer retirement match, and more PTO days. She enters both offers, adjusts her `1–10` priority sliders, and reviews the weighted scores (`out of 10`) in the Comparison Report.

## Requirements

### Core MVP Features

| Requirement | User Story | Importance | Jira Issue | Notes |
| --- | --- | --- | --- | --- |
| Work Mode & Lifestyle Comparison | As a job seeker, I want to compare work mode (`Remote`, `Hybrid`, `On-site`) and PTO (`Paid Time Off (Days)` or `Unlimited PTO`) across offers against my preferred work mode so that I can choose a job that fits my lifestyle. | HIGH | AD-1 | Melkam Worku. Evaluates work mode match (`10` exact match, `7` hybrid overlap, `4` mismatch) and relative PTO days (`10` for Unlimited PTO). |
| Healthcare & Retirement Benefits Evaluation | As a job seeker, I need to compare health benefits (`1–10` rating), retirement plans, and employer match percentages to ensure I pick strong overall coverage. | HIGH | AD-1 | Amber Renfroe. Combines health benefits rating with parsed employer match / retirement plan score. |
| Annual Salary & Compensation Comparison | As a job seeker, I want to compare annual salary (`$1` minimum) across offers with a `⭐ Highest Salary` indicator and normalized scoring so I can see how pay stacks up against non-salary perks. | HIGH | AD-1 | Patience Kalanga. Highlights top-paying row(s) inline and normalizes pay on a `0–10` scale. |

### Sprint 2 Features

| Requirement | User Story | Importance | Jira Issue | Notes |
| --- | --- | --- | --- | --- |
| Add, Save, and Delete Offers (`#addOfferBtn`, `#offerTemplate`) | As a job seeker with two or more offers, I want to add dynamic offer rows, save offers locally, and delete or clear any row with entered data so that I can manage all my options cleanly. | HIGH | AD-26 | Clones `#offerTemplate`, auto-renumbers rows, displays `✓ Saved` badges on stored rows, and shows `Delete` whenever a row has user-entered or toggled inputs. |
| Weighted Evaluation (`1–10` Sliders & Comparison Report) | As a job seeker, I want to rate how important Salary, Work Mode, Benefits, and Vacation/PTO are on a `1–10` scale so that the evaluation reflects my priorities. | HIGH | AD-30 | `runOfferEvaluation()` computes weighted composite scores (`0.0–10.0`) and highlights the top offer or `⭐ Tied For Top Candidate ⭐`. |
| Conditional Relocation Coverage | As a relocating professional, I want to toggle **Relocation Required?** (`No` / `Yes`) and check **Company pays relocation** when moving costs are covered so relocation impact is reflected in the comparison. | MEDIUM | AD-26 | Reveals `.reloc-cover-cell` when `Yes` is selected; applies `+$2,500` (`Yes (Covered)`) when covered or `-$2,500` (`Yes (Not company-covered)`) when self-funded (effective pay can only go negative when relocation is required and not company-covered). |
| Inline Validation (`.field-error`) | As a user, I want clear inline error messages when a required field is missing or out of range so that I can fix mistakes before saving or evaluating. | HIGH | AD-30 | Validates all active rows (requiring Company Name, Job Title, Work Mode, PTO unless Unlimited PTO is checked, Annual Salary `>= $1`, and Health Benefits `1–10`) with ARIA live error announcements. |
| Light/Dark Theme Parity | As a user, I want the app to remain readable and visually consistent in both Light and Dark mode. | MEDIUM | AD-31 | Theme toggle persists in `localStorage`, respects `prefers-color-scheme`, and swaps theme-matched SVG logos (`images/`). |
| Performance & Asset Optimization | As a user, I want the app to load quickly without layout shifts or non-composited animations. | MEDIUM | AD-27 | High-contrast accessible tokens (`css/style.css`) and GPU-composited transitions (`transform` / `opacity`). |
| WCAG Accessibility | As a user with keyboard or screen-reader needs, I want full label associations, live status announcements, and predictable focus management. | HIGH | AD-28 | Semantic landmarks, `aria-live` status/report regions, `aria-pressed` theme toggle, accessible tooltips, and focus restoration on row removal. |

## Open Questions

| # | Question | Answer | Date Answered |
| --- | --- | --- | --- |
| 1 | **Melkam Worku:** How are users going to enter their job offer information? | Users enter job offer details manually in stacked horizontal offer rows, including company, job title, work mode, relocation status/coverage, PTO days (or Unlimited PTO), annual salary (`$1` minimum), health benefits score (`1–10`), retirement plan, and employer match (%). | 10/09/2026 (updated 12/11/2026) |
| 2 | **Amber Renfroe:** How will data be stored? | Joffer saves offers and theme preferences in the user's browser using `localStorage` when **Save Offers** is clicked. No account creation or backend server is required. | 10/9/2026 (updated 12/4/2026) |
| 3 | **Patience Kalanga:** How will users see the results of the comparison? | Clicking **Evaluate Offers** renders side-by-side comparison cards showing each offer's weighted score (`out of 10`), all entered metrics, and a `⭐ Top Recommendation ⭐` (or `⭐ Tied For Top Candidate ⭐`) badge. | 10/11/2026 (updated 12/11/2026) |

## Out of Scope

- AI Chatbot
- Native iOS/Android mobile applications
- Dedicated backend servers or relational SQL databases
- User accounts and authentication (sign-in / registration)
- Separate bonus, equity/RSU, or career-growth scoring fields
- Print/PDF export of the comparison report

## Reference Materials

- CS simulated Project overview provided by instructor.
- CareerPath Solutions and its existing career services.

## Related Content

- [Project Charter](projectcharter.md)
- [Software Design Document (SDD)](sdd.md)