/* Lead Management Module — CRUD, Filters, Pagination, Notes & Follow-ups Drawer */
(function () {
  const {
    ICONS,
    apiFetch,
    closeModal,
    confirmDialog,
    downloadCsv,
    esc,
    formatCurrency,
    formatDate,
    openModal,
    showToast,
    statusClass,
    toDateInputValue,
  } = window.CRM;

  let products = [];
  let currentLeads = [];
  let currentPage = 1;
  let totalPages = 1;
  let activeDrawerLeadId = null;

  const tbody = document.getElementById('leadsTableBody');
  const searchInput = document.getElementById('leadSearchInput');
  const filterStatus = document.getElementById('filterStatus');
  const filterSource = document.getElementById('filterSource');
  const filterProduct = document.getElementById('filterProduct');
  const sortLeads = document.getElementById('sortLeads');

  const searchIconEl = document.getElementById('leadSearchIcon');
  if (searchIconEl) searchIconEl.innerHTML = ICONS.search;

  async function loadProducts() {
    const data = await apiFetch('/api/products');
    products = data.products || [];

    const optionsHtml = products
      .map((p) => `<option value="${esc(p.name)}">${esc(p.name)}</option>`)
      .join('');

    filterProduct.innerHTML = `<option value="All">All Products</option>${optionsHtml}`;
    document.getElementById('leadProductInput').innerHTML =
      optionsHtml || '<option value="General Enquiry">General Enquiry</option>';
  }

  function renderLoadingSkeleton() {
    tbody.innerHTML = Array.from({ length: 5 })
      .map(
        () => `
      <tr><td colspan="7"><div class="skeleton-row">
        <div class="skeleton-line"></div>
        <div class="skeleton-line"></div>
        <div class="skeleton-line"></div>
        <div class="skeleton-line"></div>
      </div></td></tr>`
      )
      .join('');
  }

  async function loadLeads(page = 1) {
    currentPage = page;
    renderLoadingSkeleton();
    const params = new URLSearchParams({
      page: String(currentPage),
      limit: '10',
      sort: sortLeads.value,
    });
    if (searchInput.value.trim()) params.set('search', searchInput.value.trim());
    if (filterStatus.value !== 'All') params.set('status', filterStatus.value);
    if (filterSource.value !== 'All') params.set('source', filterSource.value);
    if (filterProduct.value !== 'All') params.set('product', filterProduct.value);

    const data = await apiFetch(`/api/leads?${params.toString()}`);
    currentLeads = data.leads || [];
    const pg = data.pagination;
    totalPages = pg.totalPages || 1;
    currentPage = pg.page || 1;

    document.getElementById('leadsPaginationInfo').textContent = `Showing ${currentLeads.length} of ${pg.total} lead${pg.total === 1 ? '' : 's'}`;
    document.getElementById('pageNumberLabel').textContent = `${currentPage} / ${totalPages}`;
    document.getElementById('prevPageBtn').disabled = currentPage <= 1;
    document.getElementById('nextPageBtn').disabled = currentPage >= totalPages;

    if (currentLeads.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7"><div class="empty-state"><h3>No matching leads found</h3><p>Try adjusting your search or filters, or add a new lead to get started.</p><button type="button" class="btn btn-primary btn-sm" id="emptyAddLeadBtn">Add New Lead</button></div></td></tr>`;
      document.getElementById('emptyAddLeadBtn')?.addEventListener('click', openAddLeadModal);
      return;
    }

    const now = Date.now();
    tbody.innerHTML = currentLeads
      .map((l) => {
        const isOverdue = l.followUpDate && l.status !== 'Converted' && new Date(l.followUpDate).getTime() < now;
        return `
        <tr>
          <td>
            <div class="cell-primary">${esc(l.name)}</div>
            <div class="cell-sub">${esc(l.email)} <span class="meta-sep">&middot;</span> ${esc(l.phone)}</div>
          </td>
          <td>${esc(l.product)}</td>
          <td style="color: var(--text-secondary);">${esc(l.source)}</td>
          <td>
            <select class="inline-status-select ${statusClass(l.status)}" data-status-id="${esc(l.id)}" aria-label="Status for ${esc(l.name)}">
              <option value="New" ${l.status === 'New' ? 'selected' : ''}>New</option>
              <option value="Contacted" ${l.status === 'Contacted' ? 'selected' : ''}>Contacted</option>
              <option value="Converted" ${l.status === 'Converted' ? 'selected' : ''}>Converted</option>
            </select>
          </td>
          <td class="${isOverdue ? 'status-text status-overdue' : ''}">${l.followUpDate ? (isOverdue ? 'Overdue · ' : '') + formatDate(l.followUpDate) : '—'}</td>
          <td class="num">${formatDate(l.createdAt)}</td>
          <td class="num">
            <div class="row-actions">
              <button type="button" class="btn btn-ghost btn-sm" data-view-id="${esc(l.id)}">View</button>
              <button type="button" class="btn btn-ghost btn-sm" data-edit-id="${esc(l.id)}">Edit</button>
              <button type="button" class="btn btn-danger-ghost btn-sm" data-delete-id="${esc(l.id)}" data-delete-name="${esc(l.name)}">Delete</button>
            </div>
          </td>
        </tr>`;
      })
      .join('');

    // Wire row handlers
    tbody.querySelectorAll('[data-status-id]').forEach((sel) => {
      sel.addEventListener('change', async () => {
        const id = sel.getAttribute('data-status-id');
        const status = sel.value;
        try {
          await apiFetch(`/api/leads/${encodeURIComponent(id)}/status`, {
            method: 'PATCH',
            body: { status },
          });
          sel.className = `inline-status-select ${statusClass(status)}`;
          showToast(`Lead status updated to ${status}.`, 'success');
          if (activeDrawerLeadId === id) openLeadDrawer(id);
        } catch (err) {
          showToast(err.message, 'error');
          loadLeads(currentPage);
        }
      });
    });

    tbody.querySelectorAll('[data-view-id]').forEach((btn) => {
      btn.addEventListener('click', () => openLeadDrawer(btn.getAttribute('data-view-id')));
    });

    tbody.querySelectorAll('[data-edit-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const lead = currentLeads.find((l) => l.id === btn.getAttribute('data-edit-id'));
        if (lead) openEditLeadModal(lead);
      });
    });

    tbody.querySelectorAll('[data-delete-id]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-delete-id');
        const name = btn.getAttribute('data-delete-name');
        const ok = await confirmDialog({
          title: 'Delete Lead',
          message: `Are you sure you want to permanently delete ${name} along with linked notes and follow-ups?`,
          confirmText: 'Delete Lead',
        });
        if (!ok) return;
        try {
          await apiFetch(`/api/leads/${encodeURIComponent(id)}`, { method: 'DELETE' });
          showToast('Lead deleted.', 'success');
          if (activeDrawerLeadId === id) closeDrawer();
          loadLeads(currentPage);
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });
  }

  function clearFormError() {
    const el = document.getElementById('leadFormError');
    el.textContent = '';
    el.classList.add('hidden');
  }

  function showFormError(msg) {
    const el = document.getElementById('leadFormError');
    el.textContent = msg;
    el.classList.remove('hidden');
  }

  function openAddLeadModal() {
    clearFormError();
    document.getElementById('leadModalTitle').textContent = 'Add New Lead';
    document.getElementById('saveLeadBtn').textContent = 'Save Lead';
    document.getElementById('leadForm').reset();
    document.getElementById('leadIdInput').value = '';
    openModal('leadModal');
  }

  function openEditLeadModal(lead) {
    clearFormError();
    document.getElementById('leadModalTitle').textContent = 'Edit Lead';
    document.getElementById('saveLeadBtn').textContent = 'Update Lead';
    document.getElementById('leadIdInput').value = lead.id;
    document.getElementById('leadNameInput').value = lead.name;
    document.getElementById('leadPhoneInput').value = lead.phone;
    document.getElementById('leadEmailInput').value = lead.email;

    const prodSel = document.getElementById('leadProductInput');
    if (lead.product && !Array.from(prodSel.options).some((o) => o.value === lead.product)) {
      const opt = document.createElement('option');
      opt.value = lead.product;
      opt.textContent = lead.product;
      prodSel.appendChild(opt);
    }
    prodSel.value = lead.product;

    document.getElementById('leadSourceInput').value = lead.source;
    document.getElementById('leadStatusInput').value = lead.status;
    document.getElementById('leadFollowUpInput').value = toDateInputValue(lead.followUpDate);
    document.getElementById('leadValueInput').value = lead.estimatedValue || '';
    document.getElementById('leadNotesInput').value = lead.notes || '';
    openModal('leadModal');
  }

  document.getElementById('leadForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearFormError();
    const id = document.getElementById('leadIdInput').value;
    const payload = {
      name: document.getElementById('leadNameInput').value.trim(),
      phone: document.getElementById('leadPhoneInput').value.trim(),
      email: document.getElementById('leadEmailInput').value.trim(),
      product: document.getElementById('leadProductInput').value,
      source: document.getElementById('leadSourceInput').value,
      status: document.getElementById('leadStatusInput').value,
      followUpDate: document.getElementById('leadFollowUpInput').value || null,
      estimatedValue: document.getElementById('leadValueInput').value || 0,
      notes: document.getElementById('leadNotesInput').value.trim(),
    };

    if (!payload.name || payload.name.length < 2) return showFormError('Please enter customer full name.');
    if (!payload.phone) return showFormError('Please enter a valid mobile number.');
    if (!payload.email.includes('@')) return showFormError('Please enter a valid email address.');

    const btn = document.getElementById('saveLeadBtn');
    btn.disabled = true;
    try {
      if (id) {
        await apiFetch(`/api/leads/${encodeURIComponent(id)}`, { method: 'PUT', body: payload });
        showToast('Lead updated successfully.', 'success');
      } else {
        await apiFetch('/api/leads', { method: 'POST', body: payload });
        showToast('Lead added successfully.', 'success');
      }
      closeModal('leadModal');
      loadLeads(currentPage);
    } catch (err) {
      showFormError(err.message);
    } finally {
      btn.disabled = false;
    }
  });

  // --- Drawer Logic ---
  const drawer = document.getElementById('leadDrawer');
  const drawerBackdrop = document.getElementById('leadDrawerBackdrop');

  function closeDrawer() {
    activeDrawerLeadId = null;
    drawer.classList.remove('open');
    drawerBackdrop.classList.remove('open');
  }

  document.getElementById('closeDrawerBtn')?.addEventListener('click', closeDrawer);
  drawerBackdrop?.addEventListener('click', closeDrawer);

  async function openLeadDrawer(id) {
    activeDrawerLeadId = id;
    drawer.classList.add('open');
    drawerBackdrop.classList.add('open');

    const data = await apiFetch(`/api/leads/${encodeURIComponent(id)}`);
    const lead = data.lead;

    document.getElementById('drawerLeadName').textContent = lead.name;
    document.getElementById('drawerLeadSub').textContent = `${lead.product} · ${lead.source} · ${lead.status}`;
    document.getElementById('drawerInfoGrid').innerHTML = `
      <div class="detail-kv"><div class="k">Email</div><div class="v">${esc(lead.email)}</div></div>
      <div class="detail-kv"><div class="k">Phone</div><div class="v">${esc(lead.phone)}</div></div>
      <div class="detail-kv"><div class="k">Estimated Value</div><div class="v mono">${formatCurrency(lead.estimatedValue)}</div></div>
      <div class="detail-kv"><div class="k">Created</div><div class="v">${formatDate(lead.createdAt)}</div></div>
    `;

    // Follow-ups
    const fuContainer = document.getElementById('drawerFollowUpsList');
    const now = Date.now();
    if (!data.followUps.length) {
      fuContainer.innerHTML = `<p style="font-size: 0.85rem; color: var(--text-muted);">No follow-ups scheduled yet.</p>`;
    } else {
      fuContainer.innerHTML = data.followUps
        .map((f) => {
          const overdue = !f.completed && new Date(f.dueDate).getTime() < now;
          return `
          <div class="note-entry">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 10px;">
              <div>
                <div style="font-weight: 600; font-size: 0.9rem; ${f.completed ? 'text-decoration: line-through; color: var(--text-muted);' : ''}">${esc(f.title)}</div>
                <div style="font-size: 0.8rem; color: ${overdue ? 'var(--status-danger)' : 'var(--text-muted)'};">
                  ${f.completed ? 'Completed' : overdue ? 'Overdue: ' : 'Due '}${formatDate(f.dueDate)}
                </div>
                ${f.notes ? `<div style="font-size: 0.84rem; color: var(--text-secondary); margin-top: 3px;">${esc(f.notes)}</div>` : ''}
              </div>
              <div style="display: flex; gap: 4px;">
                <button type="button" class="btn btn-secondary btn-sm" data-toggle-fu="${esc(f.id)}" data-completed="${f.completed ? '1' : '0'}">${f.completed ? 'Reopen' : 'Done'}</button>
                <button type="button" class="btn btn-danger-ghost btn-sm" data-del-fu="${esc(f.id)}">Remove</button>
              </div>
            </div>
          </div>`;
        })
        .join('');

      fuContainer.querySelectorAll('[data-toggle-fu]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const fuId = btn.getAttribute('data-toggle-fu');
          const nextDone = btn.getAttribute('data-completed') !== '1';
          await apiFetch(`/api/followups/${encodeURIComponent(fuId)}`, {
            method: 'PUT',
            body: { completed: nextDone },
          });
          showToast(nextDone ? 'Follow-up completed.' : 'Follow-up reopened.', 'success');
          openLeadDrawer(id);
        });
      });

      fuContainer.querySelectorAll('[data-del-fu]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          await apiFetch(`/api/followups/${encodeURIComponent(btn.getAttribute('data-del-fu'))}`, { method: 'DELETE' });
          showToast('Follow-up removed.', 'success');
          openLeadDrawer(id);
        });
      });
    }

    // Notes
    const notesContainer = document.getElementById('drawerNotesList');
    if (!data.notes.length) {
      notesContainer.innerHTML = `<p style="font-size: 0.85rem; color: var(--text-muted);">No notes recorded for this lead yet.</p>`;
    } else {
      notesContainer.innerHTML = data.notes
        .map(
          (n) => `
        <div class="note-entry">
          <div style="font-size: 0.9rem; white-space: pre-wrap;">${esc(n.content)}</div>
          <div class="note-entry-meta">
            <span>${esc(n.authorName)} <span class="meta-sep">&middot;</span> ${formatDate(n.createdAt)}</span>
            <button type="button" class="btn btn-danger-ghost btn-sm" style="min-height: 28px; padding: 2px 8px;" data-del-note="${esc(n.id)}">Delete</button>
          </div>
        </div>`
        )
        .join('');

      notesContainer.querySelectorAll('[data-del-note]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          await apiFetch(`/api/leads/${encodeURIComponent(id)}/notes/${encodeURIComponent(btn.getAttribute('data-del-note'))}`, {
            method: 'DELETE',
          });
          showToast('Note deleted.', 'success');
          openLeadDrawer(id);
        });
      });
    }
  }

  document.getElementById('addFollowUpForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!activeDrawerLeadId) return;
    const title = document.getElementById('fuTitleInput').value.trim();
    const dueDate = document.getElementById('fuDateInput').value;
    const notes = document.getElementById('fuNotesInput').value.trim();
    if (!title || !dueDate) return;
    try {
      await apiFetch('/api/followups', {
        method: 'POST',
        body: { leadId: activeDrawerLeadId, title, dueDate, notes },
      });
      e.target.reset();
      showToast('Follow-up scheduled.', 'success');
      openLeadDrawer(activeDrawerLeadId);
      loadLeads(currentPage);
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  document.getElementById('addNoteForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!activeDrawerLeadId) return;
    const content = document.getElementById('noteContentInput').value.trim();
    if (!content) return;
    try {
      await apiFetch(`/api/leads/${encodeURIComponent(activeDrawerLeadId)}/notes`, {
        method: 'POST',
        body: { content },
      });
      e.target.reset();
      showToast('Note added.', 'success');
      openLeadDrawer(activeDrawerLeadId);
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  // Wire toolbar controls
  let searchTimer = null;
  searchInput?.addEventListener('input', () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => loadLeads(1), 220);
  });
  [filterStatus, filterSource, filterProduct, sortLeads].forEach((el) =>
    el?.addEventListener('change', () => loadLeads(1))
  );
  document.getElementById('prevPageBtn')?.addEventListener('click', () => loadLeads(Math.max(1, currentPage - 1)));
  document.getElementById('nextPageBtn')?.addEventListener('click', () => loadLeads(Math.min(totalPages, currentPage + 1)));
  document.getElementById('openAddLeadBtn')?.addEventListener('click', openAddLeadModal);
  document.getElementById('exportLeadsBtn')?.addEventListener('click', () =>
    downloadCsv('/api/leads/export/csv', 'mobilestore-crm-leads.csv')
  );

  window.CRM.initProtectedPage()
    .then(async () => {
      await loadProducts();
      await loadLeads(1);
      if (new URLSearchParams(window.location.search).get('new') === '1') {
        openAddLeadModal();
      }
    })
    .catch((err) => showToast(err.message, 'error'));
})();
