/*
  BuildCalc Google Analytics 4 setup.
  1) Create a GA4 property and a Web data stream.
  2) Replace G-BYE0GBH7RL below with your real Measurement ID.
  3) Analytics loads only after a visitor chooses "Allow analytics".
  4) Test the live site in GA4 Realtime after deployment.
*/
(() => {
  const GA_MEASUREMENT_ID = "G-BYE0GBH7RL"; // REPLACE with your real GA4 ID
  const CONSENT_KEY = "buildcalc_analytics_consent";
  const banner = document.getElementById("consent-banner");

  function loadAnalytics() {
    if (!/^G-[A-Z0-9]+$/.test(GA_MEASUREMENT_ID) || GA_MEASUREMENT_ID === "G-XXXXXXXXXX") {
      console.info("BuildCalc: Add your GA4 Measurement ID in js/analytics.js to enable analytics.");
      return;
    }
    if (window.gtag) return;
    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
    document.head.appendChild(script);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function(){ window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", GA_MEASUREMENT_ID, { anonymize_ip: true });
  }

  const savedConsent = localStorage.getItem(CONSENT_KEY);
  if (savedConsent === "accepted") loadAnalytics();
  if (banner && !savedConsent) banner.hidden = false;

  const accept = document.getElementById("accept-analytics");
  const reject = document.getElementById("reject-analytics");
  if (accept) accept.addEventListener("click", () => {
    localStorage.setItem(CONSENT_KEY, "accepted");
    if (banner) banner.hidden = true;
    loadAnalytics();
  });
  if (reject) reject.addEventListener("click", () => {
    localStorage.setItem(CONSENT_KEY, "rejected");
    if (banner) banner.hidden = true;
  });
})();
