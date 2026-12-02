
const concreteForm = document.getElementById("concrete-form");

if (concreteForm) {
  const results = document.getElementById("concrete-results");
  const error = document.getElementById("concrete-error");
  const unitSelect = document.getElementById("concrete-unit");
  const depthUnitSelect = document.getElementById("concrete-depth-unit");
  const copyButton = document.getElementById("concrete-copy");
  const copyStatus = document.getElementById("concrete-copy-status");

  let latestEstimate = "";

  // Update length and width unit labels.
  function updateConcreteUnitLabels() {
    const unit = unitSelect.value;

    document.querySelectorAll(".concrete-unit-label").forEach((label) => {
      label.textContent = unit;
    });
  }

  // Convert thickness into metres.
  function convertDepthToMetres(value, unit) {
    const conversions = {
      ft: 0.3048,
      in: 0.0254,
      cm: 0.01,
      m: 1
    };

    return value * conversions[unit];
  }

  // Format estimated cost.
  function formatCurrency(amount, currency) {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: currency,
      maximumFractionDigits: 2
    }).format(amount);
  }

  unitSelect.addEventListener("change", updateConcreteUnitLabels);
  updateConcreteUnitLabels();

  // Calculate concrete.
  concreteForm.addEventListener("submit", function (event) {
    event.preventDefault();

    error.textContent = "";
    copyStatus.textContent = "";
    results.hidden = true;

    const length = Number(document.getElementById("concrete-length").value);
    const width = Number(document.getElementById("concrete-width").value);
    const depth = Number(document.getElementById("concrete-depth").value);
    const waste = Number(document.getElementById("concrete-waste").value);

    const priceInput = document.getElementById("concrete-price").value;
    const truckCapacity = Number(
      document.getElementById("concrete-truck-capacity").value
    );

    const unit = unitSelect.value;
    const depthUnit = depthUnitSelect.value;
    const currency = document.getElementById("concrete-currency").value;

    const price = priceInput.trim() === "" ? null : Number(priceInput);

    if (
      !Number.isFinite(length) ||
      !Number.isFinite(width) ||
      !Number.isFinite(depth) ||
      !Number.isFinite(waste) ||
      !Number.isFinite(truckCapacity) ||
      (price !== null && !Number.isFinite(price))
    ) {
      error.textContent = "Please enter valid numbers in all required fields.";
      return;
    }

    if (
      length <= 0 ||
      width <= 0 ||
      depth <= 0 ||
      waste < 0 ||
      waste > 100 ||
      truckCapacity <= 0 ||
      (price !== null && price < 0)
    ) {
      error.textContent =
        "Dimensions and truck capacity must be positive. Waste must be between 0 and 100%, and price cannot be negative.";
      return;
    }

    // Convert length and width into metres.
    const lengthInMetres = unit === "ft" ? length * 0.3048 : length;
    const widthInMetres = unit === "ft" ? width * 0.3048 : width;

    // Convert thickness independently into metres.
    const depthInMetres = convertDepthToMetres(depth, depthUnit);

    // Calculate concrete volume.
    const volumeM3 =
      lengthInMetres * widthInMetres * depthInMetres;

    const volumeFt3 = volumeM3 * 35.3146667;
    const volumeYd3 = volumeM3 * 1.30795062;

    // Add waste allowance.
    const volumeWithWaste = volumeM3 * (1 + waste / 100);
    const wasteYd3 = volumeWithWaste * 1.30795062;

    // Calculate estimated material cost.
    const estimatedCost =
      price === null ? null : volumeWithWaste * price;

    // Estimate truckloads.
    const truckloads = Math.ceil(volumeWithWaste / truckCapacity);

    // Display results.
    document.getElementById("concrete-volume-m3").textContent =
      `${volumeM3.toFixed(2)} m³`;

    document.getElementById("concrete-volume-ft3").textContent =
      `${volumeFt3.toFixed(2)} ft³`;

    document.getElementById("concrete-volume-yd3").textContent =
      `${volumeYd3.toFixed(2)} yd³`;

    document.getElementById("concrete-waste-m3").textContent =
      `${volumeWithWaste.toFixed(2)} m³`;

    document.getElementById("concrete-waste-yd3").textContent =
      `${wasteYd3.toFixed(2)} yd³`;

    document.getElementById("concrete-cost").textContent =
      estimatedCost === null
        ? "Enter a price above"
        : formatCurrency(estimatedCost, currency);

    document.getElementById("concrete-trucks").textContent =
      `${truckloads} truckload(s)`;

    // Prepare copyable estimate.
    latestEstimate = [
      "BuildCalc Concrete Estimate",
      `Project type: ${document.getElementById("concrete-shape").selectedOptions[0].textContent}`,
      `Length: ${length} ${unit}`,
      `Width: ${width} ${unit}`,
      `Thickness / Depth: ${depth} ${depthUnit}`,
      `Waste allowance: ${waste}%`,
      `Concrete volume: ${volumeM3.toFixed(2)} m³`,
      `Concrete volume: ${volumeFt3.toFixed(2)} ft³`,
      `Concrete volume: ${volumeYd3.toFixed(2)} yd³`,
      `Volume including waste: ${volumeWithWaste.toFixed(2)} m³`,
      `Waste-adjusted volume: ${wasteYd3.toFixed(2)} yd³`,
      `Estimated material cost: ${
        estimatedCost === null
          ? "Not entered"
          : formatCurrency(estimatedCost, currency)
      }`,
      `Truck capacity: ${truckCapacity} m³`,
      `Estimated truckloads: ${truckloads}`,
      "",
      "Estimate only. Verify actual site measurements and supplier requirements."
    ].join("\n");

    results.hidden = false;

    // Track successful calculator usage in GA4.
    if (typeof window.gtag === "function") {
      window.gtag("event", "calculator_used", {
        calculator_name: "Concrete Calculator"
      });
    }
  });

  // Copy estimate.
  copyButton.addEventListener("click", async function () {
    if (!latestEstimate) {
      copyStatus.textContent = "Calculate an estimate first.";
      return;
    }

    try {
      await navigator.clipboard.writeText(latestEstimate);
      copyStatus.textContent = "Estimate copied successfully.";
    } catch (copyError) {
      copyStatus.textContent =
        "Copy was unavailable in this browser. Please copy the results manually.";
    }
  });

  // Reset calculator.
  concreteForm.addEventListener("reset", function () {
    error.textContent = "";
    copyStatus.textContent = "";
    results.hidden = true;
    latestEstimate = "";

    setTimeout(updateConcreteUnitLabels, 0);
  });
}
