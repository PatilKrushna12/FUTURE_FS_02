/* MobileStore CRM — Shared Vanilla JS Utilities, Shell, Auth Guard & Theme */
(function () {
  const ICONS = {
    dashboard:
      '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></svg>',
    leads:
      '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    customers:
      '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M15 8h2"/><path d="M15 12h2"/><path d="M7 16h10"/></svg>',
    products:
      '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18h2"/></svg>',
    reports:
      '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/></svg>',
    settings:
      '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
    enquiry:
      '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
    menu:
      '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 6h18M3 12h18M3 18h18"/></svg>',
    sun:
      '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>',
    moon:
      '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
    logout:
      '<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>',
    search:
      '<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    eye:
      '<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z"/><circle cx="12" cy="12" r="3"/></svg>',
    eyeOff:
      '<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>',
  };

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatCurrency(value) {
    const num = Number(value) || 0;
    return '₹' + num.toLocaleString('en-IN', { maximumFractionDigits: 0 });
  }

  function formatDate(dateVal) {
    if (!dateVal) return '—';
    const d = new Date(dateVal);
    if (Number.isNaN(d.getTime())) return '—';
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  function toDateInputValue(dateVal) {
    if (!dateVal) return '';
    const d = new Date(dateVal);
    if (Number.isNaN(d.getTime())) return '';
    return d.toISOString().split('T')[0];
  }

  function getTheme() {
    return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }

  function renderThemeToggleContent(theme) {
    const isDark = theme === 'dark';
    const icon = isDark ? '☀️' : '🌙';
    const label = isDark ? 'Light Mode' : 'Dark Mode';
    return `<span class="theme-toggle-icon" aria-hidden="true">${icon}</span><span class="theme-toggle-label">${label}</span>`;
  }

  function updateThemeButtons(theme, animate = false) {
    const isDark = theme === 'dark';
    document.querySelectorAll('.theme-toggle-btn, #themeToggleBtn').forEach((btn) => {
      btn.innerHTML = renderThemeToggleContent(theme);
      btn.setAttribute('aria-label', isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode');
      btn.setAttribute('aria-pressed', isDark ? 'true' : 'false');
      if (animate) {
        const iconEl = btn.querySelector('.theme-toggle-icon');
        if (iconEl) iconEl.classList.add('theme-icon-animate');
      }
    });
  }

  function bindThemeToggles() {
    document.querySelectorAll('.theme-toggle-btn, #themeToggleBtn').forEach((btn) => {
      if (btn.dataset.themeBound === '1') return;
      btn.dataset.themeBound = '1';
      btn.addEventListener('click', toggleTheme);
    });
    updateThemeButtons(getTheme(), false);
  }

  function setTheme(theme, { persist = true, animate = true } = {}) {
    const next = theme === 'dark' ? 'dark' : 'light';
    if (next === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
    if (persist) {
      try {
        localStorage.setItem('ms_crm_theme', next);
      } catch (_e) {}
    }
    updateThemeButtons(next, animate);
    window.dispatchEvent(new CustomEvent('crm-theme-change', { detail: { theme: next } }));
  }

  function toggleTheme() {
    setTheme(getTheme() === 'dark' ? 'light' : 'dark', { persist: true, animate: true });
  }

  // Apply saved theme immediately and sync any existing toggle buttons on non-shell pages
  try {
    const saved = localStorage.getItem('ms_crm_theme');
    if (saved === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    }
  } catch (_e) {}

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindThemeToggles);
  } else {
    bindThemeToggles();
  }

  window.addEventListener('storage', (e) => {
    if (e.key === 'ms_crm_theme') {
      setTheme(e.newValue === 'dark' ? 'dark' : 'light', { persist: false, animate: true });
    }
  });

  function showToast(message, type = 'info') {
    let container = document.getElementById('toastContainer');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toastContainer';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }
    const toast = document.createElement('div');
    toast.className = `toast ${type === 'success' ? 'toast-success' : type === 'error' ? 'toast-error' : ''}`;
    toast.setAttribute('role', type === 'error' ? 'alert' : 'status');
    toast.innerHTML = `<span>${esc(message)}</span><button type="button" class="toast-close" aria-label="Dismiss">&times;</button>`;
    const remove = () => toast.remove();
    toast.querySelector('.toast-close').addEventListener('click', remove);
    container.appendChild(toast);
    setTimeout(remove, 4200);
  }

  function openModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add('open');
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove('open');
  }

  function confirmDialog({ title = 'Confirm Action', message, confirmText = 'Delete', danger = true }) {
    return new Promise((resolve) => {
      const existing = document.getElementById('crmConfirmModal');
      if (existing) existing.remove();

      const backdrop = document.createElement('div');
      backdrop.id = 'crmConfirmModal';
      backdrop.className = 'modal-backdrop open';
      backdrop.setAttribute('role', 'dialog');
      backdrop.setAttribute('aria-modal', 'true');
      backdrop.innerHTML = `
        <div class="modal-dialog modal-sm">
          <div class="modal-header">
            <h2>${esc(title)}</h2>
            <button type="button" class="btn btn-ghost btn-icon" data-cancel aria-label="Close">&times;</button>
          </div>
          <div class="modal-body">
            <p style="font-size: 0.92rem; color: var(--text-secondary);">${esc(message)}</p>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary btn-sm" data-cancel>Cancel</button>
            <button type="button" class="btn ${danger ? 'btn-danger' : 'btn-primary'} btn-sm" data-confirm>${esc(confirmText)}</button>
          </div>
        </div>
      `;
      document.body.appendChild(backdrop);

      const finish = (val) => {
        backdrop.remove();
        resolve(val);
      };
      backdrop.querySelectorAll('[data-cancel]').forEach((b) => b.addEventListener('click', () => finish(false)));
      backdrop.querySelector('[data-confirm]').addEventListener('click', () => finish(true));
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) finish(false);
      });
    });
  }

  async function apiFetch(url, options = {}) {
    const headers = Object.assign(
      {
        'X-Requested-With': 'MobileStoreCRM',
      },
      options.headers || {}
    );
    if (options.body && typeof options.body === 'object' && !(options.body instanceof FormData)) {
      headers['Content-Type'] = 'application/json';
      options.body = JSON.stringify(options.body);
    }

    const res = await fetch(url, {
      ...options,
      headers,
      credentials: 'include',
    });

    if (res.status === 401 && !url.startsWith('/api/auth/login') && !url.startsWith('/api/auth/setup')) {
      if (document.body.dataset.page) {
        window.location.href = '/login';
      }
      throw new Error('Authentication required.');
    }

    const contentType = res.headers.get('content-type') || '';
    const data = contentType.includes('application/json') ? await res.json() : await res.text();
    if (!res.ok) {
      throw new Error(data?.error || 'Request failed. Please try again.');
    }
    return data;
  }

  async function downloadCsv(url, filename) {
    try {
      const res = await fetch(url, {
        credentials: 'include',
        headers: { 'X-Requested-With': 'MobileStoreCRM' },
      });
      if (!res.ok) throw new Error('Unable to export CSV right now.');
      const blob = await res.blob();
      const objUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = objUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(objUrl);
      showToast('CSV export downloaded.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  function animateNumber(el, target, { suffix = '', prefix = '' } = {}) {
    if (!el) return;
    const end = Number(target) || 0;
    const isFloat = !Number.isInteger(end);
    const startTime = performance.now();
    const duration = 500;
    function frame(now) {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = end * eased;
      el.textContent = `${prefix}${isFloat ? current.toFixed(1) : Math.round(current).toLocaleString('en-IN')}${suffix}`;
      if (progress < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  async function logoutAndRedirect() {
    try {
      await apiFetch('/api/auth/logout', { method: 'POST' });
    } catch (_e) {}
    window.location.href = '/login';
  }

  function mountShell(admin) {
    const activePage = document.body.dataset.page || 'dashboard';
    const pageTitle = document.body.dataset.title || 'Dashboard';

    const navItems = [
      { id: 'dashboard', href: '/dashboard', label: 'Dashboard', icon: ICONS.dashboard },
      { id: 'leads', href: '/leads', label: 'Leads', icon: ICONS.leads },
      { id: 'customers', href: '/customers', label: 'Customers', icon: ICONS.customers },
      { id: 'products', href: '/products', label: 'Products', icon: ICONS.products },
      { id: 'reports', href: '/reports', label: 'Reports', icon: ICONS.reports },
      { id: 'settings', href: '/settings', label: 'Settings', icon: ICONS.settings },
    ];

    const sidebarMount = document.getElementById('sidebarMount');
    if (sidebarMount) {
      sidebarMount.innerHTML = `
        <div id="sidebarBackdrop" class="sidebar-backdrop"></div>
        <aside id="crmSidebar" class="crm-sidebar" aria-label="CRM Navigation">
          <div class="sidebar-brand">
            <a href="/dashboard" class="sidebar-brand-link">MobileStore CRM</a>
          </div>
          <nav class="sidebar-nav">
            ${navItems
              .map(
                (item) => `
              <a href="${item.href}" class="sidebar-nav-link ${activePage === item.id ? 'active' : ''}">
                ${item.icon}
                <span>${esc(item.label)}</span>
              </a>`
              )
              .join('')}
            <div class="sidebar-divider"></div>
            <a href="/enquiry" class="sidebar-nav-link">
              ${ICONS.enquiry}
              <span>Public Enquiry</span>
            </a>
          </nav>
          <div class="sidebar-footer">
            <div class="sidebar-user">
              <img
                src="/src/assets/images/avatar_admin_owner_1797767310633.jpg"
                alt="${esc(admin.name)}"
                class="sidebar-avatar"
                referrerpolicy="no-referrer"
              />
              <div class="sidebar-user-meta">
                <div class="sidebar-user-name" id="sidebarUserName">${esc(admin.name)}</div>
                <div class="sidebar-user-role">${esc(admin.storeName || 'MobileStore Showroom')}</div>
              </div>
            </div>
            <button type="button" id="sidebarLogoutBtn" class="btn btn-secondary btn-sm" style="width: 100%; background: rgba(255,255,255,0.06); color: #f8fafc; border-color: rgba(255,255,255,0.12);">
              ${ICONS.logout}
              <span>Sign Out</span>
            </button>
          </div>
        </aside>
      `;
    }

    const topbarMount = document.getElementById('topbarMount');
    if (topbarMount) {
      const currentTheme = getTheme();
      topbarMount.innerHTML = `
        <header class="crm-topbar">
          <div class="topbar-left">
            <button type="button" id="mobileMenuBtn" class="btn btn-ghost btn-icon mobile-menu-btn" aria-label="Open menu">
              ${ICONS.menu}
            </button>
            <div class="breadcrumb">
              <span>MobileStore</span>
              <span aria-hidden="true">/</span>
              <strong>${esc(pageTitle)}</strong>
            </div>
          </div>
          <div class="topbar-right">
            <button
              type="button"
              id="themeToggleBtn"
              class="theme-toggle-btn"
              aria-label="${currentTheme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}"
              aria-pressed="${currentTheme === 'dark' ? 'true' : 'false'}"
            >
              ${renderThemeToggleContent(currentTheme)}
            </button>
          </div>
        </header>
      `;
    }

    // Bind navigation & shell events
    const sidebar = document.getElementById('crmSidebar');
    const backdrop = document.getElementById('sidebarBackdrop');
    const menuBtn = document.getElementById('mobileMenuBtn');
    const closeNav = () => {
      sidebar?.classList.remove('open');
      backdrop?.classList.remove('open');
    };
    menuBtn?.addEventListener('click', () => {
      sidebar?.classList.toggle('open');
      backdrop?.classList.toggle('open');
    });
    backdrop?.addEventListener('click', closeNav);
    bindThemeToggles();
    document.getElementById('sidebarLogoutBtn')?.addEventListener('click', logoutAndRedirect);

    // Wire modal close buttons
    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => closeModal(btn.getAttribute('data-close-modal')));
    });
    document.querySelectorAll('.modal-backdrop').forEach((el) => {
      el.addEventListener('click', (e) => {
        if (e.target === el) el.classList.remove('open');
      });
    });
  }

  async function initProtectedPage() {
    const data = await apiFetch('/api/auth/me');
    window.CRM_ADMIN = data.admin;
    window.CRM_DB_MODE = data.dbMode;
    mountShell(data.admin);
    return data;
  }

  function statusClass(status) {
    if (status === 'Converted') return 'status-converted';
    if (status === 'Contacted') return 'status-contacted';
    return 'status-new';
  }

  window.CRM = {
    ICONS,
    esc,
    formatCurrency,
    formatDate,
    toDateInputValue,
    getTheme,
    setTheme,
    toggleTheme,
    showToast,
    openModal,
    closeModal,
    confirmDialog,
    apiFetch,
    downloadCsv,
    animateNumber,
    logoutAndRedirect,
    initProtectedPage,
    statusClass,
  };
})();
