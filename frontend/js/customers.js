/* Customer Management Directory */
(function () {
  const { ICONS, apiFetch, closeModal, confirmDialog, esc, formatCurrency, openModal, showToast } = window.CRM;

  let allLeads = [];
  let filterMode = 'All';

  const searchIcon = document.getElementById('custSearchIcon');
  if (searchIcon) searchIcon.innerHTML = ICONS.search;

  function groupCustomers(leads) {
    const map = new Map();
    for (const l of leads) {
      const key = (l.email || l.phone || l.id).toLowerCase();
      if (!map.has(key)) {
        map.set(key, {
          primaryLeadId: l.id,
          name: l.name,
          email: l.email,
          phone: l.phone,
          interests: new Set(),
          totalValue: 0,
          enquiryCount: 0,
          hasConverted: false,
          leadIds: [],
        });
      }
      const c = map.get(key);
      c.interests.add(l.product);
      c.enquiryCount += 1;
      c.totalValue += Number(l.estimatedValue) || 0;
      if (l.status === 'Converted') c.hasConverted = true;
      c.leadIds.push(l.id);
    }
    return Array.from(map.values()).map((c) => ({
      ...c,
      interestsList: Array.from(c.interests),
    }));
  }

  function render() {
    const q = document.getElementById('custSearchInput').value.trim().toLowerCase();
    let customers = groupCustomers(allLeads);

    if (filterMode === 'Converted') customers = customers.filter((c) => c.hasConverted);
    if (filterMode === 'Active') customers = customers.filter((c) => !c.hasConverted);
    if (q) {
      customers = customers.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.email.toLowerCase().includes(q) ||
          c.phone.toLowerCase().includes(q)
      );
    }

    document.getElementById('custCountLabel').textContent = `${customers.length} customer${customers.length === 1 ? '' : 's'}`;
    const tbody = document.getElementById('customersTableBody');

    if (customers.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6"><div class="empty-state"><h3>No customers found</h3><p>Customer records appear automatically from your lead pipeline.</p></div></td></tr>`;
      return;
    }

    tbody.innerHTML = customers
      .map(
        (c) => `
      <tr>
        <td>
          <div class="cell-primary">${esc(c.name)}</div>
          <div class="cell-sub"><span class="status-text ${c.hasConverted ? 'status-converted' : 'status-new'}">${c.hasConverted ? 'Buyer' : 'Prospect'}</span></div>
        </td>
        <td>
          <div>${esc(c.email)}</div>
          <div class="cell-sub">${esc(c.phone)}</div>
        </td>
        <td>${c.interestsList.map((i) => esc(i)).join(', ')}</td>
        <td class="mono">${c.enquiryCount}</td>
        <td class="num mono">${formatCurrency(c.totalValue)}</td>
        <td class="num">
          <div class="row-actions">
            <button type="button" class="btn btn-ghost btn-sm" data-edit-cust="${esc(c.primaryLeadId)}">Edit</button>
            <button type="button" class="btn btn-danger-ghost btn-sm" data-del-cust="${esc(c.primaryLeadId)}" data-del-name="${esc(c.name)}">Delete</button>
          </div>
        </td>
      </tr>`
      )
      .join('');

    tbody.querySelectorAll('[data-edit-cust]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const lead = allLeads.find((l) => l.id === btn.getAttribute('data-edit-cust'));
        if (!lead) return;
        document.getElementById('custLeadId').value = lead.id;
        document.getElementById('custNameInput').value = lead.name;
        document.getElementById('custEmailInput').value = lead.email;
        document.getElementById('custPhoneInput').value = lead.phone;
        openModal('customerModal');
      });
    });

    tbody.querySelectorAll('[data-del-cust]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-del-cust');
        const name = btn.getAttribute('data-del-name');
        const ok = await confirmDialog({
          title: 'Delete Customer Record',
          message: `Remove the primary enquiry record for ${name}?`,
          confirmText: 'Delete',
        });
        if (!ok) return;
        try {
          await apiFetch(`/api/leads/${encodeURIComponent(id)}`, { method: 'DELETE' });
          showToast('Customer record deleted.', 'success');
          await load();
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });
  }

  async function load() {
    const data = await apiFetch('/api/leads?limit=100');
    allLeads = data.leads || [];
    render();
  }

  document.querySelectorAll('[data-cust-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-cust-filter]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      filterMode = btn.getAttribute('data-cust-filter');
      render();
    });
  });

  document.getElementById('custSearchInput')?.addEventListener('input', render);

  document.getElementById('customerForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('custLeadId').value;
    try {
      await apiFetch(`/api/leads/${encodeURIComponent(id)}`, {
        method: 'PUT',
        body: {
          name: document.getElementById('custNameInput').value.trim(),
          email: document.getElementById('custEmailInput').value.trim(),
          phone: document.getElementById('custPhoneInput').value.trim(),
        },
      });
      closeModal('customerModal');
      showToast('Customer details updated.', 'success');
      await load();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  window.CRM.initProtectedPage()
    .then(load)
    .catch((err) => showToast(err.message, 'error'));
})();
