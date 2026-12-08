(function () {
  const {
    siteConfig,
    escapeHtml,
    renderHeader,
    renderFooter,
    mountBenchGrid,
    observeReveals,
  } = window.IEDC;

  renderHeader("lab");
  renderFooter();
  mountBenchGrid("lab-grid-backdrop");

  const labLocation = document.getElementById("lab-location");
  if (labLocation) labLocation.textContent = siteConfig.location;

  const capsGrid = document.getElementById("lab-capabilities-grid");
  if (capsGrid) {
    capsGrid.innerHTML = siteConfig.labCapabilities
      .map(
        (cap) => `
          <div class="panel-card reveal" style="justify-content:space-between">
            <div style="display:flex;flex-direction:column;gap:0.5rem">
              <h3 style="font-size:1.125rem;font-weight:600">${escapeHtml(cap.title)}</h3>
              <p style="font-size:0.875rem;line-height:1.6;color:var(--ink-muted)">${escapeHtml(cap.description)}</p>
            </div>
            <ul style="margin:0;padding:0.75rem 0 0;list-style:none;border-top:1px solid var(--hairline);display:flex;flex-direction:column;gap:0.4rem">
              ${cap.equipment
                .map(
                  (item) => `
                    <li class="mono" style="display:flex;align-items:center;gap:0.5rem;font-size:0.75rem">
                      <span style="width:6px;height:6px;border-radius:999px;background:var(--accent-solder);flex-shrink:0"></span>
                      <span>${escapeHtml(item)}</span>
                    </li>
                  `
                )
                .join("")}
            </ul>
          </div>
        `
      )
      .join("");
  }

  const pipelineEl = document.getElementById("lab-pipeline-steps");
  const STAGES = [
    {
      step: "01",
      title: "Schematic & CAD",
      detail: "KiCad layout, STEP enclosure, and BOM freeze",
    },
    {
      step: "02",
      title: "Bench Fabrication",
      detail: "2-layer PCB mill/reflow & carbon-nylon prints",
    },
    {
      step: "03",
      title: "Scope & Load Verify",
      detail: "Power rail ripple, bus decode & thermal check",
    },
    {
      step: "04",
      title: "IEDC Archive",
      detail: "Photos, BOM & firmware links published",
    },
  ];

  if (pipelineEl) {
    pipelineEl.innerHTML = `
      <svg aria-hidden="true" viewBox="0 0 800 24" preserveAspectRatio="none" class="pipeline-trace">
        <line x1="0" y1="12" x2="800" y2="12" stroke="var(--hairline)" stroke-width="2" />
        <line x1="0" y1="12" x2="800" y2="12" stroke="var(--accent-solder)" stroke-width="2" stroke-dasharray="16 24" class="trace-pulse-line" />
      </svg>
      ${STAGES.map(
        (stage) => `
          <div class="panel-card reveal" style="position:relative;z-index:1;padding:1rem;gap:0.5rem">
            <div style="display:flex;align-items:center;justify-content:space-between">
              <span class="mono" style="display:inline-flex;align-items:center;justify-content:center;width:2rem;height:2rem;border-radius:var(--radius-md);border:1px solid rgba(15,92,77,0.25);background:var(--accent-solder-soft);color:var(--accent-solder);font-size:0.75rem;font-weight:600">${stage.step}</span>
            </div>
            <h4 style="font-size:0.9375rem;font-weight:600">${escapeHtml(stage.title)}</h4>
            <p style="font-size:0.75rem;line-height:1.5;color:var(--ink-muted)">${escapeHtml(stage.detail)}</p>
          </div>
        `
      ).join("")}
    `;
  }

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
      title: "Add your build entry to the catalog",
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
          <span class="mono" style="display:inline-flex;align-items:center;justify-content:center;width:1.75rem;height:1.75rem;flex-shrink:0;border-radius:var(--radius-md);background:var(--accent-solder);color:var(--accent-solder-ink);font-size:0.75rem;font-weight:500">${index + 1}</span>
          <div style="display:flex;flex-direction:column;gap:0.25rem">
            <h3 style="font-size:1rem;font-weight:600">${escapeHtml(step.title)}</h3>
            <p style="font-size:0.875rem;line-height:1.6;color:var(--ink-muted)">${escapeHtml(step.detail)}</p>
          </div>
        </div>
      `
    ).join("");
  }

  observeReveals();
})();
