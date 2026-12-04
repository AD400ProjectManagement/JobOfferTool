# Joffer – Product Requirement Document

*by CareerPath Solutions*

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

## Document Details

| Field | Value |
| --- | --- |
| Target Release | Sprint 2 – December 13, 2026 |
| Epic | [AD-36 – Documentation](https://greenteamad400.atlassian.net/browse/AD-36) |
| Document Status | Complete |
| Document Owner | Alexandra Cole |
| Designer | Melkam Worku |
| Tech Lead | Amber Renfroe |
| Technical Writers | Patience Kalanga |
| QA | Alexandra Cole |

## Objective

Create a comparison tool for job offers based off of user selected priorities and criteria that blends seamlessly with other CareerPath Solutions features.

## Success Metrics

| Goal | Metric |
| --- | --- |
| Improve Career Indecisiveness | At least 30% reduction on self reported indecisiveness on exit survey |
| Decrease Time Compiling Offers | At least 30% reduction on time spent comparing job offers that meet the users criteria and priorities |
| User Completion | At least 70% of users fully compare two offers at least once |

## Assumptions

- **Melkam Worku:** Two or more job offers to compare. Users need a simple tool to help them compare job offers and make better career decisions.
- **Patience Kalanga:** Users already know the details of their job offers, such as salary, bonus, benefits, and work hours, and will enter them accurately.
- Joffer runs entirely in the browser (client-side HTML, CSS, and JavaScript). No user account, backend service, or internal API is required.

## Competitive Analysis

Are there any other companies solving this problem? What are their strengths or weaknesses that we could capitalize on?

- **Melkam Worku – Indeed:** Indeed helps people find jobs and learn about companies. Its strength is having many job listings. Weakness is that users may need to compare job offers themselves. Our tool can focus more on comparing job offers side by side.
- **Amber Renfroe – Glassdoor:** Strength: large amount of company reviews. Weakness: does not have a job offer comparison tool.
- **Patience Kalanga – Levels.fyi:** Levels.fyi helps people compare pay at tech companies, including salary, bonus, and stock. Strength: it has detailed and reliable pay data. Weakness: it does not let users enter their own offers and compare benefits, work hours, and lifestyle side by side. Our tool can focus on comparing the full offer in one simple view.

## Persona

Who are the target persona for this product, and which is the key persona?

- **Melkam Worku – Work-Life Balance Seeker:** People who want to compare work hours, remote work, vacation days, and benefits to find a job that fits their lifestyle.
- **Amber Renfroe – Relocating Professional:** Compares region-based salary, cost of living, and state tax along with traditional data like hours and benefits.
- **Patience Kalanga – Recent Graduate:** Someone with their first job offers who wants to compare starting salary, benefits, and growth opportunities to pick the best first job.

## User Scenarios

These are full stories about how various personas will use the product in context.

- **Melkam Worku:** A person wants a job that fits their lifestyle. They use the Job Offer Evaluation Tool to compare work hours, remote work options, vacation days, and benefits from two job offers. The tool helps them choose the job that best fits their personal and family needs.
- **Amber Renfroe:** Sam has 3 job offers. One that is fully remote, one that is hybrid, and one that is completely in office, but would require relocating. Using our tool, Sam can compare the offers and calculate which is the better deal for them.
- **Patience Kalanga:** Maria just graduated and has two job offers. One pays more but has fewer benefits, and the other pays less but offers better health insurance and flexible hours. She enters both offers into the tool and sees them side by side, which helps her choose the job that fits her needs.

## Requirements

### Core Features

| Requirement | User Story | Importance | Jira Issue | Notes |
| --- | --- | --- | --- | --- |
| Compares Work Hours | As a job seeker, I want to compare work hours for different job offers so that I can choose a job that best fits my lifestyle. | HIGH | AD-1 | Melkam Worku. The tool should clearly show the work hours for job offer. |
| Healthcare & Benefits Comparison Matrix | As a working parent, I need to compare medical, vision, and dental benefits to ensure I'm picking the best coverage for myself and my family. | HIGH | AD-1 | Amber Renfroe |
| Salary and Bonus Comparison | As a recent graduate, I want to compare the salary and bonus of each job offer, so that I can see which one pays me more overall. | HIGH | AD-1 | Patience Kalanga. The tool should show the base salary and bonus of each offer side by side, so it is easy to see the difference. |

### Sprint 2 Features

| Requirement | User Story | Importance | Jira Issue | Notes |
| --- | --- | --- | --- | --- |
| Add and Remove Offers (`#addOfferBtn`, `#offerTemplate`) | As a job seeker with more than two offers, I want to add and remove offer cards so that I can compare every offer I have. | HIGH | AD-26 | New cards are cloned from `#offerTemplate`, renumbered automatically, and keep unique IDs and labels. |
| Weighted Evaluation (1–10 sliders and offer evaluator) | As a job seeker, I want to rate how important salary, work mode, benefits, and vacation are on a 1–10 scale so that the evaluation reflects my priorities. | HIGH | AD-30 | Slider weights feed the offer evaluator (`runOfferEvaluation`), which scores each offer and highlights the top recommendation. |
| Relocation Net Pay | As a relocating professional, I want to enter my estimated net pay after relocation, including negative values, so that I can see the real value of an offer. | MEDIUM | AD-26 | Net Pay After Relocation ($) field accepts positive and negative numbers and is shown in the comparison report. |
| Inline Validation (`.field-error`) | As a user, I want clear inline messages when a required field is missing or invalid so that I can fix mistakes before saving or evaluating. | HIGH | AD-30 | Errors use the `.field-error` style and appear next to the field. |
| Light/Dark Theme Parity | As a user, I want the app to look good and stay readable in both Light and Dark mode. | MEDIUM | AD-31 | All form controls, badges, and reports are styled for both themes. |
| JS/CSS Optimization | As a user, I want the app to load quickly and respond smoothly. | MEDIUM | AD-27 | Remove unused CSS and duplicated JavaScript logic. |
| WCAG Accessibility | As a user with accessibility needs, I want to use the tool with a keyboard and a screen reader. | HIGH | AD-28 | Labels, ARIA live regions, ARIA state on the theme toggle, and focus management after deleting an offer. |

## Open Questions

| # | Question | Answer | Date Answered |
| --- | --- | --- | --- |
| 1 | **Melkam Worku:** How are users going to enter their job offer information? | Users are going to enter their job details manually, including salary, benefits, work flexibility and work hours. | 10/09/2026 |
| 2 | **Amber Renfroe:** How will data be stored? | Joffer automatically saves offers in the user's browser using `localStorage`. No account creation or sign-in is required. Saved offers stay on the same device and browser. | 10/9/2026 (updated 12/4/2026) |
| 3 | **Patience Kalanga:** How will users see the results of the comparison? | The tool will show the job offers side by side in one simple view, so users can easily see the differences in salary, bonus, benefits, and work hours. | 10/11/2026 |

## Out of Scope

- AI Chatbot
- Mobile Applications
- Dedicated relational SQL databases
- Auth0 and user accounts (sign-in, account creation)
- Print/PDF export of the comparison report (`#exportBtn`, removed)

## Reference Materials

- CS simulated Project overview provided by instructor.
- CareerPath Solutions and its existing career services.

## Related Content

- [Project Charter](project-charter.md)
- Software Design Document
