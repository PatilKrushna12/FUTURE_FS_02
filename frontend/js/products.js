/* Product Catalog Management */
(function () {
  const { ICONS, apiFetch, closeModal, confirmDialog, esc, formatCurrency, openModal, showToast } = window.CRM;

  let products = [];

  const searchIcon = document.getElementById('prodSearchIcon');
  if (searchIcon) searchIcon.innerHTML = ICONS.search;

  function render() {
    const q = document.getElementById('prodSearchInput').value.trim().toLowerCase();
    const cat = document.getElementById('prodCategoryFilter').value;

    const filtered = products.filter((p) => {
      const matchCat = cat === 'All' || p.category === cat;
      const matchQ =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        (p.description || '').toLowerCase().includes(q);
      return matchCat && matchQ;
    });

    const grid = document.getElementById('productsGrid');
    if (filtered.length === 0) {
      grid.innerHTML = `<div class="panel" style="grid-column: 1 / -1;"><div class="empty-state"><h3>No products match</h3><p>Add smartphones or mobile accessories to populate your catalog.</p></div></div>`;
      return;
    }

    grid.innerHTML = filtered
      .map(
        (p) => `
      <article class="product-card">
        <div class="product-card-top">
          <div>
            <div style="font-size: 0.78rem; color: var(--text-muted); margin-bottom: 4px;">
              ${esc(p.brand)} <span class="meta-sep">&middot;</span> ${esc(p.category)}
            </div>
            <h3>${esc(p.name)}</h3>
          </div>
          <span class="status-text ${p.inStock ? 'status-converted' : 'status-overdue'}">${p.inStock ? 'In Stock' : 'Out'}</span>
        </div>
        <div class="product-price">${formatCurrency(p.price)}</div>
        <p class="product-desc">${esc(p.description || 'Available at MobileStore Showroom.')}</p>
        <div class="product-card-footer">
          <span class="mono">Stock: ${Number(p.stock) || 0}</span>
          <div style="display: flex; gap: 4px;">
            <button type="button" class="btn btn-ghost btn-sm" data-edit-prod="${esc(p.id)}">Edit</button>
            <button type="button" class="btn btn-danger-ghost btn-sm" data-del-prod="${esc(p.id)}" data-del-name="${esc(p.name)}">Delete</button>
          </div>
        </div>
      </article>`
      )
      .join('');

    grid.querySelectorAll('[data-edit-prod]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = products.find((item) => item.id === btn.getAttribute('data-edit-prod'));
        if (!p) return;
        document.getElementById('productFormError').classList.add('hidden');
        document.getElementById('productModalTitle').textContent = 'Edit Product';
        document.getElementById('productIdInput').value = p.id;
        document.getElementById('prodNameInput').value = p.name;
        document.getElementById('prodBrandInput').value = p.brand;
        document.getElementById('prodCategoryInput').value = p.category;
        document.getElementById('prodPriceInput').value = p.price;
        document.getElementById('prodStockInput').value = p.stock;
        document.getElementById('prodInStockInput').value = p.inStock ? 'true' : 'false';
        document.getElementById('prodDescInput').value = p.description || '';
        openModal('productModal');
      });
    });

    grid.querySelectorAll('[data-del-prod]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-del-prod');
        const name = btn.getAttribute('data-del-name');
        const ok = await confirmDialog({
          title: 'Delete Product',
          message: `Remove "${name}" from your mobile store catalog?`,
          confirmText: 'Delete',
        });
        if (!ok) return;
        try {
          await apiFetch(`/api/products/${encodeURIComponent(id)}`, { method: 'DELETE' });
          showToast('Product deleted.', 'success');
          await load();
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });
  }

  async function load() {
    const data = await apiFetch('/api/products');
    products = data.products || [];
    render();
  }

  document.getElementById('openAddProductBtn')?.addEventListener('click', () => {
    document.getElementById('productFormError').classList.add('hidden');
    document.getElementById('productModalTitle').textContent = 'Add Product';
    document.getElementById('productForm').reset();
    document.getElementById('productIdInput').value = '';
    openModal('productModal');
  });

  document.getElementById('prodSearchInput')?.addEventListener('input', render);
  document.getElementById('prodCategoryFilter')?.addEventListener('change', render);

  document.getElementById('productForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const errEl = document.getElementById('productFormError');
    errEl.classList.add('hidden');
    const id = document.getElementById('productIdInput').value;
    const payload = {
      name: document.getElementById('prodNameInput').value.trim(),
      brand: document.getElementById('prodBrandInput').value.trim(),
      category: document.getElementById('prodCategoryInput').value,
      price: Number(document.getElementById('prodPriceInput').value),
      stock: Number(document.getElementById('prodStockInput').value) || 0,
      inStock: document.getElementById('prodInStockInput').value === 'true',
      description: document.getElementById('prodDescInput').value.trim(),
    };
    try {
      if (id) {
        await apiFetch(`/api/products/${encodeURIComponent(id)}`, { method: 'PUT', body: payload });
        showToast('Product updated.', 'success');
      } else {
        await apiFetch('/api/products', { method: 'POST', body: payload });
        showToast('Product added.', 'success');
      }
      closeModal('productModal');
      await load();
    } catch (err) {
      errEl.textContent = err.message;
      errEl.classList.remove('hidden');
    }
  });

  window.CRM.initProtectedPage()
    .then(load)
    .catch((err) => showToast(err.message, 'error'));
})();
