/* Main Dashboard Analytics & Overview */
(function () {
  const { apiFetch, animateNumber, esc, formatCurrency, formatDate, getTheme, showToast, statusClass } = window.CRM;

  let monthlyChart = null;
  let productChart = null;
  let salesChart = null;
  let lastAnalytics = null;

  function chartColors() {
    const dark = getTheme() === 'dark';
    return {
      text: dark ? '#cbd5e1' : '#475569',
      grid: dark ? 'rgba(148, 163, 184, 0.14)' : 'rgba(15, 23, 42, 0.07)',
      surface: dark ? '#1e293b' : '#ffffff',
    };
  }

  function renderCharts(analytics) {
    if (typeof window.Chart === 'undefined') return;
    lastAnalytics = analytics;
    const c = chartColors();

    // 1. Monthly Enquiries & Conversions
    const monthlyCtx = document.getElementById('monthlyChart');
    if (monthlyCtx) {
      if (monthlyChart) monthlyChart.destroy();
      monthlyChart = new window.Chart(monthlyCtx, {
        type: 'bar',
        data: {
          labels: analytics.monthly.map((m) => m.label),
          datasets: [
            {
              label: 'Total Leads',
              data: analytics.monthly.map((m) => m.total),
              backgroundColor: 'rgba(37, 99, 235, 0.85)',
              borderRadius: 5,
            },
            {
              label: 'Converted',
              data: analytics.monthly.map((m) => m.converted),
              backgroundColor: 'rgba(22, 163, 74, 0.85)',
              borderRadius: 5,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { labels: { color: c.text, boxWidth: 12 } },
          },
          scales: {
            x: { ticks: { color: c.text }, grid: { display: false } },
            y: { beginAtZero: true, ticks: { color: c.text, precision: 0 }, grid: { color: c.grid } },
          },
        },
      });
    }

    // 2. Product Interest Doughnut
    const productCtx = document.getElementById('productChart');
    if (productCtx) {
      if (productChart) productChart.destroy();
      const topProducts = analytics.byProduct.slice(0, 6);
      productChart = new window.Chart(productCtx, {
        type: 'doughnut',
        data: {
          labels: topProducts.map((p) => p.product.split(' (')[0]),
          datasets: [
            {
              data: topProducts.map((p) => p.count),
              backgroundColor: ['#2563eb', '#0f172a', '#16a34a', '#d97706', '#6366f1', '#64748b'],
              borderColor: c.surface,
              borderWidth: 2,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '64%',
          plugins: {
            legend: { position: 'bottom', labels: { color: c.text, boxWidth: 10, font: { size: 11 } } },
          },
        },
      });
    }

    // 3. Sales Performance Trend
    const salesCtx = document.getElementById('salesChart');
    if (salesCtx) {
      if (salesChart) salesChart.destroy();
      salesChart = new window.Chart(salesCtx, {
        type: 'line',
        data: {
          labels: analytics.monthly.map((m) => m.label),
          datasets: [
            {
              label: 'Converted Revenue (₹)',
              data: analytics.monthly.map((m) => m.revenue),
              borderColor: '#2563eb',
              backgroundColor: 'rgba(37, 99, 235, 0.12)',
              fill: true,
              tension: 0.35,
              pointRadius: 4,
              pointBackgroundColor: '#2563eb',
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
          },
          scales: {
            x: { ticks: { color: c.text }, grid: { display: false } },
            y: {
              beginAtZero: true,
              ticks: {
                color: c.text,
                callback: (val) => '₹' + Math.round(val / 1000) + 'k',
              },
              grid: { color: c.grid },
            },
          },
        },
      });
    }
  }

  async function loadDashboard() {
    const [statsData, analyticsData] = await Promise.all([
      apiFetch('/api/dashboard/stats'),
      apiFetch('/api/dashboard/analytics'),
    ]);

    const s = statsData.stats;
    animateNumber(document.getElementById('statTotalLeads'), s.totalLeads);
    animateNumber(document.getElementById('statNewLeads'), s.newLeads);
    animateNumber(document.getElementById('statContactedLeads'), s.contactedLeads);
    animateNumber(document.getElementById('statConvertedLeads'), s.convertedLeads);
    animateNumber(document.getElementById('statTotalCustomers'), s.totalCustomers);
    animateNumber(document.getElementById('statConversionRate'), s.conversionRate, { suffix: '%' });

    document.getElementById('statPipelineValue').textContent = `Pipeline: ${formatCurrency(s.pipelineValue)}`;
    document.getElementById('statConvertedRevenue').textContent = `Sales: ${formatCurrency(s.convertedRevenue)}`;
    document.getElementById('statOverdueNote').textContent = `${s.overdueFollowUps} overdue follow-up${s.overdueFollowUps === 1 ? '' : 's'}`;
    if (s.overdueFollowUps > 0) {
      document.getElementById('statOverdueNote').classList.add('status-overdue');
    } else {
      document.getElementById('statOverdueNote').classList.remove('status-overdue');
    }

    // Recent leads table
    const recentBody = document.getElementById('recentLeadsBody');
    if (statsData.recentLeads.length === 0) {
      recentBody.innerHTML = `<tr><td colspan="5"><div class="empty-state"><h3>No enquiries yet</h3><p>Submit a public enquiry or add a lead manually to populate your pipeline.</p></div></td></tr>`;
    } else {
      recentBody.innerHTML = statsData.recentLeads
        .map(
          (l) => `
        <tr>
          <td>
            <div class="cell-primary">${esc(l.name)}</div>
            <div class="cell-sub">${esc(l.phone)}</div>
          </td>
          <td>${esc(l.product)}</td>
          <td style="color: var(--text-secondary);">${esc(l.source)}</td>
          <td><span class="status-text ${statusClass(l.status)}">${esc(l.status)}</span></td>
          <td class="num">${formatDate(l.createdAt)}</td>
        </tr>`
        )
        .join('');
    }

    // Upcoming follow-ups
    const fuList = document.getElementById('upcomingFollowUpsList');
    if (statsData.upcomingFollowUps.length === 0) {
      fuList.innerHTML = `<div class="empty-state"><h3>No pending follow-ups</h3><p>All scheduled customer callbacks are complete.</p></div>`;
    } else {
      fuList.innerHTML = statsData.upcomingFollowUps
        .map(
          (f) => `
        <div class="list-item">
          <div class="list-item-main">
            <div class="list-item-title">${esc(f.title)}</div>
            <div class="list-item-meta">
              ${esc(f.leadName)} <span class="meta-sep">&middot;</span>
              <span class="${f.overdue ? 'status-text status-overdue' : ''}">${f.overdue ? 'Overdue: ' : 'Due '}${formatDate(f.dueDate)}</span>
            </div>
          </div>
          <button type="button" class="btn btn-secondary btn-sm" data-complete-fu="${esc(f.id)}">Done</button>
        </div>`
        )
        .join('');

      fuList.querySelectorAll('[data-complete-fu]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const id = btn.getAttribute('data-complete-fu');
          btn.disabled = true;
          try {
            await apiFetch(`/api/followups/${encodeURIComponent(id)}`, {
              method: 'PUT',
              body: { completed: true },
            });
            showToast('Follow-up marked as completed.', 'success');
            await loadDashboard();
          } catch (err) {
            showToast(err.message, 'error');
            btn.disabled = false;
          }
        });
      });
    }

    // Recent activity
    const actList = document.getElementById('recentActivityList');
    if (statsData.recentActivity.length === 0) {
      actList.innerHTML = `<div class="empty-state"><h3>No activity logged</h3><p>New enquiries and customer notes will appear here.</p></div>`;
    } else {
      actList.innerHTML = statsData.recentActivity
        .map(
          (a) => `
        <div class="list-item">
          <div class="list-item-main">
            <div class="list-item-title">${esc(a.title)}</div>
            <div class="list-item-meta">${esc(a.detail)} <span class="meta-sep">&middot;</span> ${formatDate(a.timestamp)}</div>
          </div>
        </div>`
        )
        .join('');
    }

    renderCharts(analyticsData);
  }

  document.getElementById('dashAddLeadBtn')?.addEventListener('click', () => {
    window.location.href = '/leads?new=1';
  });

  window.addEventListener('crm-theme-change', () => {
    if (lastAnalytics) renderCharts(lastAnalytics);
  });

  window.CRM.initProtectedPage()
    .then(loadDashboard)
    .catch((err) => showToast(err.message, 'error'));
})();
