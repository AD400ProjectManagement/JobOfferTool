# Project Charter — Joffer (by CareerPath Solutions)

## Version History

| Version | Date | Author(s) / Comment |
| :--- | :--- | :--- |
| **v.9 (Current)** | 2026-12-11 | Amber Renfroe — Aligned Charter with Company pays relocation checkbox, Unlimited PTO toggle, unsaved row Delete action, required Company Name validation, $1 minimum annual salary, and `⭐ Tied For Top Candidate ⭐` badge |
| **v.8** | 2026-12-07 | Amber Renfroe — Final closure alignment with built MVP (`index.html`, `css/style.css`, `js/comparison.js`, `docs/projectcharter.md`, `docs/prd.md`, `docs/sdd.md`) |
| **v.7** | 2026-12-05 | Amber Renfroe — Migrated from Confluence to `/docs/projectcharter.md` |
| **v.6** | 2026-10-11 | Alexandra Cole |
| **v.5** | 2026-10-11 | Amber Renfroe, Melkam Worku |
| **v.4** | 2026-10-09 | Patience Kalanga |
| **v.3** | 2026-10-09 | Amber Renfroe |
| **v.2** | 2026-10-08 | Alexandra Cole |
| **v.1** | 2026-10-07 | Alexandra Cole |

---

## Project Resources & Metadata

| Field | Details |
| :--- | :--- |
| **Project Name** | **Joffer** (by CareerPath Solutions) — *formerly The Job Offer Evaluation Tool (DBA: JobAffair)* |
| **Sponsor** | North Seattle College (AD 400 — Project Management) |
| **Jira Epic** | [AD-36](https://greenteamad400.atlassian.net/browse/AD-36) *(migrated from KAN-27)* |
| **GitHub Repository** | [AD400ProjectManagement/JobOfferTool](https://github.com/AD400ProjectManagement/JobOfferTool) |
| **Live Application** | [https://ad400projectmanagement.github.io/JobOfferTool/](https://ad400projectmanagement.github.io/JobOfferTool/) |
| **Status** | Complete — Sprint 2 Closure |
| **Project Manager** | Amber Renfroe |
| **Project Team** | **The Green Team:** Alexandra Cole, Patience Kalanga, Amber Renfroe, Melkam Worku |

---

## Project Description

**Joffer** (by CareerPath Solutions) is a 100% client-side web application that helps job seekers evaluate and compare multiple job offers side by side. Users manually enter offer details—including company name, job title, work mode (`Remote`, `Hybrid`, `On-site`), relocation status (`No` / `Yes`) and whether the company pays relocation, paid time off (PTO days or Unlimited PTO), annual salary (`$1` minimum), health benefits score (`1–10`), retirement plan, and employer match (%)—and customize preference weights (`1–10`) across Salary, Work Mode, Benefits, and Vacation/PTO. Joffer calculates a normalized weighted composite score out of `10`, highlights the top recommendation (or tied top offers), and persists saved offers locally in the browser via `localStorage`.

---

## Business Case

Comparing competing job offers involves weighing trade-offs across compensation, benefits, time off, work location flexibility, and relocation coverage—factors that are difficult to evaluate objectively on paper or in an unstructured spreadsheet. **Joffer** provides job seekers with a fast, zero-account, privacy-first decision tool that turns personal priorities into a clear, side-by-side weighted comparison so candidates can make confident, well-informed career decisions.

---

## Project Goals

1. Enable job seekers to compare two or more job offers side by side in a clear, accessible interface.
2. Empower users to weight Salary, Work Mode, Benefits, and Vacation/PTO (`1–10`) alongside a selectable Preferred Work Mode based on their individual lifestyle and career priorities.
3. Account for real-world take-home trade-offs, including relocation requirements and whether relocation is company-covered or self-funded.
4. Deliver a fast, zero-setup browser experience with local persistence (`localStorage`) and full Light/Dark mode parity.

---

## Architecture & Technical Stack

Joffer is built as a lightweight, zero-dependency, **100% client-side** web application deployed via GitHub Pages:

* **Markup & Assets:** Semantic HTML5 (`index.html`, `<template>` for dynamic offer rows, accessible ARIA landmarks, radio groups, and live regions) and theme-matched SVG brand/favicon assets (`images/`)
* **Styling:** Modular CSS3 (`css/style.css`) using CSS custom properties (`:root` design tokens), CSS Grid/Subgrid, Flexbox, responsive breakpoints, and full Light/Dark theme parity
* **Client Logic:** Vanilla ES6 JavaScript (`js/comparison.js`) handling dynamic row creation/deletion, conditional relocation coverage toggling, Unlimited PTO toggling, inline validation, normalized weighted scoring (`0–10` scale), and dynamic comparison report rendering
* **Persistence:** Browser `localStorage` for saving offer rows (`savedOffers`) and user theme preferences (`theme`) locally without server storage

---

## Scope

### In Scope (Built MVP & Sprint 2 Deliverables)
* **Dynamic Offer Entry (2+ Offers):** Two default offer rows (`Job Offer 1`, `Job Offer 2`) plus dynamic `+ Add Another Offer` and `Delete` controls (shown whenever a row has entered or toggled input, before or after saving) with automatic row renumbering and inline `✓ Saved` / `⭐ Highest Salary` badges.
* **Compensation, Benefits & Relocation Fields:** Company, Job Title, Work Mode (`Remote`, `Hybrid`, `On-site`), segmented `Relocation Required?` (`No` / `Yes`) radio toggle revealing `Relocation Coverage` (`Company pays relocation`), Paid Time Off (Days) with an `Unlimited PTO` option, Annual Salary (`$1` minimum), Health Benefits Score (`1–10`), Retirement Plan, and Employer Match (%).
* **Customizable Preference Criteria (`1–10` Sliders):** Preferred Work Mode selector (`Remote`, `Hybrid`, `On-site`) and `1–10` range sliders for Salary, Work Mode, Benefits, and Vacation/PTO weights.
* **Side-by-Side Comparison Report:** Weighted composite scoring (`0.0–10.0`), automatic top recommendation highlight card (`⭐ Top Recommendation ⭐`), and tied-score handling (`⭐ Tied For Top Candidate ⭐`).
* **Browser Persistence & Theme Parity:** `localStorage` persistence for saved offers and Light/Dark mode toggle with theme-matched SVG branding and WCAG-compliant accessibility.

### Out of Scope
* Backend servers, databases, or cloud sync
* User accounts, authentication, or logins
* Print or PDF export functionality
* Separate bonus, equity/RSU, or career-growth scoring inputs
* Automated scraping or importing of external job listings
* Native iOS/Android mobile applications

---

## Stakeholders

1. **Job Seekers (End Users):** Primary users seeking a straightforward, private way to compare competing job offers.
2. **The Green Team (Development & PM Team):** Alexandra Cole, Patience Kalanga, Amber Renfroe, and Melkam Worku.
3. **Sponsor / Instructor:** Ixius Procopios (North Seattle College, AD 400).

---

## High-Level Requirements

1. Users can manually enter, edit, save, and delete or clear details for two or more job offers.
2. Users can adjust criteria weights (`1–10`) and preferred work mode to tailor the evaluation to their priorities.
3. The application validates required inputs inline (including required Company Name and `$1` minimum annual salary on any active row) and normalizes numeric/text inputs so incomplete optional fields do not break score calculations.
4. Comparison results are displayed clearly enough for a first-time user to interpret immediately, in both Light and Dark modes.

---

## Deliverables

1. **Interactive Offer Entry & Management UI:** Responsive stacked offer rows with inline validation, conditional relocation coverage checkbox, Unlimited PTO toggle, status badges, and dynamic add/remove row support.
2. **Weighted Evaluation Engine & Comparison Report:** Side-by-side comparison cards displaying normalized weighted scores (`out of 10`), metric breakdowns, and clear winner/tie indicators.
3. **Rebranded & Accessible Production Application:** Live GitHub Pages deployment branded as **Joffer (by CareerPath Solutions)** with Light/Dark theme parity, accessible keyboard/screen-reader support, and repository documentation (`docs/projectcharter.md`, `docs/prd.md`, `docs/sdd.md`, and `readme.md`).

---

## Budget / Effort

* **Financial Budget:** $0.00 (hosted on GitHub Pages using open web standards and zero paid third-party services).
* **Team Effort:** Effort is measured in sprint story points and weekly team contributions across all four members of The Green Team, with each member contributing across development, peer PR reviews (minimum two PR reviews per teammate), standups, and documentation throughout the 12-week quarter.

---

## Assumptions & Constraints

### Assumptions
1. Users enter accurate job offer details manually based on their offer letters.
2. Users compare at least two job offers to generate a meaningful side-by-side evaluation.
3. Joffer provides structured decision support through weighted scoring, while the final career choice remains with the user.
4. Users access the application in a modern web browser with JavaScript and `localStorage` enabled.

### Constraints
1. **Zero-Backend Architecture:** All data processing and storage remain strictly client-side in browser `localStorage` (subject to user browser storage clearing).
2. **Usability & Accessibility:** Comparison outputs and form controls must be intuitive for first-time users and meet WCAG accessibility standards across desktop and mobile viewports.
3. **Academic Timeline:** All Sprint 2 features, code reviews, documentation, and final deliverables are completed within the 12-week quarter ending December 13, 2026.

---

## Project Milestones & 12-Week Schedule

| Timeline | Phase / Sprint | Key Milestones & Activities |
| :--- | :--- | :--- |
| **Week 1** | Initiation | Define project goals, problem statement, and initial requirements. |
| **Week 2** | Discovery | Research competing comparison tools, define target personas, and draft initial Project Charter. |
| **Week 3** | Design | Design wireframes, UI layout, color tokens, and user workflows. |
| **Weeks 4–5** | Foundation | Set up GitHub repository, Jira board, core HTML/CSS structure, and initial input form. |
| **Weeks 6–8** | **Sprint 1** | Build core MVP offer comparison engine, initial scoring logic, `localStorage` persistence, and Sprint 1 stakeholder review. |
| **Weeks 9–11** | **Sprint 2** *(Ends Dec 13, 2026)* | Rebrand to **Joffer (by CareerPath Solutions)**; implement dynamic offer rows, conditional relocation coverage, Unlimited PTO, `1–10` weight sliders, Light/Dark theme parity, accessibility and contrast fixes, peer PR reviews, and `docs/` migration. |
| **Week 12** | Wrap-Up & Delivery | Final QA verification, Sprint 2 review/retrospective, presentation, and final course submission. |

---

## Risks & Mitigation Strategies

| Risk | Level | Response / Mitigation |
| :--- | :--- | :--- |
| **Schedule Compression in Sprint 2** *(Dec 13, 2026 deadline)* | Medium | Break work into small, single-responsibility Jira tickets with clear acceptance criteria, enforce peer PR reviews (`>= 2` reviews per member), and hold regular standups to unblock PRs early. |
| **Client-Side `localStorage` Data Loss or State Bugs** | Medium | Validate and normalize all stored JSON payloads on read (`getSavedOffers()`), guard against missing/`NaN` inputs, and clearly communicate that offers are saved locally in the active browser. |
| **Cross-Browser UI & Theme Regressions** | Low | Test Light/Dark mode parity, SVG logo rendering, conditional fields, and responsive grid breakpoints across Chrome and mobile viewports prior to merging PRs. |
| **Scope Creep Beyond Client-Side MVP** | Low | Enforce strict Out of Scope boundaries (no backend, user accounts, bonus/growth fields, or PDF/print export) and defer post-MVP ideas to future backlog items. |

---

## Related Content

- [Product Requirements Document (PRD)](prd.md)
- [Software Design Document (SDD)](sdd.md)