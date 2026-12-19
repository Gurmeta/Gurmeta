import { PROFILE, SKILL_GROUPS, PROJECTS, CERTIFICATIONS } from './profile-data.js';

const SECTION_DEFS = [
  { key: 'overview', label: 'Overview' },
  { key: 'badges', label: 'Badges' },
  { key: 'stack', label: 'Stack banner' },
  { key: 'skillsTable', label: 'Tech table' },
  { key: 'projects', label: 'Projects' },
  { key: 'footer', label: 'Footer banner' },
];

const PROJECT_CATEGORIES = [
  'All',
  'DevOps & Security',
  'Backend & API',
  'Cloud & IaC',
  'Web & Multilingual',
];

const CERT_FILTERS = ['All', 'Google Cloud', 'Cisco', 'HashiCorp', 'LPI', 'Fortinet'];

const XMB_CATEGORIES = [
  {
    key: 'overview',
    label: 'Overview',
    icon: `<svg class="xmb-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 8v4l2.5 1.8"/></svg>`,
  },
  {
    key: 'badges',
    label: 'Badges',
    icon: `<svg class="xmb-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 4v5c0 5-3.5 8-7 9-3.5-1-7-4-7-9V7l7-4z"/><path d="M9 12l2 2 4-4"/></svg>`,
  },
  {
    key: 'projects',
    label: 'Projects',
    icon: `<svg class="xmb-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="14" rx="2"/><path d="M8 20h8M12 18v2"/></svg>`,
  },
  {
    key: 'stack',
    label: 'Stack',
    icon: `<svg class="xmb-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 13l9 5 9-5"/><path d="M3 17l9 5 9-5"/></svg>`,
  },
  {
    key: 'readme',
    label: 'README',
    icon: `<svg class="xmb-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h6"/></svg>`,
  },
];

function createDefaultState() {
  return {
    theme: 'vaio',
    mode: 'balanced',
    xmbCat: 'badges',
    xmbIndex: 0,
    sections: {
      overview: true,
      badges: true,
      stack: true,
      skillsTable: true,
      projects: true,
      footer: true,
    },
    includedProjects: new Set(PROJECTS.filter((p) => p.defaultIncluded).map((p) => p.id)),
    projectFilter: 'All',
    certFilter: 'All',
  };
}

let state = createDefaultState();

// DOM
const elXmbRail = document.getElementById('xmbRail');
const elXmbSublist = document.getElementById('xmbSublist');
const elXmbDetail = document.getElementById('xmbDetail');
const elCertFilters = document.getElementById('certFilters');
const elBadgesGrid = document.getElementById('badgesGrid');
const elProjectFilters = document.getElementById('projectFilters');
const elProjectsGrid = document.getElementById('projectsGrid');
const elProjectCounter = document.getElementById('projectCounter');
const elSectionToggles = document.getElementById('sectionToggles');
const elMdOutput = document.getElementById('mdOutput');
const elMdStats = document.getElementById('mdStats');
const elMdFeedback = document.getElementById('mdFeedback');
const elHeaderStatus = document.getElementById('headerCopyStatus');
const elModal = document.getElementById('lightboxModal');
const elModalTitle = document.getElementById('modalTitle');
const elModalMedia = document.getElementById('modalMedia');
const elModalKicker = document.getElementById('modalKicker');
const elModalDesc = document.getElementById('modalDesc');
const elModalExtra = document.getElementById('modalExtra');
const elModalFoot = document.getElementById('modalFoot');

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeMdHtml(str) {
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/* Subtle Drifting Silk Ribbon Overlay on top of the blurred Edelweiss wallpaper */
function initWaveCanvas() {
  const canvas = document.getElementById('xmbWaves');
  const ctx = canvas.getContext('2d');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let width = 0;
  let height = 0;
  let t = 0;

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawSilk(baseY, amp, freq, phase, alpha) {
    ctx.beginPath();
    for (let x = 0; x <= width + 24; x += 24) {
      const y = baseY + Math.sin(x * freq + phase) * amp;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    for (let x = width + 24; x >= 0; x -= 24) {
      const y = baseY + 76 + Math.sin(x * freq + phase + 0.52) * (amp * 0.8);
      ctx.lineTo(x, y);
    }
    ctx.closePath();
    const grad = ctx.createLinearGradient(0, baseY - amp, 0, baseY + 90);
    grad.addColorStop(0, `rgba(255, 255, 255, ${alpha * 0.34})`);
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = grad;
    ctx.fill();
  }

  function frame() {
    ctx.clearRect(0, 0, width, height);
    drawSilk(height * 0.32, 34, 0.0021, t * 0.4, 0.45);
    drawSilk(height * 0.62, 40, 0.0017, -t * 0.34 + 1.8, 0.38);
    if (!reduced) {
      t += 0.01;
      requestAnimationFrame(frame);
    }
  }

  resize();
  window.addEventListener('resize', resize);
  frame();
}

/* Generate Sony VAIO Edelweiss README.md */
function generateReadmeMarkdown() {
  const { mode, sections, includedProjects } = state;
  const parts = [];
  const divider = `<p align="center">\n  <img src="./assets/divider.svg" alt="" width="100%" />\n</p>`;

  parts.push(
    `<p align="center">\n  <img src="./assets/vaio-hero-final.jpg" alt="${PROFILE.name} — ${PROFILE.role}" width="100%" />\n</p>`
  );

  parts.push(
    `<p align="center">\n` +
      `  <a href="${PROFILE.credly}"><strong>Verified Credentials</strong></a>\n` +
      `  &nbsp;&nbsp;&middot;&nbsp;&nbsp;\n` +
      `  <a href="${PROFILE.repos}"><strong>Repositories</strong></a>\n` +
      `</p>`
  );

  if (sections.overview) {
    parts.push(divider);
    parts.push(
      `<p align="center">\n` +
        `  Backend Developer &amp; DevOps Engineer focused on <strong>.NET</strong>, <strong>Java Spring Boot</strong>, <strong>Python</strong>, <strong>Terraform</strong>, <strong>Kubernetes</strong>, <strong>GCP</strong>, and <strong>Azure</strong>.<br />\n` +
        `  Alongside infrastructure and APIs, I build clean multilingual web applications with React, TypeScript, and GitHub Actions.\n` +
        `</p>`
    );
  }

  if (sections.badges) {
    parts.push(divider);
    const width = mode === 'compact' ? 86 : 108;
    const rows = [];
    for (let i = 0; i < CERTIFICATIONS.length; i += 4) {
      const cells = CERTIFICATIONS.slice(i, i + 4).map(
        (c) =>
          `    <td align="center" width="25%">\n` +
          `      <a href="${c.url}">\n` +
          `        <img src="${c.readmeImage}" alt="${escapeMdHtml(c.name)}" width="${width}" /><br />\n` +
          `        <strong>${escapeMdHtml(c.shortName)}</strong>\n` +
          `      </a><br />\n` +
          `      <sub>${escapeMdHtml(c.issuer)}</sub>\n` +
          `    </td>`
      );
      rows.push(`  <tr>\n${cells.join('\n')}\n  </tr>`);
    }
    parts.push(`### Certifications &amp; Badges\n\n<table>\n${rows.join('\n')}\n</table>`);
  }

  if (sections.stack || sections.skillsTable) {
    parts.push(divider);
    let block = `### Engineering Stack`;
    if (sections.stack) {
      block +=
        `\n\n<p align="center">\n  <img src="./assets/vaio-stack-final.jpg" alt="Core Engineering Stack" width="100%" />\n</p>`;
    }
    if (sections.skillsTable) {
      const openAttr = mode === 'detailed' ? ' open' : '';
      const rows = SKILL_GROUPS.map(
        (g) => `| **${escapeMdHtml(g.area)}** | ${escapeMdHtml(g.items)} |`
      ).join('\n');
      block +=
        `\n\n<details${openAttr}>\n<summary><strong>Explore complete technology list</strong></summary>\n<br />\n\n` +
        `| Area | Technologies |\n| :--- | :--- |\n${rows}\n\n</details>`;
    }
    parts.push(block);
  }

  if (sections.projects) {
    const selected = PROJECTS.filter((p) => includedProjects.has(p.id));
    if (selected.length > 0) {
      parts.push(divider);
      if (mode === 'compact') {
        const list = selected
          .map((p) => {
            const live = p.liveUrl ? ` · [${p.liveLabel}](${p.liveUrl})` : '';
            return `- **[${p.name}](${p.repoUrl})** — ${p.category} · ${p.highlight}${live}`;
          })
          .join('\n');
        parts.push(`### Selected Projects\n\n${list}`);
      } else {
        const trs = [];
        let startIdx = 0;
        if (selected.length % 2 === 1) {
          const lead = selected[0];
          const live = lead.liveUrl
            ? `<a href="${lead.liveUrl}">${lead.liveLabel}</a> &nbsp;&middot;&nbsp; `
            : '';
          trs.push(
            `  <tr>\n` +
              `    <td colspan="2" valign="top">\n` +
              `      <a href="${lead.repoUrl}">\n` +
              `        <img src="${lead.readmeImage}" alt="${escapeMdHtml(lead.name)} preview" width="100%" />\n` +
              `      </a><br /><br />\n` +
              `      <strong><a href="${lead.repoUrl}">${escapeMdHtml(lead.name)}</a></strong> &nbsp;&middot;&nbsp; <em>${escapeMdHtml(lead.category)}</em><br />\n` +
              `      ${escapeMdHtml(lead.shortDesc)}<br />\n` +
              `      <sub>${escapeMdHtml(lead.stack.join(' · '))}</sub><br />\n` +
              `      ${live}<a href="${lead.repoUrl}">Source Code</a>\n` +
              `    </td>\n` +
              `  </tr>`
          );
          startIdx = 1;
        }
        for (let i = startIdx; i < selected.length; i += 2) {
          const cells = [selected[i], selected[i + 1]].map((p) => {
            if (!p) return `    <td width="50%" valign="top"></td>`;
            const live = p.liveUrl
              ? `<a href="${p.liveUrl}">${p.liveLabel}</a> &nbsp;&middot;&nbsp; `
              : '';
            return (
              `    <td width="50%" valign="top">\n` +
              `      <a href="${p.repoUrl}">\n` +
              `        <img src="${p.readmeImage}" alt="${escapeMdHtml(p.name)} preview" width="100%" />\n` +
              `      </a><br /><br />\n` +
              `      <strong><a href="${p.repoUrl}">${escapeMdHtml(p.name)}</a></strong> &nbsp;&middot;&nbsp; <em>${escapeMdHtml(p.category)}</em><br />\n` +
              `      ${escapeMdHtml(p.shortDesc)}<br /><br />\n` +
              `      <sub>${escapeMdHtml(p.stack.join(' · '))}</sub><br />\n` +
              `      ${live}<a href="${p.repoUrl}">Source Code</a>\n` +
              `    </td>`
            );
          });
          trs.push(`  <tr>\n${cells.join('\n')}\n  </tr>`);
        }
        parts.push(`### Selected Projects\n\n<table>\n${trs.join('\n')}\n</table>`);
      }
    }
  }

  if (sections.footer) {
    parts.push(
      `<p align="center">\n  <img src="./assets/vaio-footer-final.jpg" alt="${PROFILE.name} — github.com/${PROFILE.handle}" width="100%" />\n</p>`
    );
  }

  return parts.join('\n\n') + '\n';
}

/* Explorer Data */
function getXmbItems(cat) {
  if (cat === 'overview') {
    return [
      { title: 'Profile Summary', sub: 'Public engineering focus', type: 'summary' },
      { title: 'Edelweiss Visual Direction', sub: '2010 Sony VAIO / Frutiger Aero', type: 'style' },
    ];
  }
  if (cat === 'badges') {
    return CERTIFICATIONS.map((c) => ({
      title: c.shortName,
      sub: c.issuer,
      thumb: c.image,
      isBadge: true,
      data: c,
    }));
  }
  if (cat === 'projects') {
    return PROJECTS.map((p) => ({
      title: p.name,
      sub: p.category,
      thumb: p.image,
      isBadge: false,
      data: p,
    }));
  }
  if (cat === 'stack') {
    return SKILL_GROUPS.map((g) => ({
      title: g.area,
      sub: 'Core technologies',
      data: g,
    }));
  }
  return [
    { title: 'Compact Layout', sub: 'Minimalist list & compact badges', mode: 'compact' },
    { title: 'Balanced Layout', sub: 'Featured wide card + 2-column grid', mode: 'balanced' },
    { title: 'Detailed Layout', sub: 'Expanded tech table + full grid', mode: 'detailed' },
  ];
}

function renderXmb() {
  elXmbRail.innerHTML = XMB_CATEGORIES.map((cat) => {
    const active = state.xmbCat === cat.key;
    return `
      <button type="button" role="tab" aria-selected="${active}" class="xmb-cat ${active ? 'active' : ''}" data-xmb-cat="${cat.key}">
        ${cat.icon}
        <span class="xmb-cat-label">${escapeHtml(cat.label)}</span>
      </button>
    `;
  }).join('');

  elXmbRail.querySelectorAll('button[data-xmb-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.xmbCat = btn.dataset.xmbCat;
      state.xmbIndex = 0;
      renderXmb();
    });
  });

  const items = getXmbItems(state.xmbCat);
  if (state.xmbIndex >= items.length) state.xmbIndex = 0;

  elXmbSublist.innerHTML = items
    .map((item, idx) => {
      const active = idx === state.xmbIndex;
      const thumb = item.thumb
        ? `<img src="${escapeHtml(item.thumb)}" alt="" class="xmb-item-thumb ${item.isBadge ? 'badge' : ''}" />`
        : '';
      return `
        <button type="button" role="option" aria-selected="${active}" class="xmb-item ${active ? 'active' : ''}" data-xmb-idx="${idx}">
          ${thumb}
          <div>
            <div class="xmb-item-title">${escapeHtml(item.title)}</div>
            <div class="xmb-item-sub">${escapeHtml(item.sub)}</div>
          </div>
        </button>
      `;
    })
    .join('');

  elXmbSublist.querySelectorAll('button[data-xmb-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.xmbIndex = Number(btn.dataset.xmbIdx);
      if (state.xmbCat === 'readme') {
        state.mode = items[state.xmbIndex].mode;
        renderModeButtons();
        renderMarkdown();
      }
      renderXmb();
    });
  });

  const current = items[state.xmbIndex];
  if (state.xmbCat === 'badges') {
    const c = current.data;
    elXmbDetail.innerHTML = `
      <div class="xmb-detail-split">
        <div class="xmb-detail-media badge-stage">
          <img src="${escapeHtml(c.image)}" alt="${escapeHtml(c.name)}" />
        </div>
        <div>
          <p class="xmb-detail-kicker">${escapeHtml(c.issuer)}</p>
          <h3>${escapeHtml(c.name)}</h3>
          <p>${escapeHtml(c.domain)}.</p>
          <div class="xmb-detail-meta">Verified digital credential on Credly</div>
          <div class="xmb-detail-actions">
            <a href="${escapeHtml(c.url)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">Verify Badge</a>
            <button type="button" class="btn btn-glass" id="xmbInspectBadge">Enlarge</button>
          </div>
        </div>
      </div>
    `;
    document.getElementById('xmbInspectBadge').addEventListener('click', () => openBadgeModal(c));
  } else if (state.xmbCat === 'projects') {
    const p = current.data;
    const included = state.includedProjects.has(p.id);
    const liveBtn = p.liveUrl
      ? `<a href="${escapeHtml(p.liveUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">${escapeHtml(p.liveLabel)}</a>`
      : '';
    elXmbDetail.innerHTML = `
      <div class="xmb-detail-split">
        <div class="xmb-detail-media">
          <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)} preview" />
        </div>
        <div>
          <p class="xmb-detail-kicker">${escapeHtml(p.category)}</p>
          <h3>${escapeHtml(p.name)}</h3>
          <p>${escapeHtml(p.shortDesc)}</p>
          <div class="xmb-detail-meta">${escapeHtml(p.stack.join(' · '))}</div>
          <div class="xmb-detail-actions">
            ${liveBtn}
            <a href="${escapeHtml(p.repoUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-glass">Source Code</a>
            <button type="button" class="btn btn-glass" id="xmbToggleProj">${included ? 'Exclude' : 'Include'}</button>
          </div>
        </div>
      </div>
    `;
    document.getElementById('xmbToggleProj').addEventListener('click', () => {
      if (state.includedProjects.has(p.id)) state.includedProjects.delete(p.id);
      else state.includedProjects.add(p.id);
      renderProjects();
      renderMarkdown();
      renderXmb();
    });
  } else if (state.xmbCat === 'stack') {
    const g = current.data;
    elXmbDetail.innerHTML = `
      <div class="xmb-detail-split">
        <div class="xmb-detail-media" style="background: #eef5fb;">
          <img src="/assets/vaio-stack-final.jpg" alt="Core Engineering Stack" />
        </div>
        <div>
          <p class="xmb-detail-kicker">Technology Area</p>
          <h3>${escapeHtml(g.area)}</h3>
          <p>${escapeHtml(g.items)}</p>
          <div class="xmb-detail-actions">
            <a href="#stack" class="btn btn-glass">View Stack Banner</a>
          </div>
        </div>
      </div>
    `;
  } else if (state.xmbCat === 'readme') {
    const selectedMode = current.mode;
    elXmbDetail.innerHTML = `
      <p class="xmb-detail-kicker">README Layout Mode</p>
      <h3>${escapeHtml(current.title)}</h3>
      <p>
        ${selectedMode === 'compact'
          ? 'Clean badge row with a concise bullet list of projects.'
          : selectedMode === 'balanced'
            ? 'Full 4×2 real Credly badge grid with a wide lead project and balanced 2-column cards below.'
            : 'Expands the full technology table alongside the complete visual badge and project showcase.'}
      </p>
      <div class="xmb-detail-meta">No personal contact details, work history, or private website links.</div>
      <div class="xmb-detail-actions">
        <button type="button" class="btn btn-primary" id="xmbApplyMode">Apply ${escapeHtml(selectedMode)}</button>
        <a href="#markdown" class="btn btn-glass">Open Markdown</a>
      </div>
    `;
    document.getElementById('xmbApplyMode').addEventListener('click', () => {
      state.mode = selectedMode;
      renderModeButtons();
      renderMarkdown();
    });
  } else if (current.type === 'style') {
    elXmbDetail.innerHTML = `
      <div class="xmb-detail-split">
        <div class="xmb-detail-media">
          <img src="/assets/vaio-bg.jpg" alt="Softly blurred Alpine Edelweiss silk background" />
        </div>
        <div>
          <p class="xmb-detail-kicker">Aesthetic Tribute</p>
          <h3>Sony VAIO &amp; Frutiger Aero (2010)</h3>
          <p>Smooth anodized silver, glacial pale blue light, frosted translucent glass, and a softly blurred Alpine Edelweiss glowing behind the waves — rendered directly into the README banners as crisp images for GitHub.</p>
          <div class="xmb-detail-actions">
            <button type="button" class="btn btn-glass" data-qt="vaio">VAIO Silver</button>
            <button type="button" class="btn btn-glass" data-qt="pearl">Soft Pearl</button>
            <button type="button" class="btn btn-glass" data-qt="glacier">Glacier Blue</button>
          </div>
        </div>
      </div>
    `;
    elXmbDetail.querySelectorAll('button[data-qt]').forEach((b) => {
      b.addEventListener('click', () => applyTheme(b.dataset.qt));
    });
  } else {
    elXmbDetail.innerHTML = `
      <p class="xmb-detail-kicker">github.com/${escapeHtml(PROFILE.handle)}</p>
      <h3>${escapeHtml(PROFILE.name)}</h3>
      <p>${escapeHtml(PROFILE.overview)}</p>
      <div class="xmb-detail-meta">${escapeHtml(PROFILE.stackLine)}</div>
      <div class="xmb-detail-actions">
        <a href="${escapeHtml(PROFILE.credly)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">Verified Credentials</a>
        <a href="${escapeHtml(PROFILE.repos)}" target="_blank" rel="noopener noreferrer" class="btn btn-glass">Repositories</a>
      </div>
    `;
  }
}

/* Badges Gallery */
function renderCertFilters() {
  elCertFilters.innerHTML = CERT_FILTERS.map((f) => {
    const active = state.certFilter === f;
    return `<button type="button" role="tab" aria-selected="${active}" class="seg-btn ${active ? 'active' : ''}" data-cf="${escapeHtml(f)}">${escapeHtml(f)}</button>`;
  }).join('');

  elCertFilters.querySelectorAll('button[data-cf]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.certFilter = btn.dataset.cf;
      renderCertFilters();
      renderBadges();
    });
  });
}

function renderBadges() {
  const list =
    state.certFilter === 'All'
      ? CERTIFICATIONS
      : CERTIFICATIONS.filter((c) => c.filterKey === state.certFilter);

  elBadgesGrid.innerHTML = list
    .map(
      (c) => `
      <article class="badge-card">
        <button type="button" class="badge-img-btn" data-open-badge="${escapeHtml(c.id)}" aria-label="Inspect ${escapeHtml(c.name)}">
          <img src="${escapeHtml(c.image)}" alt="${escapeHtml(c.name)} badge" />
        </button>
        <h3 class="badge-title">${escapeHtml(c.shortName)}</h3>
        <div class="badge-issuer">${escapeHtml(c.issuer)}</div>
        <a href="${escapeHtml(c.url)}" target="_blank" rel="noopener noreferrer" class="badge-verify">Verify Badge</a>
      </article>
    `
    )
    .join('');

  elBadgesGrid.querySelectorAll('button[data-open-badge]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cert = CERTIFICATIONS.find((c) => c.id === btn.dataset.openBadge);
      if (cert) openBadgeModal(cert);
    });
  });
}

/* Projects Gallery */
function renderProjectFilters() {
  elProjectFilters.innerHTML = PROJECT_CATEGORIES.map((cat) => {
    const active = state.projectFilter === cat;
    return `<button type="button" role="tab" aria-selected="${active}" class="seg-btn ${active ? 'active' : ''}" data-cat="${escapeHtml(cat)}">${escapeHtml(cat)}</button>`;
  }).join('');

  elProjectFilters.querySelectorAll('button[data-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.projectFilter = btn.dataset.cat;
      renderProjectFilters();
      renderProjects();
    });
  });
}

function renderProjects() {
  const list =
    state.projectFilter === 'All'
      ? PROJECTS
      : PROJECTS.filter((p) => p.category === state.projectFilter);

  elProjectCounter.textContent = `${state.includedProjects.size} of ${PROJECTS.length} public projects included in README.md.`;

  elProjectsGrid.innerHTML = list
    .map((p, idx) => {
      const included = state.includedProjects.has(p.id);
      const wide = state.projectFilter === 'All' && idx === 0;
      const liveAnchor = p.liveUrl
        ? `<a href="${escapeHtml(p.liveUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(p.liveLabel)}</a>`
        : '';
      return `
        <article class="project-card ${wide ? 'featured-wide' : ''} ${included ? '' : 'excluded'}">
          <button type="button" class="project-media-btn" data-open-project="${escapeHtml(p.id)}" aria-label="Preview ${escapeHtml(p.name)}">
            <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)} preview" />
          </button>
          <div class="project-body">
            <div class="project-top">
              <div>
                <div class="project-meta">${escapeHtml(p.category)}</div>
                <h3 class="project-title">${escapeHtml(p.name)}</h3>
              </div>
              <button type="button" class="include-btn ${included ? 'on' : ''}" data-toggle-project="${escapeHtml(p.id)}" aria-pressed="${included}">
                ${included ? 'Included' : 'Excluded'}
              </button>
            </div>
            <p class="project-desc">${escapeHtml(p.shortDesc)}</p>
            <div class="project-stack">${escapeHtml(p.stack.join(' · '))}</div>
            <div class="project-foot">
              <div class="project-links">
                ${liveAnchor}
                <a href="${escapeHtml(p.repoUrl)}" target="_blank" rel="noopener noreferrer">Source Code</a>
              </div>
              <button type="button" class="btn btn-quiet" data-open-project="${escapeHtml(p.id)}">Preview</button>
            </div>
          </div>
        </article>
      `;
    })
    .join('');

  elProjectsGrid.querySelectorAll('button[data-toggle-project]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.toggleProject;
      if (state.includedProjects.has(id)) state.includedProjects.delete(id);
      else state.includedProjects.add(id);
      renderProjects();
      renderMarkdown();
      if (state.xmbCat === 'projects') renderXmb();
    });
  });

  elProjectsGrid.querySelectorAll('button[data-open-project]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const proj = PROJECTS.find((p) => p.id === btn.dataset.openProject);
      if (proj) openProjectModal(proj);
    });
  });
}

function renderModeButtons() {
  document.querySelectorAll('button[data-mode]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.mode === state.mode);
  });
}

function renderSectionToggles() {
  elSectionToggles.innerHTML = SECTION_DEFS.map((def) => {
    const on = state.sections[def.key];
    return `<button type="button" class="toggle-btn ${on ? 'on' : ''}" data-section="${def.key}" aria-pressed="${on}">${on ? '&#10003; ' : ''}${escapeHtml(def.label)}</button>`;
  }).join('');

  elSectionToggles.querySelectorAll('button[data-section]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.section;
      state.sections[key] = !state.sections[key];
      renderSectionToggles();
      renderMarkdown();
    });
  });
}

function renderMarkdown() {
  const md = generateReadmeMarkdown();
  elMdOutput.textContent = md;
  const lines = md.split('\n').length;
  const kb = (new TextEncoder().encode(md).length / 1024).toFixed(1);
  elMdStats.textContent = `README.md · ${lines} lines · ${kb} KB`;
}

function applyTheme(theme) {
  state.theme = theme;
  document.body.setAttribute('data-theme', theme);
  document.querySelectorAll('button[data-theme-btn]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.themeBtn === theme);
  });
}

function openBadgeModal(cert) {
  elModalTitle.textContent = cert.name;
  elModalMedia.className = 'modal-media is-badge';
  elModalMedia.innerHTML = `<img src="${escapeHtml(cert.image)}" alt="${escapeHtml(cert.name)}" />`;
  elModalKicker.textContent = cert.issuer;
  elModalDesc.textContent = `${cert.domain}.`;
  elModalExtra.textContent = 'Verified credential hosted on Credly.';
  elModalFoot.innerHTML = `
    <span style="font-size: 0.78rem; color: #526f8a;">Official digital badge</span>
    <a href="${escapeHtml(cert.url)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">Verify on Credly</a>
  `;
  elModal.hidden = false;
  document.getElementById('modalCloseBtn').focus();
}

function openProjectModal(proj) {
  const included = state.includedProjects.has(proj.id);
  elModalTitle.textContent = proj.name;
  elModalMedia.className = 'modal-media';
  elModalMedia.innerHTML = `<img src="${escapeHtml(proj.image)}" alt="${escapeHtml(proj.name)} preview" />`;
  elModalKicker.textContent = `${proj.category} · ${proj.highlight}`;
  elModalDesc.textContent = proj.shortDesc;
  elModalExtra.textContent = proj.stack.join(' · ');

  const liveLink = proj.liveUrl
    ? `<a href="${escapeHtml(proj.liveUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">${escapeHtml(proj.liveLabel)}</a>`
    : '';
  elModalFoot.innerHTML = `
    <div style="display:flex; gap:8px; flex-wrap:wrap;">
      ${liveLink}
      <a href="${escapeHtml(proj.repoUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-glass">Source Code</a>
    </div>
    <button type="button" class="btn btn-glass" id="modalToggleProj">${included ? 'Remove from README' : 'Include in README'}</button>
  `;
  document.getElementById('modalToggleProj').addEventListener('click', () => {
    if (state.includedProjects.has(proj.id)) state.includedProjects.delete(proj.id);
    else state.includedProjects.add(proj.id);
    renderProjects();
    renderMarkdown();
    if (state.xmbCat === 'projects') renderXmb();
    openProjectModal(proj);
  });
  elModal.hidden = false;
  document.getElementById('modalCloseBtn').focus();
}

function closeModal() {
  elModal.hidden = true;
}

function showFeedback(el, msg, isErr = false) {
  el.textContent = msg;
  el.classList.toggle('error', isErr);
  if (el._t) clearTimeout(el._t);
  el._t = setTimeout(() => {
    el.textContent = '';
    el.classList.remove('error');
  }, 3500);
}

async function copyMarkdown(target) {
  const md = generateReadmeMarkdown();
  try {
    await navigator.clipboard.writeText(md);
    showFeedback(target, 'Copied README.md.');
  } catch {
    const area = document.createElement('textarea');
    area.value = md;
    document.body.appendChild(area);
    area.select();
    document.execCommand('copy');
    document.body.removeChild(area);
    showFeedback(target, 'Copied README.md.');
  }
}

function downloadMarkdown() {
  const md = generateReadmeMarkdown();
  const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'README.md';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showFeedback(elMdFeedback, 'Downloaded README.md.');
}

async function saveToRepo() {
  const md = generateReadmeMarkdown();
  try {
    const res = await fetch('/api/readme', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: md }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Could not save README.md.');
    showFeedback(elMdFeedback, 'Saved to repository README.md.');
  } catch (err) {
    showFeedback(elMdFeedback, err.message || 'Save failed.', true);
  }
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !elModal.hidden) {
    closeModal();
    return;
  }
  if (!elModal.hidden) return;
  const tag = document.activeElement?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA') return;

  const catIdx = XMB_CATEGORIES.findIndex((c) => c.key === state.xmbCat);
  const items = getXmbItems(state.xmbCat);

  if (e.key === 'ArrowRight') {
    state.xmbCat = XMB_CATEGORIES[(catIdx + 1) % XMB_CATEGORIES.length].key;
    state.xmbIndex = 0;
    renderXmb();
  } else if (e.key === 'ArrowLeft') {
    state.xmbCat = XMB_CATEGORIES[(catIdx - 1 + XMB_CATEGORIES.length) % XMB_CATEGORIES.length].key;
    state.xmbIndex = 0;
    renderXmb();
  } else if (e.key === 'ArrowDown' && document.activeElement?.closest('#xmb')) {
    e.preventDefault();
    state.xmbIndex = (state.xmbIndex + 1) % items.length;
    renderXmb();
  } else if (e.key === 'ArrowUp' && document.activeElement?.closest('#xmb')) {
    e.preventDefault();
    state.xmbIndex = (state.xmbIndex - 1 + items.length) % items.length;
    renderXmb();
  }
});

document.querySelectorAll('button[data-theme-btn]').forEach((btn) => {
  btn.addEventListener('click', () => applyTheme(btn.dataset.themeBtn));
});

document.querySelectorAll('button[data-mode]').forEach((btn) => {
  btn.addEventListener('click', () => {
    state.mode = btn.dataset.mode;
    renderModeButtons();
    renderMarkdown();
  });
});

document.getElementById('resetBtn').addEventListener('click', () => {
  state = createDefaultState();
  applyTheme(state.theme);
  renderAll();
  showFeedback(elMdFeedback, 'Reset to defaults.');
});

document.getElementById('headerCopyBtn').addEventListener('click', () => copyMarkdown(elHeaderStatus));
document.getElementById('copyMdBtn').addEventListener('click', () => copyMarkdown(elMdFeedback));
document.getElementById('downloadMdBtn').addEventListener('click', downloadMarkdown);
document.getElementById('saveMdBtn').addEventListener('click', saveToRepo);
document.getElementById('modalCloseBtn').addEventListener('click', closeModal);
elModal.addEventListener('click', (e) => {
  if (e.target === elModal) closeModal();
});

function renderAll() {
  renderXmb();
  renderCertFilters();
  renderBadges();
  renderProjectFilters();
  renderProjects();
  renderModeButtons();
  renderSectionToggles();
  renderMarkdown();
}

initWaveCanvas();
renderAll();
