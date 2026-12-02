
const deckForm = document.getElementById("deck-form");

if (deckForm) {
  const results = document.getElementById("deck-results");
  const error = document.getElementById("deck-error");
  const unitSelect = document.getElementById("deck-unit");
  const boardUnitSelect = document.getElementById("deck-board-unit");

  // Conversion factors to metres.
  const unitToMetres = {
    in: 0.0254,
    ft: 0.3048,
    cm: 0.01,
    m: 1
  };

  // Update measurement labels.
  function updateUnitLabels() {
    const deckUnit = unitSelect.value;
    const boardUnit = boardUnitSelect.value;

    document.querySelectorAll(".board-unit-label").forEach((label) => {
      label.textContent = boardUnit;
    });

    document.querySelector(".result-area-unit").textContent =
      deckUnit === "ft" ? "sq ft" : "sq m";
  }

  // Convert board measurements into the deck measurement unit.
  function convertBoardMeasurement(value, fromUnit, toUnit) {
    const valueInMetres = value * unitToMetres[fromUnit];

    return valueInMetres / unitToMetres[toUnit];
  }

  unitSelect.addEventListener("change", updateUnitLabels);
  boardUnitSelect.addEventListener("change", updateUnitLabels);

  updateUnitLabels();

  // Calculate deck materials.
  deckForm.addEventListener("submit", function (event) {
    event.preventDefault();

    error.textContent = "";
    results.hidden = true;

    const length = Number(document.getElementById("deck-length").value);
    const width = Number(document.getElementById("deck-width").value);

    const boardWidthInput = Number(
      document.getElementById("board-width").value
    );

    const boardGapInput = Number(
      document.getElementById("board-gap").value
    );

    const joistSpacingInput = Number(
      document.getElementById("joist-spacing").value
    );

    const wastePercent = Number(
      document.getElementById("waste-percent").value
    );

    const values = [
      length,
      width,
      boardWidthInput,
      boardGapInput,
      joistSpacingInput,
      wastePercent
    ];

    if (!values.every(Number.isFinite)) {
      error.textContent = "Please enter valid numbers in all fields.";
      return;
    }

    if (
      length <= 0 ||
      width <= 0 ||
      boardWidthInput <= 0 ||
      boardGapInput < 0 ||
      joistSpacingInput <= 0 ||
      wastePercent < 0 ||
      wastePercent > 100
    ) {
      error.textContent =
        "Please check your measurements and waste percentage.";
      return;
    }

    const deckUnit = unitSelect.value;
    const boardUnit = boardUnitSelect.value;

    // Convert board measurements to the deck unit.
    const boardWidth = convertBoardMeasurement(
      boardWidthInput,
      boardUnit,
      deckUnit
    );

    const boardGap = convertBoardMeasurement(
      boardGapInput,
      boardUnit,
      deckUnit
    );

    const joistSpacing = convertBoardMeasurement(
      joistSpacingInput,
      boardUnit,
      deckUnit
    );

    // Calculate deck area.
    const area = length * width;

    // Calculate board quantity.
    const boardCount = Math.ceil(
      width / (boardWidth + boardGap)
    );

    // Calculate total board length.
    const totalBoardLength = boardCount * length;

    // Calculate joist quantity.
    const joistCount = Math.ceil(length / joistSpacing) + 1;

    // Estimate screws (two per board/joist connection).
    const screwCount = boardCount * joistCount * 2;

    // Add waste allowance.
    const areaWithWaste = area * (1 + wastePercent / 100);

    const areaUnit = deckUnit === "ft" ? "sq ft" : "sq m";
    const lengthUnit = deckUnit === "ft" ? "ft" : "m";

    // Display results.
    document.getElementById("result-area").textContent =
      area.toFixed(2);

    document.getElementById("result-boards").textContent =
      boardCount.toLocaleString();

    document.getElementById("result-board-length").textContent =
      `${totalBoardLength.toFixed(2)} ${lengthUnit}`;

    document.getElementById("result-joists").textContent =
      joistCount.toLocaleString();

    document.getElementById("result-screws").textContent =
      screwCount.toLocaleString();

    document.getElementById("result-waste-area").textContent =
      `${areaWithWaste.toFixed(2)} ${areaUnit}`;

    results.hidden = false;

    // Track successful calculator usage in GA4.
    if (typeof window.gtag === "function") {
      window.gtag("event", "calculator_used", {
        calculator_name: "Deck Material Calculator"
      });
    }
  });

  // Reset calculator.
  deckForm.addEventListener("reset", function () {
    error.textContent = "";
    results.hidden = true;

    setTimeout(updateUnitLabels, 0);
  });
}
