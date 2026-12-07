# Software Design Document (SDD) — Joffer

*by CareerPath Solutions*

**Live site:** https://ad400projectmanagement.github.io/JobOfferTool/  
**Repository:** https://github.com/AD400ProjectManagement/JobOfferTool

## Document Control & Change History

| Field | Details |
| :--- | :--- |
| **Project Name** | **Joffer** (by CareerPath Solutions) |
| **Target Release** | Sprint 2 – December 13, 2026 |
| **Jira Epic** | [AD-36 – Documentation](https://greenteamad400.atlassian.net/browse/AD-36) *(migrated from KAN-27 / KAN-32)* |
| **Related Docs** | [Project Charter](projectcharter.md), [Product Requirements Document (PRD)](prd.md) |
| **Project Manager** | Amber Renfroe |
| **Team (Green Team)** | Alexandra Cole, Patience Kalanga, Amber Renfroe, Melkam Worku |

| Version | Date | Author(s) / Comment |
| :--- | :--- | :--- |
| **v.7 (Current)** | 2026-12-07 | Amber Renfroe — Reconciled SDD and DS (Data Evaluation) specification with Sprint 2 MVP (`index.html`, `css/style.css`, `js/comparison.js`) |
| **v.6** | 2026-10-18 | Alexandra Cole — Earlier Confluence SDD draft |

---

## 1. Product Overview

Joffer is a 100% client-side web application built with semantic HTML5, modular CSS3, and vanilla ES6 JavaScript. It allows job seekers to manually enter, save, score, and compare two or more competing job offers side by side based on personal priority weights (`1–10`) for Salary, Work Mode, Benefits, and Vacation/PTO, plus a selectable **Preferred Work Mode** (`Remote`, `Hybrid`, `On-site`) and conditional **Net Pay After Relocation ($)**.

All processing and persistence happen locally in the user's browser via `localStorage` with no backend server, user accounts, or external APIs.

---

## 2. Definitions, Acronyms & Abbreviations

- **Client-Side:** Execution and storage occurring directly in the user's web browser without a backend server.
- **Composite Score:** Weighted score on a `0.0–10.0` scale computed from normalized offer attributes and user-selected `1–10` criterion weights.
- **DS (Data Evaluation):** The data normalization, relative scaling, and weighted scoring rules that turn raw offer inputs into `0.0–10.0` scores and comparison report cards.
- **localStorage:** Browser Web Storage API used to persist saved offers (`savedOffers`) and theme preference (`theme`) across sessions.
- **PTO:** Paid Time Off measured in days.
- **Vanilla JavaScript:** Standard ES6+ JavaScript without external frontend frameworks.
- **WCAG 2.2 AA:** Web Content Accessibility Guidelines Level AA standards for contrast, keyboard focus, and screen-reader support.

---

## 3. System Architecture & Components

### File & Folder Layout

- `index.html` — Page shell, form controls, `1–10` weight sliders, `<template id="offerTemplate">`, and live status/report containers.
- `css/style.css` — `:root` and `body.dark-mode` design tokens, 5-column desktop / 3-column tablet / 1-column mobile grids, `:focus-visible` outlines, and `@media (prefers-reduced-motion: reduce)`.
- `js/comparison.js` — `localStorage` read/write helpers, dynamic offer row creation/renumbering/deletion, conditional relocation net pay toggling, inline validation, relative scoring engine (`runOfferEvaluation()`), and report rendering (`renderEvaluationReport()`).
- `images/` — Theme-matched SVG logos (`JOET-career-light.svg`, `JOET-career-dark.svg`) and favicon assets (`JOET-Icon-Light.svg`, `JOET-Icon-Dark.svg`).
- `docs/` — Repository documentation (`projectcharter.md`, `prd.md`, `sdd.md`).

### Core Modules & Workflows

1. **Offer Row Management (`#offer1`, `#offer2`, `#offerTemplate`):**
   - Renders two initial offer rows and clones `#offerTemplate` when **+ Add Another Offer** is clicked.
   - Renumbers visible offer titles (`Job Offer 1`, `Job Offer 2`, ...) and updates `aria-label` attributes on delete buttons.
   - Toggles `.netpay-cell` visibility when **Relocation Required?** switches between `No` and `Yes`, clearing the net pay value when switched back to `No`.
2. **Persistence & Badges (`getSavedOffers`, `setSavedOffers`, `syncOfferRowBadges`):**
   - Saves offers keyed by `id` (`offer1`, `offer2`, `dynamicOfferN`) in `localStorage` under `savedOffers`.
   - Displays `✓ Saved` and `Delete` only for offers present in `savedOffers` (clearing fixed rows `offer1`/`offer2` on delete, or removing dynamic rows and restoring focus).
   - Highlights all rows matching the highest valid positive base salary with `⭐ Highest Salary`.
3. **Inline Validation (`validateRequiredField`, `validateFilledOffers`):**
   - Validates filled offer rows (any row with a non-empty company name) for required fields (`Company`, `Job Title`, `Work Mode`, `Paid Time Off (Days)`, `Annual Salary ($)`, `Health Benefits Score (1-10)`) and numeric `min`/`max` bounds, updating `.field-error` (`aria-live="polite"`) and `aria-invalid`.
4. **Theme Toggle (`initThemeToggle`):**
   - Respects `localStorage.getItem("theme")` first, falling back to `prefers-color-scheme: dark`, toggles `body.dark-mode`, updates `aria-pressed`, and swaps light/dark SVG brand assets.

---

## 4. DS: Data Evaluation & Scoring Specification

### Input Normalization

- **Base Salary:** Parsed as a finite number `> 0`; invalid or `<= 0` defaults to `0` for calculation (`"Not provided"` in formatted salary display).
- **Relocation Net Pay:** When `relocation === "Yes"` and `netPay !== ""` with a finite number, `effectivePay` uses `rawNetPay` (supporting positive, `$0`, and negative net pay after relocation). Otherwise `effectivePay` falls back to `baseSalary`. Report display for **Net Pay After Relocation** allows `$0` and negative currency formatting (`allowNonPositive: true`) when relocation is `Yes`.
- **PTO Days:** Finite number `>= 0` (defaults to `0`).
- **Health Benefits Score:** Finite number `> 0` (defaults to `5` if omitted/invalid during scoring; displayed as `<value> / 10`).
- **Retirement & Employer Match:** Extracts first numeric percentage from `employerMatch` (`Math.min(matchValue * 2, 10)`), or falls back to `7` if `retirementPlan` is provided and `4` otherwise. Combined with health score as `rawBenefits = (health + retirementScore) / 2`.
- **Work Mode Score:** `10` for exact match with `preferredWorkMode`, `7` if either offer mode or preferred mode is `"Hybrid"`, and `4` otherwise (`5` if work mode is blank).

### Relative Scaling & Composite Score (`0.0–10.0`)

Scores are normalized **relative to the offers currently being evaluated** (no hardcoded `$500,000` salary cap or `30-day` PTO cap):

- `minPay = Math.min(0, ...effectivePays)` and `maxPay = Math.max(...effectivePays)`, with `paySpan = maxPay - minPay`.
  - `salaryScore = paySpan > 0 ? ((effectivePay - minPay) / paySpan) * 10 : (effectivePay > 0 ? 10 : 0)`
- `vacationScore = maxVacation > 0 ? (vacation / maxVacation) * 10 : 10`
- `benefitsScore = maxBenefits > 0 ? (rawBenefits / maxBenefits) * 10 : 0`
- Using the four `1–10` sliders (`#salaryWeight`, `#workModeWeight`, `#benefitsWeight`, `#vacationWeight`):
  - `weightedTotal = salaryScore * wSalary + workModeScore * wWorkMode + benefitsScore * wBenefits + vacationScore * wVacation`
  - `calculatedScore = totalWeight > 0 ? Number((weightedTotal / totalWeight).toFixed(1)) : 0`

### Winner & Tie Handling

- Identifies `highestScore = Math.max(...calculatedScores)`.
- If multiple offers share `highestScore`, marks them with `⭐ Tied — Both Strong Options ⭐`; otherwise marks the top offer with `⭐ Top Recommendation ⭐`.

---

## 5. Functional & Non-Functional Requirements

### Functional Requirements
- **FR-1 (Multi-Offer Entry & Management):** Users can enter, add (`+ Add Another Offer`), save (`localStorage`), and delete offers across fixed and dynamic rows.
- **FR-2 (Conditional Relocation Net Pay):** Users can toggle relocation `No`/`Yes` and enter net pay after relocation (including zero or negative values) for scoring and report display.
- **FR-3 (Preference Weighting & Ranking):** Users can set `Preferred Work Mode` and adjust `1–10` weights for Salary, Work Mode, Benefits, and Vacation/PTO to compute ranked scores (`0.0–10.0`) and highlight top or tied offers.
- **FR-4 (Inline Validation & Persistence):** Users receive inline field errors on invalid/missing required inputs and can restore saved offers and theme choice across reloads.

### Non-Functional Requirements
- **NFR-1 (Performance & Responsiveness):** Runs client-side with zero backend latency, layout shift protection, and GPU-composited transitions / `@media (prefers-reduced-motion: reduce)` support.
- **NFR-2 (Accessibility):** Provides semantic landmarks, label associations, `aria-live` announcements, `aria-pressed` state, `:focus-visible` outlines, and WCAG 2.2 AA contrast in Light and Dark modes.
- **NFR-3 (Privacy & Storage Safety):** Keeps all user offer data in browser `localStorage` and safely handles malformed JSON or missing/non-numeric values without crashing.