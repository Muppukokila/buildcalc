
const flooringForm = document.getElementById("flooring-form");

if (flooringForm) {
  const results = document.getElementById("flooring-results");
  const error = document.getElementById("flooring-error");
  const unitSelect = document.getElementById("floor-unit");

  function updateFlooringLabels() {
    const unit = unitSelect.value;

    document.querySelectorAll(".floor-unit-label").forEach((label) => {
      label.textContent = unit;
    });

    document.getElementById("floor-area-unit").textContent =
      unit === "ft" ? "sq ft" : "sq m";
  }

  unitSelect.addEventListener("change", updateFlooringLabels);
  updateFlooringLabels();

  flooringForm.addEventListener("submit", function (event) {
    event.preventDefault();

    error.textContent = "";
    results.hidden = true;

    const roomLength = Number(document.getElementById("room-length").value);
    const roomWidth = Number(document.getElementById("room-width").value);
    const tileLength = Number(document.getElementById("tile-length").value);
    const tileWidth = Number(document.getElementById("tile-width").value);
    const tilesPerBox = Number(document.getElementById("tiles-per-box").value);
    const waste = Number(document.getElementById("floor-waste").value);

    const values = [
      roomLength,
      roomWidth,
      tileLength,
      tileWidth,
      tilesPerBox,
      waste
    ];

    if (!values.every(Number.isFinite)) {
      error.textContent = "Please enter valid numbers in all fields.";
      return;
    }

    if (
      roomLength <= 0 ||
      roomWidth <= 0 ||
      tileLength <= 0 ||
      tileWidth <= 0 ||
      tilesPerBox <= 0 ||
      !Number.isInteger(tilesPerBox) ||
      waste < 0 ||
      waste > 100
    ) {
      error.textContent =
        "Dimensions and pieces per box must be positive. Pieces per box must be a whole number, and waste must be between 0 and 100%.";
      return;
    }

    const unit = unitSelect.value;
    const roomArea = roomLength * roomWidth;
    const tileArea = tileLength * tileWidth;

    const tilesWithoutWaste = Math.ceil(roomArea / tileArea);

    const tilesWithWaste = Math.ceil(
      tilesWithoutWaste * (1 + waste / 100)
    );

    const boxesRequired = Math.ceil(tilesWithWaste / tilesPerBox);

    const totalPiecesPurchased = boxesRequired * tilesPerBox;
    const totalCoverage = totalPiecesPurchased * tileArea;

    const areaUnit = unit === "ft" ? "sq ft" : "sq m";

    document.getElementById("floor-area").textContent =
      roomArea.toFixed(2);

    document.getElementById("single-tile-area").textContent =
      `${tileArea.toFixed(2)} ${areaUnit}`;

    document.getElementById("floor-tile-count").textContent =
      tilesWithoutWaste.toLocaleString();

    document.getElementById("floor-tile-waste").textContent =
      tilesWithWaste.toLocaleString();

    document.getElementById("floor-box-count").textContent =
      boxesRequired.toLocaleString();

    document.getElementById("floor-coverage").textContent =
      `${totalCoverage.toFixed(2)} ${areaUnit}`;

    results.hidden = false;

    // Track successful calculator usage in GA4.
    if (typeof window.gtag === "function") {
      window.gtag("event", "calculator_used", {
        calculator_name: "Flooring Calculator"
      });
    }
  });

  flooringForm.addEventListener("reset", function () {
    error.textContent = "";
    results.hidden = true;

    setTimeout(updateFlooringLabels, 0);
  });
}
