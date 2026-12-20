/* Admin Login & First-Run Owner Setup */
(function () {
  const { apiFetch, ICONS, showToast } = window.CRM;

  // Bind show/hide password buttons
  document.querySelectorAll('[data-toggle-password]').forEach((btn) => {
    btn.innerHTML = ICONS.eye;
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-toggle-password');
      const input = document.getElementById(targetId);
      if (!input) return;
      const isHidden = input.type === 'password';
      input.type = isHidden ? 'text' : 'password';
      btn.innerHTML = isHidden ? ICONS.eyeOff : ICONS.eye;
      btn.setAttribute('aria-label', isHidden ? 'Hide password' : 'Show password');
    });
  });

  const setupView = document.getElementById('setupView');
  const loginView = document.getElementById('loginView');
  const setupError = document.getElementById('setupError');
  const loginError = document.getElementById('loginError');

  function showInlineError(el, msg) {
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('hidden');
  }

  function clearInlineError(el) {
    if (!el) return;
    el.textContent = '';
    el.classList.add('hidden');
  }

  async function checkStatus() {
    try {
      // Redirect if already authenticated
      const meRes = await fetch('/api/auth/me', {
        credentials: 'include',
        headers: { 'X-Requested-With': 'MobileStoreCRM' },
      });
      if (meRes.ok) {
        window.location.href = '/dashboard';
        return;
      }

      const status = await apiFetch('/api/auth/setup-status');
      if (status.needsSetup) {
        setupView.classList.remove('hidden');
        loginView.classList.add('hidden');
      } else {
        setupView.classList.add('hidden');
        loginView.classList.remove('hidden');
      }
    } catch (_err) {
      setupView.classList.add('hidden');
      loginView.classList.remove('hidden');
    }
  }

  document.getElementById('setupForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearInlineError(setupError);

    const name = document.getElementById('setupName').value.trim();
    const storeName = document.getElementById('setupStore').value.trim();
    const email = document.getElementById('setupEmail').value.trim();
    const password = document.getElementById('setupPassword').value;
    const btn = document.getElementById('setupBtn');

    if (name.length < 2) return showInlineError(setupError, 'Please enter your full name.');
    if (!email.includes('@')) return showInlineError(setupError, 'Please enter a valid email address.');
    if (password.length < 8) return showInlineError(setupError, 'Password must be at least 8 characters long.');

    btn.disabled = true;
    btn.textContent = 'Creating account...';
    try {
      await apiFetch('/api/auth/setup', {
        method: 'POST',
        body: { name, storeName, email, password },
      });
      showToast('Admin account created.', 'success');
      window.location.href = '/dashboard';
    } catch (err) {
      showInlineError(setupError, err.message);
      btn.disabled = false;
      btn.textContent = 'Create Account & Enter Dashboard';
    }
  });

  document.getElementById('loginForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearInlineError(loginError);

    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;
    const btn = document.getElementById('loginBtn');

    if (!email || !password) return showInlineError(loginError, 'Email and password are required.');

    btn.disabled = true;
    btn.textContent = 'Signing in...';
    try {
      await apiFetch('/api/auth/login', {
        method: 'POST',
        body: { email, password },
      });
      showToast('Welcome back.', 'success');
      window.location.href = '/dashboard';
    } catch (err) {
      showInlineError(loginError, err.message);
      btn.disabled = false;
      btn.textContent = 'Sign In to CRM';
    }
  });

  checkStatus();
})();
