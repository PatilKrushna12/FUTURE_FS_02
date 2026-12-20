/* Public Customer Enquiry Form */
(function () {
  const { apiFetch, esc, formatCurrency, showToast } = window.CRM;

  const productSelect = document.getElementById('enqProduct');
  const catalogList = document.getElementById('publicCatalogList');
  const errBox = document.getElementById('enquiryError');
  const formWrap = document.getElementById('enquiryFormWrap');
  const successWrap = document.getElementById('enquirySuccessWrap');

  async function loadPublicProducts() {
    try {
      const data = await apiFetch('/api/public/products');
      const products = data.products || [];

      if (products.length === 0) {
        productSelect.innerHTML = `<option value="General Smartphone Enquiry">General Smartphone Enquiry</option>`;
        catalogList.innerHTML = `<li><span>Visit our showroom for current pricing</span></li>`;
        return;
      }

      productSelect.innerHTML =
        `<option value="">Select a smartphone or accessory</option>` +
        products.map((p) => `<option value="${esc(p.name)}">${esc(p.name)} (${formatCurrency(p.price)})</option>`).join('') +
        `<option value="Other / General Enquiry">Other / General Enquiry</option>`;

      catalogList.innerHTML = products
        .slice(0, 8)
        .map(
          (p) => `
        <li>
          <span>${esc(p.name)}</span>
          <strong class="mono">${formatCurrency(p.price)}</strong>
        </li>`
        )
        .join('');
    } catch (_err) {
      productSelect.innerHTML = `
        <option value="">Select a product</option>
        <option value="iPhone">iPhone</option>
        <option value="Samsung Galaxy">Samsung Galaxy</option>
        <option value="OnePlus">OnePlus</option>
        <option value="Mobile Accessories">Mobile Accessories</option>
      `;
    }
  }

  document.getElementById('publicEnquiryForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    errBox.classList.add('hidden');

    const payload = {
      name: document.getElementById('enqName').value.trim(),
      phone: document.getElementById('enqPhone').value.trim(),
      email: document.getElementById('enqEmail').value.trim(),
      product: productSelect.value,
      notes: document.getElementById('enqNotes').value.trim(),
    };

    if (payload.name.length < 2) {
      errBox.textContent = 'Please enter your full name.';
      errBox.classList.remove('hidden');
      return;
    }
    if (!payload.phone) {
      errBox.textContent = 'Please enter a valid mobile number.';
      errBox.classList.remove('hidden');
      return;
    }
    if (!payload.email.includes('@')) {
      errBox.textContent = 'Please enter a valid email address.';
      errBox.classList.remove('hidden');
      return;
    }
    if (!payload.product) {
      errBox.textContent = 'Please select a product you are interested in.';
      errBox.classList.remove('hidden');
      return;
    }

    const btn = document.getElementById('enqSubmitBtn');
    btn.disabled = true;
    btn.textContent = 'Submitting...';
    try {
      const res = await apiFetch('/api/public/enquiries', {
        method: 'POST',
        body: payload,
      });
      document.getElementById('enquirySuccessMsg').textContent = res.message;
      document.getElementById('enquiryRefCode').textContent = res.referenceId || 'OK';
      formWrap.classList.add('hidden');
      successWrap.classList.remove('hidden');
      showToast('Enquiry submitted successfully.', 'success');
    } catch (err) {
      errBox.textContent = err.message;
      errBox.classList.remove('hidden');
    } finally {
      btn.disabled = false;
      btn.textContent = 'Submit Enquiry';
    }
  });

  document.getElementById('submitAnotherBtn')?.addEventListener('click', () => {
    document.getElementById('publicEnquiryForm').reset();
    successWrap.classList.add('hidden');
    formWrap.classList.remove('hidden');
  });

  loadPublicProducts();
})();
