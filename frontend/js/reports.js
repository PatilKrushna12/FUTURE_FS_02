/* Reports & Analytics Module */
(function () {
  const { apiFetch, downloadCsv, esc, formatCurrency, getTheme, showToast } = window.CRM;

  let sourceChart = null;
  let productChart = null;
  let cachedAnalytics = null;

  function renderCharts(analytics) {
    if (typeof window.Chart === 'undefined') return;
    cachedAnalytics = analytics;
    const dark = getTheme() === 'dark';
    const text = dark ? '#cbd5e1' : '#475569';
    const grid = dark ? 'rgba(148, 163, 184, 0.14)' : 'rgba(15, 23, 42, 0.07)';

    const sourceCtx = document.getElementById('sourceAnalysisChart');
    if (sourceCtx) {
      if (sourceChart) sourceChart.destroy();
      sourceChart = new window.Chart(sourceCtx, {
        type: 'bar',
        data: {
          labels: analytics.bySource.map((s) => s.source),
          datasets: [
            {
              label: 'Leads',
              data: analytics.bySource.map((s) => s.count),
              backgroundColor: 'rgba(37, 99, 235, 0.85)',
              borderRadius: 5,
            },
          ],
        },
        options: {
          indexAxis: 'y',
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            x: { beginAtZero: true, ticks: { color: text, precision: 0 }, grid: { color: grid } },
            y: { ticks: { color: text }, grid: { display: false } },
          },
        },
      });
    }

    const prodCtx = document.getElementById('productReportChart');
    if (prodCtx) {
      if (productChart) productChart.destroy();
      productChart = new window.Chart(prodCtx, {
        type: 'bar',
        data: {
          labels: analytics.byProduct.map((p) => p.product.split(' (')[0]),
          datasets: [
            {
              label: 'Enquiries',
              data: analytics.byProduct.map((p) => p.count),
              backgroundColor: dark ? 'rgba(96, 165, 250, 0.85)' : 'rgba(15, 23, 42, 0.88)',
              borderRadius: 5,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            x: { ticks: { color: text }, grid: { display: false } },
            y: { beginAtZero: true, ticks: { color: text, precision: 0 }, grid: { color: grid } },
          },
        },
      });
    }
  }

  async function loadReports() {
    const [statsData, analytics] = await Promise.all([
      apiFetch('/api/dashboard/stats'),
      apiFetch('/api/dashboard/analytics'),
    ]);

    const s = statsData.stats;
    document.getElementById('repTotalLeads').textContent = s.totalLeads;
    document.getElementById('repConverted').textContent = s.convertedLeads;
    document.getElementById('repRate').textContent = `${s.conversionRate}%`;
    document.getElementById('repRevenue').textContent = formatCurrency(s.convertedRevenue);

    const tbody = document.getElementById('monthlyReportBody');
    tbody.innerHTML = analytics.monthly
      .map((m) => {
        const rate = m.total > 0 ? ((m.converted / m.total) * 100).toFixed(1) : '0.0';
        return `
        <tr>
          <td class="cell-primary">${esc(m.label)}</td>
          <td class="num mono">${m.total}</td>
          <td class="num mono">${m.converted}</td>
          <td class="num mono">${rate}%</td>
          <td class="num mono">${formatCurrency(m.revenue)}</td>
        </tr>`;
      })
      .join('');

    renderCharts(analytics);
  }

  document.getElementById('exportReportCsvBtn')?.addEventListener('click', () =>
    downloadCsv('/api/leads/export/csv', 'mobilestore-crm-report.csv')
  );

  window.addEventListener('crm-theme-change', () => {
    if (cachedAnalytics) renderCharts(cachedAnalytics);
  });

  window.CRM.initProtectedPage()
    .then(loadReports)
    .catch((err) => showToast(err.message, 'error'));
})();
