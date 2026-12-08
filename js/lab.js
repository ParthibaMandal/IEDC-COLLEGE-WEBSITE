(function () {
  const {
    siteConfig,
    escapeHtml,
    renderHeader,
    renderFooter,
    renderLabCapabilities,
    renderLabPipeline,
    mountBenchGrid,
    observeReveals,
  } = window.IEDC;

  renderHeader("lab");
  renderFooter();
  mountBenchGrid("lab-grid-backdrop");

  const labLocation = document.getElementById("lab-location");
  if (labLocation) labLocation.textContent = siteConfig.location;

  renderLabCapabilities("lab-capabilities-grid");
  renderLabPipeline("lab-pipeline-steps");

  const emailLink = document.getElementById("coordinator-email");
  if (emailLink) {
    emailLink.textContent = siteConfig.coordinatorEmail;
    emailLink.href = `mailto:${siteConfig.coordinatorEmail}`;
  }

  const stepsEl = document.getElementById("submission-steps");
  const SUBMISSION_STEPS = [
    {
      title: "Document your prototype and BOM",
      detail:
        "Prepare at least one crisp bench photograph (16:9 or 16:10), a concise summary of the problem solved, and the part numbers for your controller, sensors, and power stage.",
    },
    {
      title: "Add your build entry to the portfolio",
      detail:
        "Append a new project object inside js/data.js (HARDWARE_PROJECTS) and place your prototype images inside images/projects/.",
    },
    {
      title: "Verify assets & open index.html",
      detail:
        "Run node scripts/validate-projects.mjs (optional) to verify unique slugs and image paths, or open index.html directly in your browser to preview.",
    },
  ];

  if (stepsEl) {
    stepsEl.innerHTML = SUBMISSION_STEPS.map(
      (step, index) => `
        <div class="panel-card reveal" style="flex-direction:row;align-items:flex-start;gap:1rem">
          <span class="mono" style="display:inline-flex;align-items:center;justify-content:center;width:1.75rem;height:1.75rem;flex-shrink:0;border-radius:var(--radius-md);background:var(--ink-primary);color:var(--surface-sheet);font-size:0.75rem;font-weight:500">${index + 1}</span>
          <div style="display:flex;flex-direction:column;gap:0.25rem">
            <h3 style="font-size:1rem;font-weight:600">${escapeHtml(step.title)}</h3>
            <p style="font-size:0.875rem;line-height:1.6;color:var(--ink-secondary)">${escapeHtml(step.detail)}</p>
          </div>
        </div>
      `
    ).join("");
  }

  observeReveals();
})();
