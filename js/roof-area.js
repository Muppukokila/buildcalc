
const roofAreaForm = document.getElementById("roofAreaForm");

if (roofAreaForm) {
  const results = document.getElementById("roofAreaResults");
  const error = document.getElementById("roofAreaError");

  roofAreaForm.addEventListener("submit", function (event) {
    event.preventDefault();
    error.textContent = "";

    const unit = document.getElementById("unit").value;
    const length = Number(document.getElementById("length").value);
    const width = Number(document.getElementById("width").value);
    const rise = Number(document.getElementById("pitchRise").value);
    const overhang = Number(document.getElementById("overhang").value);
    const waste = Number(document.getElementById("waste").value);
    const coverage = Number(document.getElementById("coverage").value);

    const values = [length, width, rise, overhang, waste, coverage];

    if (!values.every(Number.isFinite)) {
      error.textContent = "Please enter valid numbers.";
      results.hidden = true;
      return;
    }

    if (
      length <= 0 ||
      width <= 0 ||
      rise < 0 ||
      rise > 100 ||
      overhang < 0 ||
      waste < 0 ||
      waste > 100 ||
      coverage <= 0
    ) {
      error.textContent = "Enter positive building dimensions and valid pitch, overhang and waste values.";
      results.hidden = true;
      return;
    }

    // Add overhang to both ends of each building dimension.
    const adjustedLength = length + (2 * overhang);
    const adjustedWidth = width + (2 * overhang);

    // Calculate footprint areas.
    const footprint = length * width;
    const adjustedFootprint = adjustedLength * adjustedWidth;

    // Calculate roof pitch factor.
    const pitchFactor = Math.sqrt(1 + Math.pow(rise / 12, 2));

    // Calculate sloping roof area.
    const surfaceArea = footprint * pitchFactor;
    const areaWithOverhang = adjustedFootprint * pitchFactor;

    // Add waste allowance.
    const areaWithWaste = areaWithOverhang * (1 + waste / 100);

    // Estimate number of material packages.
    const packageCount = Math.ceil(areaWithWaste / coverage);

    const areaUnit = unit === "ft" ? "sq ft" : "sq m";

    document.getElementById("footprintArea").textContent =
      `${footprint.toFixed(2)} ${areaUnit}`;

    document.getElementById("pitchFactor").textContent =
      pitchFactor.toFixed(3);

    document.getElementById("surfaceArea").textContent =
      `${surfaceArea.toFixed(2)} ${areaUnit}`;

    document.getElementById("overhangArea").textContent =
      `${areaWithOverhang.toFixed(2)} ${areaUnit}`;

    document.getElementById("wasteArea").textContent =
      `${areaWithWaste.toFixed(2)} ${areaUnit}`;

    document.getElementById("roofAreaWithWaste").textContent =
      `${areaWithWaste.toFixed(2)} ${areaUnit}`;

    document.getElementById("packages").textContent = packageCount;

    results.hidden = false;

    // Track successful calculator usage in GA4.
    if (typeof window.gtag === "function") {
      window.gtag("event", "calculator_used", {
        calculator_name: "Roof Area Calculator"
      });
    }
  });

  roofAreaForm.addEventListener("reset", function () {
    results.hidden = true;
    error.textContent = "";
  });
}
