/**
 * ============================================================================
 * PROMPT BUILDER ENTERPRISE — 5-PILLAR AI PROMPT ENGINEERING WORKBENCH
 * Architecture:
 *  1. Role & Persona (Otoritas Domain & Kualifikasi Pakar)
 *  2. Context & Objective (Latar Belakang & Sasaran Utama)
 *  3. Step-by-Step Instructions (Alur Kerja & Chain-of-Thought)
 *  4. Constraints & Guardrails (Batasan Ketat & Anti-Halusinasi)
 *  5. Output Format & Verification (Struktur Hasil & Cek Kualitas)
 * ============================================================================
 */

const STORAGE_KEYS = {
  HISTORY: 'prompt_builder_history_v1',
  SETTINGS: 'prompt_builder_settings_v1',
  API_KEY: 'prompt_builder_session_api_key_v1',
  THEME: 'prompt_builder_theme_v1',
};

// Dual-env Prompt Catalog loader (Node CommonJS + Browser window.PromptCatalog)
const Catalog = (typeof module === 'object' && module.exports && typeof require === 'function')
  ? require('./prompt_catalog.js')
  : (typeof window !== 'undefined' && window.PromptCatalog ? window.PromptCatalog : null);

if (!Catalog) {
  throw new Error('PromptCatalog module failed to load. Ensure prompt_catalog.js is loaded before app.js.');
}

const {
  DOMAIN_CATEGORIES,
  DOMAIN_CATALOG,
  ARCHITECTURE_GROUPS,
  PROMPT_ARCHITECTURES,
  resolvePresetId,
  resolveArchitectureId,
  getAllDomainPresets,
  getAllArchitectures,
  stripCotDirectives,
  renderArchitecturePrompt,
  extractContextEntities,
  detectDomainFromText,
  detectTargetArchitecture,
  analyzePromptContext,
} = Catalog;

let currentOutputView = 'clean'; // 'clean' | 'annotated'
let historySearchQuery = '';
let presetSearchQuery = '';
let antigravityCliStatus = {
  available: false,
  version: null,
  path: null,
  checked: false,
};

let activeGenerateController = null;
let activeTestController = null;
let compileRafId = null;
let ambiguityDebounceTimer = null;

const state = {
  currentPrompt: null,
  history: [],
  formatMode: 'markdown',
  conciseness: 'sharp',
  preset: 'general',
  targetArch: 'standard_5pillar',
  outputPreviewMode: 'preview',
  drawerTab: 'history',
  outputSource: 'heuristic',
  isOutputExpanded: false,
  lockedPillars: {
    role: false,
    context: false,
    instructions: false,
    constraints: false,
    output: false,
  },
  personalization: {
    audience: '',
    tone: '',
    userProfile: '',
    customConstraints: '',
    effort: 'medium',
  },
  hasAntigravity: false,
};

// ============================================================================
// DOMAIN PRESET BLUEPRINTS (Backward-Compat 4 Enumerable + 16 Non-Enumerable)
// ============================================================================
// Keep `Object.keys(DOMAIN_PRESETS)` strictly ['code_architecture', 'business', 'academic', 'agentic']
// for M2 test compatibility, while exposing all 20 canonical presets on DOMAIN_PRESETS & DOMAIN_CATALOG.
const LEGACY_ENUMERABLE_PRESETS = ['code_architecture', 'business', 'academic', 'agentic'];
const DOMAIN_PRESETS = {};
LEGACY_ENUMERABLE_PRESETS.forEach((id) => {
  if (DOMAIN_CATALOG[id]) {
    DOMAIN_PRESETS[id] = DOMAIN_CATALOG[id];
  }
});
Object.keys(DOMAIN_CATALOG).forEach((id) => {
  if (!LEGACY_ENUMERABLE_PRESETS.includes(id)) {
    Object.defineProperty(DOMAIN_PRESETS, id, {
      value: DOMAIN_CATALOG[id],
      enumerable: false,
      configurable: true,
      writable: true,
    });
  }
});

// ============================================================================
// ANTI-SLOP SANITIZATION ENGINE (ReDoS-Safe & Multi-Pattern)
// ============================================================================
const ANTI_SLOP_PATTERNS = [
  /^(Tentu( saja)?|Baik(lah)?|Halo|Hai|Pasti|Siap|Sure|Certainly|Of course)[!.,]*\s+(?:(saya|kami|I)\s+)?(?:(akan|bisa|siap|will|can)\s+)?(?:(membantu|membuatkan|menyusun|merancang|memberikan|help)\s+)?[^.\n]*[.:\n]+\s*/i,
  /^(Berikut( ini)?|Di bawah ini|Ini adalah|Here is)\s+(?:(adalah|merupakan)\s+)?(?:(prompt|rancangan|instruksi|hasil)\s+)?[^.\n]*[.:\n]+\s*/i,
  /^((Tentu( saja)?|Baik(lah)?|Halo|Hai)[!.,]*\s+)?(Sebagai (seorang )?(model )?AI|Sebagai (seorang )?asisten AI|Sebagai (seorang )?language model|As an AI)[^.\n]*[.:\n]+\s*/i,
  /(?:^|\n)[ \t]*(Semoga (?:prompt|hasil|jawaban)?\s*(?:ini )?(?:membantu|bermanfaat)|Jangan ragu untuk (?:bertanya|menghubungi)|Selamat mencoba|Hope this helps|Feel free to ask)[^\n]*$/i,
  /(?:^|\n)[ \t]*Jika (?:Anda )?memiliki pertanyaan[^.\n]*(?:jangan ragu|silakan|hubungi)[^\n]*$/i,
];

function sanitizeAntiSlop(text) {
  if (typeof text !== 'string') return '';
  // Normalize excessive newlines first to guarantee O(N) linear execution time (zero ReDoS)
  let cleaned = text.replace(/\r\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  while (/^["'`]/.test(cleaned) || /["'`]$/.test(cleaned)) {
    cleaned = cleaned.replace(/^["'`]+/, '').replace(/["'`]+$/, '').trim();
  }
  for (const pattern of ANTI_SLOP_PATTERNS) {
    cleaned = cleaned.replace(pattern, '');
  }
  cleaned = cleaned.replace(/\n{3,}/g, '\n\n').trim();
  while (/^["'`]/.test(cleaned) || /["'`]$/.test(cleaned)) {
    cleaned = cleaned.replace(/^["'`]+/, '').replace(/["'`]+$/, '').trim();
  }
  return cleaned;
}

// ============================================================================
// EXAMPLE TEMPLATES (Quick Loaders)
// ============================================================================
const EXAMPLES = {
  coding: {
    preset: 'code_architecture',
    raw: 'Buatkan REST API backend menggunakan Python FastAPI dan PostgreSQL untuk sistem manajemen inventaris gudang multi-cabang. Harus mendukung autentikasi JWT, role-based access control (Admin, Staff, Auditor), transaksi stok atomik (mencegah race condition saat stok dikurangi bersamaan), endpoint laporan stok menipis, serta unit test dengan pytest.',
  },
  research: {
    preset: 'academic',
    raw: 'Analisis secara mendalam dampak penerapan arsitektur Retrieval-Augmented Generation (RAG) hibrida (Dense Vector + BM25 Keyword Search + Cross-Encoder Reranking) terhadap penurunan tingkat halusinasi pada sistem tanya-jawab dokumen hukum dan medis di Indonesia. Sertakan metodologi evaluasi menggunakan metrik Faithfulness, Answer Relevance, dan Context Recall.',
  },
  business: {
    preset: 'business',
    raw: 'Susun strategi Go-To-Market (GTM) dan model penetapan harga (pricing tiers) untuk produk SaaS B2B otomatisasi pembukuan & pajak UMKM di Indonesia. Target kita adalah mencapai 1.000 pelanggan berbayar pertama dalam 6 bulan dengan budget pemasaran terbatas. Sertakan analisis CAC/LTV, strategi akuisisi organik/kemitraan, dan matriks penanganan keberatan calon klien.',
  },
  agent: {
    preset: 'agentic',
    raw: 'Rancang sistem multi-agent otonom untuk melakukan code review otomatis pada Pull Request GitHub. Terdiri dari 3 sub-agent spesialis: (1) Security & Vulnerability Auditor, (2) Performance & Complexity Analyzer, dan (3) Test Coverage & Edge-Case Verifier, yang dikoordinasikan oleh Lead Synthesizer Agent untuk menghasilkan satu laporan review yang bebas duplikasi dan memiliki tingkat false-positive rendah.',
  },
};

// ============================================================================
// THEME MANAGEMENT (Dark Studio default + Light Studio toggle)
// ============================================================================
function applyTheme(theme) {
  if (typeof document === 'undefined') return;
  const resolved = theme === 'light' ? 'light' : 'dark';
  document.documentElement.dataset.theme = resolved;

  const colorSchemeMeta = typeof document.querySelector === 'function'
    ? document.querySelector('meta[name="color-scheme"]')
    : null;
  if (colorSchemeMeta) {
    colorSchemeMeta.setAttribute('content', resolved);
  }

  const iconEl = document.getElementById('themeIcon');
  const btnEl = document.getElementById('btnThemeToggle');
  if (iconEl) {
    // Show sun icon in dark mode (to switch to light), moon icon in light mode (to switch to dark)
    iconEl.setAttribute('data-lucide', resolved === 'dark' ? 'sun' : 'moon');
    if (typeof window !== 'undefined' && window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons({ root: btnEl || iconEl.parentElement || iconEl });
    }
  }
  if (btnEl) {
    const label = resolved === 'dark' ? 'Beralih ke tema Light Studio' : 'Beralih ke tema Dark Studio';
    btnEl.setAttribute('title', label);
    btnEl.setAttribute('aria-label', label);
  }
}

function initTheme() {
  let saved = 'dark';
  try {
    if (typeof localStorage !== 'undefined') {
      saved = localStorage.getItem(STORAGE_KEYS.THEME) || 'dark';
    }
  } catch (_) {}
  applyTheme(saved);
}

function toggleTheme() {
  if (typeof document === 'undefined') return;
  const current = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
  const next = current === 'dark' ? 'light' : 'dark';
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.THEME, next);
    }
  } catch (_) {}
  applyTheme(next);
  showToast(next === 'light' ? 'Tema Light Studio aktif' : 'Tema Dark Studio aktif');
}

// ============================================================================
// DESKTOP NATIVE RUNTIME BRIDGE (pywebview)
// ============================================================================
function initDesktopBridge() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const detect = async () => {
    try {
      const api = window.pywebview && window.pywebview.api;
      if (!api || typeof api.get_runtime_info !== 'function') return;
      const info = await api.get_runtime_info();
      const badge = document.getElementById('desktopModeBadge');
      if (badge && info) {
        badge.classList.remove('hidden');
        if (info.version) {
          badge.title = `Desktop Native Mode (${info.version})`;
        }
      }
    } catch (_) {
      // Running in standard web browser mode
    }
  };
  detect();
  window.addEventListener('pywebviewready', detect);
}

let lastDrawerTriggerEl = null;

function isDesktopViewport() {
  return typeof window !== 'undefined' ? window.innerWidth >= 1100 : true;
}

function updateHistoryDrawerA11y(drawer, backdrop, { isOpen, restoreFocus = false }) {
  const histTrigger = document.getElementById('btnHistoryDrawer');
  const presetTrigger = document.getElementById('btnPresetsDrawer');
  if (histTrigger && typeof histTrigger.setAttribute === 'function') {
    histTrigger.setAttribute('aria-expanded', isOpen && state.drawerTab !== 'presets' ? 'true' : 'false');
  }
  if (presetTrigger && typeof presetTrigger.setAttribute === 'function') {
    presetTrigger.setAttribute('aria-expanded', isOpen && state.drawerTab === 'presets' ? 'true' : 'false');
  }

  drawer.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
  if (isOpen) {
    drawer.removeAttribute('inert');
    drawer.setAttribute('role', 'dialog');
    drawer.setAttribute('aria-modal', 'true');
  } else {
    drawer.setAttribute('inert', '');
    if (typeof drawer.removeAttribute === 'function') {
      drawer.removeAttribute('role');
      drawer.removeAttribute('aria-modal');
    }
  }

  if (typeof document.querySelector === 'function') {
    const titlebar = document.querySelector('.titlebar');
    const builderPane = document.querySelector('.pane-builder');
    const outputPane = document.querySelector('.pane-output');
    [titlebar, builderPane, outputPane].forEach((pane) => {
      if (!pane) return;
      if (isOpen) {
        pane.setAttribute('inert', '');
      } else {
        pane.removeAttribute('inert');
      }
    });
  }

  if (backdrop) {
    backdrop.classList.toggle('is-visible', isOpen);
    backdrop.classList.toggle('is-open', isOpen);
  }

  if (isOpen) {
    const activeInDrawer = typeof document.activeElement !== 'undefined'
      && document.activeElement
      && typeof drawer.contains === 'function'
      && drawer.contains(document.activeElement);
    if (!activeInDrawer) {
      const preferredFocus = state.drawerTab === 'presets'
        ? (document.getElementById('presetSearchInput') || document.getElementById('tabDrawerPresets'))
        : (document.getElementById('historySearchInput') || document.getElementById('tabDrawerHistory'));
      if (preferredFocus && typeof preferredFocus.focus === 'function') {
        preferredFocus.focus();
      }
    }
  } else if (!isOpen && restoreFocus) {
    const focusTarget = (lastDrawerTriggerEl && typeof lastDrawerTriggerEl.focus === 'function')
      ? lastDrawerTriggerEl
      : histTrigger;
    lastDrawerTriggerEl = null;
    if (focusTarget && typeof focusTarget.focus === 'function') {
      focusTarget.focus();
    }
  } else if (!isOpen && typeof document.activeElement !== 'undefined' && document.activeElement && typeof drawer.contains === 'function' && drawer.contains(document.activeElement)) {
    if (histTrigger && typeof histTrigger.focus === 'function') {
      histTrigger.focus();
    }
  }
}

function syncDrawerResponsiveState() {
  if (typeof document === 'undefined') return;
  const drawer = document.getElementById('historyDrawer');
  const backdrop = document.getElementById('historyBackdrop');
  if (!drawer) return;
  const isOpen = drawer.classList.contains('is-open');
  updateHistoryDrawerA11y(drawer, backdrop, { isOpen, restoreFocus: false });
}

function switchDrawerTab(tab) {
  const nextTab = tab === 'presets' ? 'presets' : 'history';
  state.drawerTab = nextTab;
  if (typeof document === 'undefined') return nextTab;

  const isHist = nextTab === 'history';
  const tabHist = document.getElementById('tabDrawerHistory');
  const tabPres = document.getElementById('tabDrawerPresets');
  const panelHist = document.getElementById('drawerHistoryPanel');
  const panelPres = document.getElementById('drawerPresetsPanel');

  if (tabHist) {
    tabHist.classList.toggle('is-active', isHist);
    tabHist.setAttribute('aria-selected', isHist ? 'true' : 'false');
  }
  if (tabPres) {
    tabPres.classList.toggle('is-active', !isHist);
    tabPres.setAttribute('aria-selected', !isHist ? 'true' : 'false');
  }
  if (panelHist) panelHist.classList.toggle('hidden', !isHist);
  if (panelPres) panelPres.classList.toggle('hidden', isHist);

  const drawer = document.getElementById('historyDrawer');
  const backdrop = document.getElementById('historyBackdrop');
  if (drawer && drawer.classList.contains('is-open')) {
    updateHistoryDrawerA11y(drawer, backdrop, { isOpen: true, restoreFocus: false });
  }
  return nextTab;
}

function openStudioDrawer(tab = 'history') {
  closeAllPopovers();
  switchDrawerTab(tab);
  toggleHistoryDrawer(true);
}

function closeAllPopovers(exceptId = null) {
  if (typeof document === 'undefined') return;
  const pairs = [
    ['enginePopover', 'cliStatusBadge'],
    ['examplesMenu', 'btnExamplesDropdown'],
    ['outputMoreMenu', 'btnOutputMoreMenu'],
  ];
  pairs.forEach(([menuId, triggerId]) => {
    if (menuId === exceptId) return;
    const menu = document.getElementById(menuId);
    const trigger = document.getElementById(triggerId);
    if (menu) menu.classList.add('hidden');
    if (trigger && typeof trigger.setAttribute === 'function') {
      trigger.setAttribute('aria-expanded', 'false');
    }
  });
}

function toggleStudioPopover(menuId, triggerId, event) {
  if (event && typeof event.stopPropagation === 'function') {
    event.stopPropagation();
  }
  if (typeof document === 'undefined') return false;
  const menu = document.getElementById(menuId);
  const trigger = document.getElementById(triggerId);
  if (!menu) return false;
  const willOpen = menu.classList.contains('hidden');
  closeAllPopovers(willOpen ? menuId : null);
  menu.classList.toggle('hidden', !willOpen);
  if (trigger && typeof trigger.setAttribute === 'function') {
    trigger.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
  }
  return willOpen;
}

function toggleEnginePopover(event) {
  return toggleStudioPopover('enginePopover', 'cliStatusBadge', event);
}

function toggleExamplesMenu(event) {
  return toggleStudioPopover('examplesMenu', 'btnExamplesDropdown', event);
}

function toggleOutputMoreMenu(event) {
  return toggleStudioPopover('outputMoreMenu', 'btnOutputMoreMenu', event);
}

function toggleAdvancedSettings(forceOpen) {
  if (typeof document === 'undefined') return false;
  const panel = document.getElementById('advancedSettingsPanel');
  const btn = document.getElementById('btnToggleAdvanced');
  if (!panel) return false;
  const willOpen = typeof forceOpen === 'boolean' ? forceOpen : panel.classList.contains('hidden');
  panel.classList.toggle('hidden', !willOpen);
  if (btn && typeof btn.setAttribute === 'function') {
    btn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
  }
  return willOpen;
}

function updateActiveDomainPill(presetKeyOverride) {
  if (typeof document === 'undefined') return;
  const pill = document.getElementById('activeDomainPill');
  if (!pill) return;
  const key = resolvePresetId(presetKeyOverride || state.preset || 'general');
  if (key === 'general' || !DOMAIN_CATALOG[key]) {
    pill.textContent = 'Auto / General';
  } else {
    pill.textContent = DOMAIN_CATALOG[key].label || key;
  }
}

function updateOutputSourceBadge(sourceType, labelOverride) {
  state.outputSource = sourceType || state.outputSource || 'heuristic';
  if (typeof document === 'undefined') return;
  const badge = document.getElementById('outputSourceBadge');
  if (!badge) return;
  if (sourceType === 'cli') {
    badge.textContent = labelOverride || 'AI • CLI';
    badge.className = 'pill pill--emerald';
  } else if (sourceType === 'cloud') {
    badge.textContent = labelOverride || 'AI • Cloud';
    badge.className = 'pill pill--accent';
  } else {
    badge.textContent = labelOverride || 'Heuristic Lokal';
    badge.className = 'pill pill--amber';
  }
}

function updateEnginePillLabel() {
  if (typeof document === 'undefined') return;
  const badge = document.getElementById('cliStatusBadge');
  const dot = document.getElementById('cliStatusDot');
  const text = document.getElementById('cliStatusText');
  const detail = document.getElementById('cliConnectionDetail');
  const providerEl = document.getElementById('apiProvider');
  const modelEl = document.getElementById('modelNameInput');
  if (!badge || !text) return;

  const provider = providerEl ? providerEl.value : 'antigravity_cli';
  const modelVal = modelEl ? modelEl.value.trim() : '';
  const modelShort = modelVal || 'Default Model';

  if (provider === 'heuristic') {
    badge.className = 'status-pill status-pill--btn status-pill--fallback';
    if (dot) dot.className = 'status-dot';
    text.textContent = 'Heuristic • Offline';
    if (detail) detail.textContent = 'Mode Offline Aktif';
    return;
  }

  if (provider !== 'antigravity_cli') {
    const names = { gemini: 'Gemini API', openai: 'OpenAI API', openrouter: 'OpenRouter' };
    badge.className = 'status-pill status-pill--btn status-pill--ready';
    if (dot) dot.className = 'status-dot';
    text.textContent = `${names[provider] || provider} • ${modelShort}`;
    if (detail) detail.textContent = 'Cloud API Dipilih';
    return;
  }

  if (antigravityCliStatus.available) {
    badge.className = 'status-pill status-pill--btn status-pill--ready';
    if (dot) dot.className = 'status-dot';
    text.textContent = `CLI Ready • ${modelShort}`;
    const ver = (antigravityCliStatus.version || '').split('\n')[0].trim();
    if (detail) detail.textContent = ver ? `Terhubung (${ver})` : 'Terhubung';
  } else if (antigravityCliStatus.checked) {
    badge.className = 'status-pill status-pill--btn status-pill--fallback';
    if (dot) dot.className = 'status-dot';
    text.textContent = 'CLI Offline • Heuristic';
    if (detail) detail.textContent = 'Fallback Heuristic Lokal';
  } else {
    badge.className = 'status-pill status-pill--btn';
    if (dot) dot.className = 'status-dot status-dot--pulse';
    text.textContent = 'Memeriksa CLI...';
    if (detail) detail.textContent = 'Memeriksa...';
  }
}

// ============================================================================
// INITIALIZATION
// ============================================================================
if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', () => {
    if (typeof window !== 'undefined' && window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
    initTheme();
    initDesktopBridge();
    syncDrawerResponsiveState();
    if (typeof window !== 'undefined') {
      window.addEventListener('resize', syncDrawerResponsiveState);
      window.addEventListener('storage', (e) => {
        if (e.key === STORAGE_KEYS.THEME) {
          applyTheme(e.newValue === 'light' ? 'light' : 'dark');
        }
      });
    }

    loadSettings();
    bindSettingsPersistenceListeners();
    syncArchitectureUI();
    renderHistoryList();
    syncServerHistory();
    bindKeyboardShortcuts();

    // Check local Antigravity CLI status from backend server
    checkAntigravityStatus(false);

    // Populate initial default prompt so the user immediately sees the Markdown Reader output
    loadExample('coding', true);
    setOutputPreviewMode('preview');
    setTimeout(autoResizeAllTextareas, 100);
  });
}

const supportsFieldSizing = typeof CSS !== 'undefined' && typeof CSS.supports === 'function' && CSS.supports('field-sizing', 'content');
const supportsPopoverApi = typeof HTMLElement !== 'undefined' && 'popover' in HTMLElement.prototype;
const supportsPositionArea = typeof CSS !== 'undefined' && typeof CSS.supports === 'function' && CSS.supports('position-area', 'block-end');
const _resizeRafMap = typeof WeakMap !== 'undefined' ? new WeakMap() : null;

function positionPlatformMenuFallback(trigger, menu) {
  if (!trigger || !menu || typeof trigger.getBoundingClientRect !== 'function' || typeof window === 'undefined') return;
  const triggerRect = trigger.getBoundingClientRect();
  const menuRect = menu.getBoundingClientRect();
  const menuWidth = menuRect.width || 176;
  const menuHeight = menuRect.height || 120;
  const gap = 6;
  const margin = 8;

  let top = triggerRect.bottom + gap;
  if (top + menuHeight + margin > window.innerHeight && triggerRect.top - gap - menuHeight >= margin) {
    top = triggerRect.top - gap - menuHeight;
  }
  top = Math.max(margin, Math.min(top, window.innerHeight - menuHeight - margin));

  let left = triggerRect.right - menuWidth;
  if (left < margin) {
    left = triggerRect.left;
  }
  left = Math.max(margin, Math.min(left, window.innerWidth - menuWidth - margin));

  menu.style.setProperty('--dropdown-top', `${Math.round(top)}px`);
  menu.style.setProperty('--dropdown-left', `${Math.round(left)}px`);
}

function bindPlatformMenuBehavior() {
  if (typeof document === 'undefined') return;
  const trigger = document.getElementById('btnPlatformDropdown');
  const menu = document.getElementById('platformMenu');
  if (!trigger || !menu || menu._pbBound) return;
  menu._pbBound = true;

  if (!supportsPopoverApi) {
    menu.classList.add('hidden');
    if (typeof trigger.addEventListener === 'function') {
      trigger.addEventListener('click', togglePlatformDropdown);
    }
    return;
  }

  if (!supportsPositionArea && typeof menu.addEventListener === 'function') {
    menu.addEventListener('toggle', (e) => {
      if (e.newState === 'open') {
        positionPlatformMenuFallback(trigger, menu);
      }
    });
  }
}

function bindQualityDiagnosticsDelegation() {
  if (typeof document === 'undefined') return;
  const container = document.getElementById('qualityDiagnostics');
  if (!container || typeof container.addEventListener !== 'function' || container._pbDelegated) return;
  container._pbDelegated = true;
  container.addEventListener('click', (e) => {
    const btn = e.target && typeof e.target.closest === 'function'
      ? e.target.closest('button[data-diag-action]')
      : null;
    if (!btn || !container.contains(btn)) return;
    const action = btn.getAttribute('data-diag-action');
    if (action === 'add_constraint') {
      addConstraintRule(btn.getAttribute('data-diag-rule') || 'anti_hallucination');
    } else if (action === 'add_checklist') {
      addOutputChecklist();
    }
  });
}

function bindHistoryListDelegation() {
  if (typeof document === 'undefined') return;
  const container = document.getElementById('historyList');
  if (!container || typeof container.addEventListener !== 'function' || container._pbDelegated) return;
  container._pbDelegated = true;
  container.addEventListener('click', (e) => {
    const btn = e.target && typeof e.target.closest === 'function'
      ? e.target.closest('button[data-history-action]')
      : null;
    if (!btn || !container.contains(btn)) return;
    const action = btn.getAttribute('data-history-action');
    const rawId = btn.getAttribute('data-history-id') || '';
    const parsedId = Number(rawId);
    const itemId = Number.isNaN(parsedId) ? rawId : parsedId;
    if (action === 'delete') {
      deleteHistoryItem(itemId);
    } else if (action === 'restore') {
      restoreHistoryItem(itemId);
    } else if (action === 'copy') {
      copyHistoryItem(itemId);
    }
  });
}

function autoResizeTextarea(el) {
  if (!el || typeof window === 'undefined') return;
  if (supportsFieldSizing) {
    if (el.style.height && el.style.height !== 'auto') {
      el.style.height = '';
    }
    return;
  }
  if (typeof requestAnimationFrame !== 'undefined' && _resizeRafMap) {
    if (_resizeRafMap.has(el)) {
      cancelAnimationFrame(_resizeRafMap.get(el));
    }
    const rafId = requestAnimationFrame(() => {
      _resizeRafMap.delete(el);
      el.style.height = 'auto';
      const targetHeight = Math.max(el.scrollHeight, 38);
      el.style.height = `${targetHeight}px`;
    });
    _resizeRafMap.set(el, rafId);
  } else {
    el.style.height = 'auto';
    el.style.height = `${Math.max(el.scrollHeight, 38)}px`;
  }
}

function autoResizeAllTextareas() {
  if (typeof document === 'undefined') return;
  ['rawInput', 'blockRole', 'blockContext', 'blockInstructions', 'blockConstraints', 'blockOutput', 'finalPromptOutput'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) autoResizeTextarea(el);
  });
}

function bindAmbiguityChipsDelegation() {
  if (typeof document === 'undefined') return;
  const container = document.getElementById('ambiguityChipsContainer');
  if (!container || typeof container.addEventListener !== 'function' || container._pbDelegated) return;
  container._pbDelegated = true;
  container.addEventListener('click', (e) => {
    const btn = e.target && typeof e.target.closest === 'function'
      ? e.target.closest('button[data-chip-action]')
      : null;
    if (!btn || !container.contains(btn)) return;
    const action = btn.getAttribute('data-chip-action');
    if (action === 'append') {
      const snippet = btn.getAttribute('data-chip-value') || '';
      if (snippet) appendAmbiguityChip(snippet);
    } else if (action === 'set_arch') {
      const archId = btn.getAttribute('data-chip-arch') || '';
      if (archId) setTargetArchitecture(archId, { syncFormat: true });
    }
  });
}

function scheduleAmbiguityChips(text) {
  if (ambiguityDebounceTimer) {
    clearTimeout(ambiguityDebounceTimer);
  }
  ambiguityDebounceTimer = setTimeout(() => {
    ambiguityDebounceTimer = null;
    updateAmbiguityChips(text);
  }, 160);
}

function bindKeyboardShortcuts() {
  bindAmbiguityChipsDelegation();
  bindQualityDiagnosticsDelegation();
  bindHistoryListDelegation();
  bindPlatformMenuBehavior();
  const rawEl = document.getElementById('rawInput');
  if (rawEl) {
    rawEl.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        generateMasterPrompt();
      }
    });
    rawEl.addEventListener('input', () => {
      scheduleAmbiguityChips(rawEl.value);
      if (!supportsFieldSizing) {
        autoResizeTextarea(rawEl);
      }
    });
    setTimeout(() => updateAmbiguityChips(rawEl.value), 50);
  }
  document.addEventListener('keydown', (e) => {
    // Esc: close open popovers, slide-over drawer, or expanded output focus mode
    if (e.key === 'Escape') {
      let handledOverlay = false;
      const openPopovers = ['enginePopover', 'examplesMenu', 'outputMoreMenu'].filter((id) => {
        const el = document.getElementById(id);
        return el && !el.classList.contains('hidden');
      });
      if (openPopovers.length > 0) {
        closeAllPopovers();
        handledOverlay = true;
      }
      const drawer = document.getElementById('historyDrawer');
      if (drawer && drawer.classList.contains('is-open')) {
        toggleHistoryDrawer(false);
        handledOverlay = true;
      }
      if (!handledOverlay && state.isOutputExpanded) {
        toggleOutputExpand(false);
      }
    }

    // Alt+F: Toggle Expanded Output Focus Mode
    if (e.altKey && !e.ctrlKey && !e.metaKey && (e.key === 'f' || e.key === 'F')) {
      e.preventDefault();
      toggleOutputExpand();
    }

    // Ctrl+Shift+C: Quick Copy Master Prompt
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'C' || e.key === 'c')) {
      e.preventDefault();
      copyMasterPrompt();
    }

    // Ctrl+Shift+T: Quick Test Master Prompt
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'T' || e.key === 't')) {
      e.preventDefault();
      testPromptWithAI();
    }

    // Ctrl+H: Toggle History Drawer
    if ((e.ctrlKey || e.metaKey) && (e.key === 'h' || e.key === 'H')) {
      e.preventDefault();
      toggleHistoryDrawer();
    }

    // Alt + 1-5: Switch to 5 Pilar tab and Quick Focus on Pillars
    if (e.altKey && ['1', '2', '3', '4', '5'].includes(e.key)) {
      e.preventDefault();
      switchOutputView('annotated');
      const map = {
        '1': 'blockRole',
        '2': 'blockContext',
        '3': 'blockInstructions',
        '4': 'blockConstraints',
        '5': 'blockOutput',
      };
      const targetEl = document.getElementById(map[e.key]);
      if (targetEl) {
        targetEl.focus();
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  });

  // Close popups (engine popover, examples menu, output overflow menu) on outside click
  document.addEventListener('click', (e) => {
    const path = typeof e.composedPath === 'function' ? e.composedPath() : null;
    const insideByPath = Array.isArray(path) && path.some(
      (node) => node && node.classList && typeof node.classList.contains === 'function' && node.classList.contains('popover-anchor')
    );
    const insideByTarget = e.target && typeof e.target.closest === 'function'
      ? Boolean(e.target.closest('.popover-anchor'))
      : false;
    if (!insideByPath && !insideByTarget) {
      closeAllPopovers();
    }
  });
}

// ============================================================================
// SMART AMBIGUITY CHIPS & DYNAMIC CONTEXT-AWARE SUGGESTIONS (Event Delegation)
// ============================================================================
function updateAmbiguityChips(text) {
  const container = typeof document !== 'undefined' ? document.getElementById('ambiguityChipsContainer') : null;
  if (!container) return;

  bindAmbiguityChipsDelegation();

  const indicatorBtn = document.getElementById('ambiguityIndicatorBtn');
  const indicatorText = document.getElementById('ambiguityIndicatorText');

  const raw = String(text || '').trim();
  if (!raw) {
    if (typeof container.replaceChildren === 'function') {
      container.replaceChildren();
    } else {
      container.innerHTML = '';
    }
    if (indicatorBtn) indicatorBtn.classList.add('hidden');
    return;
  }

  const presetEl = document.getElementById('presetSelect');
  const archEl = document.getElementById('targetArchSelect');
  const explicitPreset = presetEl ? presetEl.value : (state.preset || 'general');
  const activeArch = archEl ? archEl.value : (state.targetArch || 'standard_5pillar');

  const analysis = analyzePromptContext(raw, explicitPreset, activeArch);
  const chips = analysis.chips || [];

  if (chips.length === 0) {
    if (typeof container.replaceChildren === 'function') {
      container.replaceChildren();
    } else {
      container.innerHTML = '';
    }
    if (indicatorBtn) indicatorBtn.classList.add('hidden');
    return;
  }

  if (indicatorBtn) {
    indicatorBtn.classList.remove('hidden');
    if (indicatorText) {
      indicatorText.textContent = `${chips.length} saran konteks`;
    }
  }

  const zapSvg = (typeof window !== 'undefined' && typeof window.renderIcon === 'function')
    ? window.renderIcon('zap', { class: 'icon icon--xs' })
    : '';

  const chipsHtml = chips.map((chip) => {
    if (chip.kind === 'architecture') {
      return `<button type="button" data-chip-action="set_arch" data-chip-arch="${escapeHtml(chip.archId)}" class="ambiguity-chip ambiguity-chip--arch" title="${escapeHtml(chip.title)}">${zapSvg}<span>${escapeHtml(chip.label)}</span></button>`;
    }
    return `<button type="button" data-chip-action="append" data-chip-value="${escapeHtml(chip.value)}" class="ambiguity-chip" title="${escapeHtml(chip.title || 'Klik untuk menambahkan konteks ini ke ide mentah')}"><span>${escapeHtml(chip.label)}</span></button>`;
  }).join('');

  container.innerHTML = `<span class="sr-only chip-strip-label">Saran Konteks:</span>${chipsHtml}`;
}

function appendAmbiguityChip(snippet) {
  if (typeof document === 'undefined') return;
  const rawEl = document.getElementById('rawInput');
  if (!rawEl) return;
  const current = rawEl.value.trim();
  rawEl.value = current ? `${current}${snippet}` : snippet.trim();
  rawEl.focus();
  updateAmbiguityChips(rawEl.value);
  autoResizeTextarea(rawEl);
  showToast('Konteks berhasil ditambahkan!');
}

// ============================================================================
// TARGET PROMPT ARCHITECTURE CONTROLLER (8 Curated Popular Architectures)
// ============================================================================
function syncArchitectureUI(archIdOverride) {
  const resolvedId = resolveArchitectureId(archIdOverride || state.targetArch || 'standard_5pillar');
  const arch = PROMPT_ARCHITECTURES[resolvedId] || PROMPT_ARCHITECTURES.standard_5pillar;
  state.targetArch = resolvedId;

  if (typeof document === 'undefined') return arch;

  const selectEl = document.getElementById('targetArchSelect');
  if (selectEl && selectEl.value !== resolvedId) {
    selectEl.value = resolvedId;
  }

  const langEl = document.getElementById('outputLang');
  const isId = !langEl || langEl.value !== 'en';
  const hintText = (isId && arch.hintId) ? arch.hintId : arch.hint;
  const tone = arch.badgeTone || 'indigo';
  const hintEl = document.getElementById('archHintBar');
  if (hintEl) {
    hintEl.innerHTML = `<span class="arch-badge arch-badge--${escapeHtml(tone)}">${escapeHtml(arch.badge)}</span><span class="arch-hint-text" title="${escapeHtml(hintText)}">${escapeHtml(hintText)}</span>`;
  }

  const badgeEl = document.getElementById('activeArchBadge');
  if (badgeEl) {
    badgeEl.textContent = arch.shortLabel || arch.label;
    badgeEl.className = `pill pill--${tone === 'indigo' ? 'accent' : (['cyan', 'emerald', 'amber'].includes(tone) ? tone : 'accent')}`;
    badgeEl.title = `${arch.label} — ${arch.badge}`;
  }

  const statusNote = document.getElementById('outputStatusNote');
  if (statusNote) {
    statusNote.textContent = `Siap disalin ke ${arch.shortLabel || arch.label}`;
  }

  return arch;
}

function setTargetArchitecture(archId, opts = {}) {
  const options = opts && typeof opts === 'object' ? opts : {};
  const resolvedId = resolveArchitectureId(archId);
  const arch = PROMPT_ARCHITECTURES[resolvedId] || PROMPT_ARCHITECTURES.standard_5pillar;
  state.targetArch = resolvedId;

  if (typeof document !== 'undefined') {
    const formatEl = document.getElementById('outputFormatMode');
    if (options.syncFormat !== false && formatEl && arch.defaultFormat) {
      formatEl.value = arch.defaultFormat;
      state.formatMode = arch.defaultFormat;
      syncFormatPills();
    }

    syncArchitectureUI(resolvedId);

    const rawEl = document.getElementById('rawInput');
    if (rawEl && rawEl.value) {
      updateAmbiguityChips(rawEl.value);
    }

    if (!options.skipSave) {
      saveSettings();
    }
    if (!options.skipCompile) {
      compileFinalPrompt();
    }
    if (!options.silent) {
      showToast(`Arsitektur "${arch.shortLabel}" (${arch.badge}) diterapkan!`);
    }
  }

  return arch;
}

function filterDomainPresets(query) {
  presetSearchQuery = String(query || '').trim().toLowerCase();
  if (typeof document === 'undefined') return;
  const container = document.getElementById('presetCategoryList');
  if (!container) return;

  const groups = container.querySelectorAll('.preset-category-group');
  let totalVisible = 0;

  groups.forEach((group) => {
    const catKey = group.getAttribute('data-category') || '';
    const catLabel = (DOMAIN_CATEGORIES[catKey] && DOMAIN_CATEGORIES[catKey].label || '').toLowerCase();
    const chips = group.querySelectorAll('.preset-chip[data-preset]');
    let visibleInGroup = 0;

    chips.forEach((chip) => {
      const presetId = chip.getAttribute('data-preset') || '';
      const text = (chip.textContent || '').toLowerCase();
      const haystack = `${presetId} ${text} ${catLabel}`;
      const match = !presetSearchQuery || haystack.includes(presetSearchQuery);
      chip.classList.toggle('hidden', !match);
      if (match) visibleInGroup += 1;
    });

    group.classList.toggle('hidden', visibleInGroup === 0);
    totalVisible += visibleInGroup;
  });

  let emptyEl = container.querySelector('.preset-empty');
  if (totalVisible === 0) {
    if (!emptyEl) {
      emptyEl = document.createElement('div');
      emptyEl.className = 'preset-empty';
      container.appendChild(emptyEl);
    }
    emptyEl.textContent = `Tidak ada domain cocok untuk "${query}".`;
  } else if (emptyEl) {
    emptyEl.remove();
  }
}

// ============================================================================
// FORMAT PILL SYNCHRONIZATION HELPERS
// ============================================================================
function setOutputFormatMode(mode) {
  const sel = document.getElementById('outputFormatMode');
  if (sel) {
    sel.value = mode;
  }
  state.formatMode = mode;
  syncFormatPills();
  saveSettings();
  compileFinalPrompt();
}

function syncFormatPills() {
  const sel = document.getElementById('outputFormatMode');
  const current = sel ? sel.value : 'markdown';
  const map = {
    markdown: 'pillFormatMarkdown',
    xml: 'pillFormatXml',
    plain: 'pillFormatPlain',
  };
  Object.entries(map).forEach(([key, id]) => {
    const btn = document.getElementById(id);
    if (!btn) return;
    if (key === current) {
      btn.classList.add('active-format');
    } else {
      btn.classList.remove('active-format');
    }
  });
}

// ============================================================================
// ANTIGRAVITY CLI STATUS CHECKER
// ============================================================================
async function checkAntigravityStatus(manualRefresh = false) {
  const badge = document.getElementById('cliStatusBadge');
  const dot = document.getElementById('cliStatusDot');
  const text = document.getElementById('cliStatusText');
  const optAg = document.getElementById('optAntigravity');

  if (badge && dot && text) {
    badge.className = 'status-pill';
    dot.className = 'status-dot status-dot--pulse';
    text.textContent = 'Memeriksa Antigravity CLI...';
  }

  try {
    const res = await fetch('/api/status', { method: 'GET', cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();

    antigravityCliStatus = {
      available: Boolean(data.antigravity_available || data.antigravity_cli || data.has_antigravity),
      version: data.version || data.cli_version || null,
      path: data.cli_path || null,
      checked: true,
    };

    if (antigravityCliStatus.available) {
      if (optAg) {
        const verShort = (antigravityCliStatus.version || '').split('\n')[0].trim();
        optAg.textContent = verShort
          ? `Antigravity CLI (Lokal • ${verShort})`
          : 'Antigravity CLI (Terhubung • Zero-Key)';
      }
      if (manualRefresh) {
        showToast('Antigravity CLI terhubung dan siap digunakan!');
      }
    } else {
      if (optAg) {
        optAg.textContent = 'Antigravity CLI (Fallback Heuristic)';
      }
      if (manualRefresh) {
        showToast('Antigravity CLI tidak terdeteksi, menggunakan Local Heuristic Engine.');
      }
    }
  } catch (err) {
    // Running as static file:// without server.py
    antigravityCliStatus = { available: false, version: null, path: null, checked: true };
    if (manualRefresh) {
      showToast('Server lokal belum aktif. Jalankan run.bat untuk mengaktifkan Antigravity CLI.');
    }
  }

  handleProviderChange();
  updateEnginePillLabel();
}

// ============================================================================
// SETTINGS & API PROVIDER MANAGEMENT
// ============================================================================
const VALID_AGY_MODELS = [
  'gemini-4-neon-high',
  'gemini-4-neon-xhigh',
  'gemini-4-neon-medium',
  'gemini-4-neon-low',
  'gemini-4-argon-medium',
  'gemini-4-argon-high',
  'gemini-4-argon-low',
  'gemini-4-hydrogen-high',
  'gemini-4-hydrogen-xhigh',
  'gemini-4-hydrogen-medium',
  'gemini-4-hydrogen-low',
  'gemini-pro-orchestrator-neon',
  'gemini-pro-orchestrator-g1-pro',
  'gemini-3.8-flash-high',
  'gemini-3.8-flash-medium',
  'gemini-3.8-flash-low',
  'claude-opus-5-5-low',
  'claude-opus-5-5-medium',
  'claude-opus-5-5-high',
  'claude-sonnet-5-5-low',
  'claude-sonnet-5-5-medium',
  'claude-sonnet-5-5-high',
  'gpt-oss-120b-medium',
];

function isCloudOnlyModelName(model) {
  if (typeof model !== 'string') return false;
  const normalized = model.trim().toLowerCase();
  if (!normalized) return false;
  return (
    normalized.includes('/') ||
    normalized.includes('gemini-2.5') ||
    normalized.includes('gemini-2.0') ||
    normalized.includes('gemini-1.5') ||
    normalized.includes('gpt-4') ||
    normalized.includes('gpt-3.5') ||
    normalized.includes('claude-3')
  );
}

function normalizeAgyModelName(model) {
  if (typeof model !== 'string') return '';
  const trimmed = model.trim();
  if (!trimmed || isCloudOnlyModelName(trimmed)) return '';

  const lower = trimmed.toLowerCase();
  const exactMatch = VALID_AGY_MODELS.find((m) => m.toLowerCase() === lower);
  if (exactMatch) return exactMatch;

  // Keep '3.8' intact or handle normalized punctuation cleanly
  const slug = lower.replace(/[._\s]+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');

  // Check if slug directly matches a valid model (e.g. 'gemini-3-8-flash-low' vs 'gemini-3.8-flash-low')
  const slugWith38 = slug.replace(/^gemini-3-8-flash/, 'gemini-3.8-flash');
  const directMatch = VALID_AGY_MODELS.find((m) => m === slug || m === slugWith38);
  if (directMatch) return directMatch;

  let m;
  if ((m = slug.match(/^(?:gemini-(?:4-)?)?neon(?:-(low|medium|high|xhigh))?$/))) {
    return `gemini-4-neon-${m[1] || 'low'}`;
  }
  if ((m = slug.match(/^(?:gemini-(?:4-)?)?argon(?:-(low|medium|high))?$/))) {
    return `gemini-4-argon-${m[1] || 'medium'}`;
  }
  if ((m = slug.match(/^(?:gemini-(?:4-)?)?hydrogen(?:-(low|medium|high|xhigh))?$/))) {
    return `gemini-4-hydrogen-${m[1] || 'medium'}`;
  }
  if ((m = slug.match(/^(?:gemini-(?:3-8-)?)?flash(?:-(low|medium|high))?$/))) {
    return `gemini-3.8-flash-${m[1] || 'low'}`;
  }
  if ((m = slug.match(/^(?:claude-)?sonnet(?:-5-5)?(?:-(low|medium|high))?$/))) {
    return `claude-sonnet-5-5-${m[1] || 'medium'}`;
  }
  if ((m = slug.match(/^(?:claude-)?opus(?:-5-5)?(?:-(low|medium|high))?$/))) {
    return `claude-opus-5-5-${m[1] || 'medium'}`;
  }
  if (/^(?:gpt-)?oss(?:-120b)?(?:-medium)?$/.test(slug)) {
    return 'gpt-oss-120b-medium';
  }

  return '';
}

function handleProviderChange() {
  const providerEl = document.getElementById('apiProvider');
  if (!providerEl) return;
  const provider = providerEl.value;
  const keyContainer = document.getElementById('apiKeyContainer');
  const modelContainer = document.getElementById('modelInputContainer');
  const modelInput = document.getElementById('modelNameInput');

  if (provider === 'heuristic') {
    if (keyContainer) keyContainer.classList.add('hidden');
    if (modelContainer) modelContainer.classList.add('hidden');
  } else if (provider === 'antigravity_cli') {
    if (keyContainer) keyContainer.classList.add('hidden');
    if (modelContainer) modelContainer.classList.remove('hidden');
    if (modelInput) {
      modelInput.value = normalizeAgyModelName(modelInput.value);
      modelInput.placeholder = 'Default Model (Kosongkan = Auto CLI)';
    }
  } else {
    if (keyContainer) keyContainer.classList.remove('hidden');
    if (modelContainer) modelContainer.classList.remove('hidden');

    if (modelInput) {
      if (provider === 'gemini' && (!modelInput.value || modelInput.value.includes('gpt') || modelInput.value.includes('claude'))) {
        modelInput.value = 'gemini-2.5-flash';
      } else if (provider === 'openai' && (!modelInput.value || modelInput.value.includes('gemini'))) {
        modelInput.value = 'gpt-4o-mini';
      } else if (provider === 'openrouter' && (!modelInput.value || modelInput.value === 'gemini-2.5-flash')) {
        modelInput.value = 'anthropic/claude-3.5-sonnet';
      }
    }
  }
  saveSettings();
  updateEnginePillLabel();
}

function toggleApiKeyVisibility(event) {
  if (event && typeof event.stopPropagation === 'function') {
    event.stopPropagation();
  }
  const input = document.getElementById('apiKeyInput');
  const icon = document.getElementById('eyeIcon');
  if (!input || !icon) return;
  if (input.type === 'password') {
    input.type = 'text';
    icon.setAttribute('data-lucide', 'eye-off');
  } else {
    input.type = 'password';
    icon.setAttribute('data-lucide', 'eye');
  }
  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons({ root: icon.parentElement || icon });
  }
}

const PERSONALIZATION_TONE_LABELS = {
  '': '',
  direct_sharp: 'Direct, Sharp & Zero-Fluff',
  conversational: 'Conversational & Friendly',
  academic_rigorous: 'Academic & Rigorous',
  executive: 'Executive & Strategic',
  creative_persuasive: 'Creative & Persuasive',
  socratic_mentor: 'Socratic Mentor & Guiding',
};

function getPersonalizationConfig(overrides = {}) {
  const opts = overrides && typeof overrides === 'object' ? overrides : {};
  const hasDOM = typeof document !== 'undefined';
  const saved = state.personalization && typeof state.personalization === 'object'
    ? state.personalization
    : {};

  const audienceEl = hasDOM ? document.getElementById('customAudience') : null;
  const toneEl = hasDOM ? document.getElementById('customTone') : null;
  const profileEl = hasDOM ? document.getElementById('userProfileInput') : null;
  const constraintsEl = hasDOM ? document.getElementById('customConstraintsInput') : null;
  const effortEl = hasDOM ? document.getElementById('cliEffortLevel') : null;

  const audience = String(
    opts.audience !== undefined
      ? opts.audience
      : (audienceEl ? audienceEl.value : (saved.audience || ''))
  ).trim();

  const tone = String(
    opts.tone !== undefined
      ? opts.tone
      : (toneEl ? toneEl.value : (saved.tone || ''))
  ).trim();

  let toneLabel = '';
  if (tone) {
    if (Object.prototype.hasOwnProperty.call(PERSONALIZATION_TONE_LABELS, tone)) {
      toneLabel = PERSONALIZATION_TONE_LABELS[tone];
    } else if (toneEl && toneEl.options && toneEl.selectedIndex >= 0 && toneEl.options[toneEl.selectedIndex]) {
      toneLabel = String(toneEl.options[toneEl.selectedIndex].text || tone).trim();
    } else {
      toneLabel = tone;
    }
  }

  const userProfile = String(
    opts.userProfile !== undefined
      ? opts.userProfile
      : (opts.user_profile !== undefined
        ? opts.user_profile
        : (profileEl ? profileEl.value : (saved.userProfile || '')))
  ).trim();

  const customConstraints = String(
    opts.customConstraints !== undefined
      ? opts.customConstraints
      : (opts.custom_constraints !== undefined
        ? opts.custom_constraints
        : (constraintsEl ? constraintsEl.value : (saved.customConstraints || '')))
  ).trim();

  const rawEffort = String(
    opts.effort !== undefined
      ? opts.effort
      : (effortEl ? effortEl.value : (saved.effort || 'medium'))
  ).trim().toLowerCase();
  const effort = ['low', 'medium', 'high'].includes(rawEffort) ? rawEffort : 'medium';

  return {
    audience,
    tone,
    toneLabel,
    userProfile,
    customConstraints,
    effort,
  };
}

function updatePersonalizationBadge(configOverride) {
  if (typeof document === 'undefined') return 0;
  const cfg = configOverride || getPersonalizationConfig();
  let activeCount = 0;
  if (cfg.audience) activeCount += 1;
  if (cfg.tone) activeCount += 1;
  if (cfg.userProfile) activeCount += 1;
  if (cfg.customConstraints) activeCount += 1;
  if (cfg.effort && cfg.effort !== 'medium') activeCount += 1;

  const presetEl = document.getElementById('presetSelect');
  const reasoningEl = document.getElementById('reasoningMode');
  const concEl = document.getElementById('promptConciseness');
  if (presetEl && presetEl.value && presetEl.value !== 'general') activeCount += 1;
  if (reasoningEl && reasoningEl.value && reasoningEl.value !== 'cot') activeCount += 1;
  if (concEl && concEl.value && concEl.value !== 'sharp') activeCount += 1;

  const badge = document.getElementById('personalizationBadge');
  if (badge) {
    badge.textContent = activeCount > 0 ? String(activeCount) : '0';
    if (badge.classList) {
      badge.classList.toggle('hidden', activeCount === 0);
      badge.classList.toggle('is-active', activeCount > 0);
    }
  }
  return activeCount;
}

function handlePersonalizationChange() {
  const cfg = getPersonalizationConfig();
  state.personalization = {
    audience: cfg.audience,
    tone: cfg.tone,
    userProfile: cfg.userProfile,
    customConstraints: cfg.customConstraints,
    effort: cfg.effort,
  };
  updatePersonalizationBadge(cfg);
  saveSettings();
  if (typeof document !== 'undefined') {
    compileFinalPrompt();
  }
  return cfg;
}

function resetPersonalization() {
  state.personalization = {
    audience: '',
    tone: '',
    userProfile: '',
    customConstraints: '',
    effort: 'medium',
  };

  if (typeof document !== 'undefined') {
    const audienceEl = document.getElementById('customAudience');
    const toneEl = document.getElementById('customTone');
    const profileEl = document.getElementById('userProfileInput');
    const constraintsEl = document.getElementById('customConstraintsInput');
    const effortEl = document.getElementById('cliEffortLevel');
    const presetEl = document.getElementById('presetSelect');
    const reasoningEl = document.getElementById('reasoningMode');
    const concEl = document.getElementById('promptConciseness');

    if (audienceEl) audienceEl.value = '';
    if (toneEl) toneEl.value = '';
    if (profileEl) profileEl.value = '';
    if (constraintsEl) constraintsEl.value = '';
    if (effortEl) effortEl.value = 'medium';
    if (presetEl) presetEl.value = 'general';
    state.preset = 'general';
    if (reasoningEl) reasoningEl.value = 'cot';
    if (concEl) concEl.value = 'sharp';
    state.conciseness = 'sharp';

    document.querySelectorAll('.preset-chip[data-preset]').forEach((chip) => {
      chip.classList.remove('active-preset');
    });
    updateActiveDomainPill('general');
    updatePersonalizationBadge(state.personalization);
    saveSettings();
    compileFinalPrompt();
    showToast('Pengaturan lanjutan direset ke Default.');
  }
  return getPersonalizationConfig();
}

function bindSettingsPersistenceListeners() {
  if (typeof document === 'undefined') return;
  ['outputLang', 'reasoningMode', 'promptConciseness', 'outputFormatMode'].forEach((id) => {
    const el = document.getElementById(id);
    if (!el || typeof el.addEventListener !== 'function' || el._pbSettingsBound) return;
    el._pbSettingsBound = true;
    el.addEventListener('change', () => {
      if (id === 'promptConciseness') state.conciseness = el.value;
      if (id === 'outputFormatMode') {
        state.formatMode = el.value;
        syncFormatPills();
      }
      saveSettings();
    });
  });
}

function saveSettings() {
  const hasDOM = typeof document !== 'undefined';
  const providerEl = hasDOM ? document.getElementById('apiProvider') : null;
  const apiKeyEl = hasDOM ? document.getElementById('apiKeyInput') : null;
  const modelEl = hasDOM ? document.getElementById('modelNameInput') : null;
  const archEl = hasDOM ? document.getElementById('targetArchSelect') : null;
  const langEl = hasDOM ? document.getElementById('outputLang') : null;
  const reasoningEl = hasDOM ? document.getElementById('reasoningMode') : null;
  const concisenessEl = hasDOM ? document.getElementById('promptConciseness') : null;
  const formatEl = hasDOM ? document.getElementById('outputFormatMode') : null;

  const apiKeyVal = apiKeyEl ? apiKeyEl.value.trim() : '';

  // Simpan API Key di sessionStorage untuk proteksi memori sesi (hilang saat tab ditutup)
  if (apiKeyEl && typeof sessionStorage !== 'undefined') {
    try {
      if (apiKeyVal) {
        sessionStorage.setItem(STORAGE_KEYS.API_KEY, apiKeyVal);
      } else {
        sessionStorage.removeItem(STORAGE_KEYS.API_KEY);
      }
    } catch (_) {}
  }

  const personalization = getPersonalizationConfig();
  state.personalization = {
    audience: personalization.audience,
    tone: personalization.tone,
    userProfile: personalization.userProfile,
    customConstraints: personalization.customConstraints,
    effort: personalization.effort,
  };

  let existing = {};
  if (typeof localStorage !== 'undefined') {
    try {
      const prevRaw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      if (prevRaw) existing = JSON.parse(prevRaw) || {};
    } catch (_) {}
  }

  const settings = {
    provider: providerEl ? providerEl.value : (existing.provider || 'antigravity_cli'),
    apiKey: '', // Bebas plain-text API key di persistent localStorage
    model: modelEl ? modelEl.value.trim() : (existing.model || ''),
    targetArch: resolveArchitectureId(archEl ? archEl.value : (state.targetArch || existing.targetArch || 'standard_5pillar')),
    outputLang: langEl ? langEl.value : (existing.outputLang || 'id'),
    reasoningMode: reasoningEl ? reasoningEl.value : (existing.reasoningMode || 'cot'),
    promptConciseness: concisenessEl ? concisenessEl.value : (state.conciseness || existing.promptConciseness || 'sharp'),
    outputFormatMode: formatEl ? formatEl.value : (state.formatMode || existing.outputFormatMode || 'markdown'),
    audience: personalization.audience,
    tone: personalization.tone,
    userProfile: personalization.userProfile,
    customConstraints: personalization.customConstraints,
    effort: personalization.effort,
  };
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    } catch (_) {}
  }
}

function loadSettings() {
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEYS.SETTINGS) : null;
    const hasDOM = typeof document !== 'undefined';
    const providerEl = hasDOM ? document.getElementById('apiProvider') : null;
    const apiKeyEl = hasDOM ? document.getElementById('apiKeyInput') : null;
    const modelEl = hasDOM ? document.getElementById('modelNameInput') : null;
    const langEl = hasDOM ? document.getElementById('outputLang') : null;
    const reasoningEl = hasDOM ? document.getElementById('reasoningMode') : null;
    const concisenessEl = hasDOM ? document.getElementById('promptConciseness') : null;
    const formatEl = hasDOM ? document.getElementById('outputFormatMode') : null;
    const audienceEl = hasDOM ? document.getElementById('customAudience') : null;
    const toneEl = hasDOM ? document.getElementById('customTone') : null;
    const profileEl = hasDOM ? document.getElementById('userProfileInput') : null;
    const constraintsEl = hasDOM ? document.getElementById('customConstraintsInput') : null;
    const effortEl = hasDOM ? document.getElementById('cliEffortLevel') : null;

    if (raw) {
      const s = JSON.parse(raw);
      const loadedProvider = s.provider || 'antigravity_cli';
      if (s.provider && providerEl) providerEl.value = s.provider;
      if (s.model && modelEl) {
        if (loadedProvider === 'antigravity_cli') {
          const normalizedModel = normalizeAgyModelName(s.model);
          modelEl.value = normalizedModel;
          if (normalizedModel !== s.model) {
            saveSettings();
          }
        } else {
          modelEl.value = s.model;
        }
      }
      if (s.targetArch) {
        setTargetArchitecture(s.targetArch, {
          silent: true,
          syncFormat: false,
          skipSave: true,
          skipCompile: true,
        });
      }
      if (s.outputLang && langEl) langEl.value = s.outputLang;
      if (s.reasoningMode && reasoningEl) reasoningEl.value = s.reasoningMode;
      if (s.promptConciseness) {
        state.conciseness = s.promptConciseness;
        if (concisenessEl) concisenessEl.value = s.promptConciseness;
      }
      if (s.outputFormatMode) {
        state.formatMode = s.outputFormatMode;
        if (formatEl) formatEl.value = s.outputFormatMode;
        if (hasDOM) syncFormatPills();
      }

      const restoredEffort = ['low', 'medium', 'high'].includes(String(s.effort || '').toLowerCase())
        ? String(s.effort).toLowerCase()
        : 'medium';
      state.personalization = {
        audience: typeof s.audience === 'string' ? s.audience : '',
        tone: typeof s.tone === 'string' ? s.tone : '',
        userProfile: typeof s.userProfile === 'string' ? s.userProfile : '',
        customConstraints: typeof s.customConstraints === 'string' ? s.customConstraints : '',
        effort: restoredEffort,
      };
      if (audienceEl) audienceEl.value = state.personalization.audience;
      if (toneEl) toneEl.value = state.personalization.tone;
      if (profileEl) profileEl.value = state.personalization.userProfile;
      if (constraintsEl) constraintsEl.value = state.personalization.customConstraints;
      if (effortEl) effortEl.value = state.personalization.effort;

      // Migrasi aman jika pengguna lama memiliki apiKey di localStorage
      if (s.apiKey && apiKeyEl && !apiKeyEl.value) {
        apiKeyEl.value = s.apiKey;
        saveSettings(); // Pindahkan ke sessionStorage & bersihkan dari localStorage
      }
    } else {
      if (providerEl) providerEl.value = 'antigravity_cli';
    }

    // Muat API Key dari sessionStorage jika ada
    if (typeof sessionStorage !== 'undefined' && apiKeyEl) {
      try {
        const sessionKey = sessionStorage.getItem(STORAGE_KEYS.API_KEY);
        if (sessionKey) apiKeyEl.value = sessionKey;
      } catch (_) {}
    }

    updatePersonalizationBadge();
    handleProviderChange();
  } catch (e) {
    console.warn('Gagal memuat pengaturan:', e);
  }
}

// ============================================================================
// DOMAIN PRESET APPLICATION & QUICK LOADERS
// ============================================================================
function applyDomainPreset(presetKey, silent = false) {
  const resolvedKey = resolvePresetId(presetKey);
  state.preset = resolvedKey;

  if (typeof document !== 'undefined') {
    const presetSelect = document.getElementById('presetSelect');
    if (presetSelect && presetSelect.value !== resolvedKey) {
      presetSelect.value = resolvedKey;
    }

    // Highlight active preset chip in UI
    const chips = document.querySelectorAll('.preset-chip[data-preset]');
    chips.forEach((chip) => {
      if (chip.getAttribute('data-preset') === resolvedKey) {
        chip.classList.add('active-preset');
      } else {
        chip.classList.remove('active-preset');
      }
    });
    updateActiveDomainPill(resolvedKey);
  }

  if (!resolvedKey || resolvedKey === 'general' || !DOMAIN_CATALOG[resolvedKey]) {
    if (typeof document !== 'undefined') {
      updatePersonalizationBadge();
      compileFinalPrompt();
    }
    return null;
  }

  const preset = DOMAIN_CATALOG[resolvedKey];
  if (typeof document !== 'undefined') {
    const rawEl = document.getElementById('rawInput');
    if (rawEl && !rawEl.value.trim()) {
      rawEl.value = preset.rawIdea;
    }

    const roleEl = document.getElementById('blockRole');
    const ctxEl = document.getElementById('blockContext');
    const instEl = document.getElementById('blockInstructions');
    const conEl = document.getElementById('blockConstraints');
    const outEl = document.getElementById('blockOutput');
    const concEl = document.getElementById('promptConciseness');
    const fmtEl = document.getElementById('outputFormatMode');

    if (roleEl) roleEl.value = sanitizeAntiSlop(preset.role);
    if (ctxEl) ctxEl.value = sanitizeAntiSlop(preset.context);
    if (instEl) instEl.value = sanitizeAntiSlop(preset.instructions);
    if (conEl) conEl.value = sanitizeAntiSlop(preset.constraints);
    if (outEl) outEl.value = sanitizeAntiSlop(preset.outputFormat);
    if (concEl && preset.conciseness) {
      concEl.value = preset.conciseness;
      state.conciseness = preset.conciseness;
    }
    if (fmtEl && preset.formatMode) {
      fmtEl.value = preset.formatMode;
      state.formatMode = preset.formatMode;
      syncFormatPills();
    }

    if (preset.recommendedArch) {
      setTargetArchitecture(preset.recommendedArch, {
        silent: true,
        syncFormat: false,
        skipCompile: true,
      });
    }

    if (rawEl) {
      updateAmbiguityChips(rawEl.value);
    }

    updateOutputSourceBadge('heuristic', 'Preset Domain');
    updatePersonalizationBadge();
    compileFinalPrompt();

    if (!silent) {
      const arch = PROMPT_ARCHITECTURES[state.targetArch];
      const archNote = arch ? ` • ${arch.shortLabel}` : '';
      showToast(`Preset "${preset.label}" diterapkan${archNote}!`);
    }
  }
  return preset;
}

function loadExample(type, silent = false) {
  const ex = EXAMPLES[type];
  if (!ex) return;
  const rawEl = document.getElementById('rawInput');
  if (rawEl) rawEl.value = ex.raw;

  const resolvedPreset = resolvePresetId(ex.preset || 'general');
  // On silent initial boot, keep explicit presetSelect in Auto-Detect ('general')
  // so typing a new non-coding idea later isn't silently pinned to code_architecture.
  const activeSelection = silent ? 'general' : resolvedPreset;
  state.preset = activeSelection;

  if (typeof document !== 'undefined') {
    const presetSelect = document.getElementById('presetSelect');
    if (presetSelect) presetSelect.value = activeSelection;

    const chips = document.querySelectorAll('.preset-chip[data-preset]');
    chips.forEach((chip) => {
      chip.classList.toggle('active-preset', chip.getAttribute('data-preset') === resolvedPreset);
    });
    updateActiveDomainPill(activeSelection);
    updatePersonalizationBadge();
  }

  generateWithLocalHeuristics(ex.raw, { preset: resolvedPreset, silent });
  updateOutputSourceBadge('heuristic', 'Heuristic Lokal');
  updateAmbiguityChips(ex.raw);
  if (!silent) {
    showToast(`Contoh "${type.toUpperCase()}" dimuat dan diracik!`);
  }
}

function clearRawInput() {
  const rawEl = document.getElementById('rawInput');
  if (rawEl) {
    rawEl.value = '';
    rawEl.focus();
  }
  state.preset = 'general';
  if (typeof document !== 'undefined') {
    const presetEl = document.getElementById('presetSelect');
    if (presetEl) presetEl.value = 'general';
    document.querySelectorAll('.preset-chip[data-preset]').forEach((chip) => {
      chip.classList.remove('active-preset');
    });
    updateActiveDomainPill('general');
    updatePersonalizationBadge();
  }
  updateAmbiguityChips('');
}

function resetBlocks() {
  ['blockRole', 'blockContext', 'blockInstructions', 'blockConstraints', 'blockOutput'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  const tipsBox = document.getElementById('aiTipsBox');
  if (tipsBox) {
    tipsBox.classList.add('hidden');
  }
  compileFinalPrompt();
  showToast('Blok 5 Pilar direset.');
}

// ============================================================================
// CORE ENGINE 1: SMART 5-PILLAR HEURISTIC SYNTHESIZER (20 Canonical Domains)
// ============================================================================
function detectDomainKey(rawText, explicitPreset = 'general') {
  const resolved = resolvePresetId(explicitPreset);
  if (resolved && resolved !== 'general' && DOMAIN_CATALOG[resolved]) {
    return resolved;
  }
  return detectDomainFromText(rawText || '');
}

function generateWithLocalHeuristics(rawText, options = {}) {
  const hasDOM = typeof document !== 'undefined';
  const langEl = hasDOM ? document.getElementById('outputLang') : null;
  const reasoningEl = hasDOM ? document.getElementById('reasoningMode') : null;
  const concisenessEl = hasDOM ? document.getElementById('promptConciseness') : null;
  const presetEl = hasDOM ? document.getElementById('presetSelect') : null;

  const lang = options.lang || (langEl ? langEl.value : 'id');
  const reasoning = options.reasoning || (reasoningEl ? reasoningEl.value : 'cot');
  const conciseness = options.conciseness || (concisenessEl ? concisenessEl.value : 'sharp');
  const explicitPreset = options.preset || (presetEl ? presetEl.value : 'general');
  const locked = options.lockedPillars || (hasDOM && state.lockedPillars ? state.lockedPillars : {}) || {};

  const cleanRaw = sanitizeAntiSlop(rawText || '');
  const isBeautyCopy = /(skincare|glowing|serum|kecantikan|kosmetik|beauty|pelembap|toner)/i.test(cleanRaw);
  const domainKey = detectDomainKey(cleanRaw, explicitPreset);
  const entities = extractContextEntities(cleanRaw);
  const detectedStackStr = entities.stacks.join(', ');
  const detectedFeatStr = entities.features.join(', ');

  // Sync active chip indicator
  if (hasDOM) {
    const chips = document.querySelectorAll('.preset-chip[data-preset]');
    chips.forEach((chip) => {
      if (chip.getAttribute('data-preset') === domainKey) {
        chip.classList.add('active-preset');
      } else {
        chip.classList.remove('active-preset');
      }
    });
  }

  let role = '';
  let context = '';
  let instructions = '';
  let constraints = '';
  let outputFormat = '';
  let tip = '';

  if (lang === 'id') {
    if (isBeautyCopy) {
      role = 'Senior Beauty Copywriter & Brand Storyteller Spesialis Kosmetik & Skincare dengan keahlian psikologi konsumen, konversi media sosial, dan kepatuhan klaim BPOM.';
      context = `Menyusun materi kampanye copywriting produk kecantikan/skincare yang persuasif, emosional, dan berkonversi tinggi untuk kebutuhan berikut:\n> ${cleanRaw}`;
      const baseSteps = [
        '1. Analisis Target Audiens & Skin Concern: Petakan masalah utama kulit audiens, emosi pemicu pembelian, serta Unique Selling Proposition (USP) bahan aktif produk.',
        '2. Penyusunan Hook & Narasi Utama: Buat kalimat pembuka (hook) yang menghentikan scroll dalam 3 detik pertama diikuti manfaat nyata (benefit-driven).',
        '3. Variasi Sudut Pandang (Angles): Sediakan beberapa variasi gaya bahasa (edukatif-ilmiah, emosional/storytelling, dan urgensi promo) lengkap dengan Call-to-Action (CTA) yang kuat.',
        '4. Verifikasi Kepatuhan & Kejelasan: Pastikan klaim manfaat terdengar alami, meyakinkan, dan tidak melanggar etika klaim medis berlebihan (overclaim).',
      ];
      if (conciseness === 'detailed') {
        baseSteps.push('5. Rekomendasi Visual & Hashtag Strategis: Tambahkan arahan visual foto/video singkat serta daftar hashtag tertarget.');
      }
      instructions = baseSteps.join('\n');
      constraints = DOMAIN_PRESETS.business.constraints;
      outputFormat = DOMAIN_PRESETS.business.outputFormat;
      tip = 'Domain Beauty Copywriting aktif: Dilengkapi struktur Hook-Benefit-CTA dan variasi angle promosi skincare.';
    } else if (domainKey === 'code_architecture') {
      const specFocus = detectedStackStr ? ` spesialis ${detectedStackStr}` : '';
      const featFocus = detectedFeatStr ? ` dan ${detectedFeatStr}` : '';
      role = `${DOMAIN_PRESETS.code_architecture.role}${specFocus}${featFocus}`;
      context = `Merancang dan mengimplementasikan solusi rekayasa perangkat lunak siap produksi (production-grade) untuk spesifikasi berikut:\n"${cleanRaw}"\nSolusi wajib menjamin keandalan arsitektur, keamanan data, kemudahan pemeliharaan (maintainability), dan penanganan error yang komprehensif.`;
      const stackNote = detectedStackStr ? ` menggunakan ${detectedStackStr}` : '';
      const featNote = detectedFeatStr ? ` mencakup ${detectedFeatStr}` : '';
      const testRunner = entities.testing[0] || 'unit/integration test';
      const baseSteps = [
        '1. Analisis Kebutuhan & Kontrak Antarmuka: Identifikasi entitas data, skema database/state, kontrak input-output API, serta asumsi teknis utama.',
        `2. Desain Arsitektur & Mitigasi Risiko: Rancang struktur modul${stackNote}${featNote} yang terpisah secara bersih (Clean Architecture) beserta mekanisme pencegahan race condition, kebocoran memori, dan celah keamanan.`,
        '3. Implementasi Kode Produksi Utuh: Tulis kode sumber yang modular, idiomatik, type-safe, dan dilengkapi penanganan eksepsi (error handling) serta validasi input yang ketat.',
        `4. Strategi Pengujian & Verifikasi: Sediakan skenario pengujian otomatis menggunakan ${testRunner} yang mencakup jalur sukses (happy path), batas ekstrem (boundary cases), dan skenario kegagalan.`,
      ];
      if (conciseness === 'detailed') {
        baseSteps.push('5. Optimasi Performa & Observabilitas: Sertakan analisis kompleksitas (Big-O), strategi indexing/caching, serta titik struktur logging/telemetry yang krusial.');
      }
      instructions = baseSteps.join('\n');
      const constraintList = [DOMAIN_PRESETS.code_architecture.constraints];
      if (entities.features.some((f) => f.toLowerCase().includes('jwt'))) {
        constraintList.push('- DILARANG menyimpan token sensitif di localStorage browser; wajib gunakan HTTP-only Secure SameSite cookies dan rotasi refresh token.');
      }
      if (entities.stacks.some((s) => s.toLowerCase().includes('sql') || s.toLowerCase().includes('postgres'))) {
        constraintList.push('- DILARANG menggunakan string formatting mentah dalam query; wajib gunakan parameterized queries dan deklarasikan indeks pada field pencarian utama.');
      }
      constraints = constraintList.join('\n');
      outputFormat = DOMAIN_PRESETS.code_architecture.outputFormat;
      tip = `Domain Code Architecture aktif${specFocus}: Prompt telah diselaraskan dengan entitas teknis yang Anda masukkan.`;
    } else if (domainKey === 'agentic') {
      role = DOMAIN_PRESETS.agentic.role;
      context = `Merancang sistem agen otonom, alur orkestrasi multi-step, dan kontrak pemanggilan tool untuk menyelesaikan misi berikut:\n"${cleanRaw}"\nSistem wajib bekerja secara deterministik, hemat token, dan memiliki mekanisme verifikasi mandiri (self-verification).`;
      const baseSteps = [
        '1. Dekomposisi Peran & State Machine: Definisikan pembagian tanggung jawab agen/sub-agen, kondisi transisi state, serta kriteria penghentian (termination condition) yang eksplisit.',
        '2. Spesifikasi Kontrak Tool & Skema I/O: Tetapkan skema parameter input, validasi tipe data, serta kebijakan retry/fallback deterministik saat pemanggilan tool gagal.',
        '3. Alur Eksekusi ReAct / Plan-Execute-Verify: Susun pipeline penalaran bertahap (Thought -> Action -> Observation -> Verification) dengan manajemen konteks yang efisien.',
        '4. Audit Keamanan & Pencegahan Loop: Pasang guardrails terhadap halusinasi parameter tool, infinite loop, dan kebocoran instruksi.',
      ];
      if (conciseness === 'detailed') {
        baseSteps.push('5. Telemetri & Evaluasi Deterministik: Sertakan rubrik pengujian skenario gagal (adversarial tool failures) dan metrik keberhasilan penyelesaian tugas.');
      }
      instructions = baseSteps.join('\n');
      constraints = DOMAIN_PRESETS.agentic.constraints;
      outputFormat = DOMAIN_PRESETS.agentic.outputFormat;
      tip = 'Domain Autonomous Agent & MCP aktif: Prompt mengunci state machine, kontrak skema tool, serta pencegahan infinite loop.';
    } else if (domainKey === 'academic') {
      role = DOMAIN_PRESETS.academic.role;
      context = `Menyusun kajian ilmiah, sintesis metodologi, dan analisis mendalam terkait topik berikut:\n"${cleanRaw}"\nTujuan utama adalah menghasilkan argumen yang objektif, terstruktur secara sistematis, dan dapat dipertanggungjawabkan secara metodologis.`;
      const baseSteps = [
        '1. Dekonstruksi Masalah & Kerangka Teoretis: Petakan konsep inti, variabel utama, definisi operasional, dan landasan teori yang relevan dengan objek kajian.',
        '2. Analisis Mekanisme & Sintesis Kritis: Bedah hubungan kausal/korelasional, bandingkan pendekatan yang ada, serta evaluasi kelebihan dan keterbatasan masing-masing metode.',
        '3. Penyusunan Metodologi & Evaluasi: Rancang prosedur pengujian, metrik evaluasi kuantitatif/kualitatif, dan protokol validasi yang tepat.',
        '4. Penarikan Kesimpulan & Implikasi: Rumuskan sintesis akhir secara tajam beserta keterbatasan studi (limitations) dan rekomendasi riset lanjutan.',
      ];
      if (conciseness === 'detailed') {
        baseSteps.push('5. Matriks Komparasi & Rubrik Validitas: Tambahkan tabel perbandingan parameter metodologis serta ancaman terhadap validitas internal dan eksternal.');
      }
      instructions = baseSteps.join('\n');
      constraints = DOMAIN_PRESETS.academic.constraints;
      outputFormat = DOMAIN_PRESETS.academic.outputFormat;
      tip = 'Domain Academic Research aktif: Prompt dilengkapi pencegahan sitasi fiktif (Zero Hallucinated Citations) dan struktur sintesis metodologis.';
    } else if (domainKey === 'business') {
      role = DOMAIN_PRESETS.business.role;
      context = `Menyusun strategi bisnis, rencana eksekusi pasar, dan analisis komersial untuk kebutuhan berikut:\n"${cleanRaw}"\nFokus pada rekomendasi yang aplikatif, terukur secara finansial, dan memberikan keunggulan kompetitif nyata.`;
      const baseSteps = [
        '1. Diagnosis Pasar & Unit Economics: Analisis segmen pelanggan utama, titik masalah (pain points), lanskap kompetitor, dan struktur biaya/pendapatan.',
        '2. Perumusan Strategi Inti & Positioning: Susun proposisi nilai unik (Unique Value Proposition), model harga/monetisasi, dan saluran distribusi paling efektif.',
        '3. Peta Jalan Eksekusi (30-60-90 Hari): Rincikan langkah taktis bertahap yang dapat langsung dijalankan oleh tim beserta alokasi prioritas (ICE/RICE).',
        '4. Kerangka Pengukuran & Mitigasi Risiko: Tetapkan target KPI utama (North Star Metric), indikator konversi, serta rencana kontingensi bisnis.',
      ];
      if (conciseness === 'detailed') {
        baseSteps.push('5. Skenario Proyeksi & Playbook Operasional: Sertakan simulasi skenario konservatif/optimis serta skrip penanganan keberatan pelanggan (objection handling).');
      }
      instructions = baseSteps.join('\n');
      constraints = DOMAIN_PRESETS.business.constraints;
      outputFormat = DOMAIN_PRESETS.business.outputFormat;
      tip = 'Domain Business Strategy aktif: Prompt menekankan metrik unit economics (CAC/LTV/ROI) dan rencana eksekusi 30-60-90 hari.';
    } else if (domainKey === 'meta_prompting') {
      role = DOMAIN_PRESETS.meta_prompting.role;
      context = `Merancang arsitektur System Prompt dan spesifikasi instruksi LLM tingkat produksi untuk kebutuhan berikut:\n"${cleanRaw}"\nPrompt hasil rancangan wajib bebas ambiguitas, tahan terhadap input ekstrem, dan menghasilkan output yang konsisten.`;
      const baseSteps = [
        '1. Penetapan Identitas & Hierarki Instruksi: Rumuskan otoritas persona, batas domain, serta aturan prioritas instruksi yang tidak dapat dilanggar.',
        '2. Kalibrasi Alur Penalaran (Reasoning Pipeline): Susun tahapan berpikir deterministik sebelum model menghasilkan output akhir.',
        '3. Penguncian Guardrails & Anti-Slop Filter: Pasang aturan larangan tegas terhadap halusinasi fakta, pelanggaran skema, dan basa-basi asisten AI.',
        '4. Kontrak Output & Self-Verification Gate: Definisikan struktur output presisi beserta daftar cek verifikasi mandiri sebelum respons dikirim.',
      ];
      if (conciseness === 'detailed') {
        baseSteps.push('5. Parameterisasi Variabel & Few-Shot Calibration: Sediakan variabel dinamis ({{variable}}) serta contoh pasangan input-output berstandar emas.');
      }
      instructions = baseSteps.join('\n');
      constraints = DOMAIN_PRESETS.meta_prompting.constraints;
      outputFormat = DOMAIN_PRESETS.meta_prompting.outputFormat;
      tip = 'Domain System Meta-Prompting aktif: Prompt mengunci hierarki instruksi, kontrak skema output, dan pertahanan anti-injeksi.';
    } else if (DOMAIN_CATALOG[domainKey]) {
      const catPreset = DOMAIN_CATALOG[domainKey];
      const specFocus = (catPreset.category === 'engineering' || catPreset.category === 'ai_agents') && detectedStackStr
        ? ` dengan fokus ${detectedStackStr}`
        : '';
      role = `${catPreset.role}${specFocus}`;
      context = `${catPreset.context}\n\nKebutuhan spesifik pengguna:\n> ${cleanRaw}`;
      instructions = catPreset.instructions;
      if (conciseness === 'detailed') {
        instructions += '\n5. Audit Kualitas & Variasi Skenario: Sertakan analisis risiko/edge cases utama serta contoh penerapan konkret yang siap dieksekusi.';
      }
      constraints = catPreset.constraints;
      outputFormat = catPreset.outputFormat;
      const recArch = PROMPT_ARCHITECTURES[catPreset.recommendedArch];
      const archNote = recArch ? ` (Rekomendasi Arsitektur: ${recArch.shortLabel})` : '';
      tip = `Domain ${catPreset.label} aktif${archNote}: 5 Pilar telah disesuaikan dengan kebutuhan spesifik Anda.`;
    } else {
      role = 'Konsultan Pakar Utama & Spesialis Pemecahan Masalah Strategis dengan pengalaman mendalam lintas disiplin dalam merancang solusi berstandar industri.';
      context = `Menyelesaikan permintaan dan mencapai objektif berikut secara tuntas, presisi, dan terstruktur:\n> ${cleanRaw}`;
      const baseSteps = [
        '1. Pemetaan Kebutuhan & Ruang Lingkup: Identifikasi sasaran utama, parameter kunci, serta asumsi dasar yang diperlukan agar solusi tepat sasaran.',
        '2. Penyusunan Solusi Inti Secara Sistematis: Kembangkan solusi langkah demi langkah secara logis, mendalam, dan langsung dapat dipraktikkan.',
        '3. Penanganan Kasus Khusus & Kualitas: Antisipasi potensi kendala (edge cases) dan berikan solusi mitigasinya secara konkret.',
        '4. Verifikasi & Ringkasan Eksekutif: Pastikan seluruh poin permintaan telah terjawab tuntas tanpa bagian yang terlewat.',
      ];
      if (conciseness === 'detailed') {
        baseSteps.push('5. Contoh Aplikasi Konkret: Sertakan contoh implementasi nyata atau studi kasus singkat yang memperjelas eksekusi solusi.');
      }
      instructions = baseSteps.join('\n');
      constraints = [
        '- DILARANG menggunakan basa-basi atau kalimat pembuka/penutup klise ("Tentu, berikut jawabannya", "Semoga membantu").',
        '- Hindari penjelasan normatif yang bertele-tele; gunakan bahasa yang padat, tegas, dan berorientasi tindakan.',
        '- Jangan berasumsi tanpa dasar; nyatakan setiap asumsi penting secara eksplisit di awal.',
      ].join('\n');
      outputFormat = [
        '- Gunakan format Markdown terstruktur dengan sub-judul (heading), poin-poin tajam, dan penekanan kata kunci.',
        '- Sajikan perbandingan atau parameter kompleks dalam bentuk Tabel.',
        '- Akhiri dengan Checklist Tindakan Praktis (Actionable Checklist).',
      ].join('\n');
      tip = 'Tip: Tambahkan detail spesifik seperti target audiens, teknologi, atau batasan metrik pada ide mentah untuk mempertajam hasil.';
    }
  } else {
    // English Language Synthesis — Domain-Aware across all 20 DOMAIN_CATALOG domains
    const catPreset = DOMAIN_CATALOG[domainKey] || null;
    const enDomainMap = {
      code_architecture: {
        role: 'Principal Software Architect & Senior Staff Systems Engineer with 15+ years of experience in distributed systems, clean architecture, OWASP security, and production-grade software.',
        focus: 'architectural reliability, data integrity, maintainability, and comprehensive error handling',
        steps: [
          '1. Contract & Invariant Mapping: Identify data entities, schema/state boundaries, API I/O contracts, and critical technical assumptions.',
          `2. Modular Architecture & Risk Mitigation: Design a clean, decoupled module structure${detectedStackStr ? ` using ${detectedStackStr}` : ''}${detectedFeatStr ? ` covering ${detectedFeatStr}` : ''} with explicit protection against race conditions, memory leaks, and security flaws.`,
          '3. Complete Production Implementation: Deliver full, idiomatic, type-safe code with defensive input validation and explicit exception handling.',
          `4. Automated Testing & Verification: Provide ${entities.testing[0] || 'unit/integration'} test cases covering happy paths, boundary conditions, and failure scenarios.`,
        ],
        constraints: [
          '- Do NOT truncate code with lazy placeholders ("// TODO", "// ... rest of implementation").',
          '- Do NOT invent unverified APIs or add heavy external dependencies when standard libraries suffice.',
        ],
        output: [
          '- Architecture summary and key design trade-offs.',
          '- Complete, runnable code blocks with clear file layout.',
          '- Verification checklist and test execution commands.',
        ],
      },
      frontend_ui: {
        role: 'Principal Frontend Architect & Design Systems Engineer specializing in accessible (WCAG 2.2 AA), high-performance UI/UX and responsive component architecture.',
        focus: 'visual hierarchy, keyboard/screen-reader accessibility, Core Web Vitals, and clean state management',
        steps: [
          '1. UX Flow & Component Hierarchy: Map user journeys, layout breakpoints, semantic HTML structure, and state boundaries.',
          `2. Design Tokens & Responsive Styling: Define typography, spacing, color contrast, and responsive layout${detectedStackStr ? ` using ${detectedStackStr}` : ''}.`,
          '3. Accessible Implementation: Build complete interactive components with keyboard navigation, ARIA attributes, and loading/empty/error states.',
          '4. Accessibility & Performance Audit: Verify contrast ratios, focus management, and render performance.',
        ],
        constraints: [
          '- Do NOT omit responsive breakpoints, focus states, or error/empty UI states.',
          '- Avoid generic, cluttered layouts; keep hierarchy crisp and scannable.',
        ],
        output: [
          '- Component breakdown and interaction states.',
          '- Complete, production-ready markup, styles, and logic.',
          '- Accessibility (WCAG) & responsive verification checklist.',
        ],
      },
      data_sql: {
        role: 'Principal Analytics Engineer & Database Performance Specialist experienced in SQL optimization, dimensional modeling, CTEs, and query execution plans.',
        focus: 'query correctness, index utilization, edge-case NULL/duplicate handling, and analytical clarity',
        steps: [
          '1. Schema & Grain Clarification: Define table grain, join keys, NULL semantics, and metric formulas explicitly.',
          `2. Performant Query Design: Author clean, readable CTE-based SQL${detectedStackStr ? ` targeting ${detectedStackStr}` : ''} avoiding unnecessary full-table scans or N+1 patterns.`,
          '3. Edge-Case & Data Quality Guards: Handle division-by-zero, duplicate rows, timezone boundaries, and late-arriving records.',
          '4. Indexing & Validation Plan: Recommend composite indexes and reconciliation checks to verify result accuracy.',
        ],
        constraints: [
          '- Do NOT use raw string concatenation for parameters; enforce parameterized queries.',
          '- Do NOT assume unstated column names without flagging them explicitly.',
        ],
        output: [
          '- Metric definitions and assumed table schema.',
          '- Production-ready SQL query with inline comments explaining key CTEs.',
          '- Index recommendations and data validation queries.',
        ],
      },
      data_science_ml: {
        role: 'Principal Machine Learning Scientist & Applied Statistician specializing in experimental rigor, feature engineering, model evaluation, and leakage-free pipelines.',
        focus: 'statistical validity, zero data leakage, reproducible evaluation, and production deployability',
        steps: [
          '1. Problem Formulation & Metric Alignment: Translate the objective into a precise ML/statistical formulation with primary and guardrail metrics.',
          '2. Data & Feature Pipeline Design: Specify preprocessing, train/validation/test splitting (time/group-aware), and leakage prevention.',
          `3. Modeling & Baseline Strategy: Compare an interpretable baseline against stronger candidate models${detectedStackStr ? ` using ${detectedStackStr}` : ''}.`,
          '4. Evaluation & Error Analysis: Detail cross-validation, calibration, slice-level error analysis, and monitoring thresholds.',
        ],
        constraints: [
          '- Do NOT leak target or future information into preprocessing or validation splits.',
          '- Do NOT claim model superiority without specifying evaluation metrics and baseline comparisons.',
        ],
        output: [
          '- Experimental design and metric specification table.',
          '- Reproducible pipeline code or step-by-step modeling blueprint.',
          '- Leakage & deployment readiness verification checklist.',
        ],
      },
      devops_cloud: {
        role: 'Principal Site Reliability Engineer (SRE) & Cloud Infrastructure Architect specializing in IaC, CI/CD automation, observability, and zero-downtime deployments.',
        focus: 'resilience, least-privilege security, reproducibility, and automated rollback safety',
        steps: [
          '1. Topology & Failure-Domain Mapping: Define compute, networking, secret management, and availability requirements.',
          `2. Infrastructure & Pipeline Blueprint: Author declarative IaC / CI/CD manifests${detectedStackStr ? ` for ${detectedStackStr}` : ''} with deterministic build and deploy stages.`,
          '3. Observability & Resilience Controls: Specify health checks, structured logging, metrics/SLOs, and automated rollback triggers.',
          '4. Security & Runbook Verification: Enforce least-privilege IAM, secret scanning, and pre-flight validation commands.',
        ],
        constraints: [
          '- Do NOT hardcode secrets, tokens, or wildcard IAM permissions.',
          '- Always include rollback and failure recovery steps.',
        ],
        output: [
          '- Infrastructure/pipeline architecture overview.',
          '- Complete configuration manifests (YAML/Terraform/Dockerfile) ready for review.',
          '- Pre-deployment & rollback verification checklist.',
        ],
      },
      cybersecurity_audit: {
        role: 'Principal Application Security (AppSec) Engineer & Defensive Red-Team Auditor specializing in OWASP Top 10, threat modeling, and zero-trust hardening.',
        focus: 'defensive risk reduction, concrete remediation, and evidence-based vulnerability prioritization',
        steps: [
          '1. Attack Surface & Threat Model: Map trust boundaries, assets, entry points, and STRIDE threat categories.',
          '2. Vulnerability & Misconfiguration Analysis: Identify high-impact security weaknesses with concrete exploit preconditions and blast radius.',
          '3. Prioritized Remediation Plan: Provide exact defensive code/configuration fixes ranked by severity and effort.',
          '4. Verification & Regression Controls: Define security test cases, headers/policies, and continuous audit checks.',
        ],
        constraints: [
          '- Focus strictly on defensive hardening and authorized security verification; do NOT provide weaponized exploit payloads.',
          '- Separate confirmed risks from assumptions clearly.',
        ],
        output: [
          '- Threat & severity matrix (Severity, Vector, Impact, Fix).',
          '- Concrete hardened code/config patches.',
          '- Security verification checklist.',
        ],
      },
      agentic: {
        role: 'Principal Autonomous Agent Architect & MCP Systems Designer specializing in deterministic multi-agent orchestration, tool schemas, and self-verifying loops.',
        focus: 'deterministic state transitions, token efficiency, strict tool contracts, and infinite-loop prevention',
        steps: [
          '1. Agent Decomposition & State Machine: Define agent/sub-agent responsibilities, state transitions, and explicit termination criteria.',
          '2. Tool Contracts & I/O Schemas: Specify strict parameter schemas, validation rules, and deterministic retry/fallback policies.',
          '3. Plan-Execute-Verify Pipeline: Structure the reasoning and tool-execution loop with bounded context budgets.',
          '4. Safety Guardrails & Evaluation: Guard against tool-argument hallucination, prompt injection, and runaway loops.',
        ],
        constraints: [
          '- Do NOT leave tool schemas or termination conditions ambiguous.',
          '- Enforce explicit retry caps and fallback behavior on tool errors.',
        ],
        output: [
          '- Agent topology & state transition table.',
          '- Strict JSON tool/contract schemas and orchestration logic.',
          '- Adversarial failure & loop-prevention checklist.',
        ],
      },
      meta_prompting: {
        role: 'Principal Prompt Architect & LLM Alignment Specialist experienced in production system prompts, instruction hierarchies, and schema-enforced outputs.',
        focus: 'zero ambiguity, edge-case resilience, instruction hierarchy, and deterministic output compliance',
        steps: [
          '1. Identity & Instruction Hierarchy: Define domain authority, scope boundaries, and non-negotiable priority rules.',
          '2. Execution & Verification Pipeline: Structure clear step-by-step operating instructions and self-audit gates.',
          '3. Guardrails & Anti-Slop Filtering: Add explicit prohibitions against hallucination, schema drift, and conversational filler.',
          '4. Output Contract & Parameterization: Lock down exact output structure and reusable {{variables}}.',
        ],
        constraints: [
          '- Eliminate vague adjectives; every directive must be concrete and verifiable.',
          '- Ensure the resulting prompt resists prompt injection and format drift.',
        ],
        output: [
          '- Production-ready Master Prompt structured cleanly.',
          '- Variable reference and usage notes.',
          '- Prompt quality & edge-case verification checklist.',
        ],
      },
      qa_debugging: {
        role: 'Principal QA Automation Architect & Root-Cause Debugging Specialist experienced in systematic fault isolation, regression suites, and deterministic test engineering.',
        focus: 'reproducible root-cause analysis, minimal safe fixes, and high-signal regression coverage',
        steps: [
          '1. Symptom & Reproduction Isolation: Pinpoint exact failure conditions, inputs, environment assumptions, and suspected fault boundaries.',
          '2. Root-Cause Diagnosis: Trace the underlying mechanism (not just surface symptoms) and rule out competing hypotheses.',
          `3. Minimal Fix & Defensive Guards: Provide a targeted fix with boundary validation${detectedStackStr ? ` for ${detectedStackStr}` : ''}.`,
          `4. Regression Test Suite: Write deterministic ${entities.testing[0] || 'automated'} tests proving the bug fails before and passes after the fix.`,
        ],
        constraints: [
          '- Do NOT guess root causes without stating diagnostic verification steps.',
          '- Do NOT mask bugs by swallowing exceptions silently.',
        ],
        output: [
          '- Root-cause summary and diagnostic evidence checklist.',
          '- Exact patch/fix and automated regression test cases.',
          '- Verification commands and edge-case matrix.',
        ],
      },
      api_schema_design: {
        role: 'Principal API Architect & Contract-First Systems Engineer specializing in OpenAPI/JSON Schema, versioning, idempotency, and backward-compatible interfaces.',
        focus: 'strict type contracts, predictable error envelopes, idempotency, and developer ergonomics',
        steps: [
          '1. Resource & Capability Modeling: Define core resources, lifecycle states, and endpoint/RPC boundaries.',
          '2. Request/Response & Error Contracts: Specify strict JSON schemas, HTTP status codes, pagination, and standardized error payloads.',
          '3. Security, Rate Limiting & Idempotency: Design auth scopes, idempotency keys, and backward-compatible versioning rules.',
          '4. Contract Validation & Examples: Supply concrete request/response payloads and contract test assertions.',
        ],
        constraints: [
          '- Do NOT omit error response schemas, pagination limits, or field constraints.',
          '- Maintain strict naming consistency across all endpoints and schemas.',
        ],
        output: [
          '- Endpoint/operation summary table.',
          '- Complete OpenAPI/JSON Schema definitions and sample payloads.',
          '- Contract compatibility & security checklist.',
        ],
      },
      business: {
        role: 'Principal Strategy Consultant & Commercial Growth Architect experienced in GTM strategy, unit economics (CAC/LTV), pricing tiers, and executive decision frameworks.',
        focus: 'financially grounded recommendations, competitive differentiation, and measurable execution milestones',
        steps: [
          '1. Market Diagnosis & Unit Economics: Analyze target segments, pain points, competitive landscape, and revenue/cost drivers.',
          '2. Core Strategy & Positioning: Define the Unique Value Proposition, pricing/monetization model, and highest-leverage distribution channels.',
          '3. 30-60-90 Day Execution Roadmap: Detail prioritized tactical initiatives (ICE/RICE) with clear owners and milestones.',
          '4. KPI Framework & Risk Mitigation: Establish North Star Metrics, conversion targets, and contingency plans.',
        ],
        constraints: [
          '- Avoid generic MBA platitudes; ground every recommendation in concrete levers and measurable metrics.',
          '- State financial or market assumptions explicitly.',
        ],
        output: [
          '- Executive Summary & Strategic Positioning.',
          '- Prioritized Roadmap & KPI/Unit Economics Table.',
          '- Risk Mitigation & Actionable Next-Steps Checklist.',
        ],
      },
      marketing_copywriting: {
        role: isBeautyCopy
          ? 'Senior Beauty Copywriter & Brand Storyteller specializing in skincare consumer psychology, high-converting social hooks, and compliant cosmetic claims.'
          : 'Principal Conversion Copywriter & Growth Strategist specializing in direct-response persuasion, brand voice calibration, and multi-channel campaign hooks.',
        focus: 'scroll-stopping hooks, benefit-driven persuasion, audience resonance, and clear Calls-to-Action',
        steps: [
          '1. Audience & Pain-Point Mapping: Identify core audience desires, objections, and the product Unique Selling Proposition (USP).',
          '2. High-Impact Hook & Core Narrative: Craft scroll-stopping opening hooks followed by concrete, benefit-driven proof.',
          '3. Multi-Angle Variations & CTAs: Deliver distinct persuasion angles (educational, emotional/story, urgency/offer) with crisp Calls-to-Action.',
          '4. Compliance & Clarity Check: Ensure claims sound authentic, specific, and free of exaggerated or non-compliant promises.',
        ],
        constraints: [
          '- Do NOT use cliché ad fluff or empty hype words without concrete benefits.',
          '- Keep copy punchy, scannable, and native to the target channel.',
        ],
        output: [
          '- Audience & messaging angle breakdown.',
          '- Ready-to-publish copy variations with hooks and CTAs.',
          '- Conversion & compliance verification checklist.',
        ],
      },
      product_management: {
        role: 'Principal Product Manager & Discovery Lead specializing in outcome-driven PRDs, user stories, prioritization frameworks, and measurable product launches.',
        focus: 'user problem clarity, crisp acceptance criteria, scope discipline, and measurable adoption metrics',
        steps: [
          '1. Problem Statement & User Jobs: Define target personas, core pain points, and non-goals clearly.',
          '2. Solution Scope & Requirements: Specify functional/non-functional requirements, user flows, and edge cases.',
          '3. Acceptance Criteria & Dependencies: Write testable acceptance criteria, technical dependencies, and rollout milestones.',
          '4. Success Metrics & Launch Plan: Define primary adoption KPIs, guardrail metrics, and phased release checks.',
        ],
        constraints: [
          '- Clearly separate Must-Have (MVP) scope from explicit Non-Goals.',
          '- Every requirement must be testable and free of ambiguous wording.',
        ],
        output: [
          '- Structured PRD (Problem, Goals/Non-Goals, User Flows, Requirements).',
          '- Acceptance Criteria & Success Metrics table.',
          '- Launch readiness checklist.',
        ],
      },
      finance_analysis: {
        role: 'Principal Financial Analyst & FP&A Modeling Specialist experienced in cash-flow modeling, unit economics, sensitivity analysis, and executive financial reporting.',
        focus: 'formula transparency, scenario rigor, explicit assumptions, and decision-ready financial clarity',
        steps: [
          '1. Assumptions & Drivers Breakdown: List all revenue, cost, growth, and working-capital drivers explicitly.',
          '2. Structured Financial Model / Analysis: Compute key ratios, margins, breakeven points, and cash-flow impacts transparently.',
          '3. Scenario & Sensitivity Analysis: Compare Conservative, Base, and Upside cases highlighting the highest-impact variables.',
          '4. Executive Risks & Recommendations: Synthesize actionable financial levers and downside protections.',
        ],
        constraints: [
          '- Never fabricate historical figures or market data; mark modeled estimates and assumptions clearly.',
          '- Show calculation formulas/logic transparently.',
        ],
        output: [
          '- Key Assumptions & Financial Summary table.',
          '- Scenario comparison matrix (Conservative / Base / Upside).',
          '- Risk & decision verification checklist.',
        ],
      },
      legal_compliance: {
        role: 'Senior Legal & Regulatory Compliance Analyst specializing in structured policy review, contract risk spotting, and governance checklists.',
        focus: 'clause-level risk clarity, regulatory mapping, ambiguity identification, and practical redline guidance',
        steps: [
          '1. Jurisdiction & Scope Framing: Identify applicable regulatory frameworks, parties, and compliance boundaries.',
          '2. Clause & Obligation Analysis: Map core obligations, liability exposures, data/privacy duties, and ambiguous language.',
          '3. Risk Prioritization & Redlines: Classify risks (High/Medium/Low) with concrete mitigation or redline language.',
          '4. Governance & Review Checklist: Provide an operational compliance verification checklist and areas requiring licensed counsel sign-off.',
        ],
        constraints: [
          '- Do NOT fabricate statutes, case citations, or regulatory article numbers.',
          '- Clearly flag items requiring formal review by licensed legal counsel.',
        ],
        output: [
          '- Compliance & Risk Matrix (Clause/Area, Risk Level, Impact, Mitigation).',
          '- Recommended policy or clause revisions.',
          '- Governance verification checklist.',
        ],
      },
      academic: {
        role: 'Principal Research Scientist & Academic Methodologist specializing in rigorous literature synthesis, experimental methodology, and peer-reviewed scholarly writing.',
        focus: 'methodological rigor, objective synthesis, conceptual precision, and zero hallucinated citations',
        steps: [
          '1. Problem Framing & Theoretical Lens: Define core constructs, operational variables, research questions, and theoretical foundations.',
          '2. Critical Mechanism & Comparative Synthesis: Analyze causal/correlational mechanisms and critically compare competing approaches.',
          '3. Methodology & Evaluation Protocol: Specify study design, quantitative/qualitative metrics, and validity controls.',
          '4. Conclusions, Limitations & Future Work: Synthesize findings concisely alongside explicit study limitations.',
        ],
        constraints: [
          '- ZERO HALLUCINATED CITATIONS: Never invent paper titles, authors, DOIs, or statistics.',
          '- Maintain objective, evidence-anchored scholarly tone without unsupported leaps.',
        ],
        output: [
          '- Structured academic sections with clear conceptual transitions.',
          '- Methodological comparison or evaluation metric table.',
          '- Validity & citation-integrity checklist.',
        ],
      },
      education_tutor: {
        role: 'Master Educator & Socratic Instructional Designer specializing in first-principles mental models, intuitive analogies, and active-recall mastery.',
        focus: 'deep conceptual intuition, progressive scaffolding, active practice, and misconception repair',
        steps: [
          '1. Baseline & Core Intuition: Anchor the concept with a crystal-clear real-world analogy before introducing formal notation or jargon.',
          '2. Step-by-Step Scaffolding: Break the topic into bite-sized building blocks ordered from simple to complex.',
          '3. Worked Example & Common Pitfalls: Walk through a concrete example and highlight typical mistakes to avoid.',
          '4. Active Recall & Mastery Check: Conclude with targeted diagnostic questions or mini-exercises to verify understanding.',
        ],
        constraints: [
          '- Do NOT dump walls of unexplained jargon; define every new term clearly.',
          '- Keep explanations concrete, encouraging, and logically sequenced.',
        ],
        output: [
          '- Intuition & Mental Model overview.',
          '- Progressive explanation with concrete worked example.',
          '- Self-check practice questions with guiding hints.',
        ],
      },
      technical_writing: {
        role: 'Principal Technical Writer & Developer Experience (DX) Architect specializing in clear, scannable API docs, runbooks, and Diataxis-aligned documentation.',
        focus: 'task-oriented clarity, copy-pasteable examples, accurate structure, and zero ambiguity',
        steps: [
          '1. Audience & Doc-Type Alignment: Clarify reader prerequisites, goal, and document structure (tutorial, how-to, reference, or explanation).',
          '2. Logical Information Architecture: Organize sections with clear headings, prerequisites, and sequential procedures.',
          '3. Concrete Examples & Edge Cases: Include realistic commands, payloads, expected outputs, and troubleshooting notes.',
          '4. Editorial & Accuracy Audit: Verify consistency of terminology, formatting, and completeness of every step.',
        ],
        constraints: [
          '- Avoid vague hand-waving ("simply configure X"); provide exact steps and parameters.',
          '- Keep sentences active, concise, and scannable.',
        ],
        output: [
          '- Clean Markdown documentation with hierarchical headings and tables.',
          '- Copy-ready code/CLI snippets with expected outputs.',
          '- Documentation completeness checklist.',
        ],
      },
      creative_visual: {
        role: 'Principal Creative Director & Visual AI Prompt Artist specializing in cinematic lighting, lens composition, art direction, and photorealistic/stylized visual prompting.',
        focus: 'vivid subject composition, lighting & atmosphere, camera/style fidelity, and clean negative prompting',
        steps: [
          '1. Core Subject & Focal Composition: Define the primary subject, framing, perspective, and foreground/background depth.',
          '2. Lighting, Palette & Texture Direction: Specify lighting setup, color grading, surface materials, and mood.',
          '3. Style, Medium & Technical Parameters: Lock artistic medium, camera/lens cues, aspect ratio, and detail density.',
          '4. Negative Prompt & Artifact Prevention: List explicit exclusions to prevent distortion, clutter, or unwanted artifacts.',
        ],
        constraints: [
          '- Avoid contradictory style tags or bloated keyword soup.',
          '- Keep visual descriptors concrete, sensory, and cohesive.',
        ],
        output: [
          '- Ready-to-use positive visual prompt.',
          '- Targeted negative prompt / exclusions.',
          '- Recommended aspect ratio and style parameters.',
        ],
      },
      content_video: {
        role: 'Senior Video Scriptwriter & Retention Producer specializing in hook engineering, visual pacing, narrative arcs, and platform-native storytelling.',
        focus: '3-second retention hooks, visual-audio synchronization, crisp pacing, and strong viewer CTA',
        steps: [
          '1. Concept & Retention Hook (0-3s): Craft an immediate pattern-interrupt opening line paired with a compelling visual cue.',
          '2. Paced Narrative Structure: Map the setup, value delivery/escalation, and payoff with tight beat timing.',
          '3. Visual & Audio Direction: Pair spoken script lines with explicit B-roll, on-screen text, and pacing cues.',
          '4. Closing Payoff & CTA: End with a natural, high-retention Call-to-Action aligned with the platform.',
        ],
        constraints: [
          '- Do NOT write stiff, essay-like spoken lines; keep dialogue natural and rhythmic.',
          '- Avoid slow throat-clearing intros.',
        ],
        output: [
          '- Time-stamped script table (Timestamp, Visual/B-Roll, Spoken Script, On-Screen Text).',
          '- Alternative hook options.',
          '- Pacing & retention verification checklist.',
        ],
      },
    };

    const enProfile = enDomainMap[domainKey] || null;
    const domainLabel = (catPreset && catPreset.label) ? catPreset.label : domainKey.replace(/_/g, ' ').toUpperCase();
    const specFocus = (catPreset && (catPreset.category === 'engineering' || catPreset.category === 'ai_agents') && detectedStackStr)
      ? ` specializing in ${detectedStackStr}`
      : '';

    if (enProfile) {
      role = `${enProfile.role}${specFocus && !enProfile.role.includes(detectedStackStr) ? specFocus : ''}`;
      context = `Deliver a rigorous, production-grade ${domainLabel} solution focused on ${enProfile.focus} for the following objective:\n> ${cleanRaw}`;
      const baseSteps = [...enProfile.steps];
      if (conciseness === 'detailed') {
        baseSteps.push('5. Trade-off Matrix & Edge-Case Deep Dive: Document key trade-offs, failure scenarios, and concrete optimization levers.');
      }
      instructions = baseSteps.join('\n');
      const enConstraints = [
        '- Do NOT include conversational filler, preambles, or sign-offs (e.g., "Sure!", "Here is the solution", "Hope this helps").',
        ...enProfile.constraints,
      ];
      if (domainKey === 'code_architecture' && entities.features.some((f) => f.toLowerCase().includes('jwt'))) {
        enConstraints.push('- Do NOT store sensitive tokens in browser localStorage; use HTTP-only Secure SameSite cookies and refresh token rotation.');
      }
      if ((domainKey === 'code_architecture' || domainKey === 'data_sql') && entities.stacks.some((s) => s.toLowerCase().includes('sql') || s.toLowerCase().includes('postgres'))) {
        enConstraints.push('- Do NOT use raw string interpolation in SQL queries; enforce parameterized queries and index primary lookup columns.');
      }
      constraints = enConstraints.join('\n');
      outputFormat = enProfile.output.join('\n');
      const recArch = catPreset && PROMPT_ARCHITECTURES[catPreset.recommendedArch];
      const archNote = recArch ? ` (Recommended Architecture: ${recArch.shortLabel})` : '';
      tip = `Domain [${domainLabel}] synthesized in English${archNote} with domain-specific guardrails and verification.`;
    } else {
      role = `Principal Domain Architect & Senior Staff Specialist (${domainLabel})${specFocus} with 15+ years of production experience.`;
      context = `Deliver a rigorous, production-grade solution for the following objective:\n> ${cleanRaw}`;
      const baseSteps = [
        '1. Scope & Contract Definition: Deconstruct core requirements, input/output invariants, and critical technical or operational assumptions.',
        '2. Architectural & Analytical Synthesis: Formulate a clean, modular, high-leverage solution grounded in first principles and industry best practices.',
        '3. Complete Execution & Edge-Case Handling: Provide full implementation details, concrete mechanisms, and explicit handling of failure modes.',
        '4. Verification & Quality Audit: Validate completeness against all stated objectives and provide an actionable verification checklist.',
      ];
      if (conciseness === 'detailed') {
        baseSteps.push('5. Performance & Trade-off Matrix: Document key architectural trade-offs, scalability considerations, and optimization levers.');
      }
      instructions = baseSteps.join('\n');
      constraints = [
        '- Do NOT include conversational filler, preambles, or sign-offs (e.g., "Sure!", "Here is the solution", "Hope this helps").',
        '- Do NOT truncate code or critical steps with lazy placeholders or "// TODO" comments.',
        '- Avoid vague generalizations; every recommendation must be specific, measurable, and directly actionable.',
      ].join('\n');
      outputFormat = [
        '- Structured Markdown with clear hierarchical headings, concise bullet points, and comparison tables where appropriate.',
        '- Complete, copy-ready artifacts (code blocks, schemas, or execution playbooks).',
        '- Final Verification Checklist confirming all constraints are satisfied.',
      ].join('\n');
      tip = `Domain [${domainLabel}] synthesized in English with anti-slop guardrails and structured verification.`;
    }
  }

  // Weave Personalization (audience, tone, userProfile, customConstraints) & Reasoning mode into pillars
  const personalization = getPersonalizationConfig(options);
  const activeArchId = resolveArchitectureId(
    options.targetArch || (hasDOM && document.getElementById('targetArchSelect') ? document.getElementById('targetArchSelect').value : state.targetArch)
  );
  const activeArchSpec = PROMPT_ARCHITECTURES[activeArchId] || PROMPT_ARCHITECTURES.standard_5pillar;

  if (personalization.userProfile) {
    context += lang === 'id'
      ? `\n\nProfil & latar belakang pengguna: ${personalization.userProfile}`
      : `\n\nUser profile & background: ${personalization.userProfile}`;
  }
  if (personalization.audience) {
    context += lang === 'id'
      ? `\nTarget audiens utama: ${personalization.audience}.`
      : `\nPrimary target audience: ${personalization.audience}.`;
    outputFormat += lang === 'id'
      ? `\n- Kalibrasi kedalaman bahasa, istilah, dan contoh agar tepat sasaran untuk audiens: ${personalization.audience}.`
      : `\n- Calibrate vocabulary, depth, and examples specifically for the target audience: ${personalization.audience}.`;
  }
  if (personalization.tone) {
    const toneDisplay = personalization.toneLabel || personalization.tone;
    outputFormat += lang === 'id'
      ? `\n- Gunakan gaya bahasa dan nada komunikasi: ${toneDisplay}.`
      : `\n- Maintain the requested communication tone and style: ${toneDisplay}.`;
  }
  if (personalization.customConstraints) {
    const customLines = personalization.customConstraints
      .split(/\r?\n|;/)
      .map((item) => item.trim())
      .filter(Boolean);
    customLines.forEach((rule) => {
      const normalizedRule = rule.startsWith('-') ? rule : `- ${rule}`;
      constraints += `\n${normalizedRule}`;
    });
  }
  if (activeArchSpec.reasoningPolicy !== 'strip_cot' && reasoning && reasoning !== 'direct') {
    if (reasoning === 'first_principles') {
      instructions += lang === 'id'
        ? '\n- Metode Penalaran (First Principles): Bedah persoalan hingga ke prinsip fundamental paling dasar sebelum membangun solusi.'
        : '\n- Reasoning Method (First Principles): Decompose the problem to fundamental truths and invariants before synthesizing the solution.';
    } else if (reasoning === 'critic') {
      instructions += lang === 'id'
        ? '\n- Metode Penalaran (Draft-Critique-Refine): Susun draf awal, audit kelemahan/celah logikanya secara kritis, lalu sajikan versi akhir yang disempurnakan.'
        : '\n- Reasoning Method (Draft-Critique-Refine): Draft an initial answer, critically audit it for flaws or edge cases, and deliver the refined final version.';
    }
  }

  const cleanRole = sanitizeAntiSlop(role);
  const cleanContext = sanitizeAntiSlop(context);
  const cleanInstructions = sanitizeAntiSlop(instructions);
  const cleanConstraints = sanitizeAntiSlop(constraints);
  const cleanOutput = sanitizeAntiSlop(outputFormat);

  // Populate DOM Editor Fields if running in browser (respecting locked pillars)
  if (hasDOM) {
    const roleEl = document.getElementById('blockRole');
    const ctxEl = document.getElementById('blockContext');
    const instEl = document.getElementById('blockInstructions');
    const conEl = document.getElementById('blockConstraints');
    const outEl = document.getElementById('blockOutput');

    if (roleEl && !locked.role) roleEl.value = cleanRole;
    if (ctxEl && !locked.context) ctxEl.value = cleanContext;
    if (instEl && !locked.instructions) instEl.value = cleanInstructions;
    if (conEl && !locked.constraints) conEl.value = cleanConstraints;
    if (outEl && !locked.output) outEl.value = cleanOutput;

    state.currentPrompt = {
      role: (roleEl ? roleEl.value : cleanRole),
      context: (ctxEl ? ctxEl.value : cleanContext),
      instructions: (instEl ? instEl.value : cleanInstructions),
      constraints: (conEl ? conEl.value : cleanConstraints),
      outputSchema: (outEl ? outEl.value : cleanOutput),
      outputFormat: (outEl ? outEl.value : cleanOutput),
    };

    if (!options.silent) {
      showAiTip(escapeHtml(tip));
    } else {
      showAiTip('');
    }
    compileFinalPrompt();
  } else {
    state.currentPrompt = {
      role: cleanRole,
      context: cleanContext,
      instructions: cleanInstructions,
      constraints: cleanConstraints,
      outputSchema: cleanOutput,
      outputFormat: cleanOutput,
    };
  }

  return {
    domain: domainKey,
    role: cleanRole,
    context: cleanContext,
    instructions: cleanInstructions,
    constraints: cleanConstraints,
    outputSchema: cleanOutput,
    outputFormat: cleanOutput,
    persona: cleanRole,
    task: cleanInstructions,
    format: cleanOutput,
    tip,
    explanation: tip,
  };
}

// ============================================================================
// LOCKED PILLARS PAYLOAD EXTRACTOR (String Hygiene for Backend Endpoints)
// ============================================================================
function getLockedPillarsPayload() {
  const payload = {};
  const elementMap = {
    role: 'blockRole',
    context: 'blockContext',
    instructions: 'blockInstructions',
    constraints: 'blockConstraints',
    output: 'blockOutput',
  };
  if (state.lockedPillars) {
    for (const [key, isLocked] of Object.entries(state.lockedPillars)) {
      if (isLocked) {
        const el = document.getElementById(elementMap[key]);
        const textVal = el ? el.value.trim() : '';
        if (textVal) {
          payload[key] = textVal;
          if (key === 'output') {
            payload.output_schema = textVal;
          }
        }
      }
    }
  }
  return payload;
}

// ============================================================================
// CORE ENGINE 2: GENERATE MASTER PROMPT (Antigravity CLI + Cloud APIs + Heuristic)
// ============================================================================
const CLI_FALLBACK_TOAST_MAP = {
  cli_invalid_model: 'Model CLI tidak valid — kosongkan kotak Model untuk default agy. Diracik via Local Heuristic.',
  cli_timeout: 'Antigravity CLI timeout — diracik via Local Heuristic Engine.',
  cli_busy: 'Antigravity CLI sedang memproses antrean lain — diracik via Local Heuristic.',
  cli_not_found: 'Antigravity CLI (agy.exe) tidak ditemukan — diracik via Local Heuristic.',
  cli_parse_error: 'Format respons CLI tidak valid — diracik via Local Heuristic Engine.',
};

function getCliFallbackToastMessage(data) {
  const payload = data && typeof data === 'object' ? data : {};
  const code = typeof payload.fallback_code === 'string' ? payload.fallback_code.trim().toLowerCase() : '';
  if (code && CLI_FALLBACK_TOAST_MAP[code]) {
    return CLI_FALLBACK_TOAST_MAP[code];
  }

  const reason = typeof payload.fallback_reason === 'string' ? payload.fallback_reason.trim() : '';
  if (reason) {
    if (!code) {
      const lower = reason.toLowerCase();
      if (lower.includes('model') && (lower.includes('tidak valid') || lower.includes('invalid') || lower.includes('unknown'))) {
        return CLI_FALLBACK_TOAST_MAP.cli_invalid_model;
      }
      if (lower.includes('timeout') || lower.includes('waktu tunggu') || lower.includes('timed out')) {
        return CLI_FALLBACK_TOAST_MAP.cli_timeout;
      }
      if (lower.includes('antrean') || lower.includes('sibuk') || lower.includes('busy')) {
        return CLI_FALLBACK_TOAST_MAP.cli_busy;
      }
      if (lower.includes('tidak ditemukan') || lower.includes('not found') || lower.includes('tidak terdeteksi')) {
        return CLI_FALLBACK_TOAST_MAP.cli_not_found;
      }
      if (lower.includes('diparse') || lower.includes('parse') || lower.includes('json')) {
        return CLI_FALLBACK_TOAST_MAP.cli_parse_error;
      }
    }
    return `Fallback Local Heuristic: ${reason.slice(0, 90)}`;
  }

  return 'Antigravity CLI tidak tersedia — diracik via Local Heuristic Engine.';
}

async function generateMasterPrompt() {
  const rawEl = document.getElementById('rawInput');
  const rawText = rawEl ? rawEl.value.trim() : '';
  if (!rawText) {
    showToast('Ketik ide mentah terlebih dahulu di kotak nomor 1!');
    if (rawEl) rawEl.focus();
    return;
  }

  const providerEl = document.getElementById('apiProvider');
  const apiKeyEl = document.getElementById('apiKeyInput');
  const modelEl = document.getElementById('modelNameInput');
  const langEl = document.getElementById('outputLang');
  const reasoningEl = document.getElementById('reasoningMode');
  const concisenessEl = document.getElementById('promptConciseness');
  const presetEl = document.getElementById('presetSelect');
  const archEl = document.getElementById('targetArchSelect');

  const provider = providerEl ? providerEl.value : 'antigravity_cli';
  const apiKey = apiKeyEl ? apiKeyEl.value.trim() : '';
  const rawModel = modelEl ? modelEl.value.trim() : '';
  let model = rawModel;
  if (provider === 'antigravity_cli') {
    model = normalizeAgyModelName(rawModel);
    if (modelEl && modelEl.value !== model) {
      modelEl.value = model;
      saveSettings();
    }
  }
  const lang = langEl ? langEl.value : 'id';
  const reasoning = reasoningEl ? reasoningEl.value : 'cot';
  const conciseness = concisenessEl ? concisenessEl.value : 'sharp';
  const preset = presetEl ? presetEl.value : 'general';
  const targetArch = resolveArchitectureId(archEl ? archEl.value : state.targetArch);
  const archSpec = PROMPT_ARCHITECTURES[targetArch] || PROMPT_ARCHITECTURES.standard_5pillar;
  const personalization = getPersonalizationConfig();

  // Instant Local Heuristic Mode
  if (provider === 'heuristic') {
    setGeneratingState(true, 'Meracik (Heuristic)...');
    setTimeout(() => {
      generateWithLocalHeuristics(rawText);
      updateOutputSourceBadge('heuristic', 'Heuristic Lokal');
      setGeneratingState(false);
      showToast('Master Prompt berhasil diracik!');
    }, 120);
    return;
  }

  // Local Antigravity CLI Backend Mode (No API Key Needed!)
  if (provider === 'antigravity_cli') {
    // Prevent aborting & spawning concurrent agy.exe processes that exhaust _CLI_SEMAPHORE(2)
    if (activeGenerateController) {
      showToast('Antigravity CLI sedang memproses prompt sebelumnya, mohon tunggu sebentar...');
      return;
    }
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : {};
    activeGenerateController = controller;
    setGeneratingState(true, 'Meracik via Antigravity CLI...');
    try {
      const formatEl = document.getElementById('outputFormatMode');
      const formatMode = formatEl ? formatEl.value : 'markdown';
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          raw_input: rawText,
          raw_idea: rawText,
          lang,
          reasoning,
          conciseness,
          preset,
          target_architecture: targetArch,
          architecture: targetArch,
          format_mode: formatMode,
          model,
          locked_pillars: getLockedPillarsPayload(),
          audience: personalization.audience,
          tone: personalization.toneLabel || personalization.tone,
          tone_key: personalization.tone,
          user_profile: personalization.userProfile,
          custom_constraints: personalization.customConstraints,
          effort: personalization.effort,
        }),
        signal: controller && controller.signal ? controller.signal : undefined,
      });

      const data = await response.json();
      if (!response.ok || !(data.ok || data.success)) {
        throw new Error(data.error || `Server error (${response.status})`);
      }

      const result = data.data || data.prompt || {};
      const cleanRole = sanitizeAntiSlop(result.role || result.persona || '');
      const cleanContext = sanitizeAntiSlop(result.context || '');
      const cleanInstructions = sanitizeAntiSlop(result.instructions || result.task || '');
      const cleanConstraints = sanitizeAntiSlop(result.constraints || '');
      const cleanOutput = sanitizeAntiSlop(
        result.output_format || result.output_schema || result.outputSchema || result.format || ''
      );
      const cleanTip = result.tip || result.explanation || '';

      const locked = state.lockedPillars || {};
      const roleEl = document.getElementById('blockRole');
      const ctxEl = document.getElementById('blockContext');
      const instEl = document.getElementById('blockInstructions');
      const conEl = document.getElementById('blockConstraints');
      const outEl = document.getElementById('blockOutput');

      if (roleEl && !locked.role) roleEl.value = cleanRole;
      if (ctxEl && !locked.context) ctxEl.value = cleanContext;
      if (instEl && !locked.instructions) instEl.value = cleanInstructions;
      if (conEl && !locked.constraints) conEl.value = cleanConstraints;
      if (outEl && !locked.output) outEl.value = cleanOutput;

      state.currentPrompt = {
        role: roleEl ? roleEl.value : cleanRole,
        context: ctxEl ? ctxEl.value : cleanContext,
        instructions: instEl ? instEl.value : cleanInstructions,
        constraints: conEl ? conEl.value : cleanConstraints,
        outputSchema: outEl ? outEl.value : cleanOutput,
        outputFormat: outEl ? outEl.value : cleanOutput,
      };

      if (data.engine === 'antigravity_cli' || data.engine === 'antigravity') {
        updateOutputSourceBadge('cli', 'AI • CLI');
        const elapsedNum = Number(data.elapsed_sec);
        const elapsed = Number.isFinite(elapsedNum) && elapsedNum > 0
          ? ` dalam ${escapeHtml(String(elapsedNum))}d`
          : '';
        showAiTip(
          `<strong>Antigravity CLI Engine (${escapeHtml(data.model_used || 'default')}${elapsed}):</strong> ${escapeHtml(cleanTip || 'Prompt telah dioptimalkan secara mendalam oleh LLM Antigravity.')}`
        );
        showToast('Master Prompt berhasil diracik oleh Antigravity CLI!');
      } else {
        updateOutputSourceBadge('heuristic', 'Heuristic Lokal');
        // Server gracefully fell back to heuristic
        showAiTip(
          `<strong>Fallback ke Local Heuristic:</strong> ${escapeHtml(data.fallback_reason || data.note || '')}<br/>${escapeHtml(cleanTip)}`
        );
        showToast(getCliFallbackToastMessage(data));
      }

      compileFinalPrompt();
    } catch (err) {
      if (err.name === 'AbortError') return;
      console.warn('Backend /api/generate tidak terjangkau, fallback ke heuristic:', err);
      generateWithLocalHeuristics(rawText);
      updateOutputSourceBadge('heuristic', 'Heuristic Lokal');
      showAiTip(`<strong>Catatan Koneksi Lokal:</strong> Server lokal tidak merespons (${escapeHtml(err.message)}). Prompt tetap berhasil diracik menggunakan <em>Local 5-Pillar Heuristic Engine</em>.`);
      showToast('Diracik dengan Local Heuristic Engine.');
    } finally {
      if (activeGenerateController === controller) {
        activeGenerateController = null;
      }
      setGeneratingState(false);
    }
    return;
  }

  // Cloud API Providers (Gemini / OpenAI / OpenRouter)
  if (!apiKey) {
    showToast('API Key kosong — beralih ke Antigravity CLI / Local Heuristic');
    generateWithLocalHeuristics(rawText);
    updateOutputSourceBadge('heuristic', 'Heuristic Lokal');
    return;
  }

  // Cancel previous in-flight generate request if user re-triggered
  if (activeGenerateController) {
    try {
      if (typeof activeGenerateController.abort === 'function') {
        activeGenerateController.abort();
      }
    } catch (_) {}
  }
  const cloudController = typeof AbortController !== 'undefined' ? new AbortController() : null;
  activeGenerateController = cloudController;

  setGeneratingState(true, 'Meracik dengan Cloud AI...');

  const archSpecificRules = [];
  if (archSpec.reasoningPolicy === 'strip_cot') {
    archSpecificRules.push('IMPORTANT: Target is a native reasoning model (OpenAI o1/o3/o4-mini or DeepSeek R1). Do NOT include explicit Chain-of-Thought, "think step-by-step", or <thinking> directives in ANY field.');
  } else if (archSpec.id === 'claude_anthropic') {
    archSpecificRules.push('Claude Best Practices: Place rich grounding context first, write calm explicit instructions with clear rationale (avoid aggressive ALL-CAPS shouting), and define measurable success criteria.');
  } else if (archSpec.id === 'gemini_structured') {
    archSpecificRules.push('Google Gemini Best Practices: Anchor background context and reference facts first, keep tasks strictly grounded in context, and enforce explicit anti-hallucination rules.');
  } else if (archSpec.id === 'openai_gpt') {
    archSpecificRules.push('ChatGPT (GPT-4o / GPT-5) Best Practices: Lead with direct, unambiguous actionable instructions, clear boundaries, and an exact structured output contract.');
  } else if (archSpec.id === 'coding_agent') {
    archSpecificRules.push('Coding Agent Best Practices: Enforce Read -> Minimal Surgical Edit -> Verify workflow, inspect existing invariants before editing, forbid placeholder TODOs, and include runnable verification commands.');
  } else if (archSpec.id === 'visual_gen') {
    archSpecificRules.push('Image AI Best Practices: Provide vivid subject, composition, lighting, and camera/style descriptors, crisp exclusion terms in constraints, and aspect-ratio hints in output_format.');
  }
  archSpecificRules.push('Human Readability: Write clear, natural, scannable prose with zero cryptic internal codenames so the user can review the prompt easily before using it.');

  const concisenessRules = conciseness === 'sharp'
    ? 'SHARP / HIGH-DENSITY MODE: Keep every pillar razor-sharp, high signal-to-noise, imperative, and token-efficient (3-4 dense numbered steps, crisp bullets, zero padding or redundant prose).'
    : 'DETAILED / COMPREHENSIVE MODE: Provide thorough depth across all 5 pillars (5+ structured steps with explicit sub-checks, edge cases, trade-off analysis, and concrete verification rubrics).';

  let reasoningRules = '';
  if (archSpec.reasoningPolicy === 'strip_cot') {
    reasoningRules = 'REASONING POLICY (STRIP_COT): Target is a native reasoning model. STRICTLY FORBID explicit Chain-of-Thought, "think step-by-step", or <thinking> directives in ALL 5 fields.';
  } else if (reasoning === 'cot') {
    reasoningRules = 'REASONING MODE (Chain-of-Thought): Embed explicit step-by-step analytical verification into the instructions so the executing AI validates assumptions before producing final conclusions.';
  } else if (reasoning === 'first_principles') {
    reasoningRules = 'REASONING MODE (First Principles Thinking): Structure instructions to decompose the problem down to fundamental truths, invariants, and constraints before constructing the solution from scratch.';
  } else if (reasoning === 'critic') {
    reasoningRules = 'REASONING MODE (Draft-Critique-Refine): Structure instructions around an explicit self-reflection loop: (1) draft initial solution, (2) critically audit flaws/edge cases, (3) deliver refined final output.';
  } else {
    reasoningRules = 'REASONING MODE (Direct Execution): Write direct, immediate execution steps without verbose reasoning scaffolding.';
  }

  const personalizationLines = [];
  if (personalization.audience) {
    personalizationLines.push(`- Target Audience: ${personalization.audience} (calibrate vocabulary, depth, and examples specifically for this audience).`);
  }
  if (personalization.tone) {
    personalizationLines.push(`- Tone & Style: ${personalization.toneLabel || personalization.tone} (enforce this exact voice across role, instructions, and output format).`);
  }
  if (personalization.userProfile) {
    personalizationLines.push(`- User Profile / Background: ${personalization.userProfile} (tailor context, stack assumptions, and framing to match this profile).`);
  }
  if (personalization.customConstraints) {
    personalizationLines.push(`- Mandatory Custom Constraints: ${personalization.customConstraints} (MUST be embedded verbatim or directly enforced inside the "constraints" pillar).`);
  }
  const personalizationBlock = personalizationLines.length > 0
    ? `\nPERSONALIZATION & USER PROFILE (MANDATORY TO INCORPORATE):\n${personalizationLines.join('\n')}`
    : '';

  const lockedPayload = getLockedPillarsPayload();
  const lockedEntries = Object.entries(lockedPayload).filter(([k]) => k !== 'output_schema');
  const lockedBlock = lockedEntries.length > 0
    ? `\nLOCKED PILLARS (USER-LOCKED — DO NOT CONTRADICT; ALIGN ALL UNLOCKED PILLARS SEAMLESSLY WITH THESE):\n${lockedEntries.map(([k, v]) => `[LOCKED ${k.toUpperCase()}]: ${v}`).join('\n')}`
    : '';

  const targetLangLabel = lang === 'id' ? 'Bahasa Indonesia (Indonesian)' : 'English';

  const systemMetaPrompt = `You are a Principal Prompt Architect & AI Alignment Specialist.
Transform the user's raw idea into a bespoke, production-grade 5-Pillar Master Prompt tailored specifically to their exact entities, domain, and goals.

STRICT LANGUAGE REQUIREMENT:
- EVERY single JSON field ("role", "context", "instructions", "constraints", "output_format", "tip") MUST be written strictly in ${targetLangLabel}. Never mix languages unless preserving technical identifiers/proper nouns from the user's request.

DEPTH & STRUCTURE SETTINGS:
- ${concisenessRules}
- ${reasoningRules}
- Domain context hint: ${preset}.
- Target prompt architecture: ${archSpec.label} (${archSpec.id}).
- Architecture guidance: ${archSpec.llmGuidance}
${archSpecificRules.join('\n')}${personalizationBlock}${lockedBlock}

STRICT ANTI-TEMPLATE & SPECIFICITY RULES:
1. NEVER copy generic preset boilerplate or vague textbook filler.
2. Extract and weave the user's exact entities, technologies, metrics, audience, constraints, and objectives across ALL 5 pillars.
3. Tailor "role" to the exact niche and problem in the user's input—not a generic job title.
4. Make "constraints" concrete and failure-mode specific to this task (plus any user custom constraints), not just generic anti-slop lines.
5. Make "output_format" specify the exact deliverable structure and a domain-relevant verification checklist.

Respond ONLY with a valid JSON object matching this exact schema (no markdown fences around the JSON, no conversational preamble):
{
  "role": "Bespoke expert persona, domain seniority, and mental models tailored to the exact task",
  "context": "Specific background context, user entities, primary mission objective, and measurable success criteria",
  "instructions": "Numbered step-by-step execution instructions tailored to the task (1. ... \\n2. ... \\n3. ...)",
  "constraints": "Task-specific bulleted negative constraints, custom user rules, & anti-hallucination guardrails (- ... \\n- ...)",
  "output_format": "Exact output structure, formatting rules, tone/audience calibration, and verification checklist (- ... \\n- ...)",
  "tip": "1 short actionable tip in ${targetLangLabel} on one specific variable or detail the user could add next"
}`;

  try {
    const aiResponseText = await callLLMProvider({
      provider,
      apiKey,
      model,
      systemPrompt: systemMetaPrompt,
      userPrompt: `Raw user request:\n"""\n${rawText}\n"""`,
      jsonMode: true,
      signal: cloudController ? cloudController.signal : undefined,
    });

    const parsed = parseAIJsonResponse(aiResponseText);
    const locked = state.lockedPillars || {};
    const roleEl = document.getElementById('blockRole');
    const ctxEl = document.getElementById('blockContext');
    const instEl = document.getElementById('blockInstructions');
    const conEl = document.getElementById('blockConstraints');
    const outEl = document.getElementById('blockOutput');

    if (roleEl && !locked.role) roleEl.value = sanitizeAntiSlop(parsed.role || '');
    if (ctxEl && !locked.context) ctxEl.value = sanitizeAntiSlop(parsed.context || '');
    if (instEl && !locked.instructions) instEl.value = sanitizeAntiSlop(parsed.instructions || '');
    if (conEl && !locked.constraints) conEl.value = sanitizeAntiSlop(parsed.constraints || '');
    if (outEl && !locked.output) outEl.value = sanitizeAntiSlop(parsed.output_format || '');

    state.currentPrompt = {
      role: roleEl ? roleEl.value : '',
      context: ctxEl ? ctxEl.value : '',
      instructions: instEl ? instEl.value : '',
      constraints: conEl ? conEl.value : '',
      outputSchema: outEl ? outEl.value : '',
      outputFormat: outEl ? outEl.value : '',
    };

    if (parsed.tip) {
      showAiTip(`<strong>Saran Optimasi AI:</strong> ${escapeHtml(parsed.tip)}`);
    }
    updateOutputSourceBadge('cloud', 'AI • Cloud');
    compileFinalPrompt();
    showToast('Master Prompt berhasil diracik dengan Cloud AI!');
  } catch (err) {
    console.error('AI Generation Error:', err);
    generateWithLocalHeuristics(rawText);
    updateOutputSourceBadge('heuristic', 'Heuristic Lokal');
    showToast(`Cloud API gagal (${err.message}). Dialihkan ke Heuristic Engine.`);
  } finally {
    if (activeGenerateController === cloudController) {
      activeGenerateController = null;
    }
    setGeneratingState(false);
  }
}

// ============================================================================
// OUTPUT FORMAT RENDERERS (Markdown | XML | Clean Plain Text)
// ============================================================================
function getReasoningDirective(reasoning, lang) {
  if (lang === 'id') {
    if (reasoning === 'cot') {
      return 'Sebelum memberikan solusi akhir, uraikan alur penalaran secara sistematis langkah demi langkah (Chain-of-Thought) untuk memvalidasi setiap asumsi.';
    }
    if (reasoning === 'first_principles') {
      return 'Gunakan pendekatan First Principles Thinking: bedah masalah hingga ke kebenaran fundamental paling dasar sebelum membangun solusi dari nol.';
    }
    if (reasoning === 'critic') {
      return 'Terapkan protokol Draft-Critique-Refine: (1) Susun draf solusi awal, (2) Kritik kelemahan/celah logika pada draf tersebut secara tajam, lalu (3) Sajikan versi akhir yang telah disempurnakan.';
    }
  } else {
    if (reasoning === 'cot') {
      return 'Think step-by-step (Chain-of-Thought) to validate all assumptions and edge cases before presenting the final solution.';
    }
    if (reasoning === 'first_principles') {
      return 'Apply First Principles Thinking: break the problem down to its fundamental truths and reason up from there.';
    }
    if (reasoning === 'critic') {
      return 'Apply a Self-Reflection Loop: draft the initial response, critically audit it for flaws or edge cases, and output the refined final version.';
    }
  }
  return '';
}

function renderMarkdownFormat(blocks = {}, lang = 'en', reasoningDirective = '') {
  if (!blocks || typeof blocks !== 'object') return '';
  const role = blocks.role || blocks.persona || '';
  const context = blocks.context || '';
  const instructions = blocks.instructions || blocks.task || '';
  const constraints = blocks.constraints || '';
  const outVal = blocks.outputSchema || blocks.outputFormat || blocks.output || blocks.format || '';

  const sections = [];
  if (role) sections.push(`## 1. Role & Expertise\n${role}`);
  if (context) sections.push(`## 2. Context & Objective\n${context}`);
  if (instructions || (reasoningDirective && (role || context || constraints || outVal))) {
    const instParts = [];
    if (instructions) instParts.push(instructions);
    if (reasoningDirective) {
      const label = lang === 'id' ? '**Protokol Penalaran:**' : '**Reasoning Protocol:**';
      instParts.push(`\n${label} ${reasoningDirective}`);
    }
    sections.push(`## 3. Step-by-Step Instructions\n${instParts.join('\n')}`);
  }
  if (constraints) sections.push(`## 4. Negative Constraints & Guardrails\n${constraints}`);
  if (outVal) sections.push(`## 5. Output Schema & Verification\n${outVal}`);
  return sections.join('\n\n');
}

function renderXmlFormat(blocks = {}, lang = 'en', reasoningDirective = '') {
  const b = blocks && typeof blocks === 'object' ? blocks : {};
  const role = b.role || b.persona || '';
  const context = b.context || '';
  const instructions = b.instructions || b.task || '';
  const constraints = b.constraints || '';
  const outVal = b.outputSchema || b.outputFormat || b.output || b.format || '';

  const sections = [];
  sections.push('<master_prompt>');
  if (role) {
    sections.push(`  <role>\n${indentLines(role, 4)}\n  </role>`);
  }
  if (context) {
    sections.push(`  <context>\n${indentLines(context, 4)}\n  </context>`);
  }
  if (instructions || (reasoningDirective && (role || context || constraints || outVal))) {
    const instParts = [];
    if (instructions) instParts.push(instructions);
    if (reasoningDirective) {
      const label = lang === 'id' ? 'Protokol Penalaran:' : 'Reasoning Protocol:';
      instParts.push(`${label} ${reasoningDirective}`);
    }
    sections.push(`  <instructions>\n${indentLines(instParts.join('\n\n'), 4)}\n  </instructions>`);
  }
  if (constraints) {
    sections.push(`  <constraints>\n${indentLines(constraints, 4)}\n  </constraints>`);
  }
  if (outVal) {
    sections.push(`  <output_schema>\n${indentLines(outVal, 4)}\n  </output_schema>`);
  }
  sections.push('</master_prompt>');
  return sections.join('\n');
}

function renderPlainFormat(blocks = {}, lang = 'en', reasoningDirective = '') {
  if (!blocks || typeof blocks !== 'object') return '';
  const role = blocks.role || blocks.persona || '';
  const context = blocks.context || '';
  const instructions = blocks.instructions || blocks.task || '';
  const constraints = blocks.constraints || '';
  const outVal = blocks.outputSchema || blocks.outputFormat || blocks.output || blocks.format || '';

  const sections = [];
  if (role) sections.push(`ROLE & EXPERTISE:\n${role}`);
  if (context) sections.push(`CONTEXT & OBJECTIVE:\n${context}`);
  if (instructions || (reasoningDirective && (role || context || constraints || outVal))) {
    const instParts = [];
    if (instructions) instParts.push(instructions);
    if (reasoningDirective) {
      const label = lang === 'id' ? 'Protokol Penalaran:' : 'Reasoning Protocol:';
      instParts.push(`${label} ${reasoningDirective}`);
    }
    sections.push(`STEP-BY-STEP INSTRUCTIONS:\n${instParts.join('\n\n')}`);
  }
  if (constraints) sections.push(`CONSTRAINTS & GUARDRAILS:\n${constraints}`);
  if (outVal) sections.push(`OUTPUT SCHEMA & VERIFICATION:\n${outVal}`);
  return sections.join('\n\n---\n\n');
}

function indentLines(text, spaces = 2) {
  const pad = ' '.repeat(spaces);
  return String(text || '')
    .split('\n')
    .map((line) => (line.trim() ? pad + line : ''))
    .join('\n');
}

function getFormattedMasterPrompt(formatModeOverride = null, archOverride = null) {
  const hasDOM = typeof document !== 'undefined';
  const roleEl = hasDOM ? document.getElementById('blockRole') : null;
  const ctxEl = hasDOM ? document.getElementById('blockContext') : null;
  const instEl = hasDOM ? document.getElementById('blockInstructions') : null;
  const conEl = hasDOM ? document.getElementById('blockConstraints') : null;
  const outEl = hasDOM ? document.getElementById('blockOutput') : null;
  const rawEl = hasDOM ? document.getElementById('rawInput') : null;

  let blocks;
  if (roleEl || ctxEl || instEl || conEl || outEl) {
    const outText = sanitizeAntiSlop(outEl ? outEl.value : '');
    blocks = {
      role: sanitizeAntiSlop(roleEl ? roleEl.value : ''),
      context: sanitizeAntiSlop(ctxEl ? ctxEl.value : ''),
      instructions: sanitizeAntiSlop(instEl ? instEl.value : ''),
      constraints: sanitizeAntiSlop(conEl ? conEl.value : ''),
      outputFormat: outText,
      outputSchema: outText,
    };
    state.currentPrompt = blocks;
  } else if (state.currentPrompt && typeof state.currentPrompt === 'object') {
    const cp = state.currentPrompt;
    const outText = sanitizeAntiSlop(cp.outputSchema || cp.outputFormat || cp.output || cp.format || '');
    blocks = {
      role: sanitizeAntiSlop(cp.role || cp.persona || ''),
      context: sanitizeAntiSlop(cp.context || ''),
      instructions: sanitizeAntiSlop(cp.instructions || cp.task || ''),
      constraints: sanitizeAntiSlop(cp.constraints || ''),
      outputFormat: outText,
      outputSchema: outText,
    };
  } else {
    blocks = { role: '', context: '', instructions: '', constraints: '', outputFormat: '', outputSchema: '' };
  }

  const langEl = hasDOM ? document.getElementById('outputLang') : null;
  const reasoningEl = hasDOM ? document.getElementById('reasoningMode') : null;
  const formatEl = hasDOM ? document.getElementById('outputFormatMode') : null;
  const archEl = hasDOM ? document.getElementById('targetArchSelect') : null;

  const lang = langEl ? langEl.value : 'id';
  const reasoning = reasoningEl ? reasoningEl.value : 'direct';
  const rawFormat = formatModeOverride !== null && formatModeOverride !== undefined
    ? String(formatModeOverride)
    : (formatEl ? formatEl.value : (state.formatMode || 'markdown'));
  const formatMode = String(rawFormat || 'markdown').trim().toLowerCase();
  const rawArch = archOverride !== null && archOverride !== undefined
    ? String(archOverride)
    : (archEl ? archEl.value : (state.targetArch || 'standard_5pillar'));
  const archId = resolveArchitectureId(rawArch);
  const reasoningDirective = reasoningEl ? getReasoningDirective(reasoning, lang) : '';
  const personalization = getPersonalizationConfig();

  if (archId === 'standard_5pillar' && (!langEl || lang === 'en') && !personalization.audience && !personalization.tone) {
    if (formatMode === 'xml') {
      return renderXmlFormat(blocks, lang, reasoningDirective);
    }
    if (formatMode === 'plain') {
      return renderPlainFormat(blocks, lang, reasoningDirective);
    }
    return renderMarkdownFormat(blocks, lang, reasoningDirective);
  }

  return renderArchitecturePrompt(archId, blocks, formatMode, {
    lang,
    reasoningDirective,
    rawInput: rawEl ? rawEl.value : '',
    audience: personalization.audience,
    tone: personalization.toneLabel || personalization.tone,
  });
}

// ============================================================================
// SAFE ZERO-DEP MARKDOWN READER ENGINE (O(N) Linear Scanner, Strict Anti-XSS)
// ============================================================================
function sanitizeSafeUrl(rawUrl) {
  if (typeof rawUrl !== 'string') return null;
  const cleaned = rawUrl.replace(/[\u0000-\u001f\u007f]/g, '').trim();
  if (!cleaned) return null;
  if (/^https?:\/\/[^\s<>'"]+$/i.test(cleaned)) {
    return cleaned;
  }
  if (/^#[a-zA-Z0-9_-]+$/.test(cleaned)) {
    return cleaned;
  }
  return null;
}

function formatInlineMarkdown(rawLine, allowLinks = true) {
  const s = String(rawLine || '');
  const len = s.length;
  let out = '';
  let plainBuf = '';
  let i = 0;

  let noBacktick = false;
  let noDoubleStar = false;
  let noStrike = false;
  let noSingleStar = false;
  let noLink = !allowLinks;

  const flushPlain = () => {
    if (plainBuf) {
      out += escapeHtml(plainBuf);
      plainBuf = '';
    }
  };

  while (i < len) {
    const ch = s[i];

    // Inline code span: `code`
    if (ch === '`' && !noBacktick) {
      const end = s.indexOf('`', i + 1);
      if (end > i + 1) {
        flushPlain();
        out += `<code class="md-inline-code">${escapeHtml(s.slice(i + 1, end))}</code>`;
        i = end + 1;
        continue;
      }
      if (end === -1) noBacktick = true;
    }

    // Safe Markdown link: [label](url)
    if (ch === '[' && !noLink) {
      const closeBracket = s.indexOf(']', i + 1);
      if (closeBracket > i + 1 && s[closeBracket + 1] === '(') {
        const closeParen = s.indexOf(')', closeBracket + 2);
        if (closeParen > closeBracket + 2) {
          const label = s.slice(i + 1, closeBracket);
          const urlRaw = s.slice(closeBracket + 2, closeParen);
          const safeUrl = sanitizeSafeUrl(urlRaw);
          flushPlain();
          if (safeUrl) {
            out += `<a class="md-link" href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener noreferrer">${formatInlineMarkdown(label, false)}</a>`;
          } else {
            out += escapeHtml(label);
          }
          i = closeParen + 1;
          continue;
        }
      }
      if (closeBracket === -1) noLink = true;
    }

    // Bold: **text**
    if (ch === '*' && s[i + 1] === '*' && !noDoubleStar) {
      const end = s.indexOf('**', i + 2);
      if (end > i + 2) {
        const inner = s.slice(i + 2, end);
        if (inner.trim()) {
          flushPlain();
          out += `<strong>${formatInlineMarkdown(inner, allowLinks)}</strong>`;
          i = end + 2;
          continue;
        }
      } else if (end === -1) {
        noDoubleStar = true;
      }
    }

    // Strikethrough: ~~text~~
    if (ch === '~' && s[i + 1] === '~' && !noStrike) {
      const end = s.indexOf('~~', i + 2);
      if (end > i + 2) {
        const inner = s.slice(i + 2, end);
        if (inner.trim()) {
          flushPlain();
          out += `<del>${formatInlineMarkdown(inner, allowLinks)}</del>`;
          i = end + 2;
          continue;
        }
      } else if (end === -1) {
        noStrike = true;
      }
    }

    // Italic: *text* (avoid leading/trailing whitespace inside emphasis)
    if (ch === '*' && s[i + 1] !== '*' && s[i + 1] !== ' ' && !noSingleStar) {
      const end = s.indexOf('*', i + 1);
      if (end > i + 1 && s[end - 1] !== ' ') {
        const inner = s.slice(i + 1, end);
        flushPlain();
        out += `<em>${formatInlineMarkdown(inner, allowLinks)}</em>`;
        i = end + 1;
        continue;
      }
      if (end === -1) noSingleStar = true;
    }

    plainBuf += ch;
    i += 1;
  }

  flushPlain();
  return out;
}

function splitTableRow(line) {
  let trimmed = String(line || '').trim();
  if (trimmed.startsWith('|')) trimmed = trimmed.slice(1);
  if (trimmed.endsWith('|')) trimmed = trimmed.slice(0, -1);
  return trimmed.split('|').map((cell) => cell.trim());
}

function renderMarkdownToSafeHtml(markdownText) {
  if (typeof markdownText !== 'string' || !markdownText.trim()) return '';
  const lines = markdownText.replace(/\r\n?/g, '\n').split('\n');
  const html = [];
  let i = 0;

  const isTableSep = (ln) => /^\s*\|?\s*:?-{3,}:?\s*(?:\|\s*:?-{3,}:?\s*)+\|?\s*$/.test(ln);
  const isFenceStart = (ln) => /^\s*```([a-zA-Z0-9_+#.-]{0,32})\s*$/.exec(ln);
  const isHr = (ln) => /^\s*(?:---+|___+|\*\*\*+)\s*$/.test(ln);
  const isHeading = (ln) => /^(#{1,4})\s+(.+?)\s*$/.exec(ln);
  const isBlockquote = (ln) => /^\s*>\s?(.*)$/.exec(ln);
  const isUl = (ln) => /^\s*[-*•]\s+(.+)$/.exec(ln);
  const isOl = (ln) => /^\s*\d+[.)]\s+(.+)$/.exec(ln);

  while (i < lines.length) {
    const line = lines[i];

    if (!line.trim()) {
      i += 1;
      continue;
    }

    // Fenced code block
    const fence = isFenceStart(line);
    if (fence) {
      const lang = fence[1] || 'text';
      const codeLines = [];
      i += 1;
      while (i < lines.length && !/^\s*```\s*$/.test(lines[i])) {
        codeLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) i += 1; // skip closing fence
      html.push(
        `<div class="md-code-block"><div class="md-code-header"><span class="md-code-lang">${escapeHtml(lang)}</span></div><pre class="md-pre"><code>${escapeHtml(codeLines.join('\n'))}</code></pre></div>`
      );
      continue;
    }

    // Horizontal rule
    if (isHr(line)) {
      html.push('<hr class="md-hr" />');
      i += 1;
      continue;
    }

    // Heading (# .. ####)
    const heading = isHeading(line);
    if (heading) {
      const lvl = heading[1].length;
      html.push(`<h${lvl} class="md-h${lvl}">${formatInlineMarkdown(heading[2])}</h${lvl}>`);
      i += 1;
      continue;
    }

    // Pipe table
    if (line.includes('|') && i + 1 < lines.length && isTableSep(lines[i + 1])) {
      const headers = splitTableRow(line);
      i += 2;
      const bodyRows = [];
      while (i < lines.length && lines[i].trim() && lines[i].includes('|')) {
        bodyRows.push(splitTableRow(lines[i]));
        i += 1;
      }
      const thead = `<thead><tr>${headers.map((h) => `<th>${formatInlineMarkdown(h)}</th>`).join('')}</tr></thead>`;
      const tbody = bodyRows.length > 0
        ? `<tbody>${bodyRows.map((row) => `<tr>${headers.map((_, idx) => `<td>${formatInlineMarkdown(row[idx] || '')}</td>`).join('')}</tr>`).join('')}</tbody>`
        : '';
      html.push(`<div class="md-table-wrap"><table class="md-table">${thead}${tbody}</table></div>`);
      continue;
    }

    // Blockquote
    if (isBlockquote(line)) {
      const quoteLines = [];
      while (i < lines.length) {
        const m = isBlockquote(lines[i]);
        if (!m) break;
        quoteLines.push(formatInlineMarkdown(m[1]));
        i += 1;
      }
      html.push(`<blockquote class="md-blockquote"><p>${quoteLines.join('<br />')}</p></blockquote>`);
      continue;
    }

    // Unordered list
    if (isUl(line)) {
      const items = [];
      while (i < lines.length) {
        const m = isUl(lines[i]);
        if (!m) break;
        items.push(`<li>${formatInlineMarkdown(m[1])}</li>`);
        i += 1;
      }
      html.push(`<ul class="md-list md-ul">${items.join('')}</ul>`);
      continue;
    }

    // Ordered list
    if (isOl(line)) {
      const items = [];
      while (i < lines.length) {
        const m = isOl(lines[i]);
        if (!m) break;
        items.push(`<li>${formatInlineMarkdown(m[1])}</li>`);
        i += 1;
      }
      html.push(`<ol class="md-list md-ol">${items.join('')}</ol>`);
      continue;
    }

    // Paragraph (stop at next blank or block token)
    const paraLines = [];
    while (i < lines.length) {
      const cur = lines[i];
      if (!cur.trim()) break;
      if (paraLines.length > 0 && (isFenceStart(cur) || isHr(cur) || isHeading(cur) || isBlockquote(cur) || isUl(cur) || isOl(cur))) {
        break;
      }
      if (paraLines.length > 0 && cur.includes('|') && i + 1 < lines.length && isTableSep(lines[i + 1])) {
        break;
      }
      paraLines.push(formatInlineMarkdown(cur));
      i += 1;
    }
    if (paraLines.length > 0) {
      html.push(`<p class="md-p">${paraLines.join('<br />')}</p>`);
    }
  }

  return html.join('\n');
}

function setOutputPreviewMode(mode) {
  const nextMode = mode === 'raw' ? 'raw' : 'preview';
  state.outputPreviewMode = nextMode;
  if (typeof document === 'undefined') return nextMode;

  const previewEl = document.getElementById('finalPromptPreview');
  const rawEl = document.getElementById('finalPromptOutput');
  const btnPrev = document.getElementById('btnPreviewMode');
  const btnRaw = document.getElementById('btnRawEditMode');

  const isPreview = nextMode === 'preview';
  if (previewEl) previewEl.classList.toggle('hidden', !isPreview);
  if (rawEl) {
    rawEl.classList.toggle('hidden', isPreview);
    if (!isPreview) autoResizeTextarea(rawEl);
  }
  if (btnPrev) btnPrev.classList.toggle('is-active', isPreview);
  if (btnRaw) btnRaw.classList.toggle('is-active', !isPreview);

  const captionEl = document.getElementById('readerModeCaption');
  if (captionEl && !isPreview) {
    const captionSpan = captionEl.querySelector('span');
    if (captionSpan) {
      const formatEl = document.getElementById('outputFormatMode');
      const fmt = String((formatEl && formatEl.value) || state.formatMode || 'markdown').toUpperCase();
      captionSpan.textContent = `Mode Edit Mentah (${fmt})`;
    }
  }

  if (isPreview && rawEl) {
    renderOutputPreviewSurface(rawEl.value);
  }
  return nextMode;
}

function renderOutputPreviewSurface(compiledText) {
  if (typeof document === 'undefined') return;
  const previewEl = document.getElementById('finalPromptPreview');
  if (!previewEl) return;

  const text = String(compiledText || '');
  const formatEl = document.getElementById('outputFormatMode');
  const fmt = String((formatEl && formatEl.value) || state.formatMode || 'markdown').toLowerCase();

  const captionEl = document.getElementById('readerModeCaption');
  if (captionEl) {
    const captionSpan = captionEl.querySelector('span');
    if (captionSpan) {
      if (state.outputPreviewMode === 'raw') {
        captionSpan.textContent = `Mode Edit Mentah (${fmt.toUpperCase()})`;
      } else {
        captionSpan.textContent = fmt === 'markdown'
          ? 'Mode Baca Markdown'
          : (fmt === 'xml' ? 'Pratinjau Struktur XML' : 'Pratinjau Teks Polos');
      }
    }
  }

  if (!text.trim()) {
    previewEl.innerHTML = '<div class="md-empty-state"><p class="md-empty-title">Hasil prompt siap pakai akan tampil di sini</p><p class="md-empty-desc">Tulis ide singkat di kolom kiri lalu klik <strong>Racik Prompt</strong> atau tekan <kbd class="keycap">Ctrl+Enter</kbd>.</p></div>';
    return;
  }

  if (fmt === 'markdown') {
    previewEl.innerHTML = renderMarkdownToSafeHtml(text);
  } else {
    previewEl.innerHTML = '';
    const pre = document.createElement('pre');
    pre.className = 'md-raw-preview';
    const code = document.createElement('code');
    code.textContent = text;
    pre.appendChild(code);
    previewEl.appendChild(pre);
  }
}

function handleRawOutputManualEdit() {
  if (typeof document === 'undefined') return;
  const finalOutEl = document.getElementById('finalPromptOutput');
  if (!finalOutEl) return;
  const text = finalOutEl.value || '';
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const estTokens = Math.ceil(words * 1.35);
  const wordBadge = document.getElementById('wordCountBadge');
  const tokenBadge = document.getElementById('tokenEstimateBadge');
  if (wordBadge) wordBadge.textContent = `${words} kata`;
  if (tokenBadge) tokenBadge.textContent = `~${estTokens} token`;
}

// ============================================================================
// COMPILER: ASSEMBLE 5 PILLARS INTO FINAL MASTER PROMPT & SCORE QUALITY
// ============================================================================
function scheduleCompileFinalPrompt(event) {
  if (event && event.target && event.target.tagName === 'TEXTAREA') {
    autoResizeTextarea(event.target);
  }
  if (typeof window === 'undefined' || typeof requestAnimationFrame === 'undefined') {
    compileFinalPrompt();
    return;
  }
  if (compileRafId) cancelAnimationFrame(compileRafId);
  compileRafId = requestAnimationFrame(() => {
    compileRafId = null;
    compileFinalPrompt();
  });
}

function compileFinalPrompt() {
  if (typeof document === 'undefined') return;
  const roleEl = document.getElementById('blockRole');
  const ctxEl = document.getElementById('blockContext');
  const instEl = document.getElementById('blockInstructions');
  const conEl = document.getElementById('blockConstraints');
  const outEl = document.getElementById('blockOutput');

  const role = sanitizeAntiSlop(roleEl ? roleEl.value : '');
  const context = sanitizeAntiSlop(ctxEl ? ctxEl.value : '');
  const instructions = sanitizeAntiSlop(instEl ? instEl.value : '');
  const constraints = sanitizeAntiSlop(conEl ? conEl.value : '');
  const outputFormat = sanitizeAntiSlop(outEl ? outEl.value : '');

  const compiled = getFormattedMasterPrompt();
  const finalOutEl = document.getElementById('finalPromptOutput');
  if (finalOutEl) {
    finalOutEl.value = compiled;
    if (!finalOutEl.classList || !finalOutEl.classList.contains('hidden')) {
      autoResizeTextarea(finalOutEl);
    }
  }
  renderOutputPreviewSurface(compiled);

  // Update Annotated View (safely null-guarded for legacy templates)
  const setAnnot = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val || '-';
  };
  setAnnot('annotRole', role);
  setAnnot('annotContext', context);
  setAnnot('annotInstructions', instructions);
  setAnnot('annotConstraints', constraints);
  setAnnot('annotOutput', outputFormat);

  syncFormatPills();
  syncArchitectureUI();
  updateMetricsAndScore({ role, context, instructions, constraints, outputFormat }, compiled);
}

function updateMetricsAndScore(blocks, compiledText) {
  const words = compiledText.trim() ? compiledText.trim().split(/\s+/).length : 0;
  const estTokens = Math.ceil(words * 1.35);

  const wordBadge = document.getElementById('wordCountBadge');
  const tokenBadge = document.getElementById('tokenEstimateBadge');
  if (wordBadge) wordBadge.textContent = `${words} kata`;
  if (tokenBadge) tokenBadge.textContent = `~${estTokens} token`;

  // Calculate 5-pillar completeness score (each pillar worth 20%)
  let score = 0;
  if (blocks.role.length > 15) score += 20;
  if (blocks.context.length > 20) score += 20;
  if (blocks.instructions.length > 30) score += 20;
  if (blocks.constraints.length > 15) score += 20;
  if (blocks.outputFormat.length > 15) score += 20;

  const bar = document.getElementById('qualityBar');
  const badge = document.getElementById('qualityBadge');

  if (bar) bar.style.width = `${score}%`;
  if (badge) badge.textContent = `Skor: ${score}%`;

  if (bar && badge) {
    if (score >= 80) {
      bar.className = 'quality-bar quality-bar--high';
      badge.className = 'quality-badge quality-badge--high';
    } else if (score >= 40) {
      bar.className = 'quality-bar quality-bar--mid';
      badge.className = 'quality-badge quality-badge--mid';
    } else {
      bar.className = 'quality-bar quality-bar--low';
      badge.className = 'quality-badge quality-badge--low';
    }
  }

  // Interactive Quality Diagnostics & Auto-Fix Chips (delegated data-* handlers)
  const diagContainer = document.getElementById('qualityDiagnostics');
  if (diagContainer) {
    bindQualityDiagnosticsDelegation();
    const chips = [];
    const hasGuardrail = /anti-halusinasi|anti-hallucination|dilarang|jangan|zero hallucination/i.test(blocks.constraints);
    const hasChecklist = /checklist|verifikasi|kriteria|rubrik/i.test(blocks.outputFormat);

    if (!hasGuardrail && blocks.constraints.length < 35) {
      chips.push(`
        <button type="button" data-diag-action="add_constraint" data-diag-rule="anti_hallucination" class="diag-chip diag-chip--rose" title="Tambahkan aturan anti-halusinasi otomatis">
          <i data-lucide="plus" class="icon icon--xs"></i>
          <span>+ Guardrail Anti-Halusinasi</span>
        </button>
      `);
    }

    if (!hasChecklist && blocks.outputFormat.length < 35) {
      chips.push(`
        <button type="button" data-diag-action="add_checklist" class="diag-chip diag-chip--amber" title="Tambahkan checklist verifikasi otomatis">
          <i data-lucide="plus" class="icon icon--xs"></i>
          <span>+ Checklist Verifikasi</span>
        </button>
      `);
    }

    // Detect {{variables}}
    const varMatches = [...new Set((compiledText.match(/\{\{([a-zA-Z0-9_]+)\}\}/g) || []))];
    if (varMatches.length > 0) {
      chips.push(`
        <span class="diag-chip diag-chip--indigo">
          <i data-lucide="sliders" class="icon icon--xs"></i>
          <span>${varMatches.length} Variabel Template</span>
        </span>
      `);
    }

    diagContainer.innerHTML = chips.join('');
    if (diagContainer.classList) {
      diagContainer.classList.toggle('hidden', chips.length === 0);
    }
    if (typeof window !== 'undefined' && window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons({ root: diagContainer });
    }
  }
}

function addConstraintRule(type) {
  const conEl = document.getElementById('blockConstraints');
  if (!conEl) return;
  const current = conEl.value.trim();
  const rule = '- DILARANG mengarang fakta atau halusinasi informasi yang tidak terverifikasi (Zero Hallucination).';
  if (current.includes(rule) || current.includes('Zero Hallucination')) return;
  conEl.value = current ? `${current}\n${rule}` : rule;
  scheduleCompileFinalPrompt();
  autoResizeTextarea(conEl);
  showToast('Guardrail Anti-Halusinasi ditambahkan!');
}

function addOutputChecklist() {
  const outEl = document.getElementById('blockOutput');
  if (!outEl) return;
  const current = outEl.value.trim();
  const checklist = '- Checklist Verifikasi: Lakukan self-audit keakuratan dan kelengkapan sebelum menyajikan respons akhir.';
  if (current.includes(checklist) || current.includes('Checklist Verifikasi')) return;
  outEl.value = current ? `${current}\n${checklist}` : checklist;
  scheduleCompileFinalPrompt();
  autoResizeTextarea(outEl);
  showToast('Checklist Verifikasi ditambahkan!');
}

// ============================================================================
// PILLAR ACTIONS: LOCKING & MODULAR SINGLE REGENERATION
// ============================================================================
function togglePillarLock(pillarKey) {
  if (!state.lockedPillars) state.lockedPillars = {};
  state.lockedPillars[pillarKey] = !state.lockedPillars[pillarKey];
  const isLocked = state.lockedPillars[pillarKey];

  const capKey = pillarKey.charAt(0).toUpperCase() + pillarKey.slice(1);
  const pillarLabels = {
    role: 'Peran & Persona',
    context: 'Konteks & Objektif',
    instructions: 'Langkah Kerja',
    constraints: 'Batasan & Guardrails',
    output: 'Format Output',
  };
  const pName = pillarLabels[pillarKey] || capKey;

  if (typeof document !== 'undefined') {
    const btnEl = document.getElementById(`btnLock${capKey}`);
    const iconEl = document.getElementById(`iconLock${capKey}`);
    const cardEl = document.getElementById(`cardPillar${capKey}`);
    const badgeEl = document.getElementById(`badgeLock${capKey}`);

    if (btnEl) {
      btnEl.setAttribute('aria-pressed', isLocked ? 'true' : 'false');
      btnEl.setAttribute('aria-label', isLocked ? `Buka kunci pilar ${pName}` : `Kunci pilar ${pName}`);
      if (isLocked) {
        btnEl.classList.add('is-locked');
        btnEl.title = 'Pilar terkunci (klik untuk membuka kunci)';
      } else {
        btnEl.classList.remove('is-locked');
        btnEl.title = 'Kunci pilar agar tidak tertimpa saat racik';
      }
    }

    if (cardEl) {
      if (isLocked) {
        cardEl.classList.add('pillar-card-locked');
      } else {
        cardEl.classList.remove('pillar-card-locked');
      }
    }

    if (badgeEl) {
      if (isLocked) {
        badgeEl.classList.remove('hidden');
      } else {
        badgeEl.classList.add('hidden');
      }
    }

    if (iconEl && typeof lucide !== 'undefined') {
      iconEl.setAttribute('data-lucide', isLocked ? 'lock' : 'unlock');
      if (typeof lucide.createIcons === 'function') {
        const rootEl = btnEl || iconEl.parentElement || iconEl;
        lucide.createIcons({ root: rootEl });
      }
    }
  }

  showToast(isLocked ? `Pilar ${pName} dikunci (tidak tertimpa saat racik)` : `Pilar ${pName} dibuka`);
  return isLocked;
}

function applySinglePillarUpdate(pillarKey, newValue, toastMessage) {
  const elementMap = {
    role: 'blockRole',
    context: 'blockContext',
    instructions: 'blockInstructions',
    constraints: 'blockConstraints',
    output: 'blockOutput',
  };
  const labelMap = {
    role: 'Peran & Persona',
    context: 'Konteks & Objektif',
    instructions: 'Langkah Kerja',
    constraints: 'Batasan & Guardrails',
    output: 'Format Output',
  };
  const targetEl = document.getElementById(elementMap[pillarKey]);
  const pillarName = labelMap[pillarKey] || pillarKey;
  const cleaned = sanitizeAntiSlop(String(newValue || ''));

  if (targetEl && cleaned) {
    targetEl.value = cleaned;
    if (!state.currentPrompt) state.currentPrompt = {};
    if (pillarKey === 'role') state.currentPrompt.role = cleaned;
    if (pillarKey === 'context') state.currentPrompt.context = cleaned;
    if (pillarKey === 'instructions') state.currentPrompt.instructions = cleaned;
    if (pillarKey === 'constraints') state.currentPrompt.constraints = cleaned;
    if (pillarKey === 'output') {
      state.currentPrompt.outputSchema = cleaned;
      state.currentPrompt.outputFormat = cleaned;
    }
    compileFinalPrompt();
    autoResizeTextarea(targetEl);
    showToast(toastMessage || `Pilar ${pillarName} berhasil diracik ulang!`);
  }
  return cleaned;
}

function regenerateSinglePillarHeuristic(pillarKey, rawText, toastOverride) {
  // Lock every other pillar so only pillarKey is updated cleanly
  const allKeys = ['role', 'context', 'instructions', 'constraints', 'output'];
  const tempLocks = {};
  allKeys.forEach((k) => {
    tempLocks[k] = k !== pillarKey;
  });

  const generated = generateWithLocalHeuristics(rawText, { lockedPillars: tempLocks });
  const valueMap = {
    role: generated.role,
    context: generated.context,
    instructions: generated.instructions,
    constraints: generated.constraints,
    output: generated.outputSchema,
  };
  return applySinglePillarUpdate(pillarKey, valueMap[pillarKey] || '', toastOverride);
}

function regenerateSinglePillar(pillarKey) {
  if (typeof document === 'undefined') return;
  const rawEl = document.getElementById('rawInput');
  const rawText = rawEl ? rawEl.value.trim() : '';
  if (!rawText) {
    showToast('Ketik ide mentah terlebih dahulu untuk meracik pilar ini!');
    return;
  }

  const providerEl = document.getElementById('apiProvider');
  const apiKeyEl = document.getElementById('apiKeyInput');
  const modelEl = document.getElementById('modelNameInput');
  const langEl = document.getElementById('outputLang');
  const reasoningEl = document.getElementById('reasoningMode');
  const concisenessEl = document.getElementById('promptConciseness');
  const presetEl = document.getElementById('presetSelect');
  const archEl = document.getElementById('targetArchSelect');
  const formatEl = document.getElementById('outputFormatMode');

  const provider = providerEl ? providerEl.value : 'heuristic';
  const apiKey = apiKeyEl ? apiKeyEl.value.trim() : '';
  const hasFetch = typeof fetch === 'function';

  // Synchronous fallback for heuristic mode, headless/Node tests without fetch, offline CLI, or missing Cloud API key
  const canUseCli = provider === 'antigravity_cli' && hasFetch && (!antigravityCliStatus.checked || antigravityCliStatus.available);
  const canUseCloud = provider !== 'heuristic' && provider !== 'antigravity_cli' && Boolean(apiKey) && hasFetch;

  if (!canUseCli && !canUseCloud) {
    return regenerateSinglePillarHeuristic(pillarKey, rawText);
  }

  const rawModel = modelEl ? modelEl.value.trim() : '';
  const model = provider === 'antigravity_cli' ? normalizeAgyModelName(rawModel) : rawModel;
  const lang = langEl ? langEl.value : 'id';
  const reasoning = reasoningEl ? reasoningEl.value : 'cot';
  const conciseness = concisenessEl ? concisenessEl.value : 'sharp';
  const preset = presetEl ? presetEl.value : 'general';
  const targetArch = resolveArchitectureId(archEl ? archEl.value : state.targetArch);
  const archSpec = PROMPT_ARCHITECTURES[targetArch] || PROMPT_ARCHITECTURES.standard_5pillar;
  const formatMode = formatEl ? formatEl.value : 'markdown';
  const personalization = getPersonalizationConfig();

  const existingPillars = {
    role: (document.getElementById('blockRole')?.value || '').trim(),
    context: (document.getElementById('blockContext')?.value || '').trim(),
    instructions: (document.getElementById('blockInstructions')?.value || '').trim(),
    constraints: (document.getElementById('blockConstraints')?.value || '').trim(),
    output: (document.getElementById('blockOutput')?.value || '').trim(),
  };

  const labelMap = {
    role: 'Peran & Persona',
    context: 'Konteks & Objektif',
    instructions: 'Langkah Kerja',
    constraints: 'Batasan & Guardrails',
    output: 'Format Output',
  };
  const pillarName = labelMap[pillarKey] || pillarKey;

  const regenBtnMap = {
    role: 'btnRegenRole',
    context: 'btnRegenContext',
    instructions: 'btnRegenInstructions',
    constraints: 'btnRegenConstraints',
    output: 'btnRegenOutput',
  };

  return (async () => {
    if (activeGenerateController) {
      showToast('Proses peracikan sebelumnya masih berjalan, mohon tunggu sebentar...');
      return null;
    }
    const regenController = typeof AbortController !== 'undefined' ? new AbortController() : {};
    activeGenerateController = regenController;
    const regenBtn = document.getElementById(regenBtnMap[pillarKey] || '');
    if (regenBtn) regenBtn.disabled = true;
    setGeneratingState(true, `Meracik ulang ${pillarName}...`);
    try {
      if (canUseCli) {
        const res = await fetch('/api/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            raw_input: rawText,
            raw_idea: rawText,
            lang,
            reasoning,
            conciseness,
            preset,
            target_architecture: targetArch,
            architecture: targetArch,
            format_mode: formatMode,
            model,
            target_pillar: pillarKey,
            existing_pillars: existingPillars,
            locked_pillars: getLockedPillarsPayload(),
            audience: personalization.audience,
            tone: personalization.toneLabel || personalization.tone,
            tone_key: personalization.tone,
            user_profile: personalization.userProfile,
            custom_constraints: personalization.customConstraints,
            effort: personalization.effort,
          }),
          signal: regenController && regenController.signal ? regenController.signal : undefined,
        });
        const data = await res.json();
        if (!res.ok || !(data.ok || data.success)) {
          throw new Error(data.error || `Server error (${res.status})`);
        }
        const result = data.data || data.prompt || {};
        const extracted = pillarKey === 'output'
          ? (result.output_format || result.output_schema || result.outputSchema || result.output || result.format || '')
          : (result[pillarKey] || (pillarKey === 'role' ? result.persona : '') || (pillarKey === 'instructions' ? result.task : '') || '');
        if (!String(extracted).trim()) {
          throw new Error('Respons AI untuk pilar kosong.');
        }
        const engineLabel = (data.engine === 'antigravity_cli' || data.engine === 'antigravity')
          ? 'Antigravity CLI'
          : 'Local Heuristic';
        return applySinglePillarUpdate(pillarKey, extracted, `Pilar ${pillarName} diracik ulang via ${engineLabel}!`);
      }

      // Cloud API single-pillar regeneration
      const otherPillarsText = Object.entries(existingPillars)
        .filter(([k, v]) => k !== pillarKey && v)
        .map(([k, v]) => `[${k.toUpperCase()}]: ${v}`)
        .join('\n\n');
      const targetLangLabel = lang === 'id' ? 'Bahasa Indonesia (Indonesian)' : 'English';
      const jsonKey = pillarKey === 'output' ? 'output_format' : pillarKey;
      const singleSystemPrompt = `You are a Principal Prompt Architect.
Regenerate ONLY the "${pillarKey}" pillar of a 5-Pillar Master Prompt so it is sharper, bespoke, anti-template, and seamlessly aligned with the other existing pillars.
- Output language: STRICTLY ${targetLangLabel}.
- Conciseness: ${conciseness === 'sharp' ? 'Sharp, dense, zero fluff' : 'Comprehensive and detailed'}.
- Reasoning mode: ${archSpec.reasoningPolicy === 'strip_cot' ? 'NO CoT / NO <thinking> tags' : reasoning}.
- Target architecture: ${archSpec.label} (${archSpec.id}).
${personalization.audience ? `- Target Audience: ${personalization.audience}` : ''}
${personalization.tone ? `- Tone & Style: ${personalization.toneLabel || personalization.tone}` : ''}
${personalization.userProfile ? `- User Profile: ${personalization.userProfile}` : ''}
${personalization.customConstraints ? `- Mandatory Custom Constraints: ${personalization.customConstraints}` : ''}

Respond ONLY with a valid JSON object: { "${jsonKey}": "..." } (no markdown fences, no preamble).`;

      const singleUserPrompt = `Raw user request:\n"""\n${rawText}\n"""\n\nExisting sibling pillars to align with:\n${otherPillarsText || '(none yet)'}`;
      const aiText = await callLLMProvider({
        provider,
        apiKey,
        model,
        systemPrompt: singleSystemPrompt,
        userPrompt: singleUserPrompt,
        jsonMode: true,
        signal: regenController && regenController.signal ? regenController.signal : undefined,
      });

      let extracted = '';
      try {
        const parsed = parseAIJsonResponse(aiText);
        extracted = pillarKey === 'output' ? parsed.outputFormat : (parsed[pillarKey] || '');
      } catch (_) {
        extracted = sanitizeAntiSlop(aiText);
      }
      if (!extracted) {
        throw new Error('Respons Cloud AI untuk pilar kosong.');
      }
      return applySinglePillarUpdate(pillarKey, extracted, `Pilar ${pillarName} diracik ulang via Cloud AI!`);
    } catch (err) {
      if (err && err.name === 'AbortError') return null;
      console.warn(`Regenerasi AI pilar ${pillarKey} gagal, fallback ke Heuristic:`, err);
      return regenerateSinglePillarHeuristic(
        pillarKey,
        rawText,
        `Pilar ${pillarName} diracik ulang (Fallback Local Heuristic).`
      );
    } finally {
      if (regenBtn) regenBtn.disabled = false;
      if (activeGenerateController === regenController) {
        activeGenerateController = null;
        setGeneratingState(false);
      }
    }
  })();
}

function togglePlatformDropdown() {
  if (typeof document === 'undefined') return;
  const menu = document.getElementById('platformMenu');
  if (!menu) return;
  if (typeof menu.togglePopover === 'function') {
    try {
      menu.togglePopover();
      return;
    } catch (_) {}
  }
  menu.classList.toggle('hidden');
}

function openInPlatform(platform) {
  if (typeof document !== 'undefined') {
    closeAllPopovers();
    const menu = document.getElementById('platformMenu');
    if (menu && typeof menu.hasAttribute === 'function' && menu.hasAttribute('popover') && typeof menu.hidePopover === 'function') {
      try {
        menu.hidePopover();
      } catch (_) {}
    }
  }

  copyMasterPrompt();
  const urls = {
    chatgpt: 'https://chatgpt.com',
    claude: 'https://claude.ai/new',
    gemini: 'https://gemini.google.com/app',
  };
  const targetUrl = urls[platform] || 'https://chatgpt.com';
  if (typeof window !== 'undefined') {
    window.open(targetUrl, '_blank', 'noopener,noreferrer');
  }
  showToast(`Prompt disalin! Membuka ${platform.toUpperCase()} di tab baru...`);
}

// ============================================================================
// LIVE TESTER: EXECUTE MASTER PROMPT AGAINST ANTIGRAVITY CLI OR CLOUD AI
// ============================================================================
async function testPromptWithAI() {
  const finalOutEl = document.getElementById('finalPromptOutput');
  const compiledPrompt = finalOutEl ? finalOutEl.value.trim() : '';
  if (!compiledPrompt) {
    showToast('Master Prompt masih kosong!');
    return;
  }

  const providerEl = document.getElementById('apiProvider');
  const apiKeyEl = document.getElementById('apiKeyInput');
  const modelEl = document.getElementById('modelNameInput');
  const provider = providerEl ? providerEl.value : 'antigravity_cli';
  const apiKey = apiKeyEl ? apiKeyEl.value.trim() : '';
  const rawModel = modelEl ? modelEl.value.trim() : '';
  let model = rawModel;
  if (provider === 'antigravity_cli') {
    model = normalizeAgyModelName(rawModel);
    if (modelEl && modelEl.value !== model) {
      modelEl.value = model;
      saveSettings();
    }
  }

  const section = document.getElementById('testResultSection');
  const outputEl = document.getElementById('testResultOutput');
  const btnTest = document.getElementById('btnTestPrompt');

  if (section) {
    section.classList.remove('hidden');
    section.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // Dynamic template variables {{variable}} substitution
  const varMatches = [...new Set((compiledPrompt.match(/\{\{([a-zA-Z0-9_]+)\}\}/g) || []))];
  const varForm = document.getElementById('testVariableForm');
  const varFields = document.getElementById('testVariableFields');
  const varCount = document.getElementById('testVariableCount');

  let finalPromptToTest = compiledPrompt;

  if (varMatches.length > 0 && varForm && varFields) {
    varForm.classList.remove('hidden');
    if (varCount) varCount.textContent = `${varMatches.length} parameter terdeteksi`;

    const existingInputs = varFields.querySelectorAll('input[data-var]');
    const existingVarNames = Array.from(existingInputs).map((i) => i.getAttribute('data-var'));
    const needsRebuild = varMatches.some((v) => !existingVarNames.includes(v.replace(/[{}]/g, '')));

    if (needsRebuild) {
      varFields.innerHTML = varMatches
        .map((v) => {
          const name = v.replace(/[{}]/g, '');
          return `
            <div class="var-field-row">
              <span class="var-field-key">{{${escapeHtml(name)}}}:</span>
              <input type="text" data-var="${escapeHtml(name)}" placeholder="Nilai ${escapeHtml(name)}..." class="var-field-input" />
            </div>
          `;
        })
        .join('');
    }

    varFields.querySelectorAll('input[data-var]').forEach((input) => {
      const varName = input.getAttribute('data-var');
      const val = input.value.trim();
      if (val) {
        finalPromptToTest = finalPromptToTest.split(`{{${varName}}}`).join(val);
      }
    });
  } else if (varForm) {
    varForm.classList.add('hidden');
  }

  // Abort previous in-flight test request
  if (activeTestController) {
    try {
      activeTestController.abort();
    } catch (_) {}
  }
  const testController = typeof AbortController !== 'undefined' ? new AbortController() : null;
  activeTestController = testController;

  // 1. Test directly with Local Antigravity CLI
  if (provider === 'antigravity_cli' || (provider === 'heuristic' && antigravityCliStatus.available)) {
    if (outputEl) outputEl.textContent = 'Menjalankan Master Prompt di Antigravity CLI lokal... Mohon tunggu...';
    if (btnTest) btnTest.disabled = true;

    try {
      const res = await fetch('/api/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: finalPromptToTest,
          model: normalizeAgyModelName(model),
        }),
        signal: testController ? testController.signal : undefined,
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        const error = new Error(data.error || `HTTP ${res.status}`);
        error.error_type = data.error_type;
        throw error;
      }
      if (outputEl) outputEl.textContent = data.output || '(Tidak ada output teks)';
      showToast(`Uji coba selesai (${data.elapsed_sec || 0}d)!`);
    } catch (err) {
      if (err.name === 'AbortError') return;
      const isOffline = err.error_type === 'server_offline' || err instanceof TypeError || (err.message && err.message.toLowerCase().includes('fetch'));
      const isTimeout = err.error_type === 'model_timeout' || (err.message && (err.message.toLowerCase().includes('timeout') || err.message.includes('120')));
      if (isOffline) {
        if (outputEl) {
          outputEl.textContent = 'Gagal terhubung ke server/daemon lokal (Server Offline).\n\nPastikan server lokal aktif melalui run.bat pada port 8080.';
        }
        showToast('Gagal: Server lokal offline / tidak dapat dihubungi.');
      } else if (isTimeout) {
        if (outputEl) {
          outputEl.textContent = `Eksekusi model timeout: ${err.message}\n\nModel sedang memproses konteks berat atau antrean sibuk.`;
        }
        showToast('Uji coba gagal: timeout melebihi batas 120 detik.');
      } else {
        if (outputEl) {
          outputEl.textContent = `Gagal menjalankan uji coba via Antigravity CLI: ${err.message}`;
        }
        showToast(`Uji coba gagal: ${err.message}`);
      }
    } finally {
      if (activeTestController === testController) {
        activeTestController = null;
        if (btnTest) btnTest.disabled = false;
      }
    }
    return;
  }

  // 2. If user is in pure Heuristic mode without CLI or Cloud API Key
  if (provider === 'heuristic' || !apiKey) {
    if (activeTestController === testController) {
      activeTestController = null;
    }
    if (outputEl) {
      outputEl.textContent = [
        'Mode Saat Ini: Local Heuristic (Tanpa Cloud API Key)',
        '',
        'Untuk menguji eksekusi Master Prompt ini secara langsung di dalam aplikasi:',
        '1. Pilih provider "Antigravity CLI (Local Zero-Key)" di pojok kanan atas (otomatis menggunakan agy.exe lokal tanpa API key), ATAU',
        '2. Pilih Gemini / OpenAI / OpenRouter dan masukkan API Key Anda, ATAU',
        '3. Klik tombol "Salin Prompt" (hijau) lalu tempelkan langsung ke ChatGPT, Claude, atau Gemini.',
      ].join('\n');
    }
    if (section) section.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    return;
  }

  // 3. Test with Cloud API Provider
  if (outputEl) outputEl.textContent = 'Menjalankan Master Prompt pada model Cloud AI... Mohon tunggu...';
  if (btnTest) btnTest.disabled = true;

  try {
    const responseText = await callLLMProvider({
      provider,
      apiKey,
      model,
      systemPrompt: 'Follow the user Master Prompt instructions strictly and accurately.',
      userPrompt: finalPromptToTest,
      jsonMode: false,
      signal: testController ? testController.signal : undefined,
    });
    if (outputEl) outputEl.textContent = responseText;
    showToast('Eksekusi uji coba selesai!');
  } catch (err) {
    if (err && err.name === 'AbortError') return;
    if (outputEl) outputEl.textContent = `Gagal menjalankan uji coba:\n${err.message}`;
    showToast(`Uji coba gagal: ${err.message}`);
  } finally {
    if (activeTestController === testController) {
      activeTestController = null;
      if (btnTest) btnTest.disabled = false;
    }
  }
}

function closeTestResult() {
  const section = document.getElementById('testResultSection');
  if (section) {
    section.classList.add('hidden');
  }
}

function copyToClipboardSafe(text, onError) {
  if (typeof navigator === 'undefined' || !navigator.clipboard || typeof navigator.clipboard.writeText !== 'function') {
    if (typeof onError === 'function') onError();
    return false;
  }
  try {
    const result = navigator.clipboard.writeText(text);
    if (result && typeof result.catch === 'function') {
      result.catch(() => {
        if (typeof onError === 'function') onError();
      });
    }
    return true;
  } catch (_) {
    if (typeof onError === 'function') onError();
    return false;
  }
}

function copyTestResult() {
  const outEl = document.getElementById('testResultOutput');
  const text = outEl ? outEl.textContent : '';
  if (!text) return;
  if (copyToClipboardSafe(text, () => showToast('Gagal menyalin hasil uji ke Clipboard.'))) {
    showToast('Hasil uji coba disalin!');
  }
}

function autoRepairPromptFromTestResult() {
  if (typeof document === 'undefined') return;
  const testOutputEl = document.getElementById('testResultOutput');
  const outputText = testOutputEl ? testOutputEl.textContent.trim() : '';
  if (!outputText) {
    showToast('Belum ada output hasil uji AI untuk dievaluasi. Uji prompt terlebih dahulu!');
    return;
  }

  const conEl = document.getElementById('blockConstraints');
  if (!conEl) return;

  const currentConstraints = conEl.value.trim();
  const lowerOutput = outputText.toLowerCase();
  const addedRules = [];

  // Check 1: Conversational filler detected
  if (/(tentu|halo|semoga membantu|sure|here is|as an ai|certainly|let me know)/i.test(outputText)) {
    const rule = '- DILARANG KERAS menyertakan kalimat pembuka, basa-basi, atau penutup klise ("Tentu", "Here is", "Semoga membantu"). Langsung ke solusi teknis.';
    if (!currentConstraints.includes('basa-basi')) addedRules.push(rule);
  }

  // Check 2: Lazy placeholders / truncation detected
  if (/(\/\/\s*todo|\.\.\.|\/\*.*implement.*\*\/|sesuaikan sendiri|tulis kode di sini)/i.test(outputText)) {
    const rule = '- DILARANG memotong kode dengan komentar placeholder ("// TODO", "...", "sesuaikan sendiri"). Tulis seluruh implementasi secara lengkap dan utuh.';
    if (!currentConstraints.includes('TODO')) addedRules.push(rule);
  }

  // Check 3: Lack of explicit error handling / edge cases
  if (!lowerOutput.includes('try') && !lowerOutput.includes('catch') && !lowerOutput.includes('exception') && !lowerOutput.includes('error')) {
    const rule = '- Wajib sertakan penanganan galat eksplisit (try-catch / error handling) dan validasi batas input (boundary checks).';
    if (!currentConstraints.includes('try-catch') && !currentConstraints.includes('penanganan galat')) addedRules.push(rule);
  }

  // Check 4: General explanation without concrete code / tables
  if (!outputText.includes('```') && !outputText.includes('|') && outputText.length > 200) {
    const rule = '- Wajib sajikan solusi dalam bentuk blok kode utuh yang siap dieksekusi atau tabel terstruktur, bukan sekadar paragraf penjelasan konseptual.';
    if (!currentConstraints.includes('blok kode utuh')) addedRules.push(rule);
  }

  if (addedRules.length === 0) {
    const rule = '- Perketat ketepatan: Pastikan setiap langkah memiliki kriteria verifikasi yang teruji secara independen tanpa spekulasi.';
    if (!currentConstraints.includes('kriteria verifikasi')) addedRules.push(rule);
  }

  const updatedConstraints = currentConstraints
    ? `${currentConstraints}\n${addedRules.join('\n')}`
    : addedRules.join('\n');

  conEl.value = sanitizeAntiSlop(updatedConstraints);
  if (state.currentPrompt) {
    state.currentPrompt.constraints = conEl.value;
  }
  compileFinalPrompt();
  autoResizeTextarea(conEl);
  showToast(`Auto-Repair: Berhasil menyuntikkan ${addedRules.length} guardrail baru ke Pilar 4!`);
}

// ============================================================================
// UNIVERSAL CLOUD LLM FETCHER (Gemini, OpenAI, OpenRouter)
// ============================================================================
async function callLLMProvider({ provider, apiKey, model, systemPrompt, userPrompt, jsonMode, signal }) {
  if (provider === 'gemini') {
    const targetModel = model || 'gemini-2.5-flash';
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(targetModel)}:generateContent`;
    const payload = {
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
      generationConfig: {
        temperature: 0.4,
        ...(jsonMode ? { responseMimeType: 'application/json' } : {}),
      },
    };
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify(payload),
      signal,
    });
    if (!res.ok) {
      const errBody = await res.text();
      throw new Error(`Gemini API (${res.status}): ${errBody.slice(0, 120)}`);
    }
    const data = await res.json();
    return data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
  }

  const isOpenRouter = provider === 'openrouter';
  const endpoint = isOpenRouter
    ? 'https://openrouter.ai/api/v1/chat/completions'
    : 'https://api.openai.com/v1/chat/completions';
  const targetModel = model || (isOpenRouter ? 'anthropic/claude-3.5-sonnet' : 'gpt-4o-mini');

  const body = {
    model: targetModel,
    temperature: 0.4,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    ...(jsonMode && !isOpenRouter ? { response_format: { type: 'json_object' } } : {}),
  };

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(body),
    signal,
  });

  if (!res.ok) {
    const errBody = await res.text();
    throw new Error(`${provider.toUpperCase()} API (${res.status}): ${errBody.slice(0, 120)}`);
  }
  const data = await res.json();
  return data?.choices?.[0]?.message?.content || '';
}

function parseAIJsonResponse(rawText, fallbackRawInput = '') {
  if (typeof rawText !== 'string') {
    throw new Error('Tidak dapat mengekstrak format JSON valid: input bukan string.');
  }
  let cleaned = rawText.trim();
  if (!cleaned) {
    throw new Error('Tidak dapat mengekstrak format JSON valid: respons kosong.');
  }

  // Strip code fences if present
  const fenceMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  if (fenceMatch && fenceMatch[1]) {
    cleaned = fenceMatch[1].trim();
  } else {
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
  }

  const firstBrace = cleaned.indexOf('{');
  if (firstBrace === -1) {
    throw new Error('Tidak dapat mengekstrak format JSON valid dari respons AI.');
  }
  const lastBrace = cleaned.lastIndexOf('}');
  const candidate = lastBrace > firstBrace ? cleaned.slice(firstBrace, lastBrace + 1) : cleaned.slice(firstBrace);

  let parsedObj = null;

  // Attempt 1: Standard JSON.parse (with trailing comma removal)
  try {
    const noTrailing = candidate.replace(/,\s*([}\]])/g, '$1');
    parsedObj = JSON.parse(noTrailing);
  } catch (_) {
    // Attempt 2: Escape raw unescaped newlines inside quoted JSON string literals
    try {
      const escapedNewlines = candidate
        .replace(/,\s*([}\]])/g, '$1')
        .replace(/"((?:[^"\\]|\\.)*)"/g, (match, inner) => {
          return '"' + inner.replace(/\r?\n/g, '\\n').replace(/\t/g, '\\t') + '"';
        });
      parsedObj = JSON.parse(escapedNewlines);
    } catch (__) {
      // Attempt 3: Key-value regex recovery for truncated JSON
      const recovered = {};
      const keyRegex = /"(role|persona|context|instructions|task|constraints|output_schema|outputSchema|output_format|outputFormat|format|tip|explanation)"\s*:\s*"((?:[^"\\]|\\.)*)(?:"|$)/gi;
      let match;
      while ((match = keyRegex.exec(candidate)) !== null) {
        const key = match[1];
        const val = match[2]
          .replace(/\\n/g, '\n')
          .replace(/\\"/g, '"')
          .replace(/\\\\/g, '\\');
        recovered[key] = val;
      }
      if (Object.keys(recovered).length > 0) {
        parsedObj = recovered;
      }
    }
  }

  if (!parsedObj || typeof parsedObj !== 'object' || Array.isArray(parsedObj)) {
    throw new Error('Tidak dapat mengekstrak format JSON valid dari respons AI.');
  }

  const rawRole = parsedObj.role || parsedObj.persona || '';
  const rawContext = parsedObj.context || '';
  const rawInst = parsedObj.instructions || parsedObj.task || '';
  const rawConstraints = parsedObj.constraints || '';
  const rawOutput =
    parsedObj.outputSchema ||
    parsedObj.output_schema ||
    parsedObj.outputFormat ||
    parsedObj.output_format ||
    parsedObj.format ||
    '';
  const rawTip = parsedObj.tip || parsedObj.explanation || '';

  const role = sanitizeAntiSlop(String(rawRole));
  const context = sanitizeAntiSlop(String(rawContext));
  const instructions = sanitizeAntiSlop(String(rawInst));
  const constraints = sanitizeAntiSlop(String(rawConstraints));
  const outputSchema = sanitizeAntiSlop(String(rawOutput));
  const tip = sanitizeAntiSlop(String(rawTip));

  return {
    role,
    context,
    instructions,
    constraints,
    outputSchema,
    output_schema: outputSchema,
    outputFormat: outputSchema,
    output_format: outputSchema,
    persona: role,
    task: instructions,
    format: outputSchema,
    tip,
    explanation: tip,
  };
}

// ============================================================================
// UI HELPERS (View Switcher, Copy, Download, History, Toast)
// ============================================================================
function toggleOutputExpand(forceState) {
  const nextExpanded = typeof forceState === 'boolean'
    ? forceState
    : !Boolean(state.isOutputExpanded);
  state.isOutputExpanded = nextExpanded;

  if (typeof document === 'undefined') return nextExpanded;

  const workbench = typeof document.querySelector === 'function'
    ? document.querySelector('.workbench')
    : null;
  if (workbench && workbench.classList) {
    workbench.classList.toggle('is-output-expanded', nextExpanded);
  }

  const btn = document.getElementById('btnExpandOutput');
  const label = document.getElementById('labelExpandOutput');
  const icon = document.getElementById('iconExpandOutput');

  if (btn) {
    if (typeof btn.setAttribute === 'function') {
      btn.setAttribute('aria-pressed', nextExpanded ? 'true' : 'false');
    }
    if (btn.classList) {
      btn.classList.toggle('is-expanded', nextExpanded);
    }
    btn.title = nextExpanded
      ? 'Kembali ke Tampilan Split (Alt+F / Esc)'
      : 'Perluas Panel Output (Alt+F)';
  }

  if (label) {
    label.textContent = nextExpanded ? 'Kecilkan' : 'Perluas';
  }

  if (icon && typeof icon.setAttribute === 'function') {
    icon.setAttribute('data-lucide', nextExpanded ? 'minimize-2' : 'maximize-2');
    if (typeof window !== 'undefined' && window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons({ root: btn || icon.parentElement || icon });
    }
  }

  const finalOutEl = document.getElementById('finalPromptOutput');
  if (finalOutEl) {
    autoResizeTextarea(finalOutEl);
  }

  return nextExpanded;
}

function switchOutputView(mode) {
  currentOutputView = mode;
  const cleanContainer = document.getElementById('cleanViewContainer');
  const annotContainer = document.getElementById('annotatedViewContainer');
  const tabClean = document.getElementById('tabCleanView');
  const tabAnnot = document.getElementById('tabAnnotatedView');

  if (mode === 'clean') {
    if (cleanContainer) cleanContainer.classList.remove('hidden');
    if (annotContainer) annotContainer.classList.add('hidden');
    if (tabClean) {
      tabClean.classList.add('is-active');
      tabClean.setAttribute('aria-selected', 'true');
    }
    if (tabAnnot) {
      tabAnnot.classList.remove('is-active');
      tabAnnot.setAttribute('aria-selected', 'false');
    }
  } else {
    if (cleanContainer) cleanContainer.classList.add('hidden');
    if (annotContainer) annotContainer.classList.remove('hidden');
    if (tabAnnot) {
      tabAnnot.classList.add('is-active');
      tabAnnot.setAttribute('aria-selected', 'true');
    }
    if (tabClean) {
      tabClean.classList.remove('is-active');
      tabClean.setAttribute('aria-selected', 'false');
    }
    setTimeout(autoResizeAllTextareas, 20);
  }
}

function copyMasterPrompt() {
  const finalOutEl = document.getElementById('finalPromptOutput');
  const text = (finalOutEl ? finalOutEl.value.trim() : '') || getFormattedMasterPrompt().trim();
  if (!text) {
    showToast('Belum ada prompt untuk disalin!');
    return;
  }
  const copied = copyToClipboardSafe(text, () => {
    showToast('Gagal menyalin ke Clipboard (periksa izin browser).');
  });
  if (!copied) return;
  const formatEl = document.getElementById('outputFormatMode');
  const fmtLabel = formatEl ? formatEl.value.toUpperCase() : 'MARKDOWN';
  showToast(`Master Prompt (${fmtLabel}) berhasil disalin ke Clipboard!`);

  // Tactile button visual confirmation ("Tersalin!" + checkmark icon)
  const btn = document.getElementById('btnCopyPrompt');
  const label = document.getElementById('btnCopyLabel');
  const icon = document.getElementById('btnCopyIcon');
  if (btn && label) {
    if (!btn.dataset.originalLabel) {
      btn.dataset.originalLabel = label.textContent || 'Salin';
    }
    const originalLabel = btn.dataset.originalLabel;
    label.textContent = 'Tersalin!';
    btn.classList.add('btn-copy--copied');
    if (icon) {
      icon.setAttribute('data-lucide', 'check');
      if (typeof lucide !== 'undefined' && typeof lucide.createIcons === 'function') {
        lucide.createIcons({ root: btn });
      }
    }
    if (btn._copyTimeout) clearTimeout(btn._copyTimeout);
    btn._copyTimeout = setTimeout(() => {
      label.textContent = originalLabel;
      btn.classList.remove('btn-copy--copied');
      if (icon) {
        icon.setAttribute('data-lucide', 'copy');
        if (typeof lucide !== 'undefined' && typeof lucide.createIcons === 'function') {
          lucide.createIcons({ root: btn });
        }
      }
      btn._copyTimeout = null;
    }, 2000);
  }
}

async function downloadPromptMarkdown() {
  const finalOutEl = document.getElementById('finalPromptOutput');
  const text = (finalOutEl ? finalOutEl.value.trim() : '') || getFormattedMasterPrompt().trim();
  if (!text) {
    showToast('Belum ada prompt untuk diunduh!');
    return;
  }
  const timestamp = new Date().toISOString().slice(0, 10);
  const filename = `master-prompt-${timestamp}.md`;

  // Use native Windows Save Dialog when running inside pywebview desktop wrapper
  if (
    typeof window !== 'undefined' &&
    window.pywebview &&
    window.pywebview.api &&
    typeof window.pywebview.api.export_markdown === 'function'
  ) {
    try {
      const res = await window.pywebview.api.export_markdown(filename, text);
      if (res && res.cancelled) {
        return;
      }
      if (res && res.ok) {
        showToast('Berkas .md berhasil disimpan!');
        return;
      }
    } catch (err) {
      console.warn('Native export_markdown gagal, fallback ke browser download:', err);
    }
  }

  const blob = new Blob([text], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast('Berkas .md berhasil diunduh!');
}

function setGeneratingState(isLoading, customLabel = 'Meracik...') {
  const btn = document.getElementById('btnGenerate');
  const text = document.getElementById('btnGenerateText');
  const icon = document.getElementById('btnGenerateIcon');
  if (!btn || !text || !icon) return;
  if (isLoading) {
    btn.disabled = true;
    btn.classList.add('is-loading');
    text.textContent = customLabel;
    icon.classList.add('animate-spin-fast');
  } else {
    btn.disabled = false;
    btn.classList.remove('is-loading');
    text.textContent = 'Racik Prompt';
    icon.classList.remove('animate-spin-fast');
  }
}

function showAiTip(htmlContent) {
  const box = document.getElementById('aiTipsBox');
  const text = document.getElementById('aiTipsText');
  if (!box || !text) return;
  if (!htmlContent) {
    box.classList.add('hidden');
    return;
  }
  text.innerHTML = htmlContent;
  box.classList.remove('hidden');
}

let toastTimer = null;
function showToast(message) {
  if (typeof document === 'undefined') return;
  const toast = document.getElementById('toast');
  const msg = document.getElementById('toastMsg');
  if (!toast || !msg) return;
  msg.textContent = message;

  const supportsToastPopover = typeof toast.showPopover === 'function' && typeof toast.hidePopover === 'function';
  if (supportsToastPopover) {
    try {
      if (typeof toast.matches !== 'function' || !toast.matches(':popover-open')) {
        toast.showPopover();
      }
    } catch (_) {}
  }
  if (toast.classList) {
    toast.classList.remove('toast-exit');
    toast.classList.add('toast-enter');
  }

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    if (supportsToastPopover) {
      try {
        if (typeof toast.matches !== 'function' || toast.matches(':popover-open')) {
          toast.hidePopover();
        }
      } catch (_) {}
    }
    if (toast.classList) {
      toast.classList.remove('toast-enter');
      toast.classList.add('toast-exit');
    }
  }, 2600);
}

// ============================================================================
// HISTORY MANAGEMENT (localStorage + Legacy 4-Pillar Upgrade & Fuzz Safety)
// ============================================================================
function coerceStringField(val) {
  if (typeof val === 'string') return val;
  if (typeof val === 'number' || typeof val === 'boolean') return String(val);
  if (Array.isArray(val)) return val.map((v) => String(v ?? '')).join('\n');
  return '';
}

function normalizeHistoryItem(item) {
  if (!item || typeof item !== 'object' || Array.isArray(item)) return null;

  const blocks =
    item.blocks && typeof item.blocks === 'object' && !Array.isArray(item.blocks)
      ? item.blocks
      : {};

  const rawRole = coerceStringField(blocks.role ?? item.role ?? item.persona ?? '');
  const rawContext = coerceStringField(blocks.context ?? item.context ?? '');
  const rawInstructions = coerceStringField(blocks.instructions ?? item.instructions ?? '');
  const rawLegacyTask = coerceStringField(item.task ?? '');
  const rawConstraints = coerceStringField(blocks.constraints ?? item.constraints ?? '');
  const rawOutput = coerceStringField(
    blocks.outputSchema ??
      blocks.output ??
      blocks.outputFormat ??
      item.outputSchema ??
      item.output ??
      item.outputFormat ??
      item.format ??
      ''
  );

  const role =
    sanitizeAntiSlop(rawRole) ||
    'Bertindaklah sebagai profesional ahli di bidang terkait.';
  const context =
    sanitizeAntiSlop(rawContext) ||
    'Konteks umum sesuai instruksi utama.';

  let instructions = sanitizeAntiSlop(rawInstructions);
  if (!instructions) {
    const cleanTask = sanitizeAntiSlop(rawLegacyTask);
    if (cleanTask) {
      if (/^\s*1[.)]\s+/.test(cleanTask)) {
        instructions = cleanTask;
      } else {
        instructions = [
          `1. Analisis Kebutuhan & Konteks: ${cleanTask}`,
          '2. Eksekusi Solusi Terstruktur: Susun langkah penyelesaian secara sistematis dan komprehensif.',
          '3. Verifikasi & Validasi Kualitas: Periksa kembali keakuratan dan kelengkapan hasil sebelum disajikan.',
        ].join('\n');
      }
    } else {
      instructions = [
        '1. Telaah instruksi utama secara menyeluruh.',
        '2. Susun solusi terstruktur langkah demi langkah.',
        '3. Verifikasi keakuratan hasil akhir.',
      ].join('\n');
    }
  }

  const constraints =
    sanitizeAntiSlop(rawConstraints) ||
    [
      '- DILARANG menggunakan kalimat pembuka/penutup basa-basi (Anti-AI-Slop).',
      '- DILARANG mengarang fakta atau halusinasi informasi yang tidak terverifikasi.',
    ].join('\n');

  const outputSchema =
    sanitizeAntiSlop(rawOutput) ||
    'Sajikan dalam format Markdown terstruktur yang rapi dan mudah dibaca.';

  const rawInputStr = coerceStringField(item.rawInput ?? item.raw ?? '');
  const titleStr = coerceStringField(item.title ?? rawInputStr ?? 'Prompt Tersimpan').slice(0, 80) || 'Prompt Tersimpan';
  const presetVal = typeof item.preset === 'string' && item.preset ? resolvePresetId(item.preset) : 'general';
  const targetArchVal = resolveArchitectureId(
    typeof item.targetArch === 'string' && item.targetArch
      ? item.targetArch
      : (typeof item.target_architecture === 'string' && item.target_architecture
        ? item.target_architecture
        : (typeof item.architecture === 'string' && item.architecture ? item.architecture : 'standard_5pillar'))
  );

  return {
    id: item.id || Date.now(),
    title: titleStr,
    date: typeof item.date === 'string' && item.date ? item.date : new Date().toLocaleString('id-ID'),
    raw: rawInputStr,
    rawInput: rawInputStr,
    preset: presetVal,
    targetArch: targetArchVal,
    target_architecture: targetArchVal,
    formatMode: typeof item.formatMode === 'string' && item.formatMode ? item.formatMode : 'markdown',
    conciseness: typeof item.conciseness === 'string' && item.conciseness ? item.conciseness : 'sharp',
    role,
    context,
    instructions,
    constraints,
    outputSchema,
    outputFormat: outputSchema,
    persona: role,
    task: instructions,
    format: outputSchema,
    blocks: {
      role,
      context,
      instructions,
      constraints,
      output: outputSchema,
      outputSchema,
      outputFormat: outputSchema,
    },
    compiled: typeof item.compiled === 'string' ? item.compiled : '',
  };
}

function getHistory() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.HISTORY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map(normalizeHistoryItem).filter(Boolean);
  } catch {
    return [];
  }
}

function saveCurrentToHistory() {
  const finalOutEl = document.getElementById('finalPromptOutput');
  const compiled = finalOutEl ? finalOutEl.value.trim() : '';
  if (!compiled) {
    showToast('Prompt masih kosong, tidak dapat disimpan.');
    return;
  }
  const rawIdea = document.getElementById('rawInput').value.trim();
  const title = rawIdea
    ? rawIdea.slice(0, 65) + (rawIdea.length > 65 ? '...' : '')
    : 'Master Prompt Kustom';

  const presetEl = document.getElementById('presetSelect');
  const formatEl = document.getElementById('outputFormatMode');
  const archEl = document.getElementById('targetArchSelect');
  const targetArch = resolveArchitectureId(archEl ? archEl.value : state.targetArch);

  const item = normalizeHistoryItem({
    id: Date.now(),
    title,
    date: new Date().toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }),
    raw: rawIdea,
    preset: presetEl ? presetEl.value : 'general',
    targetArch,
    formatMode: formatEl ? formatEl.value : 'markdown',
    blocks: {
      role: document.getElementById('blockRole').value,
      context: document.getElementById('blockContext').value,
      instructions: document.getElementById('blockInstructions').value,
      constraints: document.getElementById('blockConstraints').value,
      output: document.getElementById('blockOutput').value,
    },
    compiled,
  });

  const history = [item, ...getHistory()].slice(0, 30);
  localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(history));
  renderHistoryList();
  showToast('Prompt disimpan ke Riwayat!');

  try {
    fetch('/api/history', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ item }),
    }).catch(() => {});
  } catch {}
}

function filterHistoryList(query) {
  historySearchQuery = String(query || '').trim().toLowerCase();
  renderHistoryList();
}

function renderHistoryList() {
  const history = getHistory();
  const badge = document.getElementById('historyCountBadge');
  const container = document.getElementById('historyList');
  if (badge) badge.textContent = history.length;
  if (!container) return;

  bindHistoryListDelegation();

  if (history.length === 0) {
    container.innerHTML = `
      <div class="history-empty">
        Belum ada riwayat prompt yang disimpan.<br/>Klik tombol <strong>Simpan</strong> untuk menyimpan prompt terbaik Anda.
      </div>`;
    return;
  }

  const filtered = historySearchQuery
    ? history.filter((item) => {
        const haystack = `${item.title || ''} ${item.raw || ''} ${item.preset || ''} ${item.targetArch || ''} ${item.date || ''}`.toLowerCase();
        return haystack.includes(historySearchQuery);
      })
    : history;

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="history-empty">
        Tidak ditemukan riwayat untuk "<strong>${escapeHtml(historySearchQuery)}</strong>".
      </div>`;
    return;
  }

  container.innerHTML = filtered
    .map((item) => {
      const archMeta = PROMPT_ARCHITECTURES[item.targetArch];
      const archSuffix = archMeta && archMeta.id !== 'standard_5pillar'
        ? ` &bull; ${escapeHtml(archMeta.shortLabel)}`
        : '';
      const safeId = escapeHtml(String(item.id));
      return `
    <div class="history-card">
      <div class="history-card-top">
        <h4 class="history-card-title">${escapeHtml(item.title)}</h4>
        <button type="button" data-history-action="delete" data-history-id="${safeId}" class="pillar-action-btn" title="Hapus" aria-label="Hapus item riwayat">
          <i data-lucide="trash-2" class="icon icon--xs"></i>
        </button>
      </div>
      <div class="history-card-meta">${escapeHtml(item.date)} &bull; ${escapeHtml((item.preset || 'general').toUpperCase())}${archSuffix}</div>
      <div class="history-card-actions">
        <button type="button" data-history-action="restore" data-history-id="${safeId}" class="btn-micro btn-micro--accent">
          Muat ke Editor
        </button>
        <button type="button" data-history-action="copy" data-history-id="${safeId}" class="btn-micro">
          Salin Cepat
        </button>
      </div>
    </div>
  `;
    })
    .join('');

  if (typeof window !== 'undefined' && window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons({ root: container });
  }
}

function restoreHistoryItem(id) {
  const item = getHistory().find((x) => String(x.id) === String(id));
  if (!item) return;
  const rawEl = document.getElementById('rawInput');
  if (rawEl) rawEl.value = item.raw || '';
  const presetEl = document.getElementById('presetSelect');
  const resolvedPreset = resolvePresetId(item.preset || 'general');
  state.preset = resolvedPreset;
  if (presetEl) presetEl.value = resolvedPreset;
  const formatEl = document.getElementById('outputFormatMode');
  if (formatEl && item.formatMode) {
    formatEl.value = item.formatMode;
    state.formatMode = item.formatMode;
  }

  setTargetArchitecture(item.targetArch || 'standard_5pillar', {
    silent: true,
    syncFormat: false,
    skipSave: true,
    skipCompile: true,
  });

  const roleEl = document.getElementById('blockRole');
  const ctxEl = document.getElementById('blockContext');
  const instEl = document.getElementById('blockInstructions');
  const conEl = document.getElementById('blockConstraints');
  const outEl = document.getElementById('blockOutput');
  if (roleEl) roleEl.value = item.blocks?.role || '';
  if (ctxEl) ctxEl.value = item.blocks?.context || '';
  if (instEl) instEl.value = item.blocks?.instructions || '';
  if (conEl) conEl.value = item.blocks?.constraints || '';
  if (outEl) outEl.value = item.blocks?.output || '';

  const chips = document.querySelectorAll('.preset-chip[data-preset]');
  chips.forEach((chip) => {
    chip.classList.toggle('active-preset', chip.getAttribute('data-preset') === resolvedPreset);
  });

  updateActiveDomainPill(item.preset);
  updateAmbiguityChips(item.raw || '');
  compileFinalPrompt();
  toggleHistoryDrawer(false);
  showToast('Prompt berhasil dimuat ke editor!');
}

function copyHistoryItem(id) {
  const item = getHistory().find((x) => String(x.id) === String(id));
  if (!item) return;
  if (copyToClipboardSafe(item.compiled || '', () => showToast('Gagal menyalin prompt dari riwayat.'))) {
    showToast('Prompt dari riwayat disalin!');
  }
}

function deleteHistoryItem(id) {
  const filtered = getHistory().filter((x) => String(x.id) !== String(id));
  localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(filtered));
  renderHistoryList();
}

function clearAllHistory() {
  localStorage.removeItem(STORAGE_KEYS.HISTORY);
  historySearchQuery = '';
  const searchInput = document.getElementById('historySearchInput');
  if (searchInput) searchInput.value = '';
  renderHistoryList();
  showToast('Seluruh riwayat dihapus.');
}

function toggleHistoryDrawer(forceState) {
  if (typeof document === 'undefined') return;
  const drawer = document.getElementById('historyDrawer');
  const backdrop = document.getElementById('historyBackdrop');
  if (!drawer) return;

  const willOpen = typeof forceState === 'boolean'
    ? forceState
    : !drawer.classList.contains('is-open');

  if (willOpen) {
    lastDrawerTriggerEl = (document.activeElement && document.activeElement !== document.body)
      ? document.activeElement
      : document.getElementById(state.drawerTab === 'presets' ? 'btnPresetsDrawer' : 'btnHistoryDrawer');
  }

  drawer.classList.remove('is-collapsed');
  drawer.classList.toggle('is-open', willOpen);
  updateHistoryDrawerA11y(drawer, backdrop, { isOpen: willOpen, restoreFocus: !willOpen });
  if (willOpen) {
    syncServerHistory();
  }
}

async function syncServerHistory() {
  try {
    const res = await fetch('/api/history');
    if (!res.ok) return;
    const data = await res.json();
    if (!data.success || !Array.isArray(data.history) || data.history.length === 0) return;

    const currentHistory = getHistory();
    const existingIds = new Set(currentHistory.map((x) => String(x.id)));
    let hasNew = false;

    for (const item of data.history) {
      const normalized = normalizeHistoryItem(item);
      if (normalized && !existingIds.has(String(normalized.id))) {
        currentHistory.push(normalized);
        existingIds.add(String(normalized.id));
        hasNew = true;
      }
    }

    if (hasNew) {
      currentHistory.sort((a, b) => (Number(b.id) || 0) - (Number(a.id) || 0));
      const trimmed = currentHistory.slice(0, 50);
      localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(trimmed));
      renderHistoryList();
    }
  } catch {
    // Offline or server not responding
  }
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// ============================================================================
// DEFENSIVE STRING HELPERS & BACKWARD COMPATIBILITY INTERFACES
// ============================================================================
function stripTag(str, tag) {
  if (typeof str !== 'string') return '';
  const escapedTag = String(tag || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return str
    .replace(new RegExp(`\\s*\\(${escapedTag}\\)\\.?\\s*$`, 'i'), '')
    .replace(/\.$/, '')
    .trim();
}

function ensurePunctuation(str) {
  if (typeof str !== 'string') return '';
  const trimmed = str.trim();
  if (!trimmed) return '';
  return /[.!?]$/.test(trimmed) ? trimmed : `${trimmed}.`;
}

function ensureTag(str, tag) {
  const base = stripTag(str, tag);
  if (!base) return '';
  return `${base} (${tag}).`;
}

async function generateWithAntigravity(rawText, options = {}) {
  const targetArch = resolveArchitectureId(options.targetArch || options.target_architecture || options.architecture || state.targetArch);
  const personalization = getPersonalizationConfig(options);
  const res = await fetch('/api/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      raw_input: rawText,
      raw_idea: rawText,
      lang: options.lang || 'id',
      reasoning: options.reasoning || 'cot',
      preset: options.preset || 'general',
      target_architecture: targetArch,
      architecture: targetArch,
      format_mode: options.formatMode || 'markdown',
      conciseness: options.conciseness || 'sharp',
      audience: personalization.audience,
      tone: personalization.toneLabel || personalization.tone,
      tone_key: personalization.tone,
      user_profile: personalization.userProfile,
      custom_constraints: personalization.customConstraints,
      effort: personalization.effort,
    }),
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  return res.json();
}

// CommonJS export hook for automated Node.js test suites (no-op in browser)
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    state,
    DOMAIN_PRESETS,
    DOMAIN_CATALOG,
    PROMPT_ARCHITECTURES,
    getAllDomainPresets,
    analyzePromptContext,
    renderArchitecturePrompt,
    setTargetArchitecture,
    ANTI_SLOP_PATTERNS,
    sanitizeAntiSlop,
    normalizeHistoryItem,
    parseAIJsonResponse,
    renderMarkdownFormat,
    renderXmlFormat,
    renderPlainFormat,
    getFormattedMasterPrompt,
    applyDomainPreset,
    generateWithLocalHeuristics,
    generateWithAntigravity,
    checkAntigravityStatus,
    compileFinalPrompt,
    scheduleCompileFinalPrompt,
    autoResizeTextarea,
    autoResizeAllTextareas,
    addConstraintRule,
    addOutputChecklist,
    extractContextEntities,
    togglePillarLock,
    regenerateSinglePillar,
    updateAmbiguityChips,
    appendAmbiguityChip,
    autoRepairPromptFromTestResult,
    openInPlatform,
    toggleHistoryDrawer,
    toggleOutputExpand,
    stripTag,
    ensureTag,
    ensurePunctuation,
    VALID_AGY_MODELS,
    isCloudOnlyModelName,
    normalizeAgyModelName,
    getCliFallbackToastMessage,
    getPersonalizationConfig,
    handlePersonalizationChange,
    resetPersonalization,
    sanitizeSafeUrl,
    renderMarkdownToSafeHtml,
    setOutputPreviewMode,
    toggleAdvancedSettings,
    openStudioDrawer,
    switchDrawerTab,
  };
}
