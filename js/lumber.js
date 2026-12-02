
const lumberForm = document.getElementById("lumberForm");

if (lumberForm) {
  const results = document.getElementById("lumberResults");
  const error = document.getElementById("lumberError");

  lumberForm.addEventListener("submit", function (event) {
    event.preventDefault();
    error.textContent = "";

    const unit = document.getElementById("unit").value;
    const totalLength = Number(document.getElementById("totalLength").value);
    const boardLength = Number(document.getElementById("boardLength").value);
    const boardWidth = Number(document.getElementById("boardWidth").value);
    const boardThickness = Number(document.getElementById("boardThickness").value);
    const waste = Number(document.getElementById("waste").value);
    const price = Number(document.getElementById("price").value);
    const currency = document.getElementById("currency").value;

    const values = [
      totalLength, boardLength, boardWidth,
      boardThickness, waste, price
    ];

    if (!values.every(Number.isFinite)) {
      error.textContent = "Please enter valid numbers.";
      results.hidden = true;
      return;
    }

    if (
      totalLength <= 0 ||
      boardLength <= 0 ||
      boardWidth <= 0 ||
      boardThickness <= 0 ||
      waste < 0 ||
      waste > 100 ||
      price < 0
    ) {
      error.textContent = "Lengths and board dimensions must be positive. Waste must be between 0 and 100.";
      results.hidden = true;
      return;
    }

    // Convert all lengths to metres for consistent calculations.
    const lengthInMetres = unit === "ft"
      ? totalLength * 0.3048
      : totalLength;

    const boardLengthInMetres = unit === "ft"
      ? boardLength * 0.3048
      : boardLength;

    // Calculate the number of boards.
    const boardsBeforeWaste = Math.ceil(
      lengthInMetres / boardLengthInMetres
    );

    const boardsToBuy = Math.ceil(
      boardsBeforeWaste * (1 + waste / 100)
    );

    const purchasedLength = boardsToBuy * boardLengthInMetres;
    const extraLength = purchasedLength - lengthInMetres;

    // Cross-sectional area in square inches.
    const crossArea = boardWidth * boardThickness;

    const displayLength = (value) => {
      const converted = unit === "ft"
        ? value / 0.3048
        : value;

      return `${converted.toFixed(2)} ${unit}`;
    };

    document.getElementById("boardsResult").textContent = boardsToBuy;
    document.getElementById("baseBoards").textContent = boardsBeforeWaste;
    document.getElementById("requiredLength").textContent =
      displayLength(lengthInMetres);
    document.getElementById("purchasedLength").textContent =
      displayLength(purchasedLength);
    document.getElementById("extraLength").textContent =
      displayLength(extraLength);
    document.getElementById("crossArea").textContent =
      `${crossArea.toFixed(2)} sq in`;

    const totalCost = price > 0
      ? `${currency}${(boardsToBuy * price).toFixed(2)}`
      : "Not entered";

    document.getElementById("totalCost").textContent = totalCost;

    results.hidden = false;

    // Track successful calculator usage in GA4.
    if (typeof window.gtag === "function") {
      window.gtag("event", "calculator_used", {
        calculator_name: "Lumber Calculator"
      });
    }
  });

  lumberForm.addEventListener("reset", function () {
    results.hidden = true;
    error.textContent = "";
  });
}
