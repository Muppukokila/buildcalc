
const fenceForm = document.getElementById("fence-form");

if (fenceForm) {
  const results = document.getElementById("fence-results");
  const error = document.getElementById("fence-error");
  const unitSelect = document.getElementById("fence-unit");

  function updateFenceLabels() {
    const unit = unitSelect.value;

    document.querySelectorAll(".fence-unit-label").forEach((label) => {
      label.textContent = unit;
    });
  }

  unitSelect.addEventListener("change", updateFenceLabels);
  updateFenceLabels();

  fenceForm.addEventListener("submit", function (event) {
    event.preventDefault();

    error.textContent = "";
    results.hidden = true;

    const length = Number(document.getElementById("fence-length").value);
    const spacing = Number(document.getElementById("post-spacing").value);
    const height = Number(document.getElementById("fence-height").value);
    const railsPerSection = Number(document.getElementById("rails-per-section").value);
    const picketWidth = Number(document.getElementById("picket-width").value);
    const picketGap = Number(document.getElementById("picket-gap").value);
    const waste = Number(document.getElementById("fence-waste").value);

    const values = [
      length,
      spacing,
      height,
      railsPerSection,
      picketWidth,
      picketGap,
      waste
    ];

    if (!values.every(Number.isFinite)) {
      error.textContent = "Please enter valid numbers in all fields.";
      return;
    }

    if (
      length <= 0 ||
      spacing <= 0 ||
      height <= 0 ||
      railsPerSection < 1 ||
      !Number.isInteger(railsPerSection) ||
      railsPerSection > 10 ||
      picketWidth <= 0 ||
      picketGap < 0 ||
      waste < 0 ||
      waste > 100
    ) {
      error.textContent =
        "Check your dimensions, rail count and waste percentage. All dimensions must be positive, except the picket gap can be zero.";
      return;
    }

    const unit = unitSelect.value;
    const sections = Math.ceil(length / spacing);
    const posts = sections + 1;

    const totalRailLength = length * railsPerSection;
    const railPieces = sections * railsPerSection;

    const pickets = Math.ceil(
      length / (picketWidth + picketGap)
    );

    const postsWithWaste = Math.ceil(posts * (1 + waste / 100));
    const railsWithWaste = Math.ceil(railPieces * (1 + waste / 100));
    const picketsWithWaste = Math.ceil(pickets * (1 + waste / 100));

    document.getElementById("fence-posts").textContent =
      posts.toLocaleString();

    document.getElementById("fence-panels").textContent =
      sections.toLocaleString();

    document.getElementById("fence-posts-waste").textContent =
      postsWithWaste.toLocaleString();

    document.getElementById("fence-rail-length").textContent =
      `${totalRailLength.toFixed(2)} ${unit}`;

    document.getElementById("fence-rails").textContent =
      railsWithWaste.toLocaleString();

    document.getElementById("fence-pickets").textContent =
      pickets.toLocaleString();

    document.getElementById("fence-pickets-waste").textContent =
      picketsWithWaste.toLocaleString();

    results.hidden = false;

    // Track successful calculator usage in GA4.
    if (typeof window.gtag === "function") {
      window.gtag("event", "calculator_used", {
        calculator_name: "Fence Calculator"
      });
    }
  });

  fenceForm.addEventListener("reset", function () {
    error.textContent = "";
    results.hidden = true;

    setTimeout(updateFenceLabels, 0);
  });
}
