(function () {
  const {
    HARDWARE_DOMAINS,
    HARDWARE_PROJECTS,
    siteConfig,
    getFeaturedProject,
    getUniqueYears,
    getDomainCounts,
    filterProjects,
    escapeHtml,
    statusBadgeHtml,
    renderProjectCardHtml,
    renderHeader,
    renderFooter,
    mountBenchGrid,
    animateCounter,
  } = window.IEDC;

  renderHeader("archive");
  renderFooter();
  mountBenchGrid("hero-grid-backdrop");

  const featured = getFeaturedProject();
  const years = getUniqueYears();
  const domainCounts = getDomainCounts();
  const yearsRange =
    years.length > 1
      ? `${years[years.length - 1]}–${years[0]}`
      : String(years[0]);

  const heroLocation = document.getElementById("hero-location");
  const heroTagline = document.getElementById("hero-tagline");
  const heroDesc = document.getElementById("hero-description");
  const statBuilds = document.getElementById("stat-builds");
  const statDomains = document.getElementById("stat-domains");
  const statCohorts = document.getElementById("stat-cohorts");

  if (heroLocation) heroLocation.textContent = siteConfig.location;
  if (heroTagline) heroTagline.textContent = siteConfig.tagline;
  if (heroDesc) heroDesc.textContent = siteConfig.description;
  animateCounter(statBuilds, HARDWARE_PROJECTS.length);
  animateCounter(statDomains, HARDWARE_DOMAINS.length);
  if (statCohorts) statCohorts.textContent = yearsRange;

  // Render Featured Bench Card
  const benchFrame = document.getElementById("featured-bench-frame");
  const pins = featured.calloutPins || [];
  let activePinId = pins[0] ? pins[0].id : "";

  function renderFeaturedBench() {
    if (!benchFrame) return;
    const activePin = pins.find((p) => p.id === activePinId) || pins[0];

    const pinButtons = pins
      .map((pin, idx) => {
        const isSelected = activePin && activePin.id === pin.id;
        return `
          <button
            type="button"
            class="callout-pin${isSelected ? " is-active" : ""}"
            data-pin-id="${escapeHtml(pin.id)}"
            style="left:${pin.xPercent}%;top:${pin.yPercent}%"
            aria-label="Inspect ${escapeHtml(pin.label)}: ${escapeHtml(pin.spec)}"
            aria-pressed="${isSelected ? "true" : "false"}"
          >${idx + 1}</button>
        `;
      })
      .join("");

    const pinSelectorTabs = pins
      .map((pin, idx) => {
        const isSelected = activePin && activePin.id === pin.id;
        return `
          <button
            type="button"
            class="pin-tab${isSelected ? " is-active" : ""}"
            data-pin-id="${escapeHtml(pin.id)}"
            aria-label="Select subsystem ${idx + 1}: ${escapeHtml(pin.label)}"
          >${idx + 1}</button>
        `;
      })
      .join("");

    const inspectorHtml = activePin
      ? `
        <div class="pin-inspector">
          <div class="pin-spec-content" key="${escapeHtml(activePin.id)}">
            <div style="display:flex;flex-wrap:wrap;align-items:center;gap:0.5rem">
              <span style="font-size:0.75rem;font-weight:600">${escapeHtml(activePin.label)}</span>
              <span class="mono" style="font-size:0.75rem;color:var(--accent-solder)">${escapeHtml(activePin.spec)}</span>
            </div>
            <p style="font-size:0.75rem;color:var(--ink-muted)">${escapeHtml(activePin.detail)}</p>
          </div>
          <div class="pin-tabs">${pinSelectorTabs}</div>
        </div>
      `
      : "";

    benchFrame.innerHTML = `
      <div class="bench-frame-bar">
        <div class="bench-frame-label">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--accent-solder)" stroke-width="2" aria-hidden="true">
            <polygon points="12 2 2 7 12 12 22 7 12 2" />
            <polyline points="2 17 12 22 22 17" />
            <polyline points="2 12 12 17 22 12" />
          </svg>
          <span>Featured Bench Build</span>
          <span class="mono" style="color:var(--ink-muted)">${escapeHtml(featured.primaryPlatform)}</span>
        </div>
        ${statusBadgeHtml(featured.status)}
      </div>

      <div class="bench-stage">
        <img src="${escapeHtml(featured.coverImage)}" alt="${escapeHtml(featured.title)}" />
        ${pinButtons}
      </div>

      <div class="bench-frame-footer">
        ${inspectorHtml}
        <div class="bench-project-meta">
          <div>
            <h2 style="font-size:1.125rem;font-weight:600">${escapeHtml(featured.title)}</h2>
            <p style="font-size:0.75rem;color:var(--ink-muted)">
              ${escapeHtml(featured.team.map((m) => m.name).join(", "))} ·
              <span class="mono">${escapeHtml(featured.year)}</span>
            </p>
          </div>
          <a href="project.html?slug=${encodeURIComponent(featured.slug)}" class="btn btn-outline btn-sm">
            Open Spec Sheet
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path d="M7 17 17 7M7 7h10v10" />
            </svg>
          </a>
        </div>
      </div>
    `;

    benchFrame.querySelectorAll("[data-pin-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activePinId = btn.getAttribute("data-pin-id") || "";
        renderFeaturedBench();
      });
    });
  }

  renderFeaturedBench();

  // Filter State & Gallery
  const DOMAIN_TABS = ["All", ...HARDWARE_DOMAINS];
  const STATUS_OPTIONS = ["All", "Award Winner", "Deployed", "Prototype"];
  const params = new URLSearchParams(window.location.search);

  const state = {
    domain: DOMAIN_TABS.includes(params.get("domain"))
      ? params.get("domain")
      : "All",
    year:
      params.get("year") && years.includes(Number(params.get("year")))
        ? Number(params.get("year"))
        : "All",
    status: STATUS_OPTIONS.includes(params.get("status"))
      ? params.get("status")
      : "All",
    query: params.get("q") || "",
    sort: params.get("sort") === "alpha" ? "alpha" : "newest",
  };

  const domainTabsEl = document.getElementById("domain-tabs");
  const searchInput = document.getElementById("project-search");
  const searchClearBtn = document.getElementById("search-clear");
  const yearSelect = document.getElementById("year-filter");
  const statusSelect = document.getElementById("status-filter");
  const sortSelect = document.getElementById("sort-filter");
  const resetBtn = document.getElementById("reset-filters");
  const resultsCountEl = document.getElementById("results-count");
  const gridEl = document.getElementById("projects-grid");
  const emptyStateEl = document.getElementById("gallery-empty");
  const emptyResetBtn = document.getElementById("empty-reset-btn");

  if (yearSelect) {
    yearSelect.innerHTML =
      '<option value="All">All Years</option>' +
      years
        .map((y) => `<option value="${y}">${y} Cohort</option>`)
        .join("");
    yearSelect.value = state.year === "All" ? "All" : String(state.year);
  }

  if (statusSelect) statusSelect.value = state.status;
  if (sortSelect) sortSelect.value = state.sort;
  if (searchInput) searchInput.value = state.query;

  function syncUrl() {
    const nextParams = new URLSearchParams();
    if (state.domain !== "All") nextParams.set("domain", state.domain);
    if (state.year !== "All") nextParams.set("year", String(state.year));
    if (state.status !== "All") nextParams.set("status", state.status);
    if (state.query.trim()) nextParams.set("q", state.query.trim());
    if (state.sort !== "newest") nextParams.set("sort", state.sort);

    const qs = nextParams.toString();
    const target = qs
      ? `${window.location.pathname}?${qs}#archive`
      : `${window.location.pathname}#archive`;
    try {
      window.history.replaceState(null, "", target);
    } catch {
      // Ignore if running in a restricted origin
    }
  }

  function renderDomainTabs() {
    if (!domainTabsEl) return;
    domainTabsEl.innerHTML = DOMAIN_TABS.map((tab) => {
      const isActive = state.domain === tab;
      const count = domainCounts[tab] || 0;
      return `
        <button
          type="button"
          role="tab"
          aria-selected="${isActive ? "true" : "false"}"
          class="domain-tab${isActive ? " is-active" : ""}"
          data-domain="${escapeHtml(tab)}"
        >
          <span>${escapeHtml(tab)}</span>
          <span class="tab-count">${count}</span>
        </button>
      `;
    }).join("");

    domainTabsEl.querySelectorAll("[data-domain]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.domain = btn.getAttribute("data-domain") || "All";
        syncUrl();
        renderGallery();
      });
    });
  }

  function renderGallery() {
    renderDomainTabs();

    const filtered = filterProjects(state);
    const hasFilters =
      state.domain !== "All" ||
      state.year !== "All" ||
      state.status !== "All" ||
      state.query.trim().length > 0;

    if (resetBtn) {
      resetBtn.style.display = hasFilters ? "inline-flex" : "none";
    }
    if (searchClearBtn) {
      searchClearBtn.style.display = state.query ? "inline-flex" : "none";
    }
    if (resultsCountEl) {
      resultsCountEl.textContent = `Showing ${filtered.length} of ${domainCounts.All} builds`;
    }

    if (!gridEl || !emptyStateEl) return;

    if (filtered.length === 0) {
      gridEl.innerHTML = "";
      gridEl.style.display = "none";
      emptyStateEl.style.display = "flex";
    } else {
      emptyStateEl.style.display = "none";
      gridEl.style.display = "grid";
      gridEl.innerHTML = filtered
        .map((project, idx) => renderProjectCardHtml(project, idx))
        .join("");
    }
  }

  function resetAll() {
    state.domain = "All";
    state.year = "All";
    state.status = "All";
    state.query = "";
    state.sort = "newest";
    if (searchInput) searchInput.value = "";
    if (yearSelect) yearSelect.value = "All";
    if (statusSelect) statusSelect.value = "All";
    if (sortSelect) sortSelect.value = "newest";
    syncUrl();
    renderGallery();
  }

  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      state.query = e.target.value;
      syncUrl();
      renderGallery();
    });
  }

  if (searchClearBtn) {
    searchClearBtn.addEventListener("click", () => {
      state.query = "";
      if (searchInput) {
        searchInput.value = "";
        searchInput.focus();
      }
      syncUrl();
      renderGallery();
    });
  }

  if (yearSelect) {
    yearSelect.addEventListener("change", (e) => {
      state.year = e.target.value === "All" ? "All" : Number(e.target.value);
      syncUrl();
      renderGallery();
    });
  }

  if (statusSelect) {
    statusSelect.addEventListener("change", (e) => {
      state.status = e.target.value;
      syncUrl();
      renderGallery();
    });
  }

  if (sortSelect) {
    sortSelect.addEventListener("change", (e) => {
      state.sort = e.target.value === "alpha" ? "alpha" : "newest";
      syncUrl();
      renderGallery();
    });
  }

  if (resetBtn) resetBtn.addEventListener("click", resetAll);
  if (emptyResetBtn) emptyResetBtn.addEventListener("click", resetAll);

  const ctaLocation = document.getElementById("cta-location");
  if (ctaLocation) ctaLocation.textContent = siteConfig.location;

  renderGallery();
})();
