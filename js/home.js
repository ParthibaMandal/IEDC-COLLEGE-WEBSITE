(function () {
  const {
    HARDWARE_DOMAINS,
    HARDWARE_PROJECTS,
    siteConfig,
    getProjectBySlug,
    getSelectedProjects,
    getUniqueYears,
    getDomainCounts,
    filterProjects,
    escapeHtml,
    ICONS,
    statusBadgeHtml,
    renderProjectCardHtml,
    bindSaveButtons,
    renderHeader,
    setActiveNavKey,
    renderFooter,
    renderBenchGrid,
    observeOffscreenElement,
    renderLabCapabilities,
    renderLabPipeline,
  } = window.IEDC;

  renderHeader("selected");
  renderFooter();
  renderBenchGrid("hero-grid-backdrop");

  // Re-render header badge count when bookmarks change
  if (window.IEDCAuth) {
    window.IEDCAuth.subscribe(() => {
      renderHeader("selected");
    });
  }

  // Hero Metadata & Metrics
  const years = getUniqueYears();
  const yearsRange =
    years.length > 1
      ? `${years[years.length - 1]}–${years[0]}`
      : String(years[0]);

  const elLoc = document.getElementById("hero-location");
  const elStmt = document.getElementById("hero-statement");
  const elSub = document.getElementById("hero-subhead");
  const elBuilds = document.getElementById("stat-builds");
  const elDomains = document.getElementById("stat-domains");
  const elCohorts = document.getElementById("stat-cohorts");
  const elCtaLoc = document.getElementById("cta-location");

  function measureTextLines(containerEl, text) {
    const wordMatches = Array.from(text.matchAll(/\S+/g));
    if (wordMatches.length <= 1) return [text];

    const textNode = containerEl.firstChild;
    if (!textNode || textNode.nodeType !== Node.TEXT_NODE) return [text];

    const range = document.createRange();
    const lines = [];
    let lineStart = wordMatches[0].index;
    let prevWordEnd = lineStart + wordMatches[0][0].length;
    let currentTop = null;

    for (let i = 0; i < wordMatches.length; i += 1) {
      const start = wordMatches[i].index;
      const end = start + wordMatches[i][0].length;
      range.setStart(textNode, start);
      range.setEnd(textNode, end);
      const rects = range.getClientRects();
      const top = rects.length > 0 ? Math.round(rects[0].top) : currentTop;

      if (currentTop !== null && top !== null && Math.abs(top - currentTop) > 4) {
        lines.push(text.slice(lineStart, prevWordEnd));
        lineStart = start;
        currentTop = top;
      } else if (currentTop === null) {
        currentTop = top;
      }

      prevWordEnd = end;
    }

    lines.push(text.slice(lineStart));
    return lines.length > 0 ? lines : [text];
  }

  function startHeroTyping(el, fullText) {
    if (!el || !fullText) return;
    const reducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reducedMotion) {
      el.textContent = fullText;
      return;
    }

    el.classList.add("typing-host");
    el.innerHTML = `<span class="sr-only">${escapeHtml(fullText)}</span><span class="typing-ghost" aria-hidden="true">${escapeHtml(fullText)}</span><span class="typing-overlay" aria-hidden="true"></span>`;

    const ghostEl = el.querySelector(".typing-ghost");
    const overlayEl = el.querySelector(".typing-overlay");
    if (!ghostEl || !overlayEl) return;

    const caretEl = document.createElement("span");
    caretEl.className = "typing-caret is-blinking";

    let lines = measureTextLines(ghostEl, fullText);
    let lineNodes = [];
    let activeLineIdx = -1;
    let typedTotal = 0;
    let totalChars = lines.reduce((sum, line) => sum + line.length, 0);
    let rafId = 0;
    let timerId = 0;
    let finished = false;
    let lastWidth = el.clientWidth;

    function buildLines(progressCount) {
      overlayEl.textContent = "";
      lineNodes = lines.map(() => {
        const span = document.createElement("span");
        span.className = "typing-line";
        const textNode = document.createTextNode("");
        span.appendChild(textNode);
        overlayEl.appendChild(span);
        return { span, textNode };
      });
      activeLineIdx = -1;
      applyProgress(progressCount);
    }

    function applyProgress(progressCount) {
      let remaining = progressCount;
      let nextActiveIdx = lines.length - 1;

      for (let i = 0; i < lines.length; i += 1) {
        const lineText = lines[i];
        const { textNode } = lineNodes[i];
        if (remaining >= lineText.length && i < lines.length - 1) {
          if (textNode.nodeValue !== lineText) {
            textNode.nodeValue = lineText;
          }
          remaining -= lineText.length;
        } else {
          const sliceLen = Math.max(0, Math.min(lineText.length, remaining));
          const nextValue = lineText.slice(0, sliceLen);
          if (textNode.nodeValue !== nextValue) {
            textNode.nodeValue = nextValue;
          }
          nextActiveIdx = i;
          remaining = 0;
          for (let j = i + 1; j < lines.length; j += 1) {
            if (lineNodes[j].textNode.nodeValue !== "") {
              lineNodes[j].textNode.nodeValue = "";
            }
          }
          break;
        }
      }

      if (activeLineIdx !== nextActiveIdx && lineNodes[nextActiveIdx]) {
        activeLineIdx = nextActiveIdx;
        lineNodes[activeLineIdx].span.appendChild(caretEl);
      }
    }

    function relayoutLines() {
      if (finished) return;
      const nextLines = measureTextLines(ghostEl, fullText);
      const changed =
        nextLines.length !== lines.length ||
        nextLines.some((line, idx) => line !== lines[idx]);
      if (!changed) return;

      const prevTotal = totalChars || 1;
      const ratio = typedTotal / prevTotal;
      lines = nextLines;
      totalChars = lines.reduce((sum, line) => sum + line.length, 0);
      typedTotal = Math.min(totalChars, Math.round(ratio * totalChars));
      buildLines(typedTotal);
    }

    buildLines(0);

    const CHAR_INTERVAL_MS = 68;
    const START_DELAY_MS = 240;
    const HOLD_CARET_MS = 1600;
    let lastTick = 0;

    function frame(now) {
      if (finished) return;
      if (!lastTick) lastTick = now;

      if (now - lastTick >= CHAR_INTERVAL_MS) {
        lastTick = now;
        typedTotal += 1;
        caretEl.classList.remove("is-blinking");
        applyProgress(typedTotal);

        if (typedTotal >= totalChars) {
          finished = true;
          if (resizeObserver) resizeObserver.disconnect();
          caretEl.classList.add("is-blinking");
          timerId = window.setTimeout(() => {
            caretEl.classList.remove("is-blinking");
            caretEl.classList.add("is-done");
            timerId = window.setTimeout(() => {
              el.classList.remove("typing-host");
              el.textContent = fullText;
            }, 460);
          }, HOLD_CARET_MS);
          return;
        }
      }

      rafId = window.requestAnimationFrame(frame);
    }

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        relayoutLines();
      });
    }

    let resizeObserver = null;
    if (typeof ResizeObserver === "function") {
      resizeObserver = new ResizeObserver(() => {
        if (finished) return;
        const nextWidth = el.clientWidth;
        if (Math.abs(nextWidth - lastWidth) > 2) {
          lastWidth = nextWidth;
          relayoutLines();
        }
      });
      resizeObserver.observe(el);
    }

    timerId = window.setTimeout(() => {
      rafId = window.requestAnimationFrame(frame);
    }, START_DELAY_MS);

    window.addEventListener(
      "pagehide",
      () => {
        if (rafId) window.cancelAnimationFrame(rafId);
        if (timerId) window.clearTimeout(timerId);
        if (resizeObserver) resizeObserver.disconnect();
      },
      { once: true }
    );
  }

  if (elLoc) elLoc.textContent = siteConfig.location;
  if (elStmt) startHeroTyping(elStmt, siteConfig.heroStatement);
  if (elSub) elSub.textContent = siteConfig.heroSubhead;
  if (elBuilds) elBuilds.textContent = String(HARDWARE_PROJECTS.length).padStart(2, "0");
  if (elDomains) elDomains.textContent = String(HARDWARE_DOMAINS.length).padStart(2, "0");
  if (elCohorts) elCohorts.textContent = yearsRange;
  if (elCtaLoc) elCtaLoc.textContent = siteConfig.location;

  // Hero Specimen Deck (3 featured builds)
  const specimenRoot = document.getElementById("hero-specimen-deck");
  const specimenSlugs = [
    "autonomous-warehouse-rover",
    "emg-bionic-prosthetic-hand",
    "artix7-fpga-dsp-analyzer",
  ];
  const specimens = specimenSlugs
    .map((slug) => getProjectBySlug(slug))
    .filter(Boolean);
  let activeSpecimenIdx = 0;

  function renderSpecimenDeck(focusIdx) {
    if (!specimenRoot || specimens.length === 0) return;
    const current = specimens[activeSpecimenIdx] || specimens[0];
    const spec0 = current.keySpecs && current.keySpecs[0];

    specimenRoot.innerHTML = `
      <div class="min-w-0 overflow-hidden rounded-lg border border-border bg-card shadow-xs">
        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-background px-4 py-2.5">
          <div class="inline-flex items-center gap-2 text-xs font-medium">
            <span class="font-mono tabular-nums text-lab">0${activeSpecimenIdx + 1} / 0${specimens.length}</span>
            <span aria-hidden="true" class="text-border">·</span>
            <span>${escapeHtml(current.domain)}</span>
          </div>
          ${statusBadgeHtml(current.status, false)}
        </div>

        <div class="relative aspect-16/10 w-full overflow-hidden bg-muted">
          <img
            src="${escapeHtml(current.coverImage)}"
            alt="${escapeHtml(current.title)}"
            width="1280"
            height="720"
            fetchpriority="high"
            class="h-full w-full object-cover animate-enter"
          />
          <div class="pointer-events-none absolute inset-x-3 bottom-3 flex flex-wrap items-end justify-between gap-2">
            <span class="inline-flex min-w-0 items-center truncate rounded-xs border border-border/80 bg-card/95 px-2.5 py-1 font-mono text-[0.6875rem] font-medium text-foreground shadow-2xs backdrop-blur-xs">
              ${escapeHtml(current.primaryPlatform)}
            </span>
            ${
              spec0
                ? `<span class="hidden items-center rounded-xs border border-border/80 bg-card/95 px-2.5 py-1 font-mono text-[0.6875rem] tabular-nums text-lab shadow-2xs backdrop-blur-xs sm:inline-flex">${escapeHtml(spec0.label)}: ${escapeHtml(spec0.value)}</span>`
                : ""
            }
          </div>
        </div>

        <div role="tabpanel" class="flex flex-col gap-3 border-t border-border bg-background p-3.5 sm:p-4">
          <div class="flex items-start justify-between gap-3">
            <div class="min-w-0">
              <h2 class="truncate font-heading text-base font-semibold text-foreground">${escapeHtml(current.title)}</h2>
              <p class="mt-0.5 line-clamp-1 text-xs text-muted-foreground">${escapeHtml(current.tagline)}</p>
            </div>
            <a
              href="project.html?slug=${encodeURIComponent(current.slug)}"
              class="inline-flex h-9 shrink-0 items-center gap-1 rounded-sm border border-border bg-card px-3 text-xs font-medium text-foreground transition-colors duration-150 hover:border-lab hover:text-lab focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span>Inspect</span>
              ${ICONS.arrowUpRight("size-3.5")}
            </a>
          </div>

          <div role="tablist" aria-label="Featured bench specimens" class="grid grid-cols-3 gap-1.5">
            ${specimens
              .map((item, idx) => {
                const isSelected = idx === activeSpecimenIdx;
                const shortTitle = (item.title.split("—")[0] || item.title).trim();
                return `
                  <button
                    type="button"
                    role="tab"
                    tabindex="${isSelected ? "0" : "-1"}"
                    aria-selected="${isSelected ? "true" : "false"}"
                    data-specimen-idx="${idx}"
                    class="relative flex min-h-11 min-w-0 cursor-pointer flex-col items-start justify-center rounded-sm border px-2.5 py-1.5 text-left transition-colors duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                      isSelected
                        ? "border-lab bg-card text-foreground shadow-2xs"
                        : "border-border bg-card/55 text-muted-foreground hover:border-input hover:bg-card hover:text-foreground"
                    }"
                  >
                    ${isSelected ? '<span aria-hidden="true" class="absolute inset-x-0 top-0 h-0.5 rounded-t-sm bg-lab"></span>' : ""}
                    <span class="font-mono text-[0.6875rem] tabular-nums text-lab">0${idx + 1}</span>
                    <span class="w-full truncate text-xs font-medium">${escapeHtml(shortTitle)}</span>
                  </button>
                `;
              })
              .join("")}
          </div>
        </div>
      </div>
    `;

    specimenRoot.querySelectorAll("[data-specimen-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeSpecimenIdx = Number(btn.getAttribute("data-specimen-idx"));
        renderSpecimenDeck();
      });
      btn.addEventListener("keydown", (e) => {
        const idx = Number(btn.getAttribute("data-specimen-idx"));
        let nextIdx = null;
        if (e.key === "ArrowRight") nextIdx = (idx + 1) % specimens.length;
        else if (e.key === "ArrowLeft")
          nextIdx = (idx - 1 + specimens.length) % specimens.length;
        else if (e.key === "Home") nextIdx = 0;
        else if (e.key === "End") nextIdx = specimens.length - 1;
        if (nextIdx !== null) {
          e.preventDefault();
          activeSpecimenIdx = nextIdx;
          renderSpecimenDeck(nextIdx);
        }
      });
    });

    if (typeof focusIdx === "number") {
      const target = specimenRoot.querySelector(
        `[data-specimen-idx="${focusIdx}"]`
      );
      if (target) target.focus();
    }
  }

  renderSpecimenDeck();

  // Selected Spreads (#selected)
  const spreadsRoot = document.getElementById("selected-spreads");
  const selectedProjects = getSelectedProjects();
  const activePinsBySlug = {};
  selectedProjects.forEach((p) => {
    if (p.calloutPins && p.calloutPins[0]) {
      activePinsBySlug[p.slug] = p.calloutPins[0].id;
    }
  });

  function renderSelectedSpreads(focusTargetSelector) {
    if (!spreadsRoot) return;
    spreadsRoot.innerHTML = selectedProjects
      .map((project, index) => {
        const isFlipped = index % 2 === 1;
        const pins = project.calloutPins || [];
        const activePinId = activePinsBySlug[project.slug];
        const activePin =
          pins.length > 0
            ? pins.find((p) => p.id === activePinId) || pins[0]
            : null;
        const activePinIdx = activePin
          ? pins.findIndex((p) => p.id === activePin.id)
          : 0;

        const pinButtons = pins
          .map((pin, pIdx) => {
            const isSelected = activePin && activePin.id === pin.id;
            return `
              <button
                type="button"
                data-spread-slug="${escapeHtml(project.slug)}"
                data-pin-id="${escapeHtml(pin.id)}"
                data-pin-role="stage"
                style="left:${pin.xPercent}%;top:${pin.yPercent}%"
                aria-label="Inspect ${escapeHtml(pin.label)}: ${escapeHtml(pin.spec)}"
                aria-pressed="${isSelected ? "true" : "false"}"
                class="absolute inline-flex size-7 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-[1.5px] border-card font-mono text-xs font-medium tabular-nums text-card shadow-xs transition-[transform,background-color,box-shadow] duration-150 ease-[var(--ease-out-expo)] before:absolute before:-inset-2 before:rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lab focus-visible:ring-offset-2 active:scale-95 ${
                  isSelected
                    ? "callout-pin-active scale-110 bg-copper ring-2 ring-copper/40 ring-offset-2 ring-offset-card/90"
                    : "hover-pin-scale bg-foreground/88 hover:bg-lab"
                }"
              >
                ${pIdx + 1}
              </button>
            `;
          })
          .join("");

        const inspectorHtml = activePin
          ? `
            <div aria-live="polite" class="flex min-h-19 flex-col justify-between gap-3 border-t border-border bg-background px-4 py-3 sm:flex-row sm:items-center">
              <div class="flex flex-col gap-0.5 animate-enter">
                <div class="flex flex-wrap items-center gap-2">
                  <span class="font-mono text-[0.6875rem] tabular-nums text-copper">0${activePinIdx + 1} / 0${pins.length}</span>
                  <span class="text-xs font-semibold text-foreground">${escapeHtml(activePin.label)}</span>
                  <span class="font-mono text-xs text-lab">${escapeHtml(activePin.spec)}</span>
                </div>
                <p class="text-xs text-pretty text-muted-foreground">${escapeHtml(activePin.detail)}</p>
              </div>
              <div role="group" aria-label="Subsystem callouts" class="flex shrink-0 items-center gap-1.5">
                ${pins
                  .map((pin, pIdx) => {
                    const isSelected = activePin.id === pin.id;
                    return `
                      <button
                        type="button"
                        data-spread-slug="${escapeHtml(project.slug)}"
                        data-pin-id="${escapeHtml(pin.id)}"
                        data-pin-role="tab"
                        aria-label="Select subsystem ${pIdx + 1}: ${escapeHtml(pin.label)}"
                        aria-pressed="${isSelected ? "true" : "false"}"
                        class="inline-flex min-h-9 min-w-9 cursor-pointer items-center justify-center rounded-sm border px-2.5 py-1 font-mono text-xs tabular-nums transition-[transform,color,background-color,border-color] duration-150 ease-[var(--ease-out-expo)] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:min-h-8 sm:min-w-8 ${
                          isSelected
                            ? "border-lab bg-lab text-white"
                            : "border-border bg-card text-muted-foreground hover:border-input hover:text-foreground"
                        }"
                      >${pIdx + 1}</button>
                    `;
                  })
                  .join("")}
              </div>
            </div>
          `
          : "";

        return `
          <article class="grid items-center gap-8 lg:grid-cols-12 lg:gap-14">
            <div class="${isFlipped ? "lg:order-2 lg:col-span-7" : "lg:col-span-7"}">
              <div class="js-spread-frame group overflow-hidden rounded-lg border border-border bg-card shadow-xs">
                <div class="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-background px-4 py-2.5">
                  <div class="inline-flex min-w-0 flex-wrap items-center gap-2 text-xs font-medium">
                    <span class="font-mono tabular-nums text-muted-foreground">0${index + 1}</span>
                    <span aria-hidden="true" class="text-border">/</span>
                    <span>${escapeHtml(project.domain)}</span>
                    <span aria-hidden="true" class="hidden text-border sm:inline">·</span>
                    <span class="hidden font-mono text-muted-foreground sm:inline">${escapeHtml(project.primaryPlatform)}</span>
                  </div>
                  ${statusBadgeHtml(project.status, false)}
                </div>

                <div class="relative aspect-16/10 w-full overflow-hidden bg-muted">
                  <img
                    src="${escapeHtml(project.coverImage)}"
                    alt="${escapeHtml(project.title)}"
                    width="1280"
                    height="720"
                    ${index === 0 ? 'fetchpriority="high"' : 'loading="lazy"'}
                    class="hover-zoom-media h-full w-full object-cover"
                  />
                  ${pinButtons}
                </div>

                ${inspectorHtml}
              </div>
            </div>

            <div class="flex flex-col gap-5 lg:col-span-5 ${isFlipped ? "lg:order-1" : ""}">
              <div class="flex items-center gap-2.5 font-mono text-xs tabular-nums text-muted-foreground">
                <span>Featured Build 0${index + 1}</span>
                <span aria-hidden="true">·</span>
                <span>${escapeHtml(project.year)} ${escapeHtml(project.semester)}</span>
              </div>

              <h3 class="font-heading text-[clamp(1.5rem,2.5vw,2rem)] leading-[1.15] font-bold">${escapeHtml(project.title)}</h3>
              <p class="text-[0.9375rem] leading-relaxed text-muted-foreground">${escapeHtml(project.tagline)}</p>

              <dl class="grid grid-cols-2 gap-x-5 gap-y-3.5 border-y border-border py-4">
                ${project.keySpecs
                  .slice(0, 4)
                  .map(
                    (spec) => `
                  <div>
                    <dt class="text-xs text-muted-foreground">${escapeHtml(spec.label)}</dt>
                    <dd class="mt-0.5 font-mono text-[0.8125rem] font-medium tabular-nums text-foreground">${escapeHtml(spec.value)}</dd>
                  </div>
                `
                  )
                  .join("")}
              </dl>

              <div class="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-4">
                <p class="text-[0.8125rem] text-muted-foreground">
                  Built by <strong class="font-medium text-foreground">${escapeHtml(project.team.map((m) => m.name).join(", "))}</strong>
                </p>
                <a href="project.html?slug=${encodeURIComponent(project.slug)}" class="spread-cta-btn inline-flex items-center gap-1.5 rounded-md bg-primary px-3.5 text-xs font-medium text-primary-foreground transition-colors hover:bg-lab">
                  <span>Read Case Study</span>
                  ${ICONS.arrowUpRight("size-3.5")}
                </a>
              </div>
            </div>
          </article>
        `;
      })
      .join("");

    spreadsRoot.querySelectorAll(".js-spread-frame").forEach(observeOffscreenElement);

    spreadsRoot.querySelectorAll("[data-pin-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const slug = btn.getAttribute("data-spread-slug") || "";
        const pinId = btn.getAttribute("data-pin-id") || "";
        const role = btn.getAttribute("data-pin-role") || "stage";
        activePinsBySlug[slug] = pinId;
        renderSelectedSpreads(
          `[data-spread-slug="${slug}"][data-pin-id="${pinId}"][data-pin-role="${role}"]`
        );
      });
      btn.addEventListener("keydown", (e) => {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        const slug = btn.getAttribute("data-spread-slug") || "";
        const role = btn.getAttribute("data-pin-role") || "stage";
        const proj = selectedProjects.find((p) => p.slug === slug);
        const pins = (proj && proj.calloutPins) || [];
        if (pins.length === 0) return;
        e.preventDefault();
        const curIdx = pins.findIndex((p) => p.id === activePinsBySlug[slug]);
        const delta = e.key === "ArrowRight" ? 1 : -1;
        const nextPin = pins[(Math.max(0, curIdx) + delta + pins.length) % pins.length];
        activePinsBySlug[slug] = nextPin.id;
        renderSelectedSpreads(
          `[data-spread-slug="${slug}"][data-pin-id="${nextPin.id}"][data-pin-role="${role}"]`
        );
      });
    });

    if (focusTargetSelector) {
      const target = spreadsRoot.querySelector(focusTargetSelector);
      if (target) target.focus();
    }
  }

  renderSelectedSpreads();

  // Works Gallery (#works)
  const DOMAIN_TABS = ["All", ...HARDWARE_DOMAINS];
  const STATUS_OPTIONS = ["All", "Award Winner", "Deployed", "Prototype"];
  const params = new URLSearchParams(window.location.search);

  function getAllGalleryProjects() {
    return window.IEDCAuth
      ? window.IEDCAuth.getAllProjects()
      : HARDWARE_PROJECTS;
  }

  const initialAllYears = getUniqueYears(getAllGalleryProjects());
  const state = {
    domain: DOMAIN_TABS.includes(params.get("domain"))
      ? params.get("domain")
      : "All",
    year:
      params.get("year") && initialAllYears.includes(Number(params.get("year")))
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

  function syncUrl() {
    const qs = new URLSearchParams();
    if (state.domain !== "All") qs.set("domain", state.domain);
    if (state.year !== "All") qs.set("year", String(state.year));
    if (state.status !== "All") qs.set("status", state.status);
    if (state.query.trim()) qs.set("q", state.query.trim());
    if (state.sort !== "newest") qs.set("sort", state.sort);

    const str = qs.toString();
    const target = str
      ? `${window.location.pathname}?${str}#works`
      : `${window.location.pathname}#works`;
    try {
      window.history.replaceState(null, "", target);
    } catch {
      // Ignore under restricted origin
    }
  }

  function renderGallery() {
    const allProjects = getAllGalleryProjects();
    const allYears = getUniqueYears(allProjects);
    const domainCounts = getDomainCounts(allProjects);

    if (yearSelect) {
      yearSelect.innerHTML =
        '<option value="All">All Years</option>' +
        allYears
          .map((y) => `<option value="${y}">${y} Cohort</option>`)
          .join("");
      yearSelect.value = state.year === "All" ? "All" : String(state.year);
    }
    if (statusSelect) statusSelect.value = state.status;
    if (sortSelect) sortSelect.value = state.sort;
    if (searchInput && searchInput.value !== state.query) {
      searchInput.value = state.query;
    }

    if (domainTabsEl) {
      domainTabsEl.innerHTML = DOMAIN_TABS.map((tab) => {
        const isSelected = state.domain === tab;
        const count = domainCounts[tab] || 0;
        return `
          <button
            type="button"
            role="tab"
            aria-selected="${isSelected ? "true" : "false"}"
            data-domain="${escapeHtml(tab)}"
            class="inline-flex h-9 flex-none cursor-pointer items-center gap-1.5 rounded-sm border px-3 text-[0.8125rem] font-medium whitespace-nowrap transition-colors active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              isSelected
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-muted-foreground hover:border-input hover:text-foreground"
            }"
          >
            <span>${escapeHtml(tab)}</span>
            <span class="font-mono text-[0.6875rem] tabular-nums opacity-75">${count}</span>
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

    const filtered = filterProjects(state, allProjects);
    const hasFilters =
      state.domain !== "All" ||
      state.year !== "All" ||
      state.status !== "All" ||
      state.query.trim().length > 0;

    if (resetBtn) resetBtn.classList.toggle("hidden", !hasFilters);
    if (searchClearBtn && searchKbd) {
      const hasQ = state.query.length > 0;
      searchClearBtn.classList.toggle("hidden", !hasQ);
      searchKbd.classList.toggle("hidden", hasQ);
    }
    if (resultsCountEl) {
      resultsCountEl.textContent = `Showing ${filtered.length} of ${domainCounts.All} builds`;
    }

    if (activeFiltersEl) {
      const chips = [];
      if (state.domain !== "All")
        chips.push({ key: "domain", label: `Discipline: ${state.domain}` });
      if (state.year !== "All")
        chips.push({ key: "year", label: `Cohort: ${state.year}` });
      if (state.status !== "All")
        chips.push({ key: "status", label: `Status: ${state.status}` });
      if (state.query.trim())
        chips.push({ key: "query", label: `Search: “${state.query.trim()}”` });

      if (chips.length === 0) {
        activeFiltersEl.classList.add("hidden");
        activeFiltersEl.innerHTML = "";
      } else {
        activeFiltersEl.classList.remove("hidden");
        activeFiltersEl.innerHTML =
          chips
            .map(
              (chip) => `
              <button
                type="button"
                data-clear-chip="${chip.key}"
                aria-label="Remove ${escapeHtml(chip.label)}"
                class="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border border-border bg-card px-2.5 py-1 text-xs text-foreground transition-colors hover:border-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97]"
              >
                <span>${escapeHtml(chip.label)}</span>
                ${ICONS.x("size-3")}
              </button>
            `
            )
            .join("") +
          `<button type="button" id="chips-clear-all" class="cursor-pointer rounded-sm px-2 py-1 text-xs font-medium text-muted-foreground hover:text-foreground">Clear all</button>`;

        activeFiltersEl
          .querySelectorAll("[data-clear-chip]")
          .forEach((btn) => {
            btn.addEventListener("click", () => {
              const key = btn.getAttribute("data-clear-chip");
              if (key === "domain") state.domain = "All";
              if (key === "year") state.year = "All";
              if (key === "status") state.status = "All";
              if (key === "query") state.query = "";
              syncUrl();
              renderGallery();
            });
          });
        const clrAll = document.getElementById("chips-clear-all");
        if (clrAll) clrAll.addEventListener("click", resetAll);
      }
    }

    if (!gridEl || !emptyStateEl) return;

    if (filtered.length === 0) {
      gridEl.classList.add("hidden");
      gridEl.innerHTML = "";
      emptyStateEl.classList.remove("hidden");
      emptyStateEl.classList.add("flex");
    } else {
      emptyStateEl.classList.add("hidden");
      emptyStateEl.classList.remove("flex");
      gridEl.classList.remove("hidden");
      gridEl.className =
        filtered.length === 2
          ? "grid gap-x-6 gap-y-8 sm:grid-cols-2"
          : "grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3";

      gridEl.innerHTML = filtered
        .map((project, idx) => {
          const shouldSpanTwo =
            filtered.length === 1 ||
            (filtered.length === 4 && (idx === 0 || idx === 3)) ||
            (filtered.length === 7 && (idx === 0 || idx === 6));
          const spanClass =
            filtered.length === 1
              ? "sm:col-span-2 lg:col-span-3"
              : shouldSpanTwo
                ? "sm:col-span-2 lg:col-span-2"
                : "";
          return renderProjectCardHtml(project, {
            priority: idx < 3,
            className: spanClass,
          });
        })
        .join("");
      bindSaveButtons(gridEl);
    }
  }

  function resetAll() {
    state.domain = "All";
    state.year = "All";
    state.status = "All";
    state.query = "";
    state.sort = "newest";
    if (searchInput) searchInput.value = "";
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

  // `/` shortcut focuses search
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
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      searchInput.scrollIntoView({
        behavior: reduced ? "auto" : "smooth",
        block: "center",
      });
    }
  });

  // Capabilities, Pipeline & People Roster
  renderLabCapabilities("home-capabilities-grid");
  renderLabPipeline(
    "home-pipeline-steps",
    "Every documented build moves from schematic capture and physical bring-up to verified test bench sign-off."
  );

  function getInitials(name) {
    return String(name || "")
      .replace(/^(Dr\.|Prof\.)\s+/i, "")
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => (part[0] || "").toUpperCase())
      .join("");
  }

  const peopleGrid = document.getElementById("people-roster-grid");
  if (peopleGrid && Array.isArray(siteConfig.labPeople)) {
    peopleGrid.innerHTML = siteConfig.labPeople
      .map(
        (person, idx) => `
          <div class="flex flex-col justify-between gap-5 p-5 sm:border-b sm:border-border sm:odd:border-r lg:border-b-0 lg:odd:border-r-0">
            <div class="flex flex-col gap-3">
              <div class="flex items-center justify-between gap-3">
                <span class="inline-flex size-9 items-center justify-center rounded-sm border border-lab/25 bg-lab-soft font-mono text-xs font-semibold text-lab">${escapeHtml(getInitials(person.name))}</span>
                <span class="font-mono text-xs tabular-nums text-muted-foreground">0${idx + 1}</span>
              </div>
              <div class="flex flex-col gap-0.5">
                <span class="font-mono text-xs text-lab">${escapeHtml(person.role)}</span>
                <h3 class="font-heading text-[1.0625rem] font-semibold text-foreground">${escapeHtml(person.name)}</h3>
                <p class="text-xs text-muted-foreground">${escapeHtml(person.department)}</p>
              </div>
            </div>
            <div class="border-t border-border pt-3">
              <p class="text-[0.8125rem] leading-relaxed text-pretty text-muted-foreground">${escapeHtml(person.focus)}</p>
            </div>
          </div>
        `
      )
      .join("");
  }

  // Scroll spy for homepage sections
  if (typeof IntersectionObserver !== "undefined") {
    const sectionIds = ["selected", "works", "capabilities", "people"];
    const spy = new IntersectionObserver(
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
      if (el) spy.observe(el);
    });
  }

  renderGallery();
})();
