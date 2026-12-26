(() => {
  const archive = window.LEETCODE_ARCHIVE;
  const problems = archive.problems;
  const stats = archive.stats;
  const REVIEW_KEY = 'algo_ledger_reviewed_v1';
  const THEME_KEY = 'algo_ledger_theme_v1';

  const diffRank = { Easy: 1, Medium: 2, Hard: 3, Unknown: 4 };

  const state = {
    query: '',
    diff: 'All',
    lang: 'All',
    sort: 'num-asc',
    selectedId: problems[0]?.id || null,
    activeSolIndex: 0,
    tidyDisplay: true,
    reviewed: new Set(loadReviewed()),
  };

  function loadReviewed() {
    try {
      const parsed = JSON.parse(localStorage.getItem(REVIEW_KEY) || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveReviewed() {
    try {
      localStorage.setItem(REVIEW_KEY, JSON.stringify([...state.reviewed]));
    } catch {}
  }

  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function normalizeIndentForDisplay(code) {
    // Collapses runaway LeetHub extra indentation (e.g. 12+ spaces per nesting level) for readability only.
    const lines = code.split('\n');
    const out = [];
    for (const line of lines) {
      if (!line.trim()) {
        out.push('');
        continue;
      }
      const leading = line.match(/^ */)[0].length;
      if (leading >= 8 && leading % 4 === 0) {
        out.push(' '.repeat(Math.min(20, Math.round(leading / 2))) + line.trimStart());
      } else {
        out.push(line);
      }
    }
    return out.join('\n');
  }

  function initTheme() {
    try {
      if (localStorage.getItem(THEME_KEY) === 'dark') {
        document.documentElement.dataset.theme = 'dark';
      }
    } catch {}
    document.getElementById('theme-toggle').addEventListener('click', () => {
      const dark = document.documentElement.dataset.theme === 'dark';
      if (dark) delete document.documentElement.dataset.theme;
      else document.documentElement.dataset.theme = 'dark';
      try { localStorage.setItem(THEME_KEY, dark ? 'light' : 'dark'); } catch {}
    });
  }

  function renderHeaderStats() {
    document.getElementById('summary-line').textContent =
      `${stats.totalProblems} problems · ${stats.totalSolutions} solutions`;
    const langEntries = Object.entries(stats.langCounts).sort((a, b) => b[1] - a[1]);
    document.getElementById('stats-strip').innerHTML = `
      <span class="stat-chip">${stats.diffCounts.Easy} <span>Easy</span></span>
      <span class="stat-chip">${stats.diffCounts.Medium} <span>Medium</span></span>
      <span class="stat-chip">${stats.diffCounts.Hard} <span>Hard</span></span>
      ${langEntries.map(([lang, n]) => `<span class="lang-pill">${esc(lang)}: ${n}</span>`).join('')}
    `;

    const langSelect = document.getElementById('lang-select');
    langSelect.innerHTML = `<option value="All">All languages</option>` +
      langEntries.map(([lang, n]) => `<option value="${esc(lang)}">${esc(lang)} (${n})</option>`).join('');
  }

  function filtered() {
    const q = state.query.trim().toLowerCase();
    const list = problems.filter((p) => {
      if (state.diff !== 'All' && p.difficulty !== state.diff) return false;
      if (state.lang !== 'All' && !p.solutions.some((s) => s.language === state.lang)) return false;
      if (!q) return true;
      return (
        String(p.number).includes(q) ||
        p.title.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        p.solutions.some((s) => s.language.toLowerCase().includes(q) || s.code.toLowerCase().includes(q))
      );
    });

    list.sort((a, b) => {
      if (state.sort === 'num-desc') return b.number - a.number;
      if (state.sort === 'diff') return (diffRank[a.difficulty] - diffRank[b.difficulty]) || (a.number - b.number);
      return a.number - b.number;
    });
    return list;
  }

  function renderChips() {
    const el = document.getElementById('diff-chips');
    const items = ['All', 'Easy', 'Medium', 'Hard'];
    el.innerHTML = items.map((d) =>
      `<button type="button" class="chip${state.diff === d ? ' active' : ''}" data-diff="${d}" role="tab" aria-selected="${state.diff === d}">${d}</button>`
    ).join('');
    el.querySelectorAll('.chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.diff = btn.dataset.diff;
        state.activeSolIndex = 0;
        render();
      });
    });
  }

  function renderReviewedCount() {
    const count = problems.filter((p) => state.reviewed.has(p.id)).length;
    document.getElementById('reviewed-badge').textContent = `${count} / ${stats.totalProblems} reviewed`;
  }

  function renderList(items) {
    const listEl = document.getElementById('problem-list');
    if (!items.length) {
      listEl.innerHTML = `<li class="empty-msg">No problems match. <button type="button" class="btn" id="reset-btn">Reset</button></li>`;
      document.getElementById('reset-btn')?.addEventListener('click', () => {
        state.query = '';
        state.diff = 'All';
        state.lang = 'All';
        document.getElementById('search-input').value = '';
        document.getElementById('lang-select').value = 'All';
        render();
      });
      return;
    }

    listEl.innerHTML = items.map((p) => {
      const langs = p.solutions.map((s) => s.language).join(', ');
      const mark = state.reviewed.has(p.id) ? ' · ✓' : '';
      return `
        <li>
          <button type="button" class="problem-btn${p.id === state.selectedId ? ' active' : ''}" data-id="${esc(p.id)}" role="option" aria-selected="${p.id === state.selectedId}">
            <span>
              <span class="prob-title">${p.number}. ${esc(p.title)}</span>
              <span class="prob-meta">${esc(langs)}${mark}</span>
            </span>
            <span class="diff-pill diff-${esc(p.difficulty)}">${esc(p.difficulty)}</span>
          </button>
        </li>`;
    }).join('');

    listEl.querySelectorAll('.problem-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.selectedId = btn.dataset.id;
        state.activeSolIndex = 0;
        render();
      });
    });
  }

  function renderDetail(items) {
    const pane = document.getElementById('detail-pane');
    if (!items.length) {
      pane.innerHTML = `<div class="empty-msg">No matching problem selected.</div>`;
      return;
    }
    let idx = items.findIndex((p) => p.id === state.selectedId);
    if (idx < 0) {
      idx = 0;
      state.selectedId = items[0].id;
      state.activeSolIndex = 0;
    }
    const p = items[idx];
    const solIdx = Math.min(state.activeSolIndex, p.solutions.length - 1);
    const sol = p.solutions[solIdx];
    const isReviewed = state.reviewed.has(p.id);
    const displayCode = state.tidyDisplay ? normalizeIndentForDisplay(sol.code) : sol.code;

    pane.innerHTML = `
      <div class="detail-head">
        <div>
          <span class="diff-pill diff-${esc(p.difficulty)}">${esc(p.difficulty)}</span>
          <h2>${p.number}. ${esc(p.title)}</h2>
          <span class="prob-meta">${esc(p.id)}</span>
        </div>
        <div class="detail-actions">
          <a href="${esc(p.url)}" target="_blank" rel="noreferrer" class="btn">LeetCode ↗</a>
          <button type="button" id="toggle-rev" class="btn ${isReviewed ? '' : 'btn-accent'}">
            ${isReviewed ? 'Unmark reviewed' : 'Mark reviewed'}
          </button>
        </div>
      </div>

      ${p.solutions.length > 1 ? `
        <div class="lang-tabs" role="tablist" aria-label="Solution languages">
          ${p.solutions.map((s, i) =>
            `<button type="button" class="lang-tab${i === solIdx ? ' active' : ''}" data-sol="${i}" role="tab" aria-selected="${i === solIdx}">${esc(s.language)}</button>`
          ).join('')}
        </div>
      ` : ''}

      <div class="code-wrap">
        <div class="code-bar">
          <span>${esc(sol.path)} · ${esc(sol.language)}</span>
          <div class="code-actions">
            <button type="button" class="code-btn" id="toggle-tidy">${state.tidyDisplay ? 'View raw spacing' : 'Tidy display spacing'}</button>
            <button type="button" class="code-btn" id="copy-btn">Copy code</button>
          </div>
        </div>
        <pre><code>${esc(displayCode)}</code></pre>
      </div>

      <div class="nav-row">
        <button type="button" class="btn" id="prev-btn" ${idx > 0 ? '' : 'disabled'}>← Previous</button>
        <span class="nav-meta">${idx + 1} of ${items.length} shown</span>
        <button type="button" class="btn" id="next-btn" ${idx < items.length - 1 ? '' : 'disabled'}>Next →</button>
      </div>
    `;

    pane.querySelectorAll('.lang-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.activeSolIndex = Number(btn.dataset.sol);
        renderDetail(items);
      });
    });

    document.getElementById('toggle-rev').addEventListener('click', () => {
      if (state.reviewed.has(p.id)) state.reviewed.delete(p.id);
      else state.reviewed.add(p.id);
      saveReviewed();
      render();
    });

    document.getElementById('toggle-tidy').addEventListener('click', () => {
      state.tidyDisplay = !state.tidyDisplay;
      renderDetail(items);
    });

    const copyBtn = document.getElementById('copy-btn');
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(sol.code);
        copyBtn.textContent = 'Copied';
        setTimeout(() => { copyBtn.textContent = 'Copy code'; }, 1300);
      } catch {
        copyBtn.textContent = 'Copy manually';
      }
    });

    document.getElementById('prev-btn').addEventListener('click', () => {
      if (idx > 0) { state.selectedId = items[idx - 1].id; state.activeSolIndex = 0; render(); }
    });
    document.getElementById('next-btn').addEventListener('click', () => {
      if (idx < items.length - 1) { state.selectedId = items[idx + 1].id; state.activeSolIndex = 0; render(); }
    });
  }

  function render() {
    const items = filtered();
    renderReviewedCount();
    renderChips();
    renderList(items);
    renderDetail(items);
  }

  document.getElementById('search-input').addEventListener('input', (e) => {
    state.query = e.target.value;
    render();
  });
  document.getElementById('lang-select').addEventListener('change', (e) => {
    state.lang = e.target.value;
    render();
  });
  document.getElementById('sort-select').addEventListener('change', (e) => {
    state.sort = e.target.value;
    render();
  });

  document.addEventListener('keydown', (e) => {
    if (['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
    if (e.key === '/') { e.preventDefault(); document.getElementById('search-input').focus(); return; }
    const items = filtered();
    const idx = items.findIndex((p) => p.id === state.selectedId);
    if (e.key === 'ArrowRight' && idx >= 0 && idx < items.length - 1) {
      state.selectedId = items[idx + 1].id; state.activeSolIndex = 0; render();
    } else if (e.key === 'ArrowLeft' && idx > 0) {
      state.selectedId = items[idx - 1].id; state.activeSolIndex = 0; render();
    }
  });

  initTheme();
  renderHeaderStats();
  render();
})();
