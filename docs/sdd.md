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
| **v.8 (Current)** | 2026-12-11 | Amber Renfroe — Aligned SDD and DS specification with Company pays relocation checkbox, Unlimited PTO toggle, unsaved row Delete action, required Company Name validation, $1 minimum annual salary, and `⭐ Tied For Top Candidate ⭐` badge |
| **v.7** | 2026-12-07 | Amber Renfroe — Reconciled SDD and DS (Data Evaluation) specification with Sprint 2 MVP (`index.html`, `css/style.css`, `js/comparison.js`) |
| **v.6** | 2026-10-18 | Alexandra Cole — Earlier Confluence SDD draft |

---

## 1. Product Overview

Joffer is a 100% client-side web application built with semantic HTML5, modular CSS3, and vanilla ES6 JavaScript. It allows job seekers to manually enter, save, score, and compare two or more competing job offers side by side based on personal priority weights (`1–10`) for Salary, Work Mode, Benefits, and Vacation/PTO, plus a selectable **Preferred Work Mode** (`Remote`, `Hybrid`, `On-site`), conditional **Relocation Coverage** (`Company pays relocation`), and **Unlimited PTO**.

All processing and persistence happen locally in the user's browser via `localStorage` with no backend server, user accounts, or external APIs.

---

## 2. Definitions, Acronyms & Abbreviations

- **Client-Side:** Execution and storage occurring directly in the user's web browser without a backend server.
- **Composite Score:** Weighted score on a `0.0–10.0` scale computed from normalized offer attributes and user-selected `1–10` criterion weights.
- **DS (Data Evaluation):** The data normalization, relative scaling, and weighted scoring rules that turn raw offer inputs into `0.0–10.0` scores and comparison report cards.
- **localStorage:** Browser Web Storage API used to persist saved offers (`savedOffers`) and theme preference (`theme`) across sessions.
- **PTO:** Paid Time Off measured in days or marked as Unlimited PTO.
- **Vanilla JavaScript:** Standard ES6+ JavaScript without external frontend frameworks.
- **WCAG 2.2 AA:** Web Content Accessibility Guidelines Level AA standards for contrast, keyboard focus, and screen-reader support.

---

## 3. System Architecture & Components

### File & Folder Layout

- `index.html` — Page shell, form controls, `1–10` weight sliders, `<template id="offerTemplate">`, and live status/report containers.
- `css/style.css` — `:root` and `body.dark-mode` design tokens, 5-column desktop / 3-column tablet / 1-column mobile grids, CSS subgrid row alignment, `:focus-visible` outlines, and `@media (prefers-reduced-motion: reduce)`.
- `js/comparison.js` — `localStorage` read/write helpers, dynamic offer row creation/renumbering/deletion, conditional relocation coverage and Unlimited PTO toggling, inline validation, relative scoring engine (`runOfferEvaluation()`), and report rendering (`renderEvaluationReport()`).
- `images/` — Theme-matched SVG logos (`JOET-career-light.svg`, `JOET-career-dark.svg`) and favicon assets (`JOET-Icon-Light.svg`, `JOET-Icon-Dark.svg`).
- `docs/` — Repository documentation (`projectcharter.md`, `prd.md`, `sdd.md`).

### Core Modules & Workflows

1. **Offer Row Management (`#offer1`, `#offer2`, `#offerTemplate`):**
   - Renders two initial offer rows and clones `#offerTemplate` when **+ Add Another Offer** is clicked.
   - Renumbers visible offer titles (`Job Offer 1`, `Job Offer 2`, ...) and updates `aria-label` attributes on delete buttons.
   - Toggles `.reloc-cover-cell` visibility when **Relocation Required?** switches between `No` and `Yes`, unchecking **Company pays relocation** when switched back to `No`.
   - Disables and clears the numeric PTO days input when **Unlimited PTO** is checked.
2. **Persistence & Badges (`getSavedOffers`, `setSavedOffers`, `syncOfferRowBadges`, `syncDeleteButtons`):**
   - Saves offers keyed by `id` (`offer1`, `offer2`, `dynamicOfferN`) in `localStorage` under `savedOffers`.
   - Displays `✓ Saved` on offers present in `savedOffers`, and displays `Delete` whenever any input or toggle on a row has content (`hasAnyOfferInput(card)`), clearing fixed rows (`offer1`/`offer2`) or removing dynamic rows and restoring focus.
   - Highlights all rows matching the highest valid annual salary (`>= $1`) with `⭐ Highest Salary`.
3. **Inline Validation (`validateRequiredField`, `validateFilledOffers`):**
   - Validates every active offer row (`hasAnyOfferInput(card)`) for required fields (`Company`, `Job Title`, `Work Mode`, `Paid Time Off (Days)` when not Unlimited PTO, `Annual Salary ($)`, and `Health Benefits (1-10)`) and numeric `min`/`max` bounds (`$1` minimum salary, `0` minimum PTO days, `1–10` health benefits), updating `.field-error` (`aria-live="polite"`) and `aria-invalid`.
4. **Theme Toggle (`initThemeToggle`):**
   - Respects `localStorage.getItem("theme")` first, falling back to `prefers-color-scheme: dark`, toggles `body.dark-mode`, updates `aria-pressed`, and swaps light/dark SVG brand assets.

---

## 4. DS: Data Evaluation & Scoring Specification

### Input Normalization

- **Base Salary:** Must be at least `$1` (`min="1"`); parsed as a finite number `>= 1` (`"Not provided"` if `< 1` or missing).
- **Relocation Coverage Adjustment (`RELOCATION_COVERAGE_ADJUSTMENT = 2500`):** When `relocation === "Yes"`, `effectivePay` adds `$2,500` if `relocationCovered` is checked (`baseSalary + 2500`) or subtracts `$2,500` if unchecked (`baseSalary - 2500`). Effective pay can only drop below zero when relocation is required and not company-covered. Report display shows `Yes (Covered)`, `Yes (Not company-covered)`, or `No`.
- **PTO Days:** If `unlimitedPto` is checked, `vacationScore` evaluates directly to `10` (`"Unlimited"` in the report); otherwise parsed as a finite number `>= 0` (defaults to `0`).
- **Health Benefits Score:** Finite number `> 0` (defaults to `5` if omitted/invalid during scoring; displayed as `<value> / 10`).
- **Retirement & Employer Match:** Extracts first numeric percentage from `employerMatch` (`Math.min(matchValue * 2, 10)`), or falls back to `7` if `retirementPlan` is provided and `4` otherwise. Combined with health score as `rawBenefits = (health + retirementScore) / 2`.
- **Work Mode Score:** `10` for exact match with `preferredWorkMode`, `7` if either offer mode or preferred mode is `"Hybrid"`, and `4` otherwise (`5` if work mode is blank).

### Relative Scaling & Composite Score (`0.0–10.0`)

Scores are normalized **relative to the offers currently being evaluated** (no hardcoded `$500,000` salary cap or `30-day` PTO cap):

- `minPay = Math.min(0, ...effectivePays)` and `maxPay = Math.max(...effectivePays)`, with `paySpan = maxPay - minPay`.
  - `salaryScore = paySpan > 0 ? ((effectivePay - minPay) / paySpan) * 10 : (effectivePay > 0 ? 10 : 0)`
- `vacationScore = item.unlimitedPto ? 10 : (maxVacation > 0 ? (vacation / maxVacation) * 10 : 10)`
- `benefitsScore = maxBenefits > 0 ? (rawBenefits / maxBenefits) * 10 : 0`
- Using the four `1–10` sliders (`#salaryWeight`, `#workModeWeight`, `#benefitsWeight`, `#vacationWeight`):
  - `weightedTotal = salaryScore * wSalary + workModeScore * wWorkMode + benefitsScore * wBenefits + vacationScore * wVacation`
  - `calculatedScore = totalWeight > 0 ? Number((weightedTotal / totalWeight).toFixed(1)) : 0`

### Winner & Tie Handling

- Identifies `highestScore = Math.max(...calculatedScores)`.
- If multiple offers share `highestScore`, marks them with `⭐ Tied For Top Candidate ⭐`; otherwise marks the top offer with `⭐ Top Recommendation ⭐`.

---

## 5. Functional & Non-Functional Requirements

### Functional Requirements
- **FR-1 (Multi-Offer Entry & Management):** Users can enter, add (`+ Add Another Offer`), save (`localStorage`), and delete/clear offers across fixed and dynamic rows whenever a row has user input.
- **FR-2 (Conditional Relocation Coverage & Unlimited PTO):** Users can toggle relocation `No`/`Yes` to mark whether the company pays relocation (`+$2,500` / `-$2,500` adjustment, negative allowed only when relocation is required and uncovered) and toggle Unlimited PTO.
- **FR-3 (Preference Weighting & Ranking):** Users can set `Preferred Work Mode` and adjust `1–10` weights for Salary, Work Mode, Benefits, and Vacation/PTO to compute ranked scores (`0.0–10.0`) and highlight top or tied offers.
- **FR-4 (Inline Validation & Persistence):** Users receive inline field errors on invalid/missing required inputs (including required Company Name and `$1` minimum salary on active rows) and can restore saved offers and theme choice across reloads.

### Non-Functional Requirements
- **NFR-1 (Performance & Responsiveness):** Runs client-side with zero backend latency, layout shift protection, and GPU-composited transitions / `@media (prefers-reduced-motion: reduce)` support.
- **NFR-2 (Accessibility):** Provides semantic landmarks, label associations, `aria-live` announcements, `aria-pressed` state, accessible Esc-dismissible tooltips, `:focus-visible` outlines, and WCAG 2.2 AA contrast in Light and Dark modes.
- **NFR-3 (Privacy & Storage Safety):** Keeps all user offer data in browser `localStorage` and safely handles malformed JSON or missing/non-numeric values without crashing.