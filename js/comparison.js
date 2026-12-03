/* =====================================================
   JOB OFFER EVALUATION TOOL
   Rewritten JavaScript
   ===================================================== */

/* -----------------------------
   SAVED OFFERS
----------------------------- */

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

function setSavedOffers(offers) {
    try {
        localStorage.setItem("savedOffers", JSON.stringify(offers));
        return true;
    } catch (error) {
        console.error("Could not save offers:", error);
        return false;
    }
}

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

function formatSalaryCurrency(amount) {
    const number = Number(amount);

    if (!Number.isFinite(number) || number <= 0) {
        return "Not provided";
    }

    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 0
    }).format(number);
}

function formatPtoDays(days) {
    if (days === "" || days === null || days === undefined) {
        return "Not provided";
    }

    return `${days} days`;
}

function formatTextFallback(value) {
    return value && String(value).trim()
        ? String(value)
        : "Not provided";
}

/* -----------------------------
   GET OFFER INFORMATION
----------------------------- */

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

    const relocationField = isFixedOffer
        ? card.querySelector(
            `input[name="relocation${number}"]:checked`
        )
        : card.querySelector(
            'input[type="radio"]:checked'
        );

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
        salary: getValue(
            `salary${number}`,
            ".input-salary"
        ),
        netPay: getValue(
            `netPayAfterRelocation${number}`,
            ".input-netpay"
        ),
        workMode: getValue(
            `workMode${number}`,
            ".input-workmode"
        ),
        relocation: relocationField
            ? relocationField.value
            : "No",
        vacationDays: getValue(
            `vacationDays${number}`,
            ".input-vacation"
        ),
        healthBenefits: getValue(
            `healthBenefits${number}`,
            ".input-benefits"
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

function getCurrentFormOffers() {
    const cards = document.querySelectorAll(
        ".offersContainer .offerCard"
    );

    return Array.from(cards)
        .map(getOfferFromCard)
        .filter(offer => offer.companyName.trim() !== "");
}

/*
   Saved offers are included even when their form cards
   have been removed from the page.

   Current form values replace saved values when the
   same offer is being edited.
*/

function gatherAllCurrentOffers() {
    const offersById = new Map();

    getSavedOffers().forEach(offer => {
        offersById.set(offer.id, offer);
    });

    getCurrentFormOffers().forEach(offer => {
        offersById.set(offer.id, offer);
    });

    return Array.from(offersById.values());
}

/* -----------------------------
   FORM VALIDATION
----------------------------- */

function validateRequiredField(field) {
    const errorMessage =
        field.parentElement.querySelector(".field-error");

    const label = field.parentElement.querySelector("label");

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
            'input[required]:not([type="radio"]), select[required]'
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

/* -----------------------------
   LOAD SAVED FIXED OFFERS
----------------------------- */

function fillOfferCard(card, offer) {
    const isFixed = card.id === "offer1" || card.id === "offer2";
    const number = card.id === "offer1" ? "1" : "2";

    const fields = [
        [`companyName${number}`, ".input-company", offer.companyName],
        [`jobTitle${number}`, ".input-title", offer.jobTitle],
        [`salary${number}`, ".input-salary", offer.salary],
        [`netPayAfterRelocation${number}`, ".input-netpay", offer.netPay],
        [`workMode${number}`, ".input-workmode", offer.workMode],
        [`vacationDays${number}`, ".input-vacation", offer.vacationDays],
        [`healthBenefits${number}`, ".input-benefits", offer.healthBenefits],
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

    const radioName = isFixed
        ? `relocation${number}`
        : null;

    const radios = isFixed
        ? card.querySelectorAll(`input[name="${radioName}"]`)
        : card.querySelectorAll('input[type="radio"]');

    radios.forEach(radio => {
        radio.checked = radio.value === (offer.relocation || "No");
    });
}

function loadSavedFixedOffers() {
    const savedOffers = getSavedOffers();

    ["offer1", "offer2"].forEach(id => {
        const offer = [...savedOffers]
            .reverse()
            .find(item => item.id === id);

        if (!offer) return;

        const card = document.getElementById(id);

        if (card) {
            fillOfferCard(card, offer);
        }
    });
}
/* -----------------------------
   DYNAMIC OFFER CARDS
----------------------------- */

let dynamicOfferCount = 0;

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

    const offerNumber = Number(
        offerId.replace("dynamicOffer", "")
    ) + 2;

    card.querySelector(".offerTitle").textContent =
        `Job Offer ${offerNumber}`;

    // Give every field a unique ID and matching label.
    const fields = [
        [".input-company", ".label-company", "company"],
        [".input-title", ".label-title", "title"],
        [".input-salary", ".label-salary", "salary"],
        [".input-netpay", ".label-netpay", "netpay"],
        [".input-workmode", ".label-workmode", "workmode"],
        [".input-vacation", ".label-vacation", "vacation"],
        [".input-benefits", ".label-benefits", "benefits"]
    ];

    fields.forEach(([inputSelector, labelSelector, suffix]) => {
        const input = card.querySelector(inputSelector);
        const label = card.querySelector(labelSelector);

        if (!input || !label) return;

        const fieldId = `${offerId}-${suffix}`;

        input.id = fieldId;
        label.htmlFor = fieldId;
    });
    // Give Retirement Plan and Employer Match unique label IDs too.
[".input-retirement", ".input-match"].forEach((selector, index) => {
    const input = card.querySelector(selector);
    const label = input.previousElementSibling;

    if (input && label && label.tagName === "LABEL") {
        const fieldId = `${offerId}-${index === 0 ? "retirement" : "match"}`;

        input.id = fieldId;
        label.htmlFor = fieldId;
    }
});

    // Give radio buttons unique names and IDs.
    const radioYes = card.querySelector(".radio-yes");
    const radioNo = card.querySelector(".radio-no");

    radioYes.name = `relocation-${offerId}`;
    radioNo.name = `relocation-${offerId}`;

    radioYes.id = `${offerId}-relocation-yes`;
    radioNo.id = `${offerId}-relocation-no`;

    card.querySelector(".label-radio-yes").htmlFor = radioYes.id;
    card.querySelector(".label-radio-no").htmlFor = radioNo.id;

    container.appendChild(card);

    if (offer) {
        fillOfferCard(card, offer);
    }

    return card;
}

/* -----------------------------
   SAVED OFFER CARDS
----------------------------- */

function renderSavedOffers() {
    const section = document.getElementById("savedOffersSection");
    const list = document.getElementById("savedOffersList");

    if (!section || !list) return;

    const offers = getSavedOffers();

    list.innerHTML = "";

    if (offers.length === 0) {
        section.style.display = "block";
        list.innerHTML = "<p>No saved job offers yet.</p>";
        return;
    }

    section.style.display = "block";

    offers.forEach(offer => {
        const card = document.createElement("div");
        card.className = "saved-offer-card";

        card.innerHTML = `
            <div class="saved-card-header">
                <h3>${escapeHTML(offer.companyName || "Unknown Company")}</h3>
                <span class="saved-score-tag">
                    ${escapeHTML(offer.jobTitle || "N/A")}
                </span>
            </div>

            <div class="saved-card-body">
                <div class="saved-metric-row">
                    <span class="saved-metric-label">Annual Salary:</span>
                    <span class="saved-metric-value">
                        ${formatSalaryCurrency(offer.salary)}
                    </span>
                </div>

                <div class="saved-metric-row">
                    <span class="saved-metric-label">Work Mode:</span>
                    <span class="saved-metric-value">
                        ${escapeHTML(offer.workMode || "N/A")}
                    </span>
                </div>

                <div class="saved-metric-row">
                    <span class="saved-metric-label">PTO Days:</span>
                    <span class="saved-metric-value">
                        ${formatPtoDays(offer.vacationDays)}
                    </span>
                </div>
            </div>

            <div class="saved-card-actions">
                <button
                    type="button"
                    class="edit-offer-btn"
                    data-offer-id="${escapeHTML(offer.id)}">
                    Edit
                </button>

                <button
                    type="button"
                    class="delete-offer-btn"
                    data-offer-id="${escapeHTML(offer.id)}">
                    Delete
                </button>
            </div>
        `;

        list.appendChild(card);
    });
}

/* -----------------------------
   EDIT SAVED OFFERS
----------------------------- */

function editSavedOffer(offerId) {
    const offer = getSavedOffers().find(
        item => item.id === offerId
    );

    if (!offer) return;

    let card = document.getElementById(offerId);

    // If the dynamic card was removed, recreate it.
    if (!card && offerId.startsWith("dynamicOffer")) {
        card = createDynamicOfferCard(offer);
    }

    if (!card) {
        card = document.getElementById(offerId);
    }

    if (!card) return;

    fillOfferCard(card, offer);

    card.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

    const status = document.getElementById("saveStatus");

    if (status) {
        status.textContent =
            `${offer.companyName} is ready to edit.`;
    }

    refreshOfferCheckboxes();
}

/* -----------------------------
   DELETE SAVED OFFERS
----------------------------- */

function deleteSavedOffer(offerId) {
    const updatedOffers = getSavedOffers().filter(
        offer => offer.id !== offerId
    );

    if (!setSavedOffers(updatedOffers)) {
        return;
    }

    // Clear the matching form card, if it exists.
    const card = document.getElementById(offerId);

    if (card) {
        if (offerId === "offer1" || offerId === "offer2") {
            card.querySelectorAll("input, select").forEach(field => {
                if (field.type === "radio") {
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
        } else {
            card.remove();
        }
    }

    renderSavedOffers();
    refreshOfferCheckboxes();

    const status = document.getElementById("saveStatus");

    if (status) {
        status.textContent = "Job offer deleted successfully.";
    }
}

/* -----------------------------
   SAVE CURRENT OFFERS
----------------------------- */

function saveCurrentOffers() {
    const status = document.getElementById("saveStatus");

    if (!validateFilledOffers()) {
        status.textContent =
            "Please enter an offer and fix the highlighted fields.";
        return;
    }

    const currentOffers = getCurrentFormOffers();

    if (currentOffers.length === 0) {
        status.textContent = "Please enter at least one job offer.";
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
        status.textContent = "Your offers could not be saved.";
        return;
    }

    status.textContent = "Offers saved successfully!";

    renderSavedOffers();
    refreshOfferCheckboxes();
}
/* -----------------------------
   COMPARISON CHECKBOXES
----------------------------- */

function initComparisonTool() {
    refreshOfferCheckboxes();
}

function refreshOfferCheckboxes() {
    const checkboxGroup = document.getElementById(
        "offerSelectionCheckboxes"
    );

    if (!checkboxGroup) return;

    const previouslySelected = Array.from(
        checkboxGroup.querySelectorAll(
            ".offer-select-cb:checked"
        )
    ).map(checkbox => checkbox.value);

    const offers = gatherAllCurrentOffers();

    checkboxGroup.innerHTML = "";

    if (offers.length === 0) {
        checkboxGroup.innerHTML =
            "<p>No offers available. Add or save an offer first.</p>";

        renderSideBySideComparison([], []);
        return;
    }

    offers.forEach(offer => {
        const label = document.createElement("label");
        label.className = "offer-checkbox-label";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.className = "offer-select-cb";
        checkbox.value = offer.id;

        checkbox.checked = previouslySelected.includes(offer.id);

        const description = document.createElement("span");
        description.textContent =
            `${offer.companyName} (${offer.jobTitle || "No job title"})`;

        checkbox.addEventListener("change", handleSelectionChange);

        label.appendChild(checkbox);
        label.appendChild(description);

        checkboxGroup.appendChild(label);
    });

    handleSelectionChange();
}

function handleSelectionChange() {
    const offers = gatherAllCurrentOffers();

    const selectedIds = Array.from(
        document.querySelectorAll(".offer-select-cb:checked")
    ).map(checkbox => checkbox.value);

    const selectedOffers = offers.filter(
        offer => selectedIds.includes(offer.id)
    );

    renderSideBySideComparison(selectedOffers);
}

/* -----------------------------
   SIDE-BY-SIDE COMPARISON
----------------------------- */

function renderSideBySideComparison(selectedOffers) {
    const container = document.getElementById("comparisonContainer");

    if (!container) return;

    if (selectedOffers.length < 2) {
        container.innerHTML = `
            <div class="comparison-fallback-card">
                <p>
                    Please select at least two offers.
                    Currently selected: ${selectedOffers.length}
                </p>
            </div>
        `;
        return;
    }

    const highestSalary = Math.max(
        ...selectedOffers.map(offer => Number(offer.salary) || 0)
    );

    container.innerHTML = selectedOffers.map(offer => {
        const salary = Number(offer.salary) || 0;

        const highestLabel =
            salary > 0 && salary === highestSalary
                ? " ⭐ Highest Salary"
                : "";

        return `
            <div class="comparison-column">
                <h3>${escapeHTML(offer.companyName)}</h3>

                <div class="comp-metric-row">
                    <span class="comp-metric-label">Job Title:</span>
                    <span>${escapeHTML(offer.jobTitle)}</span>
                </div>

                <div class="comp-metric-row">
                    <span class="comp-metric-label">Work Mode:</span>
                    <span>${escapeHTML(offer.workMode)}</span>
                </div>

                <div class="comp-metric-row">
                    <span class="comp-metric-label">Annual Salary:</span>
                    <span>
                        ${formatSalaryCurrency(offer.salary)}
                        ${highestLabel}
                    </span>
                </div>

                <div class="comp-metric-row">
                    <span class="comp-metric-label">Net Pay:</span>
                    <span>${formatSalaryCurrency(offer.netPay)}</span>
                </div>

                <div class="comp-metric-row">
                    <span class="comp-metric-label">Relocation:</span>
                    <span>${escapeHTML(offer.relocation || "No")}</span>
                </div>

                <div class="comp-metric-row">
                    <span class="comp-metric-label">PTO Days:</span>
                    <span>${formatPtoDays(offer.vacationDays)}</span>
                </div>

                <div class="comp-metric-row">
                    <span class="comp-metric-label">Health Benefits:</span>
                    <span>
                        ${escapeHTML(offer.healthBenefits || "Not provided")}
                        / 10
                    </span>
                </div>

                <div class="comp-metric-row">
                    <span class="comp-metric-label">Retirement Plan:</span>
                    <span>${escapeHTML(formatTextFallback(offer.retirementPlan))}</span>
                </div>

                <div class="comp-metric-row">
                    <span class="comp-metric-label">Employer Match:</span>
                    <span>${escapeHTML(formatTextFallback(offer.employerMatch))}</span>
                </div>
            </div>
        `;
    }).join("");
}

/* -----------------------------
   EVALUATE OFFERS
----------------------------- */

function runOfferEvaluation() {
    const offers = gatherAllCurrentOffers();

    const status = document.getElementById("saveStatus");

    if (offers.length === 0) {
        status.textContent = "Please enter or save an offer first.";
        return;
    }

    const weights = {
        salary: Number(document.getElementById("salaryWeight").value),
        workMode: Number(document.getElementById("workModeWeight").value),
        benefits: Number(document.getElementById("benefitsWeight").value),
        vacation: Number(document.getElementById("vacationWeight").value)
    };

    const evaluatedOffers = offers.map(offer => {
        const salary = Number(offer.salary) || 0;
        const vacation = Number(offer.vacationDays) || 0;
        const health = Number(offer.healthBenefits) || 5;

        // Salary score: maximum target is $150,000.
        const salaryScore = Math.min((salary / 150000) * 10, 10);

        // Vacation score: maximum target is 25 days.
        const vacationScore = Math.min((vacation / 25) * 10, 10);

        // Work mode score.
        let workModeScore = 5;

        if (offer.workMode === "Remote") {
            workModeScore = 10;
        } else if (offer.workMode === "Hybrid") {
            workModeScore = 7;
        } else if (offer.workMode === "On-site") {
            workModeScore = 4;
        }

        // Benefits score.
        const match = String(offer.employerMatch || "")
            .match(/(\d+(\.\d+)?)/);

        const matchValue = match ? Number(match[1]) : 0;

        const retirementScore =
            Math.min(matchValue * 2, 10) ||
            (offer.retirementPlan ? 7 : 4);

        const benefitsScore = (health + retirementScore) / 2;

        // Calculate weighted score.
        const totalWeight =
            weights.salary +
            weights.workMode +
            weights.benefits +
            weights.vacation;

        const weightedTotal =
            salaryScore * weights.salary +
            workModeScore * weights.workMode +
            benefitsScore * weights.benefits +
            vacationScore * weights.vacation;

        const score = totalWeight > 0
            ? Number((weightedTotal / totalWeight).toFixed(1))
            : 0;

        return {
            ...offer,
            calculatedScore: score
        };
    });

    renderEvaluationReport(evaluatedOffers);
}

/* -----------------------------
   EVALUATION REPORT
----------------------------- */

function renderEvaluationReport(offers) {
    const report = document.getElementById("comparisonReport");
    const table = document.getElementById("tableContainer");

    if (!report || !table) return;

    const highestScore = Math.max(
        ...offers.map(offer => offer.calculatedScore)
    );

    report.style.display = "block";

    table.innerHTML = `
        <p class="report-subtitle">
            Evaluated using your selected preference weights.
        </p>

        <div class="report-grid">
            ${offers.map(offer => {
                const isWinner =
                    offer.calculatedScore === highestScore;

                return `
                    <div class="report-card ${isWinner ? "winning-card" : ""}"
                         ${isWinner ? 'aria-label="Top ranking job offer"' : ""}>

                        <div class="card-badge-wrapper">
                            ${isWinner
                                ? '<span class="winner-badge">⭐ Top Recommendation ⭐</span>'
                                : ""}
                        </div>

                        <div class="report-score-header">
                            <span>${escapeHTML(offer.companyName)}</span>
                            <span class="score-badge">
                                ${offer.calculatedScore} / 10
                            </span>
                        </div>

                        <div class="report-metric-row">
                            <span class="report-metric-label">Job Title:</span>
                            <span>${escapeHTML(offer.jobTitle)}</span>
                        </div>

                        <div class="report-metric-row">
                            <span class="report-metric-label">Work Mode:</span>
                            <span>${escapeHTML(offer.workMode)}</span>
                        </div>

                        <div class="report-metric-row">
                            <span class="report-metric-label">Annual Salary:</span>
                            <span>${formatSalaryCurrency(offer.salary)}</span>
                        </div>

                        <div class="report-metric-row">
                            <span class="report-metric-label">Net Pay:</span>
                            <span>${formatSalaryCurrency(offer.netPay)}</span>
                        </div>

                        <div class="report-metric-row">
                            <span class="report-metric-label">Relocation:</span>
                            <span>${escapeHTML(offer.relocation || "No")}</span>
                        </div>

                        <div class="report-metric-row">
                            <span class="report-metric-label">PTO Days:</span>
                            <span>${formatPtoDays(offer.vacationDays)}</span>
                        </div>

                        <div class="report-metric-row">
                            <span class="report-metric-label">Health Benefits:</span>
                            <span>${escapeHTML(offer.healthBenefits || "Not provided")} / 10</span>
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

    report.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}
/* -----------------------------
   DARK MODE
----------------------------- */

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

/* -----------------------------
   WEIGHT SLIDERS
----------------------------- */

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

        function updateDisplay() {
            display.textContent = `${slider.value} / 10`;
        }

        updateDisplay();

        slider.addEventListener("input", updateDisplay);
    });
}

/* -----------------------------
   PAGE INITIALIZATION
----------------------------- */

document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("evaluationForm");
    const saveButton = document.getElementById("saveOfferBtn");
    const evaluateButton = document.getElementById("evaluateBtn");
    const addButton = document.getElementById("addOfferBtn");
    const offersContainer = document.querySelector(".offersContainer");
    const saveStatus = document.getElementById("saveStatus");

    // Add live announcements for changing comparison content.
    const comparisonContainer =
        document.getElementById("comparisonContainer");

    const checkboxGroup =
        document.getElementById("offerSelectionCheckboxes");

    if (comparisonContainer) {
        comparisonContainer.setAttribute("aria-live", "polite");
    }
    const tableContainer =
    document.getElementById("tableContainer");

if (tableContainer) {
    tableContainer.setAttribute("aria-live", "polite");
}

    if (checkboxGroup) {
        checkboxGroup.setAttribute("aria-live", "polite");
    }

    // Disable browser popups. We use our own inline messages.
    if (form) {
        form.noValidate = true;
    }

    // Initialize page features.
    initWeightSliders();
    initThemeToggle();
    loadSavedFixedOffers();
    // Restore saved dynamic offers after page refresh
const savedDynamicOffers = getSavedOffers().filter(offer =>
    /^dynamicOffer\d+$/.test(offer.id)
);

savedDynamicOffers.forEach(offer => {
    if (!document.getElementById(offer.id)) {
        createDynamicOfferCard(offer);
    }
});
    renderSavedOffers();
    initComparisonTool();

    /* -----------------------------
       ADD OFFER BUTTON
    ----------------------------- */

    if (addButton) {
        addButton.addEventListener("click", () => {
            const card = createDynamicOfferCard();

            if (!card) return;

            refreshOfferCheckboxes();

            card.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        });
    }

    /* -----------------------------
       REMOVE OFFER BUTTON
    ----------------------------- */

    if (offersContainer) {
        offersContainer.addEventListener("click", event => {
            const removeButton =
                event.target.closest(".removeOfferBtn");

            if (!removeButton) return;

            const card = removeButton.closest(".offerCard");

            if (!card) return;

         const nextCard =
    card.nextElementSibling || card.previousElementSibling;

card.remove();

const focusTarget =
    nextCard?.querySelector(".removeOfferBtn") || addButton;

focusTarget?.focus();

            // Do not renumber other cards.
            // Their IDs must remain stable.

            refreshOfferCheckboxes();

            if (saveStatus) {
                saveStatus.textContent =
                    "Offer removed from the form. A saved offer remains in Saved Job Offers.";
            }
        });
    }

    /* -----------------------------
       SAVE OFFERS BUTTON
    ----------------------------- */

    if (saveButton) {
        saveButton.addEventListener("click", saveCurrentOffers);
    }

    /* -----------------------------
       EVALUATE OFFERS BUTTON
    ----------------------------- */

    if (evaluateButton) {
        evaluateButton.addEventListener("click", event => {
            event.preventDefault();

            const currentOffers = getCurrentFormOffers();

            // Validate cards that the user has started filling in.
            if (
                currentOffers.length > 0 &&
                !validateFilledOffers()
            ) {
                if (saveStatus) {
                    saveStatus.textContent =
                        "Please fix the highlighted fields before evaluating.";
                }

                return;
            }

            runOfferEvaluation();
        });
    }

    /* -----------------------------
       FORM SUBMISSION
    ----------------------------- */

    if (form) {
        form.addEventListener("submit", event => {
            event.preventDefault();

            const currentOffers = getCurrentFormOffers();

            if (
                currentOffers.length > 0 &&
                !validateFilledOffers()
            ) {
                if (saveStatus) {
                    saveStatus.textContent =
                        "Please fix the highlighted fields before evaluating.";
                }

                return;
            }

            runOfferEvaluation();
        });

        /* -----------------------------
           LIVE FIELD VALIDATION
        ----------------------------- */

        form.addEventListener("input", event => {
            const field = event.target;

            if (
                field.matches(
                    'input[required]:not([type="radio"]), select[required]'
                )
            ) {
                validateRequiredField(field);
            }

            refreshOfferCheckboxes();
        });

        form.addEventListener("change", event => {
            const field = event.target;

            if (
                field.matches(
                    'input[required]:not([type="radio"]), select[required]'
                )
            ) {
                validateRequiredField(field);
            }

            refreshOfferCheckboxes();
        });
    }

    /* -----------------------------
       EDIT AND DELETE SAVED OFFERS
    ----------------------------- */

    document.addEventListener("click", event => {
        const editButton =
            event.target.closest(".edit-offer-btn");

        if (editButton) {
            editSavedOffer(editButton.dataset.offerId);
            return;
        }

        const deleteButton =
            event.target.closest(".delete-offer-btn");

        if (deleteButton) {
            const offerId = deleteButton.dataset.offerId;

            const confirmed = window.confirm(
                "Are you sure you want to delete this saved job offer?"
            );

            if (confirmed) {
    deleteSavedOffer(offerId);

    const nextDeleteButton =
        document.querySelector(".delete-offer-btn");

    (nextDeleteButton || addButton)?.focus();
} else {
    deleteButton.focus();
}
        }
    });

    // Show the saved offers and comparison options.
    renderSavedOffers();
    refreshOfferCheckboxes();
});