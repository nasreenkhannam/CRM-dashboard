const mallData = (() => {
  const floors = [
    { id: 'L1', name: 'Ground Lifestyle', units: 9 },
    { id: 'L2', name: 'Fashion Avenue', units: 9 },
    { id: 'L3', name: 'Dining + Leisure', units: 9 },
    { id: 'L4', name: 'Entertainment Deck', units: 9 },
  ];

  const tenantSeeds = [
    ['Shoppers Stop', 'Fashion & Lifestyle', 'Anchor', 67206, 'fixed', 'active'],
    ['INOX', 'Leisure & Entertainment', 'L4-01', 42090, 'hybrid', 'active'],
    ['Feastivities Food Court', 'F&B', 'L3-01', 22620, 'hybrid', 'active'],
    ['Hard Rock Cafe', 'F&B', 'L3-02', 5400, 'fixed', 'active'],
    ['Starbucks', 'F&B', 'L1-03', 1800, 'hybrid', 'active'],
    ['Burger King', 'F&B', 'L1-04', 1600, 'fixed', 'active'],
    ['KFC', 'F&B', 'L1-05', 1700, 'fixed', 'active'],
    ['Pizza Hut', 'F&B', 'L1-06', 1500, 'fixed', 'active'],
    ['Subway', 'F&B', 'L1-07', 1100, 'fixed', 'active'],
    ['Timezone', 'Leisure & Entertainment', 'L4-02', 2800, 'hybrid', 'active'],
    ['Play & Learn', 'Leisure & Entertainment', 'L4-03', 1400, 'fixed', 'active'],
    ['MAC', 'Beauty', 'L2-01', 900, 'fixed', 'active'],
    ['The Body Shop', 'Beauty', 'L2-02', 850, 'fixed', 'active'],
    ['Forest Essentials', 'Beauty', 'L2-03', 900, 'fixed', 'active'],
    ['Armani Exchange', 'Fashion & Lifestyle', 'L2-04', 2200, 'hybrid', 'active'],
    ['Hugo Boss', 'Fashion & Lifestyle', 'L2-05', 2100, 'hybrid', 'active'],
    ['Tommy Hilfiger', 'Fashion & Lifestyle', 'L2-06', 2000, 'hybrid', 'active'],
    ['Calvin Klein', 'Fashion & Lifestyle', 'L2-07', 2000, 'hybrid', 'active'],
    ['Van Heusen', 'Fashion & Lifestyle', 'L2-08', 1800, 'fixed', 'active'],
    ['Biba', 'Fashion & Lifestyle', 'L2-09', 1600, 'fixed', 'active'],
    ['Global Desi', 'Fashion & Lifestyle', 'L1-01', 1500, 'fixed', 'active'],
    ['AND', 'Fashion & Lifestyle', 'L1-02', 1450, 'fixed', 'active'],
    ['Titan Eye+ A', 'Accessories', 'L3-03', 900, 'fixed', 'active'],
    ['Lenskart', 'Accessories', 'L3-04', 950, 'fixed', 'active'],
    ['Sunglass Hut', 'Accessories', 'L3-05', 800, 'fixed', 'active'],
    ['Westside Beauty Bar', 'Beauty', 'L3-06', 1200, 'hybrid', 'active'],
    ['Relax Spa', 'Wellness', 'L3-07', 1300, 'fixed', 'active'],
    ['Samsung Experience', 'Electronics', 'L4-04', 1500, 'hybrid', 'active'],
    ['Croma Express', 'Electronics', 'L4-05', 2200, 'hybrid', 'active'],
    ['Home Centre', 'Home & Electronics', 'L4-06', 2600, 'hybrid', 'active'],
    ['Aurelia', 'Fashion & Lifestyle', 'L1-08', 1300, 'fixed', 'active'],
    ['Manyavar', 'Fashion & Lifestyle', 'L1-09', 1400, 'fixed', 'active'],
    ['Vacant Unit A', 'Vacant', 'L3-08', 1000, 'fixed', 'vacant'],
    ['Vacant Unit B', 'Vacant', 'L3-09', 1100, 'fixed', 'vacant'],
    ['Vacant Unit C', 'Vacant', 'L4-07', 900, 'fixed', 'vacant'],
    ['Vacant Unit D', 'Vacant', 'L4-08', 1200, 'fixed', 'vacant'],
  ];

  const tenants = tenantSeeds.map((seed, index) => {
    const [name, category, unitNo, gla, rentType, leaseState] = seed;
    const floorId = unitNo.startsWith('L4') ? 'L4' : unitNo.startsWith('L3') ? 'L3' : unitNo.startsWith('L2') ? 'L2' : 'L1';
    const status = leaseState === 'vacant' ? 'Vacant' : index % 7 === 0 ? 'Expiring Soon' : 'Active';
    return {
      id: `T${String(index + 1).padStart(3, '0')}`,
      name,
      category,
      floorId,
      unitNo,
      gla,
      rentType,
      status,
      contactPerson: ['Nisha Kapoor', 'Amit Verma', 'Rohit Iyer', 'Sara Khan', 'Devika Menon', 'Karan Bhatia'][index % 6],
      phone: `+91-98${String(70000000 + index * 111111).slice(1, 10)}`,
      email: `${name.toLowerCase().replace(/[^a-z0-9]+/g, '.')}.gvk.one@example.com`,
      leaseStart: `202${index % 4}-0${(index % 6) + 1}-01`,
      leaseEnd: `202${6 + (index % 2)}-${String((index % 9) + 1).padStart(2, '0')}-30`,
      monthlyRent: gla > 10000 ? 1850000 : 220000 + (index * 12000),
      camPerSqFt: 18 + (index % 5) * 2,
      salesTarget: gla > 10000 ? 9500000 : 1200000 + (index * 85000),
      compliance: [
        { label: 'Trade license', due: `2026-10-${String((index % 20) + 1).padStart(2, '0')}`, status: index % 4 === 0 ? 'warning' : 'ok' },
        { label: 'Fire NOC', due: `2027-02-${String((index % 20) + 1).padStart(2, '0')}`, status: 'ok' },
        { label: 'Insurance', due: `2026-12-${String((index % 20) + 1).padStart(2, '0')}`, status: index % 3 === 0 ? 'warning' : 'ok' },
      ],
      timeline: [
        { type: 'Call', when: 'Today, 10:45 AM', note: `Discussed display compliance and renewal schedule with ${name}.` },
        { type: 'Email', when: 'Yesterday, 4:20 PM', note: `Shared rent statement and CAM allocation for July.` },
        { type: 'Visit', when: '2 days ago', note: 'Site walk completed; signage request logged.' },
      ],
      documents: ['Lease agreement', 'Addendum', 'Insurance copy', 'Trade license'],
    };
  });

  const unitCount = 36;
  const units = Array.from({ length: unitCount }, (_, index) => {
    const floorIndex = Math.floor(index / 9);
    const floorId = floors[floorIndex].id;
    const tenant = tenants[index] || null;
    return {
      id: `U${String(index + 1).padStart(2, '0')}`,
      unitNo: tenant?.unitNo || `${floorId}-${String((index % 9) + 1).padStart(2, '0')}`,
      floorId,
      status: tenant && tenant.status !== 'Vacant' ? 'occupied' : 'vacant',
      tenantId: tenant?.status !== 'Vacant' ? tenant.id : null,
      zone: floorIndex === 0 ? 'Atrium' : floorIndex === 1 ? 'Fashion' : floorIndex === 2 ? 'Dining' : 'Entertainment',
      sizeSqFt: tenant ? tenant.gla : 1000 + (index % 4) * 200,
    };
  });

  const rentPayments = tenants.filter((tenant) => tenant.status !== 'Vacant').slice(0, 18).map((tenant, index) => ({
    id: `RP${index + 1}`,
    tenantId: tenant.id,
    month: '2026-07',
    due: tenant.monthlyRent + tenant.gla * tenant.camPerSqFt,
    paid: index % 5 === 0 ? 0 : Math.round((tenant.monthlyRent + tenant.gla * tenant.camPerSqFt) * (index % 4 === 0 ? 0.65 : 1)),
    dueDate: `2026-07-${String(5 + (index % 18)).padStart(2, '0')}`,
    status: index % 5 === 0 ? 'overdue' : index % 4 === 0 ? 'partial' : 'paid',
  }));

  const loyaltyMembers = Array.from({ length: 12 }, (_, index) => ({
    id: `M${index + 1}`,
    name: ['Aanya Rao', 'Siddharth Jain', 'Meera Nair', 'Kabir Singh', 'Anika Shah', 'Rhea Menon', 'Arjun Patel', 'Ishita Bhat', 'Vikram Reddy', 'Nandini Das', 'Naveen Kumar', 'Tanya Khurana'][index],
    tier: ['Silver', 'Gold', 'Gold', 'Platinum', 'Silver', 'Platinum', 'Gold', 'Silver', 'Platinum', 'Gold', 'Silver', 'Gold'][index],
    points: 2200 + index * 175,
    source: ['QR kiosk', 'Web', 'Guest relations desk', 'App'][index % 4],
    favoriteCategory: ['Fashion & Lifestyle', 'F&B', 'Beauty', 'Entertainment'][index % 4],
    frequency: ['Weekly', 'Monthly', 'Bi-weekly', 'Occasional'][index % 4],
    zone: ['L1', 'L2', 'L3', 'L4'][index % 4],
    lastVisit: `2026-07-${String(4 + index).padStart(2, '0')}`,
    redemptions: ['Parking voucher', 'Coffee voucher', 'Movie ticket upgrade', 'Kids workshop'][index % 4],
  }));

  const campaigns = [
    { id: 'C1', name: 'Monsoon Luxe Weekend', channel: 'WhatsApp + SMS', segment: 'Gold + Platinum members', lift: 12.4, redemption: 18.2, roi: 3.8, status: 'Live' },
    { id: 'C2', name: 'INOX Premiere Night', channel: 'Email + Push', segment: 'Cinema loyalists', lift: 9.8, redemption: 14.7, roi: 2.9, status: 'Scheduled' },
    { id: 'C3', name: 'Kids at the Aquarium', channel: 'Social + SMS', segment: 'Families nearby', lift: 15.3, redemption: 22.1, roi: 4.2, status: 'Completed' },
  ];

  const tickets = [
    { id: 'TK-201', title: 'Food court power backup fluctuation', category: 'Power backup', source: 'Tenant complaint', priority: 'High', status: 'Open', assignee: 'Electrical vendor - Apex', sla: '2h 15m left', floorId: 'L3', tenant: 'Feastivities Food Court', createdAt: 'Today, 9:10 AM', details: 'Intermittent backup supply drop affecting seating row near the atrium edge.' },
    { id: 'TK-202', title: 'Escalator jitter near L2 lobby', category: 'Escalator', source: 'Security', priority: 'Medium', status: 'In progress', assignee: 'Atlas Tech', sla: '6h remaining', floorId: 'L2', tenant: 'Common area', createdAt: 'Today, 8:20 AM', details: 'Audible vibration on up-ramp during peak movement.' },
    { id: 'TK-203', title: 'Restroom deep clean request', category: 'Cleanliness', source: 'Guest relations', priority: 'Low', status: 'Resolved', assignee: 'Housekeeping', sla: 'Closed', floorId: 'L1', tenant: 'Atrium', createdAt: 'Yesterday, 6:30 PM', details: 'Odour complaint after heavy footfall during weekend.' },
    { id: 'TK-204', title: 'AC low cooling at multiplex foyer', category: 'HVAC', source: 'Tenant complaint', priority: 'High', status: 'Open', assignee: 'HVAC vendor', sla: '1h 05m left', floorId: 'L4', tenant: 'INOX', createdAt: 'Today, 11:05 AM', details: 'Temperature creeping above set point ahead of evening show rush.' },
  ];

  const events = [
    { id: 'EV1', name: 'Monsoon Luxe Retail Edit', date: '2026-07-24', time: '6:00 PM', type: 'Mall-wide campaign', location: 'Central atrium' },
    { id: 'EV2', name: 'Kids Aquarium Photo Hour', date: '2026-07-25', time: '11:00 AM', type: 'Experience booking', location: 'Atrium' },
    { id: 'EV3', name: 'INOX Premiere - Private Screening', date: '2026-07-27', time: '8:15 PM', type: 'Tenant activation', location: 'INOX' },
  ];

  const bookings = [
    { id: 'BK1', title: 'Brand pop-up near aquarium', tenant: 'Tommy Hilfiger', date: '2026-07-26', status: 'Pending review' },
    { id: 'BK2', title: 'Kids dance zone near entrance', tenant: 'Global Desi', date: '2026-07-28', status: 'Approved' },
  ];

  const salesReports = tenants.filter((tenant) => tenant.status !== 'Vacant').slice(0, 14).map((tenant, index) => ({
    tenantId: tenant.id,
    month: '2026-07',
    sales: Math.round(tenant.salesTarget * (0.72 + (index % 5) * 0.07)),
    target: tenant.salesTarget,
    variance: ((0.72 + (index % 5) * 0.07) - 1) * 100,
  }));

  const users = [
    { id: 'U1', name: 'Ananya Mehta', role: 'Mall Head', permissions: ['overview', 'tenants', 'shoppers', 'operations', 'reports'] },
    { id: 'U2', name: 'Rakesh Sharma', role: 'Leasing Head', permissions: ['overview', 'tenants', 'reports'] },
    { id: 'U3', name: 'Priya Nair', role: 'Operations/Marketing Head', permissions: ['overview', 'shoppers', 'operations', 'reports'] },
    { id: 'U4', name: 'Nitin Rao', role: 'Tenant Relationship Executive', permissions: ['tenants'] },
    { id: 'U5', name: 'Sana Khan', role: 'Customer Service / Guest Relations', permissions: ['shoppers', 'operations'] },
    { id: 'U6', name: 'Harish Iyer', role: 'Facilities/Maintenance Coordinator', permissions: ['operations'] },
    { id: 'U7', name: 'Meenakshi Das', role: 'Finance', permissions: ['overview', 'tenants', 'reports'] },
  ];

  const activityLogs = [
    { when: '09:42', actor: 'Nitin Rao', action: 'Logged renewal discussion with Tommy Hilfiger' },
    { when: '10:11', actor: 'Sana Khan', action: 'Acknowledged parking feedback ticket from guest relations' },
    { when: '10:28', actor: 'Harish Iyer', action: 'Assigned Apex to food court power backup issue' },
    { when: '11:02', actor: 'Priya Nair', action: 'Scheduled Monsoon Luxe weekend campaign' },
  ];

  return {
    property: {
      name: 'GVK One Mall',
      address: 'Road No. 1, Banjara Hills, Hyderabad, Telangana, India',
      opened: '1 May 2009',
      developer: 'GVK Group',
      architect: 'DP Architects (Singapore)',
      builtUpArea: 350000,
      floors: 7,
      retailFloors: 4,
      parking: 700,
      occupancy: 89,
      targetOccupancy: 92,
    },
    floors,
    units,
    tenants,
    rentPayments,
    loyaltyMembers,
    campaigns,
    tickets,
    events,
    bookings,
    salesReports,
    users,
    activityLogs,
    metrics: {
      footfallToday: 18240,
      footfallWeek: 121330,
      footfallMonth: 487800,
      rentDue: 18900000,
      rentCollected: 17136000,
      camCollection: 92,
      fnbShare: 22,
      entertainmentShare: 18,
      fashionShare: 60,
      revenueCollected: 16800000,
      openTickets: 12,
      slaBreach: 3,
      renewals30: 4,
      renewals60: 7,
      renewals90: 11,
      loyaltyMembers: 28470,
      repeatVisitRate: 38,
    },
  };
})();

window.mallData = mallData;
