(function () {
  const {
    HARDWARE_DOMAINS,
    HARDWARE_PROJECTS,
    siteConfig,
    getProjectBySlug,
    getFeaturedProject,
    getUniqueYears,
    getDomainCounts,
    filterProjects,
    escapeHtml,
    statusBadgeHtml,
    renderProjectCardHtml,
    renderHeader,
    setActiveNavKey,
    renderFooter,
    renderLabCapabilities,
    renderLabPipeline,
    mountBenchGrid,
    animateCounter,
    observeReveals,
  } = window.IEDC;

  renderHeader("selected");
  renderFooter();
  mountBenchGrid("hero-grid-backdrop");

  const years = getUniqueYears();
  const domainCounts = getDomainCounts();
  const yearsRange =
    years.length > 1
      ? `${years[years.length - 1]}–${years[0]}`
      : String(years[0]);

  const heroLocation = document.getElementById("hero-location");
  const heroStatement = document.getElementById("hero-statement");
  const heroSubhead = document.getElementById("hero-subhead");
  const statBuilds = document.getElementById("stat-builds");
  const statDomains = document.getElementById("stat-domains");
  const statCohorts = document.getElementById("stat-cohorts");

  if (heroLocation) heroLocation.textContent = siteConfig.location;
  if (heroStatement) heroStatement.textContent = siteConfig.heroStatement;
  if (heroSubhead) heroSubhead.textContent = siteConfig.heroSubhead;
  animateCounter(statBuilds, HARDWARE_PROJECTS.length);
  animateCounter(statDomains, HARDWARE_DOMAINS.length);
  if (statCohorts) statCohorts.textContent = yearsRange;

  // Render 2 Asymmetric Selected Flagship Spreads
  const spreadsRoot = document.getElementById("selected-spreads");
  const selectedProjects = (siteConfig.selectedSlugs || [])
    .map((slug) => getProjectBySlug(slug))
    .filter(Boolean);

  if (selectedProjects.length === 0) {
    selectedProjects.push(getFeaturedProject());
  }

  const firstProject = selectedProjects[0];
  const firstPins = (firstProject && firstProject.calloutPins) || [];
  let activePinId = firstPins[0] ? firstPins[0].id : "";

  function renderSelectedSpreads(focusTargetSelector) {
    if (!spreadsRoot) return;

    spreadsRoot.innerHTML = selectedProjects
      .map((project, idx) => {
        const isFlipped = idx % 2 === 1;
        const pins = project.calloutPins || [];
        const hasPins = pins.length > 0;
        const activePin =
          hasPins && (pins.find((p) => p.id === activePinId) || pins[0]);

        const pinButtons = hasPins
          ? pins
              .map((pin, pIdx) => {
                const isSelected = activePin && activePin.id === pin.id;
                return `
                  <button
                    type="button"
                    class="callout-pin${isSelected ? " is-active" : ""}"
                    data-pin-id="${escapeHtml(pin.id)}"
                    data-pin-role="stage"
                    style="left:${pin.xPercent}%;top:${pin.yPercent}%"
                    aria-label="Inspect ${escapeHtml(pin.label)}: ${escapeHtml(pin.spec)}"
                    aria-pressed="${isSelected ? "true" : "false"}"
                  >${pIdx + 1}</button>
                `;
              })
              .join("")
          : "";

        const pinTabs = hasPins
          ? pins
              .map((pin, pIdx) => {
                const isSelected = activePin && activePin.id === pin.id;
                return `
                  <button
                    type="button"
                    class="pin-tab${isSelected ? " is-active" : ""}"
                    data-pin-id="${escapeHtml(pin.id)}"
                    data-pin-role="tab"
                    aria-label="Select subsystem ${pIdx + 1}: ${escapeHtml(pin.label)}"
                    aria-pressed="${isSelected ? "true" : "false"}"
                  >${pIdx + 1}</button>
                `;
              })
              .join("")
          : "";

        const inspectorHtml = activePin
          ? `
            <div class="pin-inspector" aria-live="polite">
              <div class="pin-spec-content">
                <div style="display:flex;flex-wrap:wrap;align-items:center;gap:0.5rem">
                  <span style="font-size:0.75rem;font-weight:600">${escapeHtml(activePin.label)}</span>
                  <span class="mono" style="font-size:0.75rem;color:var(--accent-lab)">${escapeHtml(activePin.spec)}</span>
                </div>
                <p style="font-size:0.75rem;color:var(--ink-secondary)">${escapeHtml(activePin.detail)}</p>
              </div>
              <div class="pin-tabs" role="group" aria-label="Subsystem callouts">${pinTabs}</div>
            </div>
          `
          : "";

        const specsHtml = project.keySpecs
          .slice(0, 4)
          .map(
            (spec) => `
              <div>
                <dt>${escapeHtml(spec.label)}</dt>
                <dd>${escapeHtml(spec.value)}</dd>
              </div>
            `
          )
          .join("");

        return `
          <article class="spread-row${isFlipped ? " spread-row--flipped" : ""} reveal">
            <div class="spread-media">
              <div class="spread-frame">
                <div class="bench-frame-bar">
                  <div class="bench-frame-label">
                    <span class="mono" style="color:var(--ink-secondary)">0${idx + 1}</span>
                    <span>${escapeHtml(project.domain)}</span>
                    <span class="mono" style="color:var(--ink-secondary)">${escapeHtml(project.primaryPlatform)}</span>
                  </div>
                  ${statusBadgeHtml(project.status)}
                </div>
                <div class="bench-stage">
                  <img src="${escapeHtml(project.coverImage)}" alt="${escapeHtml(project.title)}" width="1280" height="720" ${idx === 0 ? 'fetchpriority="high"' : 'loading="lazy"'} />
                  ${pinButtons}
                </div>
                ${inspectorHtml}
              </div>
            </div>

            <div class="spread-content">
              <div class="spread-index">
                <span>Featured Build 0${idx + 1}</span>
                <span>·</span>
                <span>${escapeHtml(project.year)} ${escapeHtml(project.semester)}</span>
              </div>

              <h3 class="spread-title">${escapeHtml(project.title)}</h3>

              <p class="spread-summary">${escapeHtml(project.tagline)}</p>

              <dl class="spread-specs">${specsHtml}</dl>

              <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:1rem">
                <p style="font-size:0.8125rem;color:var(--ink-secondary)">
                  Built by <strong style="font-weight:500;color:var(--ink-primary)">${escapeHtml(project.team.map((m) => m.name).join(", "))}</strong>
                </p>
                <a href="project.html?slug=${encodeURIComponent(project.slug)}" class="btn btn-primary btn-sm">
                  Read Case Study
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                    <path d="M7 17 17 7M7 7h10v10" />
                  </svg>
                </a>
              </div>
            </div>
          </article>
        `;
      })
      .join("");

    spreadsRoot.querySelectorAll("[data-pin-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const pinId = btn.getAttribute("data-pin-id") || "";
        const role = btn.getAttribute("data-pin-role") || "stage";
        activePinId = pinId;
        renderSelectedSpreads(
          `[data-pin-id="${pinId}"][data-pin-role="${role}"]`
        );
        spreadsRoot
          .querySelectorAll(".reveal")
          .forEach((el) => el.classList.add("is-visible"));
      });

      btn.addEventListener("keydown", (e) => {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        e.preventDefault();
        const role = btn.getAttribute("data-pin-role") || "stage";
        const currentIdx = firstPins.findIndex((p) => p.id === activePinId);
        if (currentIdx === -1 || firstPins.length === 0) return;
        const delta = e.key === "ArrowRight" ? 1 : -1;
        const nextIdx =
          (currentIdx + delta + firstPins.length) % firstPins.length;
        const nextPin = firstPins[nextIdx];
        activePinId = nextPin.id;
        renderSelectedSpreads(
          `[data-pin-id="${nextPin.id}"][data-pin-role="${role}"]`
        );
        spreadsRoot
          .querySelectorAll(".reveal")
          .forEach((el) => el.classList.add("is-visible"));
      });
    });

    if (focusTargetSelector) {
      const target = spreadsRoot.querySelector(focusTargetSelector);
      if (target) target.focus();
    }
  }

  renderSelectedSpreads();

  // Filter State & Complete Works Grid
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
  const searchKbd = document.getElementById("search-kbd");
  const searchClearBtn = document.getElementById("search-clear");
  const yearSelect = document.getElementById("year-filter");
  const statusSelect = document.getElementById("status-filter");
  const sortSelect = document.getElementById("sort-filter");
  const resetBtn = document.getElementById("reset-filters");
  const activeFiltersEl = document.getElementById("active-filters");
  const resultsCountEl = document.getElementById("results-count");
  const gridEl = document.getElementById("projects-grid");
  const emptyStateEl = document.getElementById("gallery-empty");
  const emptyResetBtn = document.getElementById("empty-reset-btn");

  if (yearSelect) {
    yearSelect.innerHTML =
      '<option value="All">All Years</option>' +
      years.map((y) => `<option value="${y}">${y} Cohort</option>`).join("");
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
      ? `${window.location.pathname}?${qs}#works`
      : `${window.location.pathname}#works`;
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

  function renderActiveChips() {
    if (!activeFiltersEl) return;
    const chips = [];
    if (state.domain !== "All") {
      chips.push({ key: "domain", label: `Discipline: ${state.domain}` });
    }
    if (state.year !== "All") {
      chips.push({ key: "year", label: `Cohort: ${state.year}` });
    }
    if (state.status !== "All") {
      chips.push({ key: "status", label: `Status: ${state.status}` });
    }
    if (state.query.trim()) {
      chips.push({ key: "query", label: `Search: “${state.query.trim()}”` });
    }

    if (chips.length === 0) {
      activeFiltersEl.innerHTML = "";
      activeFiltersEl.style.display = "none";
      return;
    }

    activeFiltersEl.style.display = "flex";
    activeFiltersEl.innerHTML =
      chips
        .map(
          (chip) => `
            <button type="button" class="filter-chip" data-clear-key="${chip.key}" aria-label="Remove ${escapeHtml(chip.label)}">
              <span>${escapeHtml(chip.label)}</span>
              <span aria-hidden="true">×</span>
            </button>
          `
        )
        .join("") +
      `<button type="button" class="btn btn-ghost btn-sm" id="chips-clear-all" style="height:1.75rem;padding-inline:0.5rem;font-size:0.75rem">Clear all</button>`;

    activeFiltersEl.querySelectorAll("[data-clear-key]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-clear-key");
        if (key === "domain") state.domain = "All";
        if (key === "year") {
          state.year = "All";
          if (yearSelect) yearSelect.value = "All";
        }
        if (key === "status") {
          state.status = "All";
          if (statusSelect) statusSelect.value = "All";
        }
        if (key === "query") {
          state.query = "";
          if (searchInput) searchInput.value = "";
        }
        syncUrl();
        renderGallery();
      });
    });

    const clearAll = document.getElementById("chips-clear-all");
    if (clearAll) clearAll.addEventListener("click", resetAll);
  }

  function renderGallery() {
    renderDomainTabs();
    renderActiveChips();

    const filtered = filterProjects(state);
    const hasFilters =
      state.domain !== "All" ||
      state.year !== "All" ||
      state.status !== "All" ||
      state.query.trim().length > 0;

    if (resetBtn) {
      resetBtn.style.display = hasFilters ? "inline-flex" : "none";
    }
    if (searchClearBtn && searchKbd) {
      const hasQuery = state.query.length > 0;
      searchClearBtn.style.display = hasQuery ? "inline-flex" : "none";
      searchKbd.style.display = hasQuery ? "none" : "inline-block";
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

  document.addEventListener("keydown", (e) => {
    if (
      e.key === "/" &&
      !e.metaKey &&
      !e.ctrlKey &&
      !e.altKey &&
      searchInput &&
      document.activeElement &&
      !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)
    ) {
      e.preventDefault();
      searchInput.focus();
      searchInput.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  });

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

  // Capabilities, Pipeline & People Roster
  renderLabCapabilities("home-capabilities-grid");
  renderLabPipeline("home-pipeline-steps");

  const peopleGrid = document.getElementById("people-roster-grid");
  if (peopleGrid && Array.isArray(siteConfig.labPeople)) {
    peopleGrid.innerHTML = siteConfig.labPeople
      .map(
        (person) => `
          <div class="person-card reveal">
            <div style="display:flex;flex-direction:column;gap:0.25rem">
              <span class="mono" style="font-size:0.75rem;color:var(--accent-lab)">${escapeHtml(person.role)}</span>
              <h3 style="font-size:1.0625rem;font-weight:600">${escapeHtml(person.name)}</h3>
              <span style="font-size:0.75rem;color:var(--ink-secondary)">${escapeHtml(person.department)}</span>
            </div>
            <p style="font-size:0.8125rem;line-height:1.5;color:var(--ink-secondary);padding-top:0.75rem;border-top:1px solid var(--hairline)">
              ${escapeHtml(person.focus)}
            </p>
          </div>
        `
      )
      .join("");
  }

  const ctaLocation = document.getElementById("cta-location");
  if (ctaLocation) ctaLocation.textContent = siteConfig.location;

  // Header Section Scroll Spy
  if ("IntersectionObserver" in window) {
    const sectionIds = ["selected", "works", "capabilities", "people"];
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveNavKey(entry.target.id);
          }
        });
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
    );
    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) sectionObserver.observe(el);
    });
  }

  renderGallery();
  observeReveals();
})();
