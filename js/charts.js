const ChartManager = (() => {
  const charts = new Map();

  function createLineChart(canvas, labels, values) {
    const ctx = canvas.getContext('2d');
    return new Chart(ctx, {
      type: 'line',
      data: {
        labels,
        datasets: [{
          label: 'Footfall',
          data: values,
          borderColor: getComputedStyle(document.documentElement).getPropertyValue('--accent-strong').trim(),
          backgroundColor: 'rgba(184, 138, 61, 0.16)',
          tension: 0.38,
          fill: true,
          pointRadius: 3,
        }],
      },
      options: chartOptions(),
    });
  }

  function createDoughnutChart(canvas, labels, values, colors) {
    const ctx = canvas.getContext('2d');
    return new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels,
        datasets: [{ data: values, backgroundColor: colors, borderWidth: 0 }],
      },
      options: {
        ...chartOptions(false),
        maintainAspectRatio: false,
        cutout: '68%',
      },
    });
  }

  function createBarChart(canvas, labels, values) {
    const ctx = canvas.getContext('2d');
    return new Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [{
          label: 'Revenue',
          data: values,
          backgroundColor: 'rgba(90, 55, 31, 0.8)',
          borderRadius: 10,
        }],
      },
      options: chartOptions(false),
    });
  }

  function chartOptions(maintainAspectRatio = true) {
    const styles = getComputedStyle(document.documentElement);
    const text = styles.getPropertyValue('--text').trim();
    const grid = styles.getPropertyValue('--line').trim();
    return {
      responsive: true,
      maintainAspectRatio,
      plugins: { legend: { display: false } },
      scales: {
        x: { ticks: { color: text }, grid: { color: grid } },
        y: { ticks: { color: text }, grid: { color: grid } },
      },
    };
  }

  function destroy(name) {
    if (charts.has(name)) {
      charts.get(name).destroy();
      charts.delete(name);
    }
  }

  function renderOverviewCharts(metrics) {
    destroy('footfall');
    destroy('category');
    destroy('revenue');

    const footfall = document.getElementById('footfallChart');
    const category = document.getElementById('categoryChart');
    const revenue = document.getElementById('revenueChart');
    if (footfall) {
      charts.set('footfall', createLineChart(footfall, ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], [15600, 16240, 17120, 17850, 19400, 23200, metrics.footfallToday]));
    }
    if (category) {
      charts.set('category', createDoughnutChart(category, ['Fashion', 'F&B', 'Entertainment', 'Home & Electronics'], [metrics.fashionShare, metrics.fnbShare, metrics.entertainmentShare, 100 - metrics.fashionShare - metrics.fnbShare - metrics.entertainmentShare], ['#8a5b32', '#b88a3d', '#1d7a57', '#5a371f']));
    }
    if (revenue) {
      charts.set('revenue', createBarChart(revenue, ['Rent', 'CAM', 'Parking', 'Events', 'Licensing'], [15.4, 3.8, 1.2, 2.1, 0.9]));
    }
  }

  function renderReportsCharts(data) {
    destroy('footfallRevenue');
    destroy('retention');

    const footfallRevenue = document.getElementById('footfallRevenueChart');
    const retention = document.getElementById('retentionChart');
    if (footfallRevenue) {
      charts.set('footfallRevenue', new Chart(footfallRevenue.getContext('2d'), {
        type: 'line',
        data: {
          labels: ['Apr', 'May', 'Jun', 'Jul'],
          datasets: [
            { label: 'Footfall (k)', data: [401, 430, 462, 488], borderColor: '#8a5b32', backgroundColor: 'rgba(138, 91, 50, 0.16)', fill: true, tension: 0.35 },
            { label: 'Sales (Cr)', data: [13.2, 13.9, 14.8, 15.6], borderColor: '#1d7a57', backgroundColor: 'rgba(29, 122, 87, 0.12)', fill: true, tension: 0.35 },
          ],
        },
        options: chartOptions(),
      }));
    }
    if (retention) {
      charts.set('retention', createDoughnutChart(retention, ['Renewed', 'At risk', 'Vacant'], [78, 12, 10], ['#1d7a57', '#b88a3d', '#b03c31']));
    }
  }

  return { renderOverviewCharts, renderReportsCharts };
})();
window.ChartManager = ChartManager;
