// Sample data shared by every mockup. "Today" is Wednesday 2 December 2026.
window.MOCK = (() => {
  const stages = [
    { key: "new", name: "New", prob: 10, color: "var(--slate)", text: "#fff" },
    { key: "qualified", name: "Qualified", prob: 25, color: "var(--cerulean)", text: "#fff" },
    { key: "proposal", name: "Proposal", prob: 50, color: "var(--marigold)", text: "var(--ink)" },
    { key: "negotiation", name: "Negotiation", prob: 75, color: "var(--coral)", text: "var(--ink)" },
    { key: "won", name: "Won", prob: 100, color: "var(--sea-green)", text: "var(--ink)" },
    { key: "lost", name: "Lost", prob: 0, color: "var(--raspberry)", text: "#fff" },
  ];

  const deals = [
    { name: "Fleet tracking pilot", org: "Brightwater Logistics", contact: "Owen Hart", stage: "new", value: 18000, prob: 10, close: "2027-02-12" },
    { name: "Clinic scheduling", org: "Kestrel Health", contact: "Amara Osei", stage: "new", value: 32000, prob: 10, close: "2027-03-03" },
    { name: "Menu analytics", org: "Fernhill Foods", contact: "Lena Fischer", stage: "new", value: 9500, prob: 10, close: "2027-01-28" },
    { name: "Annual retainer", org: "Quarry Lane Studio", contact: "Theo Grant", stage: "qualified", value: 24000, prob: 25, close: "2027-01-15" },
    { name: "Site energy audit", org: "Arclight Energy", contact: "Ruth Calder", stage: "qualified", value: 46000, prob: 25, close: "2027-02-20" },
    { name: "Claims dashboard", org: "Tidewell Insurance", contact: "Sam Okafor", stage: "qualified", value: 38500, prob: 25, close: "2026-11-20", late: true },
    { name: "Course platform", org: "Mosaic Learning", contact: "Priya Nair", stage: "proposal", value: 52000, prob: 50, close: "2026-12-18" },
    { name: "Guest app rollout", org: "Pinecrest Hotels", contact: "Jonah Webb", stage: "proposal", value: 64000, prob: 50, close: "2027-01-10" },
    { name: "Line monitoring", org: "Halden Manufacturing", contact: "Greta Lund", stage: "proposal", value: 41000, prob: 40, close: "2026-11-28", late: true },
    { name: "Store POS upgrade", org: "Copperleaf Retail", contact: "Marco Reyes", stage: "negotiation", value: 87500, prob: 75, close: "2026-12-12" },
    { name: "Vessel telemetry", org: "Bluefin Marine", contact: "Ida Sorensen", stage: "negotiation", value: 56000, prob: 75, close: "2026-12-22" },
    { name: "Document review", org: "Sterling & Rowe Legal", contact: "Dana Whitfield", stage: "negotiation", value: 22000, prob: 80, close: "2026-11-25", late: true },
    { name: "Safety training", org: "Oakmoor Construction", contact: "Will Brennan", stage: "won", value: 24500, prob: 100, close: "2026-12-01" },
    { name: "Data platform", org: "Lumen Labs", contact: "Nadia Haddad", stage: "won", value: 48000, prob: 100, close: "2026-11-26" },
    { name: "Risk reporting", org: "Verity Finance", contact: "Colin Ashe", stage: "won", value: 27000, prob: 100, close: "2026-11-14" },
    { name: "Cold chain sensors", org: "Brightwater Logistics", contact: "Owen Hart", stage: "won", value: 31500, prob: 100, close: "2026-10-30" },
    { name: "Loyalty program", org: "Copperleaf Retail", contact: "Marco Reyes", stage: "lost", value: 35000, prob: 0, close: "2026-11-18" },
    { name: "Telehealth add-on", org: "Kestrel Health", contact: "Amara Osei", stage: "lost", value: 19000, prob: 0, close: "2026-10-09" },
  ];

  // Last 12 months, ending this month (December is month to date).
  const months = [
    { m: "Jan", revenue: 41000, won: 2, lost: 1 },
    { m: "Feb", revenue: 28000, won: 1, lost: 0 },
    { m: "Mar", revenue: 63000, won: 2, lost: 1 },
    { m: "Apr", revenue: 35000, won: 1, lost: 1 },
    { m: "May", revenue: 72000, won: 3, lost: 0 },
    { m: "Jun", revenue: 54000, won: 2, lost: 2 },
    { m: "Jul", revenue: 39000, won: 1, lost: 1 },
    { m: "Aug", revenue: 88000, won: 3, lost: 0 },
    { m: "Sep", revenue: 61000, won: 2, lost: 1 },
    { m: "Oct", revenue: 76500, won: 2, lost: 1 },
    { m: "Nov", revenue: 75000, won: 2, lost: 1 },
    { m: "Dec", revenue: 24500, won: 1, lost: 0 },
  ];

  const followUps = {
    overdue: [
      { text: "Check in after the demo", who: "Sam Okafor", on: "Claims dashboard", type: "call", due: "24 Nov", late: "8 days late" },
      { text: "Call about renewal terms", who: "Dana Whitfield", on: "Document review", type: "call", due: "27 Nov", late: "5 days late" },
      { text: "Send revised quote", who: "Greta Lund", on: "Line monitoring", type: "email", due: "30 Nov", late: "2 days late" },
    ],
    upcoming: [
      { text: "Contract review call", who: "Marco Reyes", on: "Store POS upgrade", type: "call", due: "Tomorrow" },
      { text: "Email pricing options", who: "Priya Nair", on: "Course platform", type: "email", due: "Fri 4 Dec" },
      { text: "Intro call with the operations lead", who: "Ruth Calder", on: "Site energy audit", type: "call", due: "Tue 8 Dec" },
      { text: "Follow up on the proposal", who: "Jonah Webb", on: "Guest app rollout", type: "email", due: "Fri 11 Dec" },
    ],
  };

  const recent = [
    { type: "stage", text: "Safety training moved from Negotiation to Won", from: "negotiation", to: "won", when: "Yesterday, 4:12 pm" },
    { type: "call", text: "Call with Marco Reyes: agreed a two-phase rollout", when: "Yesterday, 11:30 am" },
    { type: "email", text: "Emailed Priya Nair the updated course outline", when: "Mon 30 Nov" },
    { type: "stage", text: "Line monitoring moved from Qualified to Proposal", from: "qualified", to: "proposal", when: "Sun 29 Nov" },
    { type: "note", text: "Bluefin Marine wants telemetry on 12 vessels first", when: "Sat 28 Nov" },
    { type: "stage", text: "Data platform moved from Negotiation to Won", from: "negotiation", to: "won", when: "Thu 26 Nov" },
  ];

  const open = deals.filter((d) => d.stage !== "won" && d.stage !== "lost");
  const sum = (arr, f) => arr.reduce((a, d) => a + f(d), 0);
  const byStage = (k) => deals.filter((d) => d.stage === k);
  const stageStats = Object.fromEntries(
    stages.map((s) => {
      const ds = byStage(s.key);
      return [s.key, { count: ds.length, value: sum(ds, (d) => d.value), expected: sum(ds, (d) => (d.value * d.prob) / 100) }];
    })
  );
  const wonValueYear = sum(months, (m) => m.revenue);
  // Funnel: value at this stage or past it, Lost left out. Won uses the 12-month figure.
  const openOrder = ["new", "qualified", "proposal", "negotiation"];
  const funnel = [...openOrder, "won"].map((k, i) => {
    const later = openOrder.slice(i);
    const value = sum(open.filter((d) => later.includes(d.stage)), (d) => d.value) + wonValueYear;
    const count = open.filter((d) => later.includes(d.stage)).length + sum(months, (m) => m.won);
    return { key: k, value, count };
  });

  const money = (n) => "$" + Math.round(n).toLocaleString("en-US");
  const moneyK = (n) => n >= 1e6 ? "$" + (n / 1e6).toLocaleString("en-US", { maximumFractionDigits: 2 }) + "M" : n >= 1000 ? "$" + (n / 1000).toLocaleString("en-US", { maximumFractionDigits: 1 }) + "k" : money(n);
  const shortDate = (iso) => {
    const d = new Date(iso + "T00:00:00");
    return d.toLocaleDateString("en-GB", { day: "numeric", month: "short" }) + (d.getFullYear() !== 2026 ? " " + d.getFullYear() : "");
  };

  return {
    stages, deals, months, followUps, recent, open, stageStats, funnel, money, moneyK, shortDate,
    totals: {
      openCount: open.length,
      openValue: sum(open, (d) => d.value),
      openExpected: sum(open, (d) => (d.value * d.prob) / 100),
      wonThisMonth: months[11].revenue,
      wonLastMonth: months[10].revenue,
      dealsWonThisMonth: months[11].won,
      wonValueYear,
    },
    stage: (k) => stages.find((s) => s.key === k),
  };
})();
