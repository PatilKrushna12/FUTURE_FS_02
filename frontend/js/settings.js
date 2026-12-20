/* Settings & Admin Profile Module */
(function () {
  const { apiFetch, getTheme, logoutAndRedirect, setTheme, showToast } = window.CRM;

  function syncThemeButtons() {
    const dark = getTheme() === 'dark';
    document.getElementById('themeLightBtn').classList.toggle('active', !dark);
    document.getElementById('themeDarkBtn').classList.toggle('active', dark);
  }

  document.getElementById('themeLightBtn')?.addEventListener('click', () => {
    setTheme('light');
    syncThemeButtons();
  });
  document.getElementById('themeDarkBtn')?.addEventListener('click', () => {
    setTheme('dark');
    syncThemeButtons();
  });
  window.addEventListener('crm-theme-change', syncThemeButtons);

  document.getElementById('settingsLogoutBtn')?.addEventListener('click', logoutAndRedirect);

  document.getElementById('profileForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const res = await apiFetch('/api/auth/profile', {
        method: 'PUT',
        body: {
          name: document.getElementById('profNameInput').value.trim(),
          storeName: document.getElementById('profStoreInput').value.trim(),
          phone: document.getElementById('profPhoneInput').value.trim(),
        },
      });
      document.getElementById('profileDisplayName').textContent = res.admin.name;
      const sideName = document.getElementById('sidebarUserName');
      if (sideName) sideName.textContent = res.admin.name;
      showToast('Profile saved.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  document.getElementById('passwordForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const currentPassword = document.getElementById('currPassInput').value;
    const newPassword = document.getElementById('newPassInput').value;
    const confirmPassword = document.getElementById('confirmPassInput').value;

    if (newPassword !== confirmPassword) {
      showToast('New passwords do not match.', 'error');
      return;
    }
    try {
      await apiFetch('/api/auth/password', {
        method: 'PUT',
        body: { currentPassword, newPassword },
      });
      e.target.reset();
      showToast('Password updated successfully.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  window.CRM.initProtectedPage()
    .then((data) => {
      const a = data.admin;
      document.getElementById('profileDisplayName').textContent = a.name;
      document.getElementById('profileDisplayEmail').textContent = a.email;
      document.getElementById('profNameInput').value = a.name;
      document.getElementById('profStoreInput').value = a.storeName || '';
      document.getElementById('profPhoneInput').value = a.phone || '';
      document.getElementById('settingsDbMode').textContent = data.dbMode || 'Active';
      syncThemeButtons();
    })
    .catch((err) => showToast(err.message, 'error'));
})();
