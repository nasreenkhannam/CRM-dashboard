const storageKey = 'gvkOneCrmState';

const App = (() => {
  const state = {
    view: 'overview',
    role: 'Mall Head',
    theme: localStorage.getItem(`${storageKey}:theme`) || 'light',
    tenantSearch: '',
    tenantStatusFilter: 'All',
    tenantSort: 'name',
    tenantSortDir: 'asc',
    shopperSearch: '',
    ticketFilter: 'All',
    selectedFloor: 'L1',
    modalOpen: false,
    data: null,
    unitAssignments: {},
  };

  const roleVisibility = {
    'Mall Head': ['overview', 'tenants', 'shoppers', 'operations', 'reports'],
    'Leasing Head': ['overview', 'tenants', 'reports'],
    'Operations/Marketing Head': ['overview', 'shoppers', 'operations', 'reports'],
    'Tenant Relationship Executive': ['tenants'],
    'Customer Service / Guest Relations': ['shoppers', 'operations'],
    'Facilities/Maintenance Coordinator': ['operations'],
    Finance: ['overview', 'tenants', 'reports'],
  };

  function init() {
    state.data = JSON.parse(JSON.stringify(window.mallData));
    hydrateState();
    applyTheme();
    bindStaticEvents();
    window.addEventListener('resize', syncSquareShells);
    renderAll();
  }

  function hydrateState() {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return;
    try {
      const saved = JSON.parse(raw);
      state.role = saved.role || state.role;
      state.theme = saved.theme || state.theme;
      state.selectedFloor = saved.selectedFloor || state.selectedFloor;
      state.ticketFilter = saved.ticketFilter || state.ticketFilter;
      state.tenantStatusFilter = saved.tenantStatusFilter || state.tenantStatusFilter;
      state.tenantSort = saved.tenantSort || state.tenantSort;
      state.tenantSortDir = saved.tenantSortDir || state.tenantSortDir;
      state.tenantSearch = saved.tenantSearch || state.tenantSearch;
      state.shopperSearch = saved.shopperSearch || state.shopperSearch;
      state.data.tickets = saved.tickets || state.data.tickets;
      state.data.activityLogs = saved.activityLogs || state.data.activityLogs;
    } catch (error) {
      console.warn('Unable to hydrate CRM state', error);
    }
  }

  function persistState() {
    localStorage.setItem(storageKey, JSON.stringify({
      role: state.role,
      theme: state.theme,
      selectedFloor: state.selectedFloor,
      ticketFilter: state.ticketFilter,
      tenantStatusFilter: state.tenantStatusFilter,
      tenantSort: state.tenantSort,
      tenantSortDir: state.tenantSortDir,
      tenantSearch: state.tenantSearch,
      shopperSearch: state.shopperSearch,
      tickets: state.data.tickets,
      activityLogs: state.data.activityLogs,
    }));
    localStorage.setItem(`${storageKey}:theme`, state.theme);
  }

  function applyTheme() {
    document.documentElement.dataset.theme = state.theme;
    document.getElementById('themeToggle').textContent = state.theme === 'dark' ? '☀' : '◐';
  }

  function bindStaticEvents() {
    document.getElementById('roleSwitcher').addEventListener('change', (event) => {
      state.role = event.target.value;
      renderAll();
    });
    document.getElementById('themeToggle').addEventListener('click', () => {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      applyTheme();
      persistState();
      renderCharts();
    });
    document.getElementById('modalClose').addEventListener('click', closeModal);
    document.getElementById('modalBackdrop').addEventListener('click', (event) => {
      if (event.target.id === 'modalBackdrop') closeModal();
    });

    document.querySelectorAll('.nav-item').forEach((button) => {
      button.addEventListener('click', () => {
        state.view = button.dataset.view;
        renderViews();
      });
    });
  }

  function renderAll() {
    renderRoleSwitcher();
    renderViews();
    renderCharts();
    renderNotificationCount();
    persistState();
  }

  function renderRoleSwitcher() {
    const select = document.getElementById('roleSwitcher');
    select.innerHTML = window.mallData.users.map((user) => `<option value="${user.role}">${user.role}</option>`).join('');
    select.value = state.role;
  }

  function renderViews() {
    document.querySelectorAll('.view').forEach((section) => section.classList.toggle('active', section.id === state.view));
    document.querySelectorAll('.nav-item').forEach((button) => button.classList.toggle('active', button.dataset.view === state.view));

    const allowed = roleVisibility[state.role] || [];
    document.querySelectorAll('.nav-item').forEach((button) => {
      button.style.display = allowed.includes(button.dataset.view) ? 'block' : 'none';
    });

    const visibleView = allowed.includes(state.view) ? state.view : allowed[0] || 'overview';
    state.view = visibleView;
    document.querySelectorAll('.view').forEach((section) => section.classList.toggle('active', section.id === state.view));
    document.querySelector(`.nav-item[data-view="${state.view}"]`)?.classList.add('active');

    renderCurrentView();
    renderCharts();
  }

  function renderCurrentView() {
    const renderers = {
      overview: renderOverview,
      tenants: renderTenants,
      shoppers: renderShoppers,
      operations: renderOperations,
      reports: renderReports,
    };
    renderers[state.view]?.();
  }

  function renderCharts() {
    if (state.view === 'overview') ChartManager.renderOverviewCharts(state.data.metrics);
    if (state.view === 'reports') ChartManager.renderReportsCharts(state.data);
  }

  function renderNotificationCount() {
    const overdueRent = state.data.rentPayments.filter((payment) => payment.status === 'overdue').length;
    const alerts = state.data.tickets.filter((ticket) => ticket.status !== 'Resolved').length + overdueRent + state.data.tenants.filter((tenant) => tenant.status === 'Expiring Soon').length;
    document.getElementById('notificationCount').textContent = `${alerts} alerts`;
  }

  function renderOverview() {
    const { metrics, tenants, tickets, rentPayments, floors } = state.data;
    const topStores = [...tenants.filter((tenant) => tenant.status === 'Active')]
      .sort((a, b) => b.salesTarget - a.salesTarget)
      .slice(0, 5);
    const bottomStores = [...tenants.filter((tenant) => tenant.status === 'Active')]
      .sort((a, b) => a.salesTarget - b.salesTarget)
      .slice(0, 5);
    const renewals = tenants.filter((tenant) => tenant.status !== 'Vacant').slice(0, 8);

    const floorHeat = floors.map((floor) => {
      const floorUnits = state.data.units.filter((unit) => unit.floorId === floor.id);
      const occupied = floorUnits.filter((unit) => unit.status === 'occupied').length;
      return `<div class="timeline-item"><strong>${floor.name}</strong><span class="muted">${occupied}/${floorUnits.length} units occupied</span></div>`;
    }).join('');

    document.getElementById('overview').innerHTML = `
      <div class="dashboard-grid">
        <div class="kpi-grid">
          ${kpi('Footfall today', metrics.footfallToday.toLocaleString(), '+8.4% vs yesterday')}
          ${kpi('Occupancy', `${state.data.property.occupancy}%`, `Target ${state.data.property.targetOccupancy}%`)}
          ${kpi('Rent collected', `₹${formatCr(metrics.rentCollected)}`, `of ₹${formatCr(metrics.rentDue)} due`)}
          ${kpi('CAM collection', `${metrics.camCollection}%`, 'Food court backup ticket tracked')}
          ${kpi('Open tickets', metrics.openTickets, `${metrics.slaBreach} SLA breaches`) }
        </div>

        <article class="card square-chart-card">
          <div class="square-chart-shell">
            <div class="panel-row compact">
              <div>
                <h3>Footfall trend</h3>
                <p class="subtle">Weekly traffic pattern for the mall.</p>
              </div>
              <span class="badge">Today: 18,240</span>
            </div>
            <div class="square-chart-wrap">
              <canvas id="footfallChart"></canvas>
            </div>
          </div>
        </article>

        <article class="card square-chart-card">
          <div class="square-chart-shell">
            <div class="panel-row compact">
              <div>
                <h3>Category mix</h3>
                <p class="subtle">Simple split of the tenant mix.</p>
              </div>
              <span class="badge">Overlapping mix</span>
            </div>
            <div class="square-chart-wrap">
              <canvas id="categoryChart"></canvas>
            </div>
          </div>
        </article>

        <aside class="card side-card floor-heat-card">
          <div class="panel-row"><h3>Floor occupancy heat</h3><span class="badge">Interactive</span></div>
          ${floorHeat}
        </aside>

        <article class="card chart-card revenue-card">
          <div class="panel-row">
            <div>
              <h3>Revenue components</h3>
              <p class="subtle">Lease income, CAM, parking and event income</p>
            </div>
            <span class="status-chip ok">Healthy mix</span>
          </div>
          <div class="square-chart-wrap">
            <canvas id="revenueChart"></canvas>
          </div>
        </article>

        <article class="card side-card">
          <h3>Top 5 performing stores</h3>
          <div class="timeline">
            ${topStores.map((tenant, index) => `<div class="timeline-item"><strong>${index + 1}. ${tenant.name}</strong><span class="muted">₹${formatCr(tenant.salesTarget)} target; ${tenant.category}</span></div>`).join('')}
          </div>
        </article>

        <article class="card side-card">
          <h3>Bottom 5 underperformers</h3>
          <div class="timeline">
            ${bottomStores.map((tenant, index) => `<div class="timeline-item"><strong>${index + 1}. ${tenant.name}</strong><span class="muted">Watchlist for rent-share follow-up</span></div>`).join('')}
          </div>
        </article>

        <article class="card chart-card tickets-card">
          <div class="panel-row"><h3>Open tickets</h3><span class="status-chip bad">${metrics.slaBreach} breach risk</span></div>
          <div class="ticket-stack">
            ${tickets.map((ticket) => `<div class="ticket-row"><div><strong>${ticket.title}</strong><div class="muted">${ticket.assignee} · ${ticket.sla}</div></div><span class="status-chip ${ticket.status === 'Resolved' ? 'ok' : ticket.status === 'Open' ? 'bad' : 'warn'}">${ticket.status}</span></div>`).join('')}
          </div>
        </article>

        <article class="card side-card renewals-card">
          <h3>Lease renewals / expiries</h3>
          <div class="timeline">
            ${renewals.map((tenant) => `<div class="timeline-item"><strong>${tenant.name}</strong><span class="muted">Ends ${tenant.leaseEnd} · ${tenant.floorId} ${tenant.unitNo}</span></div>`).join('')}
          </div>
        </article>
      </div>
    `;

    syncSquareShells();
  }

  function renderTenants() {
    const filtered = getFilteredTenants();
    const kanbanStages = ['Application', 'Negotiation', 'Signed', 'Active', 'Renewal/Exit'];
    const grouped = kanbanStages.map((stage) => {
      const items = state.data.tenants.filter((tenant, index) => stageForTenant(tenant, index) === stage).slice(0, 5);
      return `<div class="kanban-column"><h4>${stage}</h4>${items.map((tenant) => `<div class="kanban-card"><strong>${tenant.name}</strong><div class="muted">${tenant.floorId} · ${tenant.unitNo}</div><div class="muted">Lease ends ${tenant.leaseEnd}</div></div>`).join('') || '<div class="muted">No items</div>'}</div>`;
    }).join('');

    document.getElementById('tenants').innerHTML = `
      <div class="dashboard-grid">
        <div class="card" style="grid-column: span 12;">
          <div class="panel-row">
            <div>
              <h3 id="tenants-title">Tenant directory</h3>
              <p class="subtle">Lease, rent, CAM and compliance visibility for the retail tenant base.</p>
            </div>
            <span class="badge">${filtered.length} records</span>
          </div>
          <div class="toolbar">
            <input class="search" id="tenantSearch" placeholder="Search tenants, unit, category" value="${escapeHtml(state.tenantSearch)}" />
            <select class="filter" id="tenantStatusFilter">
              ${['All', 'Active', 'Expiring Soon', 'Vacant'].map((status) => `<option value="${status}" ${status === state.tenantStatusFilter ? 'selected' : ''}>${status}</option>`).join('')}
            </select>
            <button class="tag-button active" type="button" id="bulkReminder">Send rent reminder</button>
          </div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th class="sortable" data-sort="name">Tenant</th>
                  <th>Category</th>
                  <th>Floor / Unit</th>
                  <th class="sortable" data-sort="gla">GLA</th>
                  <th>Lease end</th>
                  <th>Rent type</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                ${filtered.map(renderTenantRow).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="card" style="grid-column: span 12;">
          <div class="panel-row"><h3>Lease lifecycle Kanban</h3><span class="badge">Application to exit</span></div>
          <div class="kanban">${grouped}</div>
        </div>

        <div class="card" style="grid-column: span 6;">
          <h3>Rent & CAM ledger</h3>
          <div class="timeline">
            ${state.data.rentPayments.slice(0, 8).map((payment) => {
              const tenant = state.data.tenants.find((t) => t.id === payment.tenantId);
              return `<div class="timeline-item"><strong>${tenant?.name || payment.tenantId}</strong><span class="muted">Due ₹${payment.due.toLocaleString()} · Paid ₹${payment.paid.toLocaleString()}</span><span class="status-chip ${payment.status === 'paid' ? 'ok' : payment.status === 'partial' ? 'warn' : 'bad'}">${payment.status}</span></div>`;
            }).join('')}
          </div>
        </div>

        <div class="card" style="grid-column: span 6;">
          <h3>Compliance tracker</h3>
          <div class="timeline">
            ${state.data.tenants.filter((tenant) => tenant.status !== 'Vacant').slice(0, 6).map((tenant) => `<div class="timeline-item"><strong>${tenant.name}</strong><span class="muted">${tenant.compliance.map((item) => item.label + ': ' + item.due).join(' · ')}</span></div>`).join('')}
          </div>
        </div>
      </div>
    `;

    wireTenantEvents(filtered);
  }

  function renderTenantRow(tenant) {
    return `
      <tr data-tenant-id="${tenant.id}">
        <td><strong>${tenant.name}</strong><div class="muted">${tenant.contactPerson}</div></td>
        <td>${tenant.category}</td>
        <td>${tenant.floorId} / ${tenant.unitNo}</td>
        <td>${tenant.gla.toLocaleString()}</td>
        <td>${tenant.leaseEnd}</td>
        <td>${tenant.rentType}</td>
        <td><span class="status-chip ${tenant.status === 'Active' ? 'ok' : tenant.status === 'Expiring Soon' ? 'warn' : 'bad'}">${tenant.status}</span></td>
      </tr>
    `;
  }

  function wireTenantEvents(filtered) {
    document.getElementById('tenantSearch').addEventListener('input', (event) => {
      state.tenantSearch = event.target.value;
      renderTenants();
      persistState();
    });

    document.getElementById('tenantStatusFilter').addEventListener('change', (event) => {
      state.tenantStatusFilter = event.target.value;
      renderTenants();
      persistState();
    });

    document.querySelectorAll('[data-sort]').forEach((header) => {
      header.addEventListener('click', () => {
        const sortKey = header.dataset.sort;
        if (state.tenantSort === sortKey) {
          state.tenantSortDir = state.tenantSortDir === 'asc' ? 'desc' : 'asc';
        } else {
          state.tenantSort = sortKey;
          state.tenantSortDir = 'asc';
        }
        renderTenants();
        persistState();
      });
    });

    document.querySelectorAll('[data-tenant-id]').forEach((row) => {
      row.addEventListener('click', () => {
        const tenant = filtered.find((item) => item.id === row.dataset.tenantId);
        if (tenant) openTenantModal(tenant);
      });
    });

    document.getElementById('bulkReminder').addEventListener('click', () => {
      const count = filtered.filter((tenant) => tenant.status !== 'Vacant').length;
      state.data.activityLogs.unshift({ when: 'Now', actor: 'System', action: `Triggered rent reminder broadcast to ${count} filtered tenants` });
      persistState();
      renderNotificationCount();
      showToast(`Rent reminder prepared for ${count} tenants.`);
    });
  }

  function renderShoppers() {
    const members = state.data.loyaltyMembers.filter((member) => `${member.name} ${member.favoriteCategory} ${member.tier}`.toLowerCase().includes(state.shopperSearch.toLowerCase()));
    document.getElementById('shoppers').innerHTML = `
      <div class="dashboard-grid">
        <div class="card" style="grid-column: span 12;">
          <div class="panel-row"><div><h3>Loyalty member directory</h3><p class="subtle">Member behavior anchored to GVK One’s premium spenders and family leisure traffic.</p></div><span class="badge">${state.data.metrics.loyaltyMembers.toLocaleString()} members</span></div>
          <div class="toolbar">
            <input class="search" id="memberSearch" placeholder="Search name, tier, category" value="${escapeHtml(state.shopperSearch)}" />
            <button class="tag-button active" type="button">Build campaign</button>
          </div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Name</th><th>Tier</th><th>Source</th><th>Favorite category</th><th>Frequency</th><th>Points</th></tr></thead>
              <tbody>${members.map((member) => `<tr><td><strong>${member.name}</strong><div class="muted">Last visit ${member.lastVisit}</div></td><td>${member.tier}</td><td>${member.source}</td><td>${member.favoriteCategory}</td><td>${member.frequency}</td><td>${member.points.toLocaleString()}</td></tr>`).join('')}</tbody>
            </table>
          </div>
        </div>

        <div class="card" style="grid-column: span 6;">
          <h3>Campaign manager</h3>
          <div class="timeline">${state.data.campaigns.map((campaign) => `<div class="timeline-item"><strong>${campaign.name}</strong><span class="muted">${campaign.channel} · ${campaign.segment}</span><span class="muted">Lift ${campaign.lift}% · Redeem ${campaign.redemption}% · ROI ${campaign.roi}x</span></div>`).join('')}</div>
        </div>

        <div class="card" style="grid-column: span 6;">
          <h3>Feedback & complaints inbox</h3>
          <div class="timeline">${state.data.tickets.map((ticket) => `<div class="timeline-item"><strong>${ticket.title}</strong><span class="muted">${ticket.category} · ${ticket.source} · ${ticket.sla}</span><span class="status-chip ${ticket.status === 'Resolved' ? 'ok' : ticket.status === 'Open' ? 'bad' : 'warn'}">${ticket.status}</span></div>`).join('')}</div>
        </div>
      </div>
    `;

    document.getElementById('memberSearch').addEventListener('input', (event) => {
      state.shopperSearch = event.target.value;
      persistState();
      renderShoppers();
    });
  }

  function renderOperations() {
    const floorButtons = state.data.floors.map((floor) => `<button class="${state.selectedFloor === floor.id ? 'active' : ''}" data-floor="${floor.id}">${floor.id}</button>`).join('');
    const floorUnits = state.data.units.filter((unit) => unit.floorId === state.selectedFloor);

    document.getElementById('operations').innerHTML = `
      <div class="dashboard-grid">
        <div class="card" style="grid-column: span 12;">
          <div class="panel-row"><div><h3>Interactive floor plan</h3><p class="subtle">Click a unit to inspect the tenant, vacancy or operational state.</p></div><span class="badge">Premium mall atlas</span></div>
          <div class="floor-switcher">${floorButtons}</div>
          <div class="floor-grid">${floorUnits.map(renderUnit).join('')}</div>
        </div>

        <div class="card" style="grid-column: span 6;">
          <h3>Facilities & operations helpdesk</h3>
          <div class="timeline">${state.data.tickets.map((ticket) => `<div class="timeline-item"><strong>${ticket.title}</strong><span class="muted">${ticket.floorId} · ${ticket.category} · ${ticket.assignee}</span><span class="status-chip ${ticket.status === 'Resolved' ? 'ok' : ticket.status === 'Open' ? 'bad' : 'warn'}">${ticket.status}</span></div>`).join('')}</div>
        </div>

        <div class="card" style="grid-column: span 6;">
          <h3>Preventive maintenance</h3>
          <div class="timeline">
            <div class="timeline-item"><strong>DG sets / power backup</strong><span class="muted">Inspection in 5 days · supports food court continuity</span></div>
            <div class="timeline-item"><strong>HVAC chillers</strong><span class="muted">Monthly calibration due Friday</span></div>
            <div class="timeline-item"><strong>Aquarium filtration system</strong><span class="muted">Water chemistry check due tomorrow</span></div>
            <div class="timeline-item"><strong>Escalators & lifts</strong><span class="muted">Vibration audit every Tuesday</span></div>
          </div>
        </div>

        <div class="card" style="grid-column: span 12;">
          <h3>Events & booking requests</h3>
          <div class="two-col">
            <div class="timeline">${state.data.events.map((event) => `<div class="timeline-item"><strong>${event.name}</strong><span class="muted">${event.date} · ${event.time} · ${event.location}</span></div>`).join('')}</div>
            <div class="timeline">${state.data.bookings.map((booking) => `<div class="timeline-item"><strong>${booking.title}</strong><span class="muted">${booking.tenant} · ${booking.date}</span><span class="status-chip warn">${booking.status}</span></div>`).join('')}</div>
          </div>
        </div>
      </div>
    `;

    document.querySelectorAll('[data-floor]').forEach((button) => {
      button.addEventListener('click', () => {
        state.selectedFloor = button.dataset.floor;
        persistState();
        renderOperations();
      });
    });
    document.querySelectorAll('[data-unit]').forEach((unit) => {
      unit.addEventListener('click', () => {
        const item = state.data.units.find((entry) => entry.id === unit.dataset.unit);
        if (item) openUnitModal(item);
      });
    });
  }

  function renderUnit(unit) {
    const tenant = state.data.tenants.find((entry) => entry.id === unit.tenantId);
    return `
      <div class="unit ${unit.status}" data-unit="${unit.id}">
        <div>
          <strong>${unit.unitNo}</strong>
          <div class="muted">${tenant ? tenant.name : 'Vacant'}</div>
        </div>
        <small>${unit.zone} · ${unit.sizeSqFt.toLocaleString()} sq ft</small>
      </div>
    `;
  }

  function renderReports() {
    document.getElementById('reports').innerHTML = `
      <div class="dashboard-grid">
        <div class="card" style="grid-column: span 7;">
          <h3>Footfall vs sales correlation</h3>
          <canvas id="footfallRevenueChart" height="140"></canvas>
        </div>
        <div class="card square-chart-card" style="grid-column: span 5;">
          <div class="square-chart-shell report-square-shell">
            <div class="panel-row compact">
              <div>
                <h3>Retention and churn</h3>
                <p class="subtle">Simple view of lease renewals and churn risk.</p>
              </div>
              <span class="badge">Healthy retention</span>
            </div>
            <div class="square-chart-wrap">
              <canvas id="retentionChart"></canvas>
            </div>
          </div>
        </div>
        <div class="card" style="grid-column: span 12;">
          <h3>Exportable management reports</h3>
          <div class="pill-list">
            <span class="badge">PDF leasing deck</span>
            <span class="badge">Excel CAM reconciliation</span>
            <span class="badge">Tenant retention snapshot</span>
            <span class="badge">Campaign ROI summary</span>
            <span class="badge">SLA breach log</span>
          </div>
        </div>
      </div>
    `;

    syncSquareShells();
  }

  function syncSquareShells() {
    document.querySelectorAll('.square-chart-shell').forEach((shell) => {
      shell.style.height = `${Math.round(shell.getBoundingClientRect().width)}px`;
    });
  }

  function getFilteredTenants() {
    const query = state.tenantSearch.toLowerCase();
    return state.data.tenants
      .filter((tenant) => {
        const matchesStatus = state.tenantStatusFilter === 'All' || tenant.status === state.tenantStatusFilter;
        const matchesQuery = `${tenant.name} ${tenant.category} ${tenant.unitNo} ${tenant.floorId}`.toLowerCase().includes(query);
        return matchesStatus && matchesQuery;
      })
      .sort((a, b) => {
        const left = a[state.tenantSort];
        const right = b[state.tenantSort];
        const direction = state.tenantSortDir === 'asc' ? 1 : -1;
        if (typeof left === 'number') return (left - right) * direction;
        return String(left).localeCompare(String(right)) * direction;
      });
  }

  function stageForTenant(tenant, index) {
    if (tenant.status === 'Vacant') return 'Application';
    if (index % 5 === 0) return 'Negotiation';
    if (index % 4 === 0) return 'Signed';
    if (tenant.status === 'Expiring Soon') return 'Renewal/Exit';
    return 'Active';
  }

  function openTenantModal(tenant) {
    openModal(`
      <h3 id="modalTitle">${tenant.name}</h3>
      <p class="muted">${tenant.category} · ${tenant.floorId} / ${tenant.unitNo} · Lease ends ${tenant.leaseEnd}</p>
      <div class="modal-grid">
        <div class="panel"><h4>Commercials</h4><p>GLA: ${tenant.gla.toLocaleString()} sq ft</p><p>Rent type: ${tenant.rentType}</p><p>Monthly rent: ₹${tenant.monthlyRent.toLocaleString()}</p></div>
        <div class="panel"><h4>Contacts</h4><p>${tenant.contactPerson}</p><p>${tenant.phone}</p><p>${tenant.email}</p></div>
        <div class="panel"><h4>Compliance</h4>${tenant.compliance.map((item) => `<div class="timeline-item"><strong>${item.label}</strong><span class="muted">Due ${item.due}</span></div>`).join('')}</div>
        <div class="panel"><h4>Recent activity</h4>${tenant.timeline.map((item) => `<div class="timeline-item"><strong>${item.type}</strong><span class="muted">${item.when}</span><span>${item.note}</span></div>`).join('')}</div>
      </div>
    `);
  }

  function openUnitModal(unit) {
    const tenant = state.data.tenants.find((entry) => entry.id === unit.tenantId);
    openModal(`
      <h3 id="modalTitle">${unit.unitNo}</h3>
      <p class="muted">${unit.floorId} · ${unit.zone} · ${unit.sizeSqFt.toLocaleString()} sq ft</p>
      <div class="panel">
        <p><strong>Status:</strong> ${unit.status}</p>
        <p><strong>Tenant:</strong> ${tenant ? tenant.name : 'Vacant'}</p>
        <p><strong>Use case:</strong> ${tenant ? tenant.category : 'Available for lease'}</p>
      </div>
    `);
  }

  function openModal(content) {
    document.getElementById('modalContent').innerHTML = content;
    document.getElementById('modalBackdrop').classList.remove('hidden');
  }

  function closeModal() {
    document.getElementById('modalBackdrop').classList.add('hidden');
  }

  function showToast(message) {
    openModal(`<h3 id="modalTitle">Notice</h3><p>${message}</p><p class="muted">This is stored in localStorage along with activity logs.</p>`);
  }

  function formatCr(value) {
    return (value / 10000000).toFixed(2) + ' Cr';
  }

  function kpi(title, value, note) {
    return `<div class="kpi"><small>${title}</small><strong>${value}</strong><div class="delta">${note}</div></div>`;
  }

  function escapeHtml(value) {
    return String(value)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;');
  }

  return { init };
})();

document.addEventListener('DOMContentLoaded', App.init);
