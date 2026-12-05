# Joffer – Job Offer Evaluation Tool

*by CareerPath Solutions*

**Live site:** https://ad400projectmanagement.github.io/JobOfferTool/

A robust, lightweight client-side web application designed to help job seekers enter, manage, score, and compare multiple competing employment offers in a compact horizontal-row layout using weighted preference criteria (salary, work mode, benefits, PTO, and relocation costs). Built with modern vanilla web technologies and responsive design principles.

## Authors & Contributors

This project was collaboratively designed and developed by:

- Alexandra Cole
- Melkam Worku
- Patience Kalanga
- Amber Renfroe

## Key Features

- **Single-Source-of-Truth Offer Rows:** Enter, edit, and delete offers directly in stacked horizontal rows (`Job Offer 1`, `Job Offer 2`, and dynamically added `Job Offer 3+` rows) with automatic renumbering and `localStorage` persistence.
- **In-Place Row Status Badges:** Displays a green `✓ Saved` badge on offers saved in `localStorage` and a `⭐ Highest Salary` badge on all offer rows matching the highest valid annual salary.
- **Conditional Relocation Net Pay:** Selecting **Yes** on the **Relocation?** dropdown reveals the **Net Pay After Relocation ($)** input for that row (and hides/clears it when switched back to **No**), including both fields in the evaluation report.
- **Relative & Preference-Driven Scoring Engine:** Dynamically score and compare job offers using a selectable **Preferred Work Mode** (`Remote`, `Hybrid`, `On-site`), custom priority weights (`1–10`) for Salary, Work Mode, Benefits, and Vacation/PTO scaled relative to the offers being evaluated, and `⭐ Tied — Both Strong Options ⭐` handling when top weighted scores tie.
- **Inline Form Validation & Fallbacks:** Clear error messages highlight missing or out-of-range required fields before saving or evaluating, and missing optional values format cleanly in the report.
- **Responsive Layout Shell:** CSS Grid and Flexbox architecture that adapts from a compact 5-column horizontal row grid on desktop to 3-column tablet grids (`<= 900px`) and single-column stacking on mobile (`<= 768px`).
- **Zero Framework Bloat:** Developed entirely with clean HTML5, modern CSS3, and vanilla JavaScript for maximum speed and compatibility.
- **Dark / Light Theme Toggle:** Switch between light and dark mode with automatic system preference detection and `localStorage` persistence.

## Documentation

- [Project Charter](docs/project-charter.md)
- [Product Requirements Document (PRD)](docs/prd.md)

## Project Structure

```text
├── index.html                # Main application UI shell and dynamic offer row template
├── css/
│   └── style.css             # Theme tokens, compact row grid, badges, and responsive styles
├── js/
│   └── comparison.js         # Storage sync, dynamic rows, relocation toggle, validation, and scoring
└── docs/
    ├── project-charter.md    # Project charter
    └── prd.md                # Product requirements document
```

## Getting Started & Installation

1. Clone or download the project repository to your local machine.
2. Ensure your directory structure matches the layout above.
3. Open `index.html` in any modern web browser (Chrome, Firefox, Safari, Edge) to run the application locally. No build steps, package managers, or backend servers are required!

You can also use the live site: https://ad400projectmanagement.github.io/JobOfferTool/

## Usage Guide

1. **Enter Offer Details:** Fill out the details for your competing job offers in the stacked horizontal offer rows (`Company`, `Job Title`, `Salary ($)`, `Work Mode`, `PTO Days`, `Health (1-10)`, `Retirement`, and `Match`). Click **+ Add Another Offer** if you have more than two, or **Delete** to clear a base row or remove a dynamic row.
2. **Set Relocation Details:** Keep **Relocation?** set to **No**, or select **Yes** to reveal and enter **Net Pay After Relocation ($)** for that offer.
3. **Save Offers:** Click **Save Offers** to store your offers in `localStorage`. Any fields that need fixing will show an inline error message, saved rows will display `✓ Saved`, and the highest-paid offer row(s) will display `⭐ Highest Salary`.
4. **Set Work Mode & Weights:** Choose your **Preferred Work Mode** (`Remote`, `Hybrid`, or `On-site`) and use the sliders under **Preference Criteria (Weights 1 - 10)** to set your priority weights (`1–10`) for salary, work mode, benefits, and vacation/PTO.
5. **Evaluate:** Click **Evaluate Offers** to generate the **Comparison Report** with weighted scores out of `10` (scored relative to the offers being compared), full offer metrics, and a `⭐ Top Recommendation ⭐` (or `⭐ Tied — Both Strong Options ⭐` if top scores tie).