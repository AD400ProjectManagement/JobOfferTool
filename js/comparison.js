// Job Offer Evaluation Tool client logic

// Saved Offers Storage

// Retrieve saved offers array from localStorage safely
function getSavedOffers() {
    try {
        const offers = JSON.parse(
            localStorage.getItem("savedOffers") || "[]"
        );

        return Array.isArray(offers) ? offers : [];
    } catch (error) {
        console.error("Could not read saved offers:", error);
        return [];
    }
}

// Persist saved offers array to localStorage safely
function setSavedOffers(offers) {
    try {
        localStorage.setItem("savedOffers", JSON.stringify(offers));
        return true;
    } catch (error) {
        console.error("Could not save offers:", error);
        return false;
    }
}

// Formatting & Input Normalization Helpers

// Escape HTML special characters before interpolating into markup
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => {
        const characters = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return characters[character];
    });
}

// Format currency values with optional zero or negative amounts
function formatSalaryCurrency(amount, { allowNonPositive = false } = {}) {
    if (amount === "" || amount === null || amount === undefined) {
        return "Not provided";
    }

    const number = Number(amount);

    if (!Number.isFinite(number)) {
        return "Not provided";
    }

    if (!allowNonPositive && number <= 0) {
        return "Not provided";
    }

    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 0
    }).format(number);
}

// Format PTO day counts for display
function formatPtoDays(days) {
    if (days === "" || days === null || days === undefined) {
        return "Not provided";
    }

    return `${days} days`;
}

// Trim text or fall back when empty
function formatTextFallback(value) {
    return value && String(value).trim()
        ? String(value).trim()
        : "Not provided";
}

// Format health benefits score out of 10
function formatHealthBenefits(rating) {
    if (rating === "" || rating === null || rating === undefined) {
        return "Not provided";
    }

    const trimmed = String(rating).trim();

    if (!trimmed || trimmed.toUpperCase() === "N/A") {
        return "Not provided";
    }

    return `${trimmed} / 10`;
}

// Normalize numeric input strings and treat blank or N/A entries as empty
function normalizeNumberInputValue(value) {
    if (value === null || value === undefined) {
        return "";
    }

    const trimmed = String(value).trim();

    if (!trimmed || trimmed.toUpperCase() === "N/A") {
        return "";
    }

    return trimmed;
}

// Relocation Radio Helpers (segmented "No" / "Yes" pills)

// Read selected relocation option from an offer card
function getRelocationValue(card) {
    const checked = card
        ? card.querySelector(".input-relocation:checked")
        : null;

    return checked ? checked.value : "No";
}

// Set relocation radio selection on an offer card
function setRelocationValue(card, value) {
    if (!card) return;

    const target = value === "Yes" ? "Yes" : "No";

    card.querySelectorAll(".input-relocation").forEach(radio => {
        radio.checked = radio.value === target;
    });
}

// Relocation Field Visibility Toggle

// Show or hide relocation net pay input and clear value when hidden
function toggleRelocationNetPay(card) {
    if (!card) return;

    const netPayCell = card.querySelector(".netpay-cell");
    const netPayInput = card.querySelector(".input-netpay");

    if (!netPayCell) return;

    const isRelocating = getRelocationValue(card) === "Yes";
    netPayCell.hidden = !isRelocating;

    if (!isRelocating && netPayInput) {
        netPayInput.value = "";
    }
}

// Save Status Banner

// Update status banner text and tone attribute
function setSaveStatus(message, tone = "info") {
    const status = document.getElementById("saveStatus");

    if (!status) return;

    status.textContent = message;
    status.dataset.tone = message ? tone : "";
}

// Offer Extraction & Aggregation

// Extract normalized offer values from a fixed or dynamic offer card
function getOfferFromCard(card) {
    const isFixedOffer =
        card.id === "offer1" || card.id === "offer2";

    const getValue = (fixedId, dynamicClass) => {
        const field = isFixedOffer
            ? document.getElementById(fixedId)
            : card.querySelector(dynamicClass);

        return field ? field.value.trim() : "";
    };

    const offerId = card.dataset.offerId || card.id;
    const number = card.id === "offer1" ? "1" : "2";
    const relocation = getRelocationValue(card);

    return {
        id: offerId,
        companyName: getValue(
            `companyName${number}`,
            ".input-company"
        ),
        jobTitle: getValue(
            `jobTitle${number}`,
            ".input-title"
        ),
        salary: normalizeNumberInputValue(
            getValue(
                `salary${number}`,
                ".input-salary"
            )
        ),
        relocation,
        netPay: relocation === "Yes"
            ? normalizeNumberInputValue(
                getValue(
                    `netPayAfterRelocation${number}`,
                    ".input-netpay"
                )
            )
            : "",
        workMode: getValue(
            `workMode${number}`,
            ".input-workmode"
        ),
        vacationDays: normalizeNumberInputValue(
            getValue(
                `vacationDays${number}`,
                ".input-vacation"
            )
        ),
        healthBenefits: normalizeNumberInputValue(
            getValue(
                `healthBenefits${number}`,
                ".input-benefits"
            )
        ),
        retirementPlan: getValue(
            `retirementPlan${number}`,
            ".input-retirement"
        ),
        employerMatch: getValue(
            `employerMatch${number}`,
            ".input-match"
        )
    };
}

// Collect all non-empty offer rows currently in the form
function getCurrentFormOffers() {
    const cards = document.querySelectorAll(
        ".offersContainer .offerCard"
    );

    return Array.from(cards)
        .map(getOfferFromCard)
        .filter(offer => offer.companyName.trim() !== "");
}

// Form Validation

// Validate a required or bounded field and update inline error state
function validateRequiredField(field) {
    const container = field.closest(".field-cell") || field.parentElement;
    const errorMessage = container
        ? container.querySelector(".field-error")
        : null;
    const label = container
        ? container.querySelector("label")
        : null;

    const fieldName = label
        ? label.textContent.trim().replace(/:$/, "")
        : "This field";

    let message = "";

    if (field.validity.valueMissing) {
        message = `${fieldName} is required.`;
    } else if (field.validity.rangeUnderflow) {
        message = `${fieldName} must be at least ${field.min}.`;
    } else if (field.validity.rangeOverflow) {
        message = `${fieldName} cannot be greater than ${field.max}.`;
    } else if (field.validity.badInput) {
        message = `Please enter a valid number for ${fieldName}.`;
    }

    if (message) {
        field.classList.add("field-invalid");
        field.setAttribute("aria-invalid", "true");

        if (errorMessage) {
            errorMessage.textContent = message;
        }

        return false;
    }

    field.classList.remove("field-invalid");
    field.removeAttribute("aria-invalid");

    if (errorMessage) {
        errorMessage.textContent = "";
    }

    return true;
}

// Validate required fields across all offer cards that have a company name
function validateFilledOffers() {
    const cards = document.querySelectorAll(
        ".offersContainer .offerCard"
    );

    let isValid = true;
    let hasOffer = false;

    cards.forEach(card => {
        const offer = getOfferFromCard(card);

        if (!offer.companyName) {
            return;
        }

        hasOffer = true;

        const requiredFields = card.querySelectorAll(
            "input[required], select[required]"
        );

        requiredFields.forEach(field => {
            if (!validateRequiredField(field)) {
                isValid = false;
            }
        });
    });

    if (!hasOffer) {
        return false;
    }

    return isValid;
}

// Populating & Resetting Offer Rows

// Populate inputs and relocation state on a card from a saved offer object
function fillOfferCard(card, offer) {
    const isFixed = card.id === "offer1" || card.id === "offer2";
    const number = card.id === "offer1" ? "1" : "2";

    const fields = [
        [`companyName${number}`, ".input-company", offer.companyName],
        [`jobTitle${number}`, ".input-title", offer.jobTitle],
        [`salary${number}`, ".input-salary", normalizeNumberInputValue(offer.salary)],
        [`netPayAfterRelocation${number}`, ".input-netpay", normalizeNumberInputValue(offer.netPay)],
        [`workMode${number}`, ".input-workmode", offer.workMode],
        [`vacationDays${number}`, ".input-vacation", normalizeNumberInputValue(offer.vacationDays)],
        [`healthBenefits${number}`, ".input-benefits", normalizeNumberInputValue(offer.healthBenefits)],
        [`retirementPlan${number}`, ".input-retirement", offer.retirementPlan],
        [`employerMatch${number}`, ".input-match", offer.employerMatch]
    ];

    fields.forEach(([fixedId, dynamicClass, value]) => {
        const field = isFixed
            ? document.getElementById(fixedId)
            : card.querySelector(dynamicClass);

        if (field) {
            field.value = value ?? "";
        }
    });

    setRelocationValue(card, offer.relocation);
    toggleRelocationNetPay(card);
}

// Reset inputs and validation errors on a fixed offer row
function clearFixedOfferCard(card) {
    card.querySelectorAll("input, select").forEach(field => {
        if (field.classList.contains("input-relocation")) {
            field.checked = field.value === "No";
        } else {
            field.value = "";
        }

        field.classList.remove("field-invalid");
        field.removeAttribute("aria-invalid");
    });

    card.querySelectorAll(".field-error").forEach(error => {
        error.textContent = "";
    });

    toggleRelocationNetPay(card);
}

// Restore saved offers into fixed and dynamic rows on startup
function loadSavedOffersIntoRows() {
    const savedOffers = getSavedOffers();

    ["offer1", "offer2"].forEach(id => {
        const offer = [...savedOffers]
            .reverse()
            .find(item => item.id === id);

        const card = document.getElementById(id);

        if (!card) return;

        if (offer) {
            fillOfferCard(card, offer);
        } else {
            toggleRelocationNetPay(card);
        }
    });

    const savedDynamicOffers = savedOffers.filter(offer =>
        /^dynamicOffer\d+$/.test(offer.id)
    );

    savedDynamicOffers.forEach(offer => {
        if (!document.getElementById(offer.id)) {
            createDynamicOfferCard(offer);
        }
    });

    renumberOfferCards();
    syncOfferRowBadges();
}

// Dynamic Offer Rows & Heading Sync

let dynamicOfferCount = 0;

// Generate the next unique dynamic offer ID above existing saved or DOM IDs
function getNextDynamicOfferId() {
    const savedOffers = getSavedOffers();

    const savedNumbers = savedOffers
        .map(offer => {
            const match = String(offer.id).match(/^dynamicOffer(\d+)$/);
            return match ? Number(match[1]) : 0;
        });

    const cardNumbers = Array.from(
        document.querySelectorAll(
            ".offersContainer .offerCard:not(#offer1):not(#offer2)"
        )
    ).map(card => {
        const match = String(card.dataset.offerId || card.id)
            .match(/^dynamicOffer(\d+)$/);

        return match ? Number(match[1]) : 0;
    });

    const highestNumber = Math.max(
        0,
        ...savedNumbers,
        ...cardNumbers,
        dynamicOfferCount
    );

    dynamicOfferCount = highestNumber + 1;

    return `dynamicOffer${dynamicOfferCount}`;
}

// Update visible offer titles and delete button aria-labels in DOM order
function renumberOfferCards() {
    const cards = document.querySelectorAll(
        ".offersContainer .offerCard"
    );

    cards.forEach((card, index) => {
        const titleEl = card.querySelector(".offerTitle, .cardHeader h3");

        if (titleEl) {
            titleEl.textContent = `Job Offer ${index + 1}`;
        }

        const deleteBtn = card.querySelector(".deleteRowBtn, .removeOfferBtn");

        if (deleteBtn) {
            deleteBtn.setAttribute("aria-label", `Delete Job Offer ${index + 1}`);
        }
    });
}

// Clone #offerTemplate into a new offer row with unique IDs and radio group names
function createDynamicOfferCard(offer = null) {
    const template = document.getElementById("offerTemplate");
    const container = document.querySelector(".offersContainer");

    if (!template || !container) return null;

    const card = template.content.firstElementChild.cloneNode(true);

    const offerId = offer
        ? offer.id
        : getNextDynamicOfferId();

    card.id = offerId;
    card.dataset.offerId = offerId;

    const fields = [
        [".input-company", ".label-company", "company"],
        [".input-title", ".label-title", "title"],
        [".input-salary", ".label-salary", "salary"],
        [".input-netpay", ".label-netpay", "netpay"],
        [".input-workmode", ".label-workmode", "workmode"],
        [".input-vacation", ".label-vacation", "vacation"],
        [".input-benefits", ".label-benefits", "benefits"],
        [".input-retirement", ".label-retirement", "retirement"],
        [".input-match", ".label-match", "match"]
    ];

    fields.forEach(([inputSelector, labelSelector, suffix]) => {
        const input = card.querySelector(inputSelector);
        const label = card.querySelector(labelSelector);

        if (!input || !label) return;

        const fieldId = `${offerId}-${suffix}`;

        input.id = fieldId;
        label.htmlFor = fieldId;
    });

    // Give each cloned card its own radio group so "Yes"/"No" stay independent
    const relocationLabel = card.querySelector(".label-relocation");
    const relocationGroup = card.querySelector(".radio-options");
    const relocationLabelId = `${offerId}-relocation-label`;

    if (relocationLabel) {
        relocationLabel.id = relocationLabelId;
    }

    if (relocationGroup) {
        relocationGroup.setAttribute("aria-labelledby", relocationLabelId);
    }

    card.querySelectorAll(".input-relocation").forEach(radio => {
        radio.name = `${offerId}-relocation`;
    });

    container.appendChild(card);
    renumberOfferCards();

    if (offer) {
        fillOfferCard(card, offer);
    } else {
        toggleRelocationNetPay(card);
    }

    syncOfferRowBadges();

    return card;
}

// Inline Saved, Highest-Salary & Delete Action Visibility

// Show delete buttons only on rows currently stored in localStorage
function syncDeleteButtons() {
    const savedIds = new Set(getSavedOffers().map(offer => offer.id));
    const cards = Array.from(
        document.querySelectorAll(".offersContainer .offerCard")
    );

    cards.forEach(card => {
        const offerId = card.dataset.offerId || card.id;
        const deleteBtn = card.querySelector(".deleteRowBtn, .removeOfferBtn");

        if (deleteBtn) {
            deleteBtn.style.display = savedIds.has(offerId)
                ? "inline-block"
                : "none";
        }
    });
}

// Sync saved badges, highest-salary badges, and delete button visibility
function syncOfferRowBadges() {
    const savedIds = new Set(getSavedOffers().map(offer => offer.id));
    const cards = Array.from(
        document.querySelectorAll(".offersContainer .offerCard")
    );

    const salariesByCard = cards.map(card => {
        const offer = getOfferFromCard(card);
        const num = Number(offer.salary);
        return {
            card,
            salary: Number.isFinite(num) && num > 0 ? num : 0
        };
    });

    const maxSalary = Math.max(
        0,
        ...salariesByCard.map(item => item.salary)
    );

    salariesByCard.forEach(({ card, salary }) => {
        const offerId = card.dataset.offerId || card.id;
        const savedBadge = card.querySelector(".badge-saved");
        const highestBadge = card.querySelector(".badge-highest-salary");

        if (savedBadge) {
            savedBadge.style.display = savedIds.has(offerId)
                ? "inline-block"
                : "none";
        }

        if (highestBadge) {
            highestBadge.style.display =
                maxSalary > 0 && salary === maxSalary
                    ? "inline-block"
                    : "none";
        }
    });

    syncDeleteButtons();
}

// Save & Delete Row Actions

// Remove a saved offer from storage and clear fixed or remove dynamic card
function deleteOfferRow(offerId, card) {
    const nextCard = card
        ? card.nextElementSibling || card.previousElementSibling
        : null;
    const addButton = document.getElementById("addOfferBtn");

    const updatedOffers = getSavedOffers().filter(
        offer => offer.id !== offerId
    );

    setSavedOffers(updatedOffers);

    if (card) {
        if (offerId === "offer1" || offerId === "offer2") {
            clearFixedOfferCard(card);
        } else {
            card.remove();
            renumberOfferCards();

            const focusTarget =
                nextCard?.querySelector(".removeOfferBtn, .deleteRowBtn") ||
                addButton;
            focusTarget?.focus();
        }
    }

    syncOfferRowBadges();

    const status = document.getElementById("saveStatus");

    if (status) {
        setSaveStatus("Offer removed.", "info");
    }
}

// Validate filled offer rows and persist them into localStorage
function saveCurrentOffers() {
    const status = document.getElementById("saveStatus");

    if (!validateFilledOffers()) {
        if (status) {
            setSaveStatus("Please enter an offer and fix the highlighted fields.", "error");
        }
        return;
    }

    const currentOffers = getCurrentFormOffers();

    if (currentOffers.length === 0) {
        if (status) {
            setSaveStatus("Please enter at least one job offer.", "error");
        }
        return;
    }

    const offersById = new Map();

    getSavedOffers().forEach(offer => {
        offersById.set(offer.id, offer);
    });

    currentOffers.forEach(offer => {
        offersById.set(offer.id, offer);
    });

    const updatedOffers = Array.from(offersById.values());

    if (!setSavedOffers(updatedOffers)) {
        if (status) {
            setSaveStatus("Your offers could not be saved.", "error");
        }
        return;
    }

    if (status) {
        setSaveStatus("Offers saved successfully!", "success");
    }

    syncOfferRowBadges();
}

// Weighted Scoring & Evaluation Report (relative to highest value in current offers)

// Score work mode match against the user's preferred work mode
function getWorkModeScore(offerWorkMode, preferredWorkMode) {
    if (!offerWorkMode) {
        return 5;
    }

    if (offerWorkMode === preferredWorkMode) {
        return 10;
    }

    if (offerWorkMode === "Hybrid" || preferredWorkMode === "Hybrid") {
        return 7;
    }

    return 4;
}

// Normalize metrics relative to active offers and calculate 0-10 weighted scores
function runOfferEvaluation({ shouldScroll = false } = {}) {
    const offers = getCurrentFormOffers();
    const status = document.getElementById("saveStatus");

    if (offers.length === 0) {
        if (status) {
            setSaveStatus("Please enter at least one job offer to evaluate.", "error");
        }
        return;
    }

    const preferredWorkMode =
        document.getElementById("preferredWorkMode")?.value || "Remote";

    const weights = {
        salary: Number(document.getElementById("salaryWeight")?.value) || 0,
        workMode: Number(document.getElementById("workModeWeight")?.value) || 0,
        benefits: Number(document.getElementById("benefitsWeight")?.value) || 0,
        vacation: Number(document.getElementById("vacationWeight")?.value) || 0
    };

    const totalWeight =
        weights.salary +
        weights.workMode +
        weights.benefits +
        weights.vacation;

    const parsed = offers.map(offer => {
        const rawSalary = Number(offer.salary);
        const baseSalary = Number.isFinite(rawSalary) && rawSalary > 0 ? rawSalary : 0;

        const rawNetPay = Number(offer.netPay);
        const hasNetPay =
            offer.relocation === "Yes" &&
            offer.netPay !== "" &&
            Number.isFinite(rawNetPay);
        const effectivePay = hasNetPay ? rawNetPay : baseSalary;

        const rawVacation = Number(offer.vacationDays);
        const vacation = Number.isFinite(rawVacation) && rawVacation >= 0 ? rawVacation : 0;

        const rawHealth = Number(offer.healthBenefits);
        const health = Number.isFinite(rawHealth) && rawHealth > 0 ? rawHealth : 5;

        const workModeScore = getWorkModeScore(offer.workMode, preferredWorkMode);

        const match = String(offer.employerMatch || "")
            .match(/(\d+(\.\d+)?)/);

        const matchValue = match ? Number(match[1]) : 0;

        const retirementScore =
            Math.min(matchValue * 2, 10) ||
            (offer.retirementPlan ? 7 : 4);

        const rawBenefits = (health + retirementScore) / 2;

        return {
            offer,
            effectivePay,
            vacation,
            workModeScore,
            rawBenefits
        };
    });

    const minPay = Math.min(0, ...parsed.map(item => item.effectivePay));
    const maxPay = Math.max(...parsed.map(item => item.effectivePay));
    const paySpan = maxPay - minPay;

    const maxVacation = Math.max(...parsed.map(item => item.vacation));
    const maxBenefits = Math.max(...parsed.map(item => item.rawBenefits));

    const evaluatedOffers = parsed.map(item => {
        const salaryScore = paySpan > 0
            ? ((item.effectivePay - minPay) / paySpan) * 10
            : (item.effectivePay > 0 ? 10 : 0);
        const vacationScore = maxVacation > 0 ? (item.vacation / maxVacation) * 10 : 10;
        const benefitsScore = maxBenefits > 0 ? (item.rawBenefits / maxBenefits) * 10 : 0;

        const weightedTotal =
            salaryScore * weights.salary +
            item.workModeScore * weights.workMode +
            benefitsScore * weights.benefits +
            vacationScore * weights.vacation;

        const score = totalWeight > 0
            ? Number((weightedTotal / totalWeight).toFixed(1))
            : 0;

        return {
            ...item.offer,
            calculatedScore: Number.isFinite(score) ? score : 0
        };
    });

    renderEvaluationReport(evaluatedOffers, shouldScroll);
}

// Render comparison report cards, top/tie badges, and offer breakdown
function renderEvaluationReport(offers, shouldScroll = false) {
    const report = document.getElementById("comparisonReport");
    const table = document.getElementById("tableContainer");

    if (!report || !table) return;

    const highestScore = Math.max(
        ...offers.map(offer => offer.calculatedScore)
    );

    const topOffers = offers.filter(
        offer => offer.calculatedScore === highestScore
    );
    const isTie = topOffers.length > 1;

    report.style.display = "block";

    table.innerHTML = `
        <p class="report-subtitle">
            ${isTie
            ? `Tied at ${highestScore} / 10 — both are strong options depending on your priorities.`
            : "Evaluated using your selected preference weights."}
        </p>

        <div class="report-grid">
            ${offers.map(offer => {
                const isTop = offer.calculatedScore === highestScore;
                const badgeText = isTie
                    ? "⭐ Tied — Both Strong Options ⭐"
                    : "⭐ Top Recommendation ⭐";
                const ariaLabel = isTie
                    ? 'aria-label="Tied top job offer"'
                    : 'aria-label="Top ranking job offer"';

                return `
                    <div class="report-card ${isTop ? "winning-card" : ""}"
                         ${isTop ? ariaLabel : ""}>

                        <div class="card-badge-wrapper">
                            ${isTop
                        ? `<span class="winner-badge ${isTie ? "tied-badge" : ""}">${badgeText}</span>`
                        : ""}
                        </div>

                        <div class="report-score-header">
                            <span>${escapeHTML(formatTextFallback(offer.companyName))}</span>
                            <span class="score-badge">
                                ${offer.calculatedScore} / 10
                            </span>
                        </div>

                        <div class="report-metric-row">
                            <span class="report-metric-label">Job Title:</span>
                            <span>${escapeHTML(formatTextFallback(offer.jobTitle))}</span>
                        </div>

                        <div class="report-metric-row">
                            <span class="report-metric-label">Work Mode:</span>
                            <span>${escapeHTML(formatTextFallback(offer.workMode))}</span>
                        </div>

                        <div class="report-metric-row">
                            <span class="report-metric-label">Annual Salary:</span>
                            <span>${formatSalaryCurrency(offer.salary)}</span>
                        </div>

                        <div class="report-metric-row">
                            <span class="report-metric-label">Relocation:</span>
                            <span>${escapeHTML(offer.relocation || "No")}</span>
                        </div>

                        <div class="report-metric-row">
                            <span class="report-metric-label">Net Pay After Relocation:</span>
                            <span>${offer.relocation === "Yes"
                        ? formatSalaryCurrency(offer.netPay, { allowNonPositive: true })
                        : "Not provided"}</span>
                        </div>

                        <div class="report-metric-row">
                            <span class="report-metric-label">PTO Days:</span>
                            <span>${formatPtoDays(offer.vacationDays)}</span>
                        </div>

                        <div class="report-metric-row">
                            <span class="report-metric-label">Health Benefits:</span>
                            <span>${escapeHTML(formatHealthBenefits(offer.healthBenefits))}</span>
                        </div>

                        <div class="report-metric-row">
                            <span class="report-metric-label">Retirement Plan:</span>
                            <span>${escapeHTML(formatTextFallback(offer.retirementPlan))}</span>
                        </div>

                        <div class="report-metric-row">
                            <span class="report-metric-label">Employer Match:</span>
                            <span>${escapeHTML(formatTextFallback(offer.employerMatch))}</span>
                        </div>
                    </div>
                `;
            }).join("")}
        </div>
    `;

    // Scroll only on explicit Evaluate clicks so slider changes do not jump the viewport
    if (shouldScroll) {
        report.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }
}

// Theme & Weight Slider Controls

// Initialize light/dark theme toggle from saved preference or system setting
function initThemeToggle() {
    const button = document.getElementById("themeToggleBtn");

    if (!button) return;

    const savedTheme = localStorage.getItem("theme");

    const prefersDark =
        window.matchMedia &&
        window.matchMedia("(prefers-color-scheme: dark)").matches;

    const startDark =
        savedTheme === "dark" ||
        (!savedTheme && prefersDark);

    // Sync button label and aria-pressed state with current theme class
    function updateThemeButton() {
        const isDark = document.body.classList.contains("dark-mode");

        button.textContent = isDark
            ? "☀️ Light Mode"
            : "🌙 Dark Mode";

        button.setAttribute("aria-pressed", String(isDark));
    }

    document.body.classList.toggle("dark-mode", startDark);

    updateThemeButton();

    button.addEventListener("click", () => {
        document.body.classList.toggle("dark-mode");

        const isDark =
            document.body.classList.contains("dark-mode");

        localStorage.setItem(
            "theme",
            isDark ? "dark" : "light"
        );

        updateThemeButton();
    });
}

// Sync 1-10 weight slider readouts live as values change
function initWeightSliders() {
    const sliderIds = [
        "salaryWeight",
        "workModeWeight",
        "benefitsWeight",
        "vacationWeight"
    ];

    sliderIds.forEach(id => {
        const slider = document.getElementById(id);
        const display = document.getElementById(`${id}Value`);

        if (!slider || !display) return;

        // Reflect current slider value in its adjacent readout element
        function updateDisplay() {
            display.textContent = `${slider.value} / 10`;
        }

        updateDisplay();

        slider.addEventListener("input", updateDisplay);
    });
}

// Initialization & Event Listeners

// Wire form controls, dynamic rows, validation, and evaluation once DOM is ready
document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("evaluationForm");
    const saveButton = document.getElementById("saveOfferBtn");
    const addButton = document.getElementById("addOfferBtn");
    const offersContainer = document.querySelector(".offersContainer");
    const saveStatus = document.getElementById("saveStatus");

    if (form) {
        form.noValidate = true;
    }

    initWeightSliders();
    initThemeToggle();
    loadSavedOffersIntoRows();

    if (addButton) {
        addButton.addEventListener("click", () => {
            const card = createDynamicOfferCard();

            if (!card) return;

            card.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        });
    }

    if (offersContainer) {
        offersContainer.addEventListener("click", event => {
            const removeBtn = event.target.closest(".removeOfferBtn, .deleteRowBtn");

            if (!removeBtn) return;

            const card = removeBtn.closest(".offerCard");

            if (!card) return;

            const offerId = card.dataset.offerId || card.id;
            deleteOfferRow(offerId, card);
        });
    }

    if (saveButton) {
        saveButton.addEventListener("click", () => {
            saveCurrentOffers();
        });
    }

    if (form) {
        form.addEventListener("submit", event => {
            event.preventDefault();

            const currentOffers = getCurrentFormOffers();

            if (
                currentOffers.length > 0 &&
                !validateFilledOffers()
            ) {
                if (saveStatus) {
                    setSaveStatus("Please fix the highlighted fields before evaluating.", "error");
                }

                return;
            }

            runOfferEvaluation({ shouldScroll: true });
        });

        form.addEventListener("input", event => {
            const field = event.target;

            if (
                field.matches(
                    "input[required], select[required]"
                )
            ) {
                validateRequiredField(field);
            }

            syncOfferRowBadges();
        });

        form.addEventListener("change", event => {
            const field = event.target;

            if (field.classList.contains("input-relocation")) {
                toggleRelocationNetPay(field.closest(".offerCard"));
            }

            if (
                field.matches(
                    "input[required], select[required]"
                )
            ) {
                validateRequiredField(field);
            }

            syncOfferRowBadges();
        });
    }
});