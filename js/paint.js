
document.addEventListener("DOMContentLoaded", function () {
  const paintForm = document.getElementById("paint-form");

  if (!paintForm) {
    console.error("Paint form not found.");
    return;
  }

  const results = document.getElementById("paint-results");
  const error = document.getElementById("paint-error");

  const unitSelect = document.getElementById("paint-unit");
  const coverageUnitSelect = document.getElementById("paint-coverage-unit");

  const SQFT_TO_SQM = 0.09290304;
  const SQM_TO_SQFT = 1 / SQFT_TO_SQM;

  function updatePaintLabels() {
    const wallUnit = unitSelect.value;

    document.querySelectorAll(".paint-unit-label").forEach(function (label) {
      label.textContent = wallUnit === "ft" ? "ft" : "m";
    });

    const areaLabel = document.querySelector(".paint-area-unit");

    if (areaLabel) {
      areaLabel.textContent = wallUnit === "ft" ? "sq ft" : "sq m";
    }

    document.getElementById("paint-coverage-unit-label").textContent =
      coverageUnitSelect.value === "sqft" ? "sq ft" : "sq m";
  }

  unitSelect.addEventListener("change", updatePaintLabels);
  coverageUnitSelect.addEventListener("change", updatePaintLabels);

  updatePaintLabels();

  paintForm.addEventListener("submit", function (event) {
    event.preventDefault();

    error.textContent = "";
    results.hidden = true;

    const wallLength = Number(document.getElementById("wall-length").value);
    const wallHeight = Number(document.getElementById("wall-height").value);
    const openingArea = Number(document.getElementById("opening-area").value);
    const coats = Number(document.getElementById("paint-coats").value);
    const coverage = Number(document.getElementById("paint-coverage").value);
    const waste = Number(document.getElementById("paint-waste").value);
    const canSize = Number(document.getElementById("can-size").value);

    const wallUnit = unitSelect.value;
    const coverageUnit = coverageUnitSelect.value;

    const values = [
      wallLength,
      wallHeight,
      openingArea,
      coats,
      coverage,
      waste,
      canSize
    ];

    if (!values.every(Number.isFinite)) {
      error.textContent = "Please enter valid numbers in all fields.";
      return;
    }

    if (
      wallLength <= 0 ||
      wallHeight <= 0 ||
      openingArea < 0 ||
      coats < 1 ||
      !Number.isInteger(coats) ||
      coats > 10 ||
      coverage <= 0 ||
      waste < 0 ||
      waste > 100 ||
      canSize <= 0
    ) {
      error.textContent =
        "Check your measurements. Coats must be a whole number from 1 to 10, and waste must be between 0 and 100%.";
      return;
    }

    // Convert wall dimensions to metres.
    const lengthM =
      wallUnit === "ft" ? wallLength * 0.3048 : wallLength;

    const heightM =
      wallUnit === "ft" ? wallHeight * 0.3048 : wallHeight;

    // Calculate wall area in square metres.
    const totalWallM2 = lengthM * heightM;

    // Convert openings area to square metres.
    const openingsM2 =
      wallUnit === "ft"
        ? openingArea * SQFT_TO_SQM
        : openingArea;

    if (openingsM2 >= totalWallM2) {
      error.textContent =
        "Doors and windows area must be smaller than the total wall area.";
      return;
    }

    // Calculate paintable area and area for all coats.
    const paintableM2 = totalWallM2 - openingsM2;
    const totalCoatM2 = paintableM2 * coats;

    // Convert paint coverage to square metres per litre.
    const coverageM2 =
      coverageUnit === "sqft"
        ? coverage * SQFT_TO_SQM
        : coverage;

    // Calculate paint quantity.
    const paintBeforeWaste = totalCoatM2 / coverageM2;
    const paintRequired = paintBeforeWaste * (1 + waste / 100);

    // Calculate cans.
    const cansRequired = Math.ceil(paintRequired / canSize);
    const paintPurchased = cansRequired * canSize;

    // Convert displayed areas to the selected wall unit.
    const displayFactor =
      wallUnit === "ft" ? SQM_TO_SQFT : 1;

    const totalWallArea = totalWallM2 * displayFactor;
    const paintableArea = paintableM2 * displayFactor;
    const totalCoatArea = totalCoatM2 * displayFactor;

    const areaUnit = wallUnit === "ft" ? "sq ft" : "sq m";

    document.getElementById("paint-litres").textContent =
      paintRequired.toFixed(2) + " L";

    document.getElementById("total-wall-area").textContent =
      totalWallArea.toFixed(2) + " " + areaUnit;

    document.getElementById("paintable-area").textContent =
      paintableArea.toFixed(2) + " " + areaUnit;

    document.getElementById("total-coat-area").textContent =
      totalCoatArea.toFixed(2) + " " + areaUnit;

    document.getElementById("paint-before-waste").textContent =
      paintBeforeWaste.toFixed(2) + " L";

    document.getElementById("paint-cans").textContent =
      cansRequired.toLocaleString();

    document.getElementById("paint-purchased").textContent =
      paintPurchased.toFixed(2) + " L";

    results.hidden = false;

    // Track successful calculator usage in GA4.
    if (typeof window.gtag === "function") {
      window.gtag("event", "calculator_used", {
        calculator_name: "Paint Calculator"
      });
    }
  });

  paintForm.addEventListener("reset", function () {
    error.textContent = "";
    results.hidden = true;

    setTimeout(updatePaintLabels, 0);
  });
});
