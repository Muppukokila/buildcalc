
const roofForm = document.getElementById("roof-form");

if (roofForm) {
  const riseInput = document.getElementById("rise");
  const runInput = document.getElementById("run");
  const unitInput = document.getElementById("unit");

  const error = document.getElementById("calc-error");
  const placeholder = document.getElementById("result-placeholder");
  const output = document.getElementById("result-output");

  roofForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const rise = Number(riseInput.value);
    const run = Number(runInput.value);
    const unit = unitInput.value;

    error.textContent = "";

    if (!Number.isFinite(rise) || rise <= 0) {
      error.textContent = "Please enter a rise greater than zero.";
      return;
    }

    if (!Number.isFinite(run) || run <= 0) {
      error.textContent = "Please enter a run greater than zero.";
      return;
    }

    // Calculate roof pitch per 12 units of horizontal run.
    const pitch = (rise / run) * 12;

    // Convert the rise-to-run ratio into an angle in degrees.
    const angle = Math.atan(rise / run) * (180 / Math.PI);

    // Calculate slope as a percentage.
    const slope = (rise / run) * 100;

    document.getElementById("pitch-result").textContent =
      `${pitch.toFixed(2)} : 12`;

    document.getElementById("angle-result").textContent =
      `${angle.toFixed(2)}°`;

    document.getElementById("slope-result").textContent =
      `${slope.toFixed(2)}%`;

    document.getElementById("rise-result").textContent =
      `${rise} ${unit}`;

    document.getElementById("run-result").textContent =
      `${run} ${unit}`;

    placeholder.hidden = true;
    output.hidden = false;

    // Track successful calculator usage in GA4.
    if (typeof window.gtag === "function") {
      window.gtag("event", "calculator_used", {
        calculator_name: "Roof Pitch Calculator"
      });
    }
  });

  roofForm.addEventListener("reset", function () {
    error.textContent = "";
    output.hidden = true;
    placeholder.hidden = false;
  });
}
