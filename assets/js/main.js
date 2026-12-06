/**
 * ASP.NET Core Masterclass Documentation Portal - Main Script
 * Offline-First, Zero Build Step, WCAG 2.2 Accessible
 * Production UI/UX Architecture: State Persistence, Theme Sync, Interactive Filter Pills
 */

(function () {
  'use strict';

  // 1. Storage Keys
  const STORAGE_KEY_THEME = 'dotnet_docs_theme';
  const STORAGE_KEY_SIDEBAR = 'dotnet_sidebar_collapsed';
  const STORAGE_KEY_COMPLETED = 'dotnet_completed_sections';
  const STORAGE_KEY_LAST_VISITED = 'dotnet_last_visited';

  // Helper for polite live-region announcements
  function announceLive(message) {
    let region = document.getElementById('globalLiveRegion');
    if (!region) {
      region = document.createElement('div');
      region.id = 'globalLiveRegion';
      region.className = 'visually-hidden';
      region.setAttribute('aria-live', 'polite');
      region.setAttribute('aria-atomic', 'true');
      document.body.appendChild(region);
    }
    region.textContent = '';
    setTimeout(() => {
      region.textContent = message;
    }, 50);
  }

  // 2. Sidebar State Management
  function initSidebarState() {
    const isCollapsed = localStorage.getItem(STORAGE_KEY_SIDEBAR) === 'true';
    if (isCollapsed && window.innerWidth > 900) {
      document.body.classList.add('sidebar-collapsed');
      updateSidebarToggleBtn(true);
    } else if (window.innerWidth <= 900) {
      document.body.classList.remove('sidebar-collapsed');
    }
  }

  window.addEventListener('resize', () => {
    if (window.innerWidth <= 900) {
      document.body.classList.remove('sidebar-collapsed');
    } else {
      const isCollapsed = localStorage.getItem(STORAGE_KEY_SIDEBAR) === 'true';
      if (isCollapsed) {
        document.body.classList.add('sidebar-collapsed');
        updateSidebarToggleBtn(true);
      }
    }
  });

  function toggleSidebarCollapsed() {
    const isNowCollapsed = document.body.classList.toggle('sidebar-collapsed');
    localStorage.setItem(STORAGE_KEY_SIDEBAR, isNowCollapsed ? 'true' : 'false');
    updateSidebarToggleBtn(isNowCollapsed);
  }

  function updateSidebarToggleBtn(isCollapsed) {
    const btns = document.querySelectorAll('.sidebar-toggle-btn, #sidebarToggleBtn');
    btns.forEach(btn => {
      const label = btn.querySelector('.sidebar-toggle-text');
      if (label) {
        label.textContent = isCollapsed ? '» Expand' : '« Collapse';
      }
      btn.setAttribute('aria-expanded', (!isCollapsed).toString());
    });
  }

  // 3. Theme Management
  function getPreferredTheme() {
    const saved = localStorage.getItem(STORAGE_KEY_THEME);
    if (saved) return saved;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(STORAGE_KEY_THEME, theme);
    updateThemeToggleIcons(theme);
  }

  function updateThemeToggleIcons(theme) {
    const btns = document.querySelectorAll('.theme-toggle-btn');
    btns.forEach(btn => {
      btn.innerHTML = theme === 'dark'
        ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>'
        : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>';
      btn.setAttribute('aria-label', `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`);
    });
  }

  // Initialize theme immediately
  applyTheme(getPreferredTheme());

  // 4. Section Completion Tracking
  function getCompletedSections() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_COMPLETED);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveCompletedSections(list) {
    try {
      localStorage.setItem(STORAGE_KEY_COMPLETED, JSON.stringify(list));
    } catch {}
  }

  function updateCompletionUI() {
    const completedList = getCompletedSections();

    // Check if on a section page
    const completeBtn = document.getElementById('markCompleteBtn');
    if (completeBtn) {
      const secMatch = window.location.pathname.match(/section-(\d+)\.html/i);
      if (secMatch) {
        const secId = secMatch[1].padStart(2, '0');
        const isComplete = completedList.includes(secId);
        completeBtn.classList.toggle('completed', isComplete);
        completeBtn.setAttribute('aria-pressed', isComplete.toString());
        const textSpan = completeBtn.querySelector('.complete-text');
        if (textSpan) {
          textSpan.textContent = isComplete ? '✓ Section Completed' : 'Mark Section Complete';
        }
      }
    }

    // Check if on homepage directory
    const directoryRows = document.querySelectorAll('[data-section-num]');
    directoryRows.forEach(row => {
      const secId = row.getAttribute('data-section-num').padStart(2, '0');
      const isComplete = completedList.includes(secId);
      const badge = row.querySelector('.completion-indicator');
      if (badge) {
        badge.textContent = isComplete ? '✓ Done' : 'Pending';
        badge.className = `completion-indicator tag-pill ${isComplete ? 'completed' : ''}`;
      }
    });

    // Update homepage completion stats if present
    const completedStat = document.getElementById('completedSectionsCount');
    if (completedStat) {
      completedStat.textContent = completedList.length;
    }

    // Update module card progress bars on homepage
    const moduleCards = document.querySelectorAll('.module-card[data-module-id]');
    moduleCards.forEach(card => {
      const modId = card.getAttribute('data-module-id');
      const secPills = card.querySelectorAll('.module-sec-pill[data-sec-num]');
      let modCompletedCount = 0;
      let total = 0;

      if (secPills.length > 0) {
        total = secPills.length;
        secPills.forEach(pill => {
          const num = (pill.getAttribute('data-sec-num') || '').padStart(2, '0');
          if (completedList.includes(num)) {
            modCompletedCount++;
            pill.classList.add('completed');
          } else {
            pill.classList.remove('completed');
          }
        });
      } else {
        const secItems = card.querySelectorAll('.module-sec-item');
        total = secItems.length;
        secItems.forEach(item => {
          const secNumSpan = item.querySelector('.sidebar-sec-num');
          if (secNumSpan) {
            const num = secNumSpan.textContent.replace(/^Sec\s*/i, '').trim().padStart(2, '0');
            if (completedList.includes(num)) {
              modCompletedCount++;
            }
          }
        });
      }

      const fill = card.querySelector('.module-card-progress-fill');
      const progressText = card.querySelector('.module-card-progress span');
      if (fill && total > 0) {
        const pct = Math.round((modCompletedCount / total) * 100);
        fill.style.width = `${pct}%`;
      }
      if (progressText && total > 0) {
        progressText.textContent = `${modCompletedCount}/${total} Done`;
      }
    });
  }

  function toggleSectionCompletion() {
    const secMatch = window.location.pathname.match(/section-(\d+)\.html/i);
    if (!secMatch) return;
    const secId = secMatch[1].padStart(2, '0');
    let completedList = getCompletedSections();

    const idx = completedList.indexOf(secId);
    let nowComplete = false;
    if (idx >= 0) {
      completedList.splice(idx, 1);
      nowComplete = false;
    } else {
      completedList.push(secId);
      nowComplete = true;
    }

    saveCompletedSections(completedList);
    updateCompletionUI();
    announceLive(nowComplete ? `Section ${secId} marked as completed.` : `Section ${secId} marked as incomplete.`);
  }

  // 5. Last Visited Section Tracker
  function recordLastVisitedSection() {
    const secMatch = window.location.pathname.match(/section-(\d+)\.html/i);
    if (!secMatch) return;

    const secNum = secMatch[1].padStart(2, '0');
    const h1 = document.querySelector('.section-banner h1, h1');
    const pageTitle = h1 ? h1.textContent.replace(/^Section\s*\d+:\s*/i, '').trim() : `Section ${secNum}`;
    const modBadge = document.querySelector('.section-meta-row .module-badge')?.textContent || 'Curriculum';

    try {
      localStorage.setItem(STORAGE_KEY_LAST_VISITED, JSON.stringify({
        sectionNum: secNum,
        title: pageTitle,
        module: modBadge,
        url: `section-${secNum}.html`,
        timestamp: Date.now()
      }));
    } catch {}
  }

  // 6. Continue Learning Initializer on Homepage
  function initContinueLearning() {
    const container = document.getElementById('continueLearningSection');
    if (!container) return;

    let lastVisited = null;
    try {
      const raw = localStorage.getItem(STORAGE_KEY_LAST_VISITED);
      if (raw) lastVisited = JSON.parse(raw);
    } catch {}

    const completedList = getCompletedSections();
    const completedPercent = Math.round((completedList.length / 30) * 100);

    if (lastVisited && lastVisited.sectionNum && lastVisited.url) {
      container.innerHTML = `
        <div class="continue-card">
          <div class="continue-card-left">
            <div class="continue-pill-row">
              <span class="continue-eyebrow">
                <span class="pulse-dot"></span> RESUME LEARNING
              </span>
              <span class="continue-meta">${escapeCodeHtml(lastVisited.module || 'Masterclass Curriculum')}</span>
            </div>
            <h2 class="continue-title">Section ${escapeCodeHtml(lastVisited.sectionNum)}: ${escapeCodeHtml(lastVisited.title)}</h2>
            <p class="continue-sub">Pick up right where you left off. Continue mastering ASP.NET Core with verbatim course notes and cheat sheets.</p>
            <div class="continue-progress-row">
              <div class="progress-bar-bg" title="${completedPercent}% completed">
                <div class="progress-bar-fill" style="width: ${completedPercent}%;"></div>
              </div>
              <span class="progress-label">${completedList.length} of 30 Sections Completed (${completedPercent}%)</span>
            </div>
          </div>
          <div class="continue-card-right">
            <a href="sections/${lastVisited.url}" class="continue-action-btn">
              <span>Resume Section ${escapeCodeHtml(lastVisited.sectionNum)}</span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><polyline points="9 18 15 12 9 6"></polyline></svg>
            </a>
          </div>
        </div>
      `;
    } else {
      // New visitor welcome state
      container.innerHTML = `
        <div class="continue-card new-visitor">
          <div class="continue-card-left">
            <div class="continue-pill-row">
              <span class="continue-eyebrow">
                <span class="pulse-dot"></span> RECOMMENDED STARTING POINT
              </span>
              <span class="continue-meta">Module 1 &bull; Foundations &amp; HTTP</span>
            </div>
            <h2 class="continue-title">Section 01: Introduction &amp; Course Architecture</h2>
            <p class="continue-sub">Master the HTTP request processing pipeline, Kestrel web server internals, middleware chaining, and endpoint routing.</p>
            <div class="continue-progress-row">
              <span class="progress-badge">30 In-Depth Sections</span>
              <span class="progress-badge">8 Core Modules</span>
              <span class="progress-badge">700+ Notes Pages</span>
              <span class="progress-badge">100% Offline Static</span>
            </div>
          </div>
          <div class="continue-card-right">
            <a href="sections/section-01.html" class="continue-action-btn">
              <span>Start Section 01</span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><polyline points="9 18 15 12 9 6"></polyline></svg>
            </a>
          </div>
        </div>
      `;
    }
  }

  // 7. Interactive Curriculum Explorer (Module Filter Pills + Search)
  function initCurriculumExplorer() {
    const pillsContainer = document.getElementById('moduleFilterPills');
    const searchInput = document.getElementById('directoryFilter');
    const tableBody = document.getElementById('directoryTableBody');
    const emptyState = document.getElementById('directoryEmptyState');
    const emptyTerm = document.getElementById('directoryEmptyTerm');
    const resetBtn = document.getElementById('resetDirectoryFilterBtn');

    if (!tableBody) return;

    let currentModule = 'all';

    function filterRows() {
      const query = searchInput ? searchInput.value.toLowerCase().trim() : '';
      const rows = tableBody.querySelectorAll('tr[data-module-num]');
      let visibleCount = 0;

      rows.forEach(row => {
        const rowMod = row.getAttribute('data-module-num');
        const text = row.textContent.toLowerCase();

        const matchesMod = currentModule === 'all' || rowMod === currentModule;
        const matchesQuery = !query || text.includes(query);

        if (matchesMod && matchesQuery) {
          row.style.display = '';
          visibleCount++;
        } else {
          row.style.display = 'none';
        }
      });

      if (emptyState) {
        emptyState.style.display = visibleCount === 0 ? 'block' : 'none';
        if (emptyTerm) {
          if (query && currentModule !== 'all') {
            emptyTerm.textContent = `matching "${query}" in Module ${currentModule}`;
          } else if (query) {
            emptyTerm.textContent = `matching "${query}"`;
          } else if (currentModule !== 'all') {
            emptyTerm.textContent = `in Module ${currentModule}`;
          } else {
            emptyTerm.textContent = '';
          }
        }
      }
    }

    if (pillsContainer) {
      pillsContainer.addEventListener('click', (e) => {
        const btn = e.target.closest('.filter-pill');
        if (!btn) return;

        pillsContainer.querySelectorAll('.filter-pill').forEach(p => p.classList.remove('active'));
        btn.classList.add('active');
        currentModule = btn.getAttribute('data-mod') || 'all';
        filterRows();
      });
    }

    if (searchInput) {
      searchInput.addEventListener('input', filterRows);
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        if (searchInput) searchInput.value = '';
        currentModule = 'all';
        if (pillsContainer) {
          pillsContainer.querySelectorAll('.filter-pill').forEach(p => p.classList.remove('active'));
          const allBtn = pillsContainer.querySelector('[data-mod="all"]');
          if (allBtn) allBtn.classList.add('active');
        }
        filterRows();
      });
    }
  }

  // 8. Offline Multi-Language Syntax Highlighter
  function escapeCodeHtml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function tokenizeJson(code) {
    const regex = /(\/\/.*$)|("(?:\\.|[^"\\])*")(\s*:)?|\b(true|false|null)\b|(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)/gm;
    let result = '';
    let lastIndex = 0;
    let m;
    while ((m = regex.exec(code)) !== null) {
      if (m.index > lastIndex) result += escapeCodeHtml(code.slice(lastIndex, m.index));
      lastIndex = regex.lastIndex;
      const [, comment, str, colon, kw, num] = m;
      if (comment) {
        result += `<span class="token-comment">${escapeCodeHtml(comment)}</span>`;
      } else if (str && colon) {
        result += `<span class="token-property">${escapeCodeHtml(str)}</span>${escapeCodeHtml(colon)}`;
      } else if (str) {
        result += `<span class="token-string">${escapeCodeHtml(str)}</span>`;
      } else if (kw) {
        result += `<span class="token-keyword">${escapeCodeHtml(kw)}</span>`;
      } else if (num) {
        result += `<span class="token-number">${escapeCodeHtml(num)}</span>`;
      }
    }
    if (lastIndex < code.length) result += escapeCodeHtml(code.slice(lastIndex));
    return result;
  }

  function tokenizeRazorOrHtml(code) {
    const regex = /(<!--[\s\S]*?-->)|(\/\/.*$|@\*[\s\S]*?\*@)|(<\/?[A-Za-z][A-Za-z0-9:_-]*(?:\s+[^<>]*)?\/?>)|(@[A-Za-z_][A-Za-z0-9_]*)|("(?:\\.|[^"\\])*")/gm;
    let result = '';
    let lastIndex = 0;
    let m;
    while ((m = regex.exec(code)) !== null) {
      if (m.index > lastIndex) result += escapeCodeHtml(code.slice(lastIndex, m.index));
      lastIndex = regex.lastIndex;
      const [, htmlComment, razorComment, tag, directive, str] = m;
      if (htmlComment || razorComment) {
        result += `<span class="token-comment">${escapeCodeHtml(htmlComment || razorComment)}</span>`;
      } else if (tag) {
        result += tag.replace(/^(<\/?)([A-Za-z][A-Za-z0-9:_-]*)([\s\S]*?)(\/?>)$/, (_, open, name, attrs, close) => {
          const coloredAttrs = attrs.replace(/([A-Za-z_:][A-Za-z0-9_.:-]*)(=)("[^"]*"|'[^']*')/g,
            (_m, aName, eq, aVal) => `<span class="token-attr">${escapeCodeHtml(aName)}</span>${escapeCodeHtml(eq)}<span class="token-string">${escapeCodeHtml(aVal)}</span>`
          );
          return `${escapeCodeHtml(open)}<span class="token-tag">${escapeCodeHtml(name)}</span>${coloredAttrs}${escapeCodeHtml(close)}`;
        });
      } else if (directive) {
        result += `<span class="token-keyword">${escapeCodeHtml(directive)}</span>`;
      } else if (str) {
        result += `<span class="token-string">${escapeCodeHtml(str)}</span>`;
      }
    }
    if (lastIndex < code.length) result += escapeCodeHtml(code.slice(lastIndex));
    return result;
  }

  function tokenizeSql(code) {
    const regex = /(--.*$|\/\*[\s\S]*?\*\/)|('(?:''|[^'])*')|(\b(?:SELECT|FROM|WHERE|ORDER BY|GROUP BY|HAVING|JOIN|INNER|LEFT|RIGHT|ON|AS|INSERT INTO|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE PROCEDURE|CREATE|PROCEDURE|ALTER|DROP|BEGIN|END|EXECUTE|EXEC|DECLARE|RETURN|AND|OR|NOT|IN|IS|NULL|TOP|DISTINCT)\b)|(@[A-Za-z0-9_]+)|(\b\d+(?:\.\d+)?\b)/gim;
    let result = '';
    let lastIndex = 0;
    let m;
    while ((m = regex.exec(code)) !== null) {
      if (m.index > lastIndex) result += escapeCodeHtml(code.slice(lastIndex, m.index));
      lastIndex = regex.lastIndex;
      const [, comment, str, kw, param, num] = m;
      if (comment) {
        result += `<span class="token-comment">${escapeCodeHtml(comment)}</span>`;
      } else if (str) {
        result += `<span class="token-string">${escapeCodeHtml(str)}</span>`;
      } else if (kw) {
        result += `<span class="token-keyword">${escapeCodeHtml(kw)}</span>`;
      } else if (param) {
        result += `<span class="token-property">${escapeCodeHtml(param)}</span>`;
      } else if (num) {
        result += `<span class="token-number">${escapeCodeHtml(num)}</span>`;
      }
    }
    if (lastIndex < code.length) result += escapeCodeHtml(code.slice(lastIndex));
    return result;
  }

  function tokenizeCode(code, lang) {
    if (lang === 'bash' || lang === 'shell' || lang === 'plaintext' || lang === 'text') {
      return escapeCodeHtml(code);
    }
    if (lang === 'json') {
      return tokenizeJson(code);
    }
    if (lang === 'sql') {
      return tokenizeSql(code);
    }
    if (lang === 'razor' || lang === 'html' || lang === 'xml') {
      return tokenizeRazorOrHtml(code);
    }

    const csharpKeywords = '\\b(abstract|as|base|bool|break|byte|case|catch|char|checked|class|const|continue|decimal|default|delegate|do|double|else|enum|event|explicit|extern|false|finally|fixed|float|for|foreach|goto|if|implicit|in|int|interface|internal|is|lock|long|namespace|new|null|object|operator|out|override|params|private|protected|public|readonly|ref|return|sbyte|sealed|short|sizeof|stackalloc|static|string|struct|switch|this|throw|true|try|typeof|uint|ulong|unchecked|unsafe|ushort|using|virtual|void|volatile|while|async|await|record|var|get|set|init|value|yield|when|scoped|file|required|global|and|or|not|with|nameof|nint|nuint|import|export|from|function|let|type|any)\\b';
    const knownTypes = '\\b(Task|ValueTask|IResult|IActionResult|HttpContext|HttpRequest|HttpResponse|RequestDelegate|WebApplication|WebApplicationBuilder|IServiceCollection|IConfiguration|IWebHostEnvironment|IHostEnvironment|ILogger|DbContext|DbSet|ClaimsPrincipal|ClaimsIdentity|Claim|StringValues|EndpointFilterInvocationContext|EndpointFilterInvocationDelegate|RouteValueDictionary|ActionContext|ControllerBase|Controller|ModelStateDictionary|ViewDataDictionary|ViewResult|JsonResult|ContentResult|StatusCodeResult|RedirectResult|RedirectToActionResult|LocalRedirectResult|ViewComponent|IHtmlContent|TagHelper|TagHelperContext|TagHelperOutput|JsonSerializer|JsonSerializerOptions|StringBuilder|CancellationToken|CancellationTokenSource|Console|List|Dictionary|IEnumerable|IQueryable|Exception|ArgumentNullException|ArgumentException|InvalidOperationException)\\b';

    const regex = new RegExp([
      '(?<comment>\\/\\/.*|\\/\\*[\\s\\S]*?\\*\\/)',
      '(?<string>\\$*"{3,}[\\s\\S]*?"{3,}|@\\$"(?:""|[^"])*"|\\$@"(?:""|[^"])*"|@"(?:""|[^"])*"|\\$?"(?:\\\\.|[^"\\\\])*"|\'(?:\\\\.|[^\'\\\\])*\')',
      '(?<preproc>^\\s*#[a-z]+)',
      '(?<directive>@[A-Za-z0-9_]+)',
      '(?<number>\\b0x[0-9a-fA-F_]+\\b|\\b\\d[\\d_]*(?:\\.[\\d_]+)?(?:[fFdDmMuUlL]|UL)?\\b)',
      `(?<keyword>${csharpKeywords})`,
      `(?<type>${knownTypes})`,
      '(?<method>\\b[A-Za-z0-9_]+(?=\\s*\\())',
      '(?<other>[\\s\\S])'
    ].join('|'), 'gm');

    let result = '';
    let match;
    while ((match = regex.exec(code)) !== null) {
      const g = match.groups;
      if (g.comment) {
        result += `<span class="token-comment">${escapeCodeHtml(g.comment)}</span>`;
      } else if (g.string) {
        result += `<span class="token-string">${escapeCodeHtml(g.string)}</span>`;
      } else if (g.preproc || g.directive) {
        result += `<span class="token-keyword">${escapeCodeHtml(g.preproc || g.directive)}</span>`;
      } else if (g.number) {
        result += `<span class="token-number">${escapeCodeHtml(g.number)}</span>`;
      } else if (g.keyword) {
        result += `<span class="token-keyword">${escapeCodeHtml(g.keyword)}</span>`;
      } else if (g.type) {
        result += `<span class="token-type">${escapeCodeHtml(g.type)}</span>`;
      } else if (g.method) {
        result += `<span class="token-method">${escapeCodeHtml(g.method)}</span>`;
      } else {
        result += escapeCodeHtml(g.other);
      }
    }
    return result;
  }

  function highlightCodeBlocks() {
    const codeElements = document.querySelectorAll('.code-block pre code, .code-block-container pre code');
    codeElements.forEach(block => {
      const langClass = Array.from(block.classList).find(c => c.startsWith('language-')) || 'language-csharp';
      let lang = langClass.replace('language-', '');
      const raw = block.textContent;
      if (!raw) return;

      const container = block.closest('.code-block, .code-block-container');
      const labelEl = container ? container.querySelector('.language-label, .code-lang-label') : null;

      // Render-time detection for mis-tagged JSON / Razor / TypeScript blocks without altering stored HTML
      if (lang === 'csharp') {
        const trimmed = raw.trim();
        if (/^(?:\/\/\s*appsettings\.json|"iisSettings"\s*:|\{\s*"[^"]+"\s*:)/m.test(trimmed)) {
          lang = 'json';
          if (labelEl) labelEl.textContent = 'JSON';
        } else if (/^@model\b|^@using\b[\s\S]*<(?:div|h[1-6]|ul|li|form|table|partial|p|section)\b/m.test(trimmed)) {
          lang = 'razor';
          if (labelEl) labelEl.textContent = 'Razor / HTML';
        } else if (/\bconstructor\s*\(\s*(?:private|public|readonly)\s+\w+:|\bprivate\s+\w+\s*=\s*'https?:|\bexport\s+class\b/.test(trimmed)) {
          if (labelEl) labelEl.textContent = 'TypeScript';
        }
      }

      const labelText = labelEl ? labelEl.textContent : '';
      if (container && (lang === 'bash' || lang === 'shell' || lang === 'plaintext' || lang === 'text' || /output|terminal|bash|cli/i.test(labelText))) {
        container.classList.add('code-block-output');
      }

      const highlighted = tokenizeCode(raw, lang);
      block.innerHTML = highlighted;
    });
  }

  // 9. Document Ready Initialization
  document.addEventListener('DOMContentLoaded', () => {
    initSidebarState();
    recordLastVisitedSection();
    initContinueLearning();
    initCurriculumExplorer();
    updateCompletionUI();
    highlightCodeBlocks();

    // Attach mark complete listener
    const markCompleteBtn = document.getElementById('markCompleteBtn');
    if (markCompleteBtn) {
      markCompleteBtn.addEventListener('click', toggleSectionCompletion);
    }

    // Attach sidebar collapse/expand listener
    document.querySelectorAll('.sidebar-toggle-btn, .sidebar-collapse-btn, .expand-sidebar-pill').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const sidebar = document.querySelector('.docs-sidebar');
        const backdrop = document.querySelector('.sidebar-backdrop');
        if (window.innerWidth <= 900) {
          if (sidebar) sidebar.classList.remove('open');
          if (backdrop) backdrop.classList.remove('open');
        } else {
          toggleSidebarCollapsed();
        }
      });
    });

    // Attach theme toggle listener
    document.querySelectorAll('.theme-toggle-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-theme') || 'dark';
        const next = current === 'dark' ? 'light' : 'dark';
        applyTheme(next);
        announceLive(`Switched to ${next} theme.`);
      });
    });

    // Mobile Sidebar Drawer
    const navToggle = document.querySelector('.nav-toggle-btn');
    const sidebar = document.querySelector('.docs-sidebar');
    const backdrop = document.querySelector('.sidebar-backdrop');

    if (navToggle && sidebar) {
      navToggle.addEventListener('click', () => {
        const isOpen = sidebar.classList.toggle('open');
        if (backdrop) backdrop.classList.toggle('open');
        navToggle.setAttribute('aria-expanded', isOpen.toString());
      });

      if (backdrop) {
        backdrop.addEventListener('click', () => {
          sidebar.classList.remove('open');
          backdrop.classList.remove('open');
          navToggle.setAttribute('aria-expanded', 'false');
        });
      }

      sidebar.querySelectorAll('.sidebar-link').forEach(link => {
        link.addEventListener('click', () => {
          if (window.innerWidth <= 900) {
            sidebar.classList.remove('open');
            if (backdrop) backdrop.classList.remove('open');
            navToggle.setAttribute('aria-expanded', 'false');
          }
        });
      });
    }

    // Code Block Copy Functionality
    document.querySelectorAll('.copy-btn, .copy-code-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        const container = btn.closest('.code-block, .code-block-container');
        if (!container) return;
        const codeElem = container.querySelector('pre code') || container.querySelector('pre');
        if (!codeElem) return;

        const textToCopy = codeElem.innerText;
        try {
          if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(textToCopy);
          } else {
            const textarea = document.createElement('textarea');
            textarea.value = textToCopy;
            textarea.style.position = 'fixed';
            textarea.style.left = '-9999px';
            document.body.appendChild(textarea);
            textarea.focus();
            textarea.select();
            document.execCommand('copy');
            document.body.removeChild(textarea);
          }

          const originalHtml = btn.innerHTML;
          const textNode = btn.querySelector('.copy-feedback') || btn;
          if (textNode !== btn) {
            textNode.textContent = 'Copied!';
          } else {
            btn.innerHTML = '✓ Copied!';
          }
          btn.classList.add('copied');
          announceLive('Code copied to clipboard');

          setTimeout(() => {
            btn.innerHTML = originalHtml;
            btn.classList.remove('copied');
          }, 2000);
        } catch (err) {
          console.error('Failed to copy code: ', err);
          announceLive('Failed to copy code');
        }
      });
    });

    // Sidebar Real-Time Filtering
    const filterInput = document.querySelector('.sidebar-filter-input');
    if (filterInput) {
      filterInput.addEventListener('input', (e) => {
        const term = e.target.value.toLowerCase().trim();
        const items = document.querySelectorAll('.sidebar-nav-item');
        const groups = document.querySelectorAll('.sidebar-group');

        items.forEach(item => {
          const text = item.textContent.toLowerCase();
          item.style.display = text.includes(term) ? '' : 'none';
        });

        groups.forEach(group => {
          const visibleItems = group.querySelectorAll('.sidebar-nav-item:not([style*="display: none"])');
          group.style.display = visibleItems.length === 0 ? 'none' : '';
        });
      });
    }

    // Populate numbered section outline sub-index inside active left sidebar item
    const activeSidebarLink = document.querySelector('.docs-sidebar .sidebar-link.active');
    const subIndexLinks = [];
    const h2Headings = Array.from(document.querySelectorAll('.docs-content h2[id]'));
    const outlineHeadings = h2Headings.length >= 2 ? h2Headings : Array.from(document.querySelectorAll('.docs-content h3[id]'));
    if (activeSidebarLink && outlineHeadings.length > 0) {
      const parentItem = activeSidebarLink.closest('.sidebar-nav-item');
      if (parentItem && !parentItem.querySelector('.sidebar-subindex')) {
        const subList = document.createElement('ul');
        subList.className = 'sidebar-subindex';
        subList.setAttribute('aria-label', 'Current section topics');
        outlineHeadings.forEach((h, idx) => {
          const id = h.getAttribute('id');
          if (!id) return;
          const li = document.createElement('li');
          const a = document.createElement('a');
          a.href = `#${id}`;
          a.className = 'sidebar-subindex-link';
          const numSpan = document.createElement('span');
          numSpan.className = 'sidebar-subindex-num';
          numSpan.textContent = `${idx + 1}.`;
          const textSpan = document.createElement('span');
          textSpan.textContent = h.textContent.trim();
          a.appendChild(numSpan);
          a.appendChild(textSpan);
          li.appendChild(a);
          subList.appendChild(li);
          subIndexLinks.push(a);
        });
        parentItem.appendChild(subList);
        activeSidebarLink.scrollIntoView({ block: 'nearest' });
      }
    }

    // Reading Progress Bar docked under top-header
    let progressBar = document.querySelector('.reading-progress-bar');
    const topHeaderEl = document.querySelector('.top-header');
    if (!progressBar && topHeaderEl && document.querySelector('.docs-content')) {
      progressBar = document.createElement('div');
      progressBar.className = 'reading-progress-bar';
      topHeaderEl.appendChild(progressBar);
    }

    // Table of Contents ScrollSpy + Left Subindex Sync
    const tocLinks = document.querySelectorAll('.toc-link');
    const headings = Array.from(document.querySelectorAll('.docs-content h2[id], .docs-content h3[id]'));

    if ((tocLinks.length > 0 || subIndexLinks.length > 0) && headings.length > 0) {
      const observerCallback = () => {
        const scrollY = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        if (progressBar) {
          const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollY / docHeight) * 100)) : 0;
          progressBar.style.width = `${pct}%`;
        }

        let activeHeading = null;

        for (let i = 0; i < headings.length; i++) {
          const heading = headings[i];
          const top = heading.getBoundingClientRect().top + window.scrollY - 100;
          if (scrollY >= top) {
            activeHeading = heading;
          } else {
            break;
          }
        }

        if (!activeHeading && headings.length > 0) {
          activeHeading = headings[0];
        }

        if (activeHeading) {
          const id = activeHeading.getAttribute('id');
          tocLinks.forEach(link => {
            if (link.getAttribute('href') === `#${id}`) {
              link.classList.add('active');
              link.setAttribute('aria-current', 'true');
            } else {
              link.classList.remove('active');
              link.removeAttribute('aria-current');
            }
          });

          // Highlight closest active H2/outline item in left sidebar sub-index
          let activeSubId = id;
          if (activeHeading.tagName === 'H3' && h2Headings.length >= 2) {
            const idx = headings.indexOf(activeHeading);
            for (let j = idx; j >= 0; j--) {
              if (headings[j].tagName === 'H2') {
                activeSubId = headings[j].getAttribute('id');
                break;
              }
            }
          }
          subIndexLinks.forEach(link => {
            if (link.getAttribute('href') === `#${activeSubId}`) {
              link.classList.add('active');
              link.setAttribute('aria-current', 'true');
            } else {
              link.classList.remove('active');
              link.removeAttribute('aria-current');
            }
          });
        }
      };

      window.addEventListener('scroll', observerCallback, { passive: true });
      observerCallback();
    }

    // Smooth scrolling offset fix when clicking on in-page hashes
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', function (e) {
        const targetId = this.getAttribute('href').substring(1);
        if (!targetId) return;
        const targetElem = document.getElementById(targetId);
        if (targetElem) {
          e.preventDefault();
          history.pushState(null, null, `#${targetId}`);
          targetElem.scrollIntoView({ behavior: 'smooth' });
          targetElem.focus({ preventScroll: true });
        }
      });
    });

    // Header elevation on scroll
    const header = document.querySelector('.top-header');
    if (header) {
      window.addEventListener('scroll', () => {
        if (window.scrollY > 20) {
          header.classList.add('scrolled');
        } else {
          header.classList.remove('scrolled');
        }
      }, { passive: true });
    }

    // Floating Back to Top button
    const backToTopBtn = document.getElementById('backToTopBtn');
    if (backToTopBtn) {
      window.addEventListener('scroll', () => {
        if (window.scrollY > 350) {
          backToTopBtn.classList.add('visible');
        } else {
          backToTopBtn.classList.remove('visible');
        }
      }, { passive: true });

      backToTopBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    // Enable smooth CSS transitions strictly after first paint to eliminate FOUC sweep
    requestAnimationFrame(() => {
      document.documentElement.classList.add('theme-ready');
    });
  });
})();
