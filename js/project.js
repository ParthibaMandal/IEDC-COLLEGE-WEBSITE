(function () {
  const {
    siteConfig,
    getProjectBySlug,
    getFeaturedProject,
    getRelatedProjects,
    escapeHtml,
    statusBadgeHtml,
    renderProjectCardHtml,
    renderHeader,
    renderFooter,
    observeReveals,
  } = window.IEDC;

  renderHeader("works");
  renderFooter();

  const params = new URLSearchParams(window.location.search);
  const slug = params.get("slug");
  const project = (slug && getProjectBySlug(slug)) || getFeaturedProject();
  const root = document.getElementById("project-detail-root");

  if (!root || !project) return;

  document.title = `${project.title} | ${siteConfig.shortName}`;

  const linksHtml = [
    project.links.github
      ? `<a href="${escapeHtml(project.links.github)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">Source &amp; Firmware</a>`
      : "",
    project.links.schematic
      ? `<a href="${escapeHtml(project.links.schematic)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">Schematics / PCB</a>`
      : "",
    project.links.cad
      ? `<a href="${escapeHtml(project.links.cad)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">CAD / STL</a>`
      : "",
    project.links.demoVideo
      ? `<a href="${escapeHtml(project.links.demoVideo)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">Demo Video</a>`
      : "",
  ]
    .filter(Boolean)
    .join("");

  const specsHtml = project.keySpecs
    .map(
      (spec) => `
        <div class="spec-row">
          <dt style="font-size:0.75rem;color:var(--ink-secondary)">${escapeHtml(spec.label)}</dt>
          <dd class="mono" style="margin:0;font-size:0.75rem;font-weight:500;text-align:right">${escapeHtml(spec.value)}</dd>
        </div>
      `
    )
    .join("");

  const teamHtml = project.team
    .map(
      (member) => `
        <li class="spec-row" style="align-items:flex-start">
          <div style="display:flex;flex-direction:column;gap:0.125rem">
            <span style="font-size:0.875rem;font-weight:500">${escapeHtml(member.name)}</span>
            <span style="font-size:0.75rem;color:var(--ink-secondary)">${escapeHtml(member.role)}</span>
            <span class="mono" style="font-size:0.6875rem;color:var(--ink-secondary)">${escapeHtml(member.department)} · Batch ${escapeHtml(member.batchYear)}</span>
          </div>
          ${
            member.githubUrl
              ? `<a href="${escapeHtml(member.githubUrl)}" target="_blank" rel="noopener noreferrer" style="font-size:0.75rem;font-weight:500;color:var(--accent-lab)">GitHub</a>`
              : ""
          }
        </li>
      `
    )
    .join("");

  const mentorHtml = project.mentor
    ? `
      <div style="padding-top:0.75rem;border-top:1px solid var(--hairline);font-size:0.75rem;color:var(--ink-secondary)">
        <strong style="color:var(--ink-primary)">Mentor:</strong> ${escapeHtml(project.mentor)}
      </div>
    `
    : "";

  const images = project.galleryImages || [
    { src: project.coverImage, caption: project.title },
  ];
  const thumbsHtml =
    images.length > 1
      ? `
        <div class="gallery-thumbs">
          ${images
            .map(
              (img, idx) => `
                <button
                  type="button"
                  class="thumb-btn${idx === 0 ? " is-active" : ""}"
                  data-gallery-idx="${idx}"
                  aria-label="View image ${idx + 1}: ${escapeHtml(img.caption)}"
                >
                  <img src="${escapeHtml(img.src)}" alt="${escapeHtml(img.caption)}" />
                </button>
              `
            )
            .join("")}
        </div>
      `
      : "";

  const categories = Array.from(new Set(project.bom.map((b) => b.category)));
  const related = getRelatedProjects(project, 3);

  root.innerHTML = `
    <div style="display:flex;flex-direction:column;gap:1.125rem">
      <nav aria-label="Breadcrumb" class="breadcrumb">
        <a href="index.html#works">All Builds</a>
        <span aria-hidden="true">/</span>
        <a href="index.html?domain=${encodeURIComponent(project.domain)}#works">${escapeHtml(project.domain)}</a>
        <span aria-hidden="true">/</span>
        <span style="color:var(--ink-primary);font-weight:500">${escapeHtml(project.title)}</span>
      </nav>

      <div class="detail-header">
        <div style="display:flex;flex-direction:column;gap:0.75rem">
          <div style="display:flex;flex-wrap:wrap;align-items:center;gap:0.5rem">
            <span class="badge badge-deployed">${escapeHtml(project.domain)}</span>
            ${statusBadgeHtml(project.status)}
            <span class="mono" style="font-size:0.75rem;color:var(--ink-secondary)">${escapeHtml(project.year)} · ${escapeHtml(project.semester)}</span>
          </div>
          <h1 style="font-size:clamp(1.75rem,3.4vw,2.75rem);font-weight:700;line-height:1.08">${escapeHtml(project.title)}</h1>
          <p style="max-width:46rem;font-size:1.0625rem;line-height:1.6;color:var(--ink-secondary)">${escapeHtml(project.tagline)}</p>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:0.5rem">${linksHtml}</div>
      </div>
    </div>

    <div class="detail-main-grid">
      <div>
        <figure class="gallery-main" style="margin:0">
          <div class="gallery-stage">
            <img id="gallery-main-img" src="${escapeHtml(images[0].src)}" alt="${escapeHtml(images[0].caption || project.title)}" />
          </div>
          <figcaption id="gallery-main-caption" class="gallery-caption">${escapeHtml(images[0].caption)}</figcaption>
        </figure>
        ${thumbsHtml}
      </div>

      <aside style="display:flex;flex-direction:column;gap:1rem">
        <div class="panel-card">
          <h2 style="font-size:1rem;font-weight:600">Key Specifications</h2>
          <div style="padding:0.5rem 0.75rem;border-radius:var(--radius-md);border:1px solid var(--hairline);background:var(--surface-canvas)">
            <div style="font-size:0.75rem;color:var(--ink-secondary)">Primary Platform</div>
            <div class="mono" style="font-size:0.875rem;font-weight:500">${escapeHtml(project.primaryPlatform)}</div>
          </div>
          <dl style="margin:0;display:flex;flex-direction:column;gap:0.75rem">${specsHtml}</dl>
        </div>

        <div class="panel-card">
          <h2 style="font-size:1rem;font-weight:600">Student Builders</h2>
          <ul style="margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:0.75rem">${teamHtml}</ul>
          ${mentorHtml}
        </div>
      </aside>
    </div>

    <section class="notes-grid reveal">
      <div class="panel-card">
        <h2 style="font-size:1.125rem;font-weight:600">Problem Statement</h2>
        <p style="font-size:0.875rem;line-height:1.65;color:var(--ink-secondary)">${escapeHtml(project.problemStatement)}</p>
      </div>
      <div class="panel-card">
        <h2 style="font-size:1.125rem;font-weight:600">System Architecture</h2>
        <p style="font-size:0.875rem;line-height:1.65;color:var(--ink-secondary)">${escapeHtml(project.architectureSummary)}</p>
      </div>
      <div class="panel-card">
        <h2 style="font-size:1.125rem;font-weight:600">Bench Findings &amp; Iterations</h2>
        <p style="font-size:0.875rem;line-height:1.65;color:var(--ink-secondary)">${escapeHtml(project.lessonsLearned)}</p>
      </div>
    </section>

    <section class="panel-card reveal">
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:0.75rem">
        <div>
          <h2 style="font-size:1.25rem;font-weight:600">Bill of Materials (BOM)</h2>
          <p style="font-size:0.75rem;color:var(--ink-secondary)">Key electronic and mechanical components used in this revision.</p>
        </div>
        <div id="bom-filter-tabs" style="display:flex;flex-wrap:wrap;gap:0.375rem">
          <button type="button" class="pin-tab is-active" data-bom-cat="All">All (${project.bom.length})</button>
          ${categories
            .map(
              (cat) =>
                `<button type="button" class="pin-tab" data-bom-cat="${escapeHtml(cat)}">${escapeHtml(cat)}</button>`
            )
            .join("")}
        </div>
      </div>

      <div class="bom-table-wrap">
        <table class="bom-table">
          <thead>
            <tr>
              <th>Component</th>
              <th>Part Number</th>
              <th>Category</th>
              <th style="text-align:right">Qty</th>
              <th>Notes</th>
            </tr>
          </thead>
          <tbody id="bom-tbody"></tbody>
        </table>
      </div>
    </section>

    <section style="display:flex;flex-direction:column;gap:1.25rem;padding-top:2rem;border-top:1px solid var(--hairline)">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:1rem">
        <h2 style="font-size:1.35rem;font-weight:600">Related Lab Builds</h2>
        <a href="index.html#works" class="btn btn-outline btn-sm">Back to Portfolio</a>
      </div>
      <div class="projects-grid">
        ${related.map((item, idx) => renderProjectCardHtml(item, idx)).join("")}
      </div>
    </section>
  `;

  // Gallery Switcher
  const mainImg = document.getElementById("gallery-main-img");
  const mainCaption = document.getElementById("gallery-main-caption");
  root.querySelectorAll("[data-gallery-idx]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.getAttribute("data-gallery-idx"));
      const next = images[idx];
      if (!next || !mainImg || !mainCaption) return;

      root
        .querySelectorAll("[data-gallery-idx]")
        .forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");

      mainImg.classList.add("is-switching");
      setTimeout(() => {
        mainImg.src = next.src;
        mainImg.alt = next.caption || project.title;
        mainCaption.textContent = next.caption || "";
        mainImg.classList.remove("is-switching");
      }, 110);
    });
  });

  // BOM Filtering & Part Copy
  const bomTbody = document.getElementById("bom-tbody");
  let activeBomCat = "All";

  function renderBomRows() {
    if (!bomTbody) return;
    const rows =
      activeBomCat === "All"
        ? project.bom
        : project.bom.filter((item) => item.category === activeBomCat);

    bomTbody.innerHTML = rows
      .map(
        (item) => `
          <tr>
            <td style="font-weight:500">${escapeHtml(item.partName)}</td>
            <td>
              <div style="display:inline-flex;align-items:center;gap:0.375rem">
                <code class="part-code">${escapeHtml(item.partNumber)}</code>
                <button type="button" class="btn btn-ghost btn-icon-xs" data-copy-part="${escapeHtml(item.partNumber)}" aria-label="Copy part number ${escapeHtml(item.partNumber)}">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                  </svg>
                </button>
              </div>
            </td>
            <td><span class="badge">${escapeHtml(item.category)}</span></td>
            <td class="mono" style="text-align:right">${escapeHtml(item.quantity)}</td>
            <td style="font-size:0.75rem;color:var(--ink-secondary)">${escapeHtml(item.notes || "—")}</td>
          </tr>
        `
      )
      .join("");

    bomTbody.querySelectorAll("[data-copy-part]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const part = btn.getAttribute("data-copy-part") || "";
        try {
          await navigator.clipboard.writeText(part);
          btn.innerHTML =
            '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--accent-lab)" stroke-width="2.5" aria-hidden="true"><polyline points="20 6 9 17 4 12" /></svg>';
          setTimeout(() => {
            renderBomRows();
          }, 1200);
        } catch {
          // Ignore clipboard restrictions
        }
      });
    });
  }

  root.querySelectorAll("[data-bom-cat]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeBomCat = btn.getAttribute("data-bom-cat") || "All";
      root
        .querySelectorAll("[data-bom-cat]")
        .forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      renderBomRows();
    });
  });

  renderBomRows();
  observeReveals();
})();
