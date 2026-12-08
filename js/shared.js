(function () {
  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function statusBadgeHtml(status) {
    if (status === "Award Winner") {
      return '<span class="badge badge-award">Award Winner</span>';
    }
    if (status === "Deployed") {
      return '<span class="badge badge-deployed">Deployed</span>';
    }
    return '<span class="badge badge-prototype">Prototype</span>';
  }

  function renderProjectCardHtml(project, index) {
    const builderLabel = project.team.length === 1 ? "builder" : "builders";
    const delayStyle =
      typeof index === "number"
        ? ` style="animation-delay:${index * 40}ms"`
        : "";

    return `
      <article class="editorial-card"${delayStyle}>
        <a href="project.html?slug=${encodeURIComponent(project.slug)}" class="editorial-card-link">
          <div class="editorial-card-media">
            <img src="${escapeHtml(project.coverImage)}" alt="${escapeHtml(project.title)}" width="1280" height="720" loading="lazy" />
            <span class="reticle-tl" aria-hidden="true"></span>
            <span class="reticle-br" aria-hidden="true"></span>
            <div class="card-badge-left">
              <span class="badge badge-domain">${escapeHtml(project.domain)}</span>
            </div>
            <div class="card-badge-right">${statusBadgeHtml(project.status)}</div>
          </div>
          <div class="editorial-card-body">
            <div>
              <div class="editorial-card-meta">
                <span>${escapeHtml(project.primaryPlatform)}</span>
                <span>${escapeHtml(project.year)}</span>
              </div>
              <h3 class="editorial-card-title">${escapeHtml(project.title)}</h3>
              <p class="editorial-card-tagline">${escapeHtml(project.tagline)}</p>
            </div>
            <div class="editorial-card-footer">
              <span>${project.team.length} ${builderLabel} · ${escapeHtml(project.semester)}</span>
              <span class="specs-link">
                Case Study
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                  <path d="M7 17 17 7M7 7h10v10" />
                </svg>
              </span>
            </div>
          </div>
        </a>
      </article>
    `;
  }

  function renderHeader(activeKey) {
    const header = document.getElementById("site-header");
    if (!header) return;

    const { siteConfig } = window.IEDC;
    const desktopLinks = siteConfig.navLinks
      .map((item) => {
        const activeClass = item.key === activeKey ? " is-active" : "";
        return `<a href="${item.href}" data-nav-key="${escapeHtml(item.key)}" class="nav-link${activeClass}">${escapeHtml(item.label)}</a>`;
      })
      .join("");

    const mobileLinks = siteConfig.navLinks
      .map((item) => {
        const activeClass = item.key === activeKey ? " is-active" : "";
        return `<a href="${item.href}" data-nav-key="${escapeHtml(item.key)}" class="nav-link drawer-link${activeClass}">${escapeHtml(item.label)}</a>`;
      })
      .join("");

    header.innerHTML = `
      <div class="container header-inner">
        <a href="index.html" class="brand-link">
          <span class="brand-mark" aria-hidden="true">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="4" y="4" width="16" height="16" rx="2" />
              <rect x="9" y="9" width="6" height="6" />
              <path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3" />
            </svg>
          </span>
          <span class="brand-text">
            <span class="brand-title">${escapeHtml(siteConfig.shortName)}</span>
            <span class="brand-subtitle">${escapeHtml(siteConfig.collegeName)}</span>
          </span>
        </a>

        <nav aria-label="Primary navigation" class="desktop-nav">
          ${desktopLinks}
          <a href="lab.html#submit" class="btn btn-primary btn-sm" style="margin-left:0.5rem">Submit a Build</a>
        </nav>

        <button type="button" id="mobile-menu-open" class="btn btn-outline btn-icon mobile-menu-btn" aria-label="Open navigation menu" aria-expanded="false" aria-controls="mobile-drawer">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </div>

      <div id="drawer-backdrop" class="drawer-backdrop" aria-hidden="true"></div>
      <aside id="mobile-drawer" class="mobile-drawer" role="dialog" aria-modal="true" aria-label="Mobile navigation" aria-hidden="true">
        <div class="drawer-head">
          <div class="brand-text">
            <span class="brand-title">${escapeHtml(siteConfig.shortName)}</span>
            <span class="brand-subtitle">${escapeHtml(siteConfig.collegeName)}</span>
          </div>
          <button type="button" id="mobile-menu-close" class="btn btn-ghost btn-icon" aria-label="Close navigation menu">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
        <nav class="drawer-nav">
          ${mobileLinks}
          <a href="lab.html#submit" class="btn btn-primary drawer-link" style="margin-top:0.5rem">Submit a Build</a>
        </nav>
      </aside>
    `;

    const openBtn = document.getElementById("mobile-menu-open");
    const closeBtn = document.getElementById("mobile-menu-close");
    const backdrop = document.getElementById("drawer-backdrop");
    const drawer = document.getElementById("mobile-drawer");
    let isOpen = false;

    function setDrawer(open) {
      if (open === isOpen) return;
      isOpen = open;
      backdrop.classList.toggle("is-open", open);
      drawer.classList.toggle("is-open", open);
      drawer.setAttribute("aria-hidden", open ? "false" : "true");
      openBtn.setAttribute("aria-expanded", open ? "true" : "false");
      document.body.style.overflow = open ? "hidden" : "";
      if (open) {
        closeBtn.focus();
      } else {
        openBtn.focus();
      }
    }

    openBtn.addEventListener("click", () => setDrawer(true));
    closeBtn.addEventListener("click", () => setDrawer(false));
    backdrop.addEventListener("click", () => setDrawer(false));
    drawer.querySelectorAll(".drawer-link").forEach((link) => {
      link.addEventListener("click", () => {
        isOpen = false;
        backdrop.classList.remove("is-open");
        drawer.classList.remove("is-open");
        drawer.setAttribute("aria-hidden", "true");
        openBtn.setAttribute("aria-expanded", "false");
        document.body.style.overflow = "";
      });
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && isOpen) setDrawer(false);
    });
  }

  function setActiveNavKey(activeKey) {
    document.querySelectorAll("[data-nav-key]").forEach((link) => {
      const match = link.getAttribute("data-nav-key") === activeKey;
      link.classList.toggle("is-active", match);
    });
  }

  function renderFooter() {
    const footer = document.getElementById("site-footer");
    if (!footer) return;
    const { siteConfig, HARDWARE_PROJECTS } = window.IEDC;

    footer.innerHTML = `
      <div class="container footer-inner">
        <div>
          <p class="brand-title">${escapeHtml(siteConfig.shortName)}</p>
          <p class="brand-subtitle">${escapeHtml(siteConfig.collegeName)} · ${escapeHtml(siteConfig.location)}</p>
        </div>
        <div class="footer-links">
          <span class="mono">${HARDWARE_PROJECTS.length} documented builds</span>
          <a href="index.html#selected">Selected Work</a>
          <a href="index.html#capabilities">Capabilities</a>
          <a href="lab.html#submit" style="color:var(--accent-lab);font-weight:500">Submit Project</a>
        </div>
      </div>
    `;
  }

  function renderLabCapabilities(containerId) {
    const el = document.getElementById(containerId);
    if (!el) return;
    const { siteConfig } = window.IEDC;

    el.innerHTML = siteConfig.labCapabilities
      .map(
        (cap) => `
          <div class="panel-card reveal" style="justify-content:space-between">
            <div style="display:flex;flex-direction:column;gap:0.5rem">
              <h3 style="font-size:1.125rem;font-weight:600">${escapeHtml(cap.title)}</h3>
              <p style="font-size:0.875rem;line-height:1.6;color:var(--ink-secondary)">${escapeHtml(cap.description)}</p>
            </div>
            <ul style="margin:0;padding:0.75rem 0 0;list-style:none;border-top:1px solid var(--hairline);display:flex;flex-direction:column;gap:0.4rem">
              ${cap.equipment
                .map(
                  (item) => `
                    <li class="mono" style="display:flex;align-items:center;gap:0.5rem;font-size:0.75rem">
                      <span style="width:6px;height:6px;border-radius:999px;background:var(--accent-lab);flex-shrink:0" aria-hidden="true"></span>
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

  function renderLabPipeline(containerId) {
    const el = document.getElementById(containerId);
    if (!el) return;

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
        title: "Portfolio Publish",
        detail: "Photos, BOM & firmware links documented",
      },
    ];

    el.innerHTML = `
      <svg aria-hidden="true" viewBox="0 0 800 24" preserveAspectRatio="none" class="pipeline-trace">
        <line x1="0" y1="12" x2="800" y2="12" stroke="var(--hairline)" stroke-width="2" />
        <line x1="0" y1="12" x2="800" y2="12" stroke="var(--accent-lab)" stroke-width="2" stroke-dasharray="16 24" class="trace-pulse-line" />
      </svg>
      ${STAGES.map(
        (stage) => `
          <div class="panel-card reveal" style="position:relative;z-index:1;padding:1rem;gap:0.5rem">
            <div style="display:flex;align-items:center;justify-content:space-between">
              <span class="mono" style="display:inline-flex;align-items:center;justify-content:center;width:2rem;height:2rem;border-radius:var(--radius-md);border:1px solid rgba(14,90,76,0.25);background:var(--accent-lab-soft);color:var(--accent-lab);font-size:0.75rem;font-weight:600">${stage.step}</span>
            </div>
            <h4 style="font-size:0.9375rem;font-weight:600">${escapeHtml(stage.title)}</h4>
            <p style="font-size:0.75rem;line-height:1.5;color:var(--ink-secondary)">${escapeHtml(stage.detail)}</p>
          </div>
        `
      ).join("")}
    `;
  }

  function mountBenchGrid(containerId) {
    const el = document.getElementById(containerId);
    if (!el) return;

    const cells = [
      [2, 1],
      [5, 3],
      [9, 2],
      [14, 1],
      [18, 4],
      [22, 2],
      [27, 3],
      [31, 1],
      [11, 5],
      [24, 5],
    ];

    const rects = cells
      .map(
        ([col, row], idx) =>
          `<rect class="grid-pulse-cell" width="31" height="31" x="${col * 32 + 0.5}" y="${row * 32 + 0.5}" style="animation-delay:${idx * 0.45}s"></rect>`
      )
      .join("");

    el.innerHTML = `
      <svg aria-hidden="true" class="bench-grid-svg">
        <defs>
          <pattern id="bench-grid-pattern" width="32" height="32" patternUnits="userSpaceOnUse">
            <path d="M 32 0 L 0 0 0 32" fill="none" stroke="currentColor" stroke-width="1" stroke-opacity="0.65"></path>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#bench-grid-pattern)"></rect>
        <g>${rects}</g>
      </svg>
    `;
  }

  function animateCounter(el, target) {
    if (!el) return;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduced) {
      el.textContent = String(target);
      return;
    }

    const duration = 650;
    const start = performance.now();
    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = String(Math.round(eased * target));
      if (progress < 1) {
        requestAnimationFrame(tick);
      }
    }
    requestAnimationFrame(tick);
  }

  function observeReveals() {
    const nodes = document.querySelectorAll(".reveal");
    if (!nodes.length) return;
    if (!("IntersectionObserver" in window)) {
      nodes.forEach((n) => n.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    nodes.forEach((node) => observer.observe(node));
  }

  window.IEDC = Object.assign(window.IEDC || {}, {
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
  });
})();
