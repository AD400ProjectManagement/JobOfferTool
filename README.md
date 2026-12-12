# Joffer – Job Offer Evaluation Tool

*by CareerPath Solutions*

**Live site:** https://ad400projectmanagement.github.io/JobOfferTool/

A lightweight client-side web application designed to help job seekers enter, manage, score, and compare multiple competing employment offers in a compact horizontal-row layout using weighted preference criteria (salary, work mode, benefits, PTO, and relocation coverage). Built with semantic HTML5, CSS3, and vanilla ES6 JavaScript.

## Authors & Contributors

This project was collaboratively designed and developed by:

- Alexandra Cole
- Patience Kalanga
- Amber Renfroe
- Melkam Worku

## Key Features

- **Single-Source-of-Truth Offer Rows:** Enter, edit, save, and delete offers directly in stacked horizontal rows (`Job Offer 1`, `Job Offer 2`, and dynamically added `Job Offer 3+` rows) with automatic renumbering and `localStorage` persistence.
- **In-Place Row Status Badges & Controls:** Displays a green `✓ Saved` badge on offers stored in `localStorage`, a `Delete` button on any row with entered or toggled inputs (before or after saving), and a `⭐ Highest Salary` badge on all offer rows matching the highest valid annual salary (`$1` minimum).
- **Conditional Relocation Coverage:** Selecting **Yes** on the **Relocation Required?** radio toggle reveals the **Relocation Coverage** (`Company pays relocation`) checkbox for that row (and hides/clears it when switched back to **No**), applying a `+$2,500` adjustment when company-covered or `-$2,500` when self-funded (allowing effective pay to go negative only when relocation is required and not company-covered) and displaying `Yes (Covered)` or `Yes (Not company-covered)` in the evaluation report.
- **Unlimited PTO & Relative Preference Scoring:** Supports either numeric Paid Time Off days or an **Unlimited PTO** toggle alongside a selectable **Preferred Work Mode** (`Remote`, `Hybrid`, `On-site`) and custom priority weights (`1–10`) for Salary, Work Mode, Benefits, and Vacation/PTO, with `⭐ Tied For Top Candidate ⭐` handling when top weighted scores tie.
- **Inline Form Validation & Accessibility:** Clear error messages highlight missing required fields (including required Company Name on any active row) or out-of-range values (`$1` minimum annual salary) before saving or evaluating, paired with `:focus-visible` outlines, reduced-motion support, and `aria-live` announcements.
- **Responsive Layout Shell:** CSS Grid and Flexbox architecture that adapts from a compact 5-column horizontal row grid on desktop to 3-column tablet grids (`<= 900px`) and single-column stacking on mobile (`<= 768px`).
- **Zero Framework Bloat:** Developed entirely with clean HTML5, modern CSS3, and vanilla JavaScript for maximum speed and compatibility.
- **Dark / Light Theme Toggle:** Switch between light and dark mode with automatic system preference detection, theme-matched CareerPath Solutions SVG logos, and `localStorage` persistence.

## Documentation

- [Project Charter](docs/projectcharter.md)
- [Product Requirements Document (PRD)](docs/prd.md)
- [Software Design Document (SDD)](docs/sdd.md)

## Project Structure

    ├── index.html                  # Main UI shell and dynamic offer row template
    ├── readme.md                   # Project overview, structure, and usage guide
    ├── css/
    │   └── style.css               # Theme tokens, row grid, badges, and responsive styles
    ├── js/
    │   └── comparison.js           # Storage sync, dynamic rows, validation, and scoring
    ├── images/
    │   ├── JOET-career-light.svg   # Light-mode CareerPath Solutions lockup
    │   ├── JOET-career-dark.svg    # Dark-mode CareerPath Solutions lockup
    │   ├── JOET-Icon-Light.svg     # Light-mode favicon
    │   └── JOET-Icon-Dark.svg      # Dark-mode favicon
    └── docs/
        ├── projectcharter.md       # Project charter
        ├── prd.md                  # Product requirements document
        └── sdd.md                  # Software design document

## Getting Started & Installation

1. Clone or download the project repository to your local machine.
2. Ensure your files are in the project directory as shown above.
3. Open `index.html` in any modern web browser (Chrome, Firefox, Safari, Edge) to run the application locally. No build steps, package managers, or backend servers are required.

You can also use the live site: https://ad400projectmanagement.github.io/JobOfferTool/

## Usage Guide

1. **Enter Offer Details:** Fill out the details for your competing job offers in the stacked horizontal offer rows (`Company`, `Job Title`, `Work Mode`, `Paid Time Off (Days)` or `Unlimited PTO`, `Annual Salary ($)` with a `$1` minimum, `Health Benefits (1-10)`, `Retirement Plan`, and `Employer Match (%)`). Click **+ Add Another Offer** if you have more than two, or **Delete** on any row with entered data to clear a base row or remove a dynamic row.
2. **Set Relocation Details:** Keep **Relocation Required?** set to **No**, or select **Yes** on the radio toggle to reveal **Relocation Coverage** and check **Company pays relocation** if the employer covers moving costs.
3. **Save Offers:** Click **Save Offers** to store your offers in `localStorage`. Any active row missing required fields (such as `Company` or a valid `$1+` annual salary) will show an inline error message, saved rows will display `✓ Saved`, and the highest-paid offer row(s) will display `⭐ Highest Salary`.
4. **Set Work Mode & Weights:** Choose your **Preferred Work Mode** (`Remote`, `Hybrid`, or `On-site`) and use the sliders under **Preference Criteria (Weights 1 - 10)** to set your priority weights (`1–10`) for salary, work mode, benefits, and vacation/PTO.
5. **Evaluate:** Click **Evaluate Offers** to generate the **Comparison Report** with weighted scores out of `10` (scored relative to the offers being compared), full offer metrics, and a `⭐ Top Recommendation ⭐` (or `⭐ Tied For Top Candidate ⭐` if top scores tie).