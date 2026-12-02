// Small helpers for the mockups: Lucide-style icons and SVG charts.
window.UI = (() => {
  const paths = {
    dashboard: '<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
    pipeline: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M8 7v7M12 7v4M16 7v9"/>',
    deals: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
    contacts: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    orgs: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4M8 6h.01M12 6h.01M16 6h.01M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    plus: '<path d="M5 12h14M12 5v14"/>',
    call: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
    email: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 5L2 7"/>',
    note: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8"/>',
    stage: '<path d="M5 12h14M12 5l7 7-7 7"/>',
    up: '<path d="m22 7-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    more: '<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>',
    filter: '<path d="M22 3H2l8 9.46V19l4 2v-8.54z"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    chevron: '<path d="m6 9 6 6 6-6"/>',
  };
  const icon = (name, cls = "icon") => `<svg class="${cls}" viewBox="0 0 24 24">${paths[name]}</svg>`;

  const niceMax = (v) => {
    const step = Math.pow(10, Math.floor(Math.log10(v)));
    return Math.ceil(v / step / 2) * step * 2;
  };

  // Line chart of a monthly series. The last point is month to date, drawn dashed.
  function line({ data, w = 640, h = 240, color = "var(--sea-green)", stroke = "#04b487", fmt = (v) => v, ticks = 4, grid = true, labelColor = "var(--ink-muted)", gridColor = "rgba(7,59,76,0.08)", id = "g", tip = "#073B4C" }) {
    const pad = { l: 48, r: 16, t: 16, b: 28 };
    const iw = w - pad.l - pad.r, ih = h - pad.t - pad.b;
    const max = niceMax(Math.max(...data.map((d) => d.value)));
    const x = (i) => pad.l + (i * iw) / (data.length - 1);
    const y = (v) => pad.t + ih - (v / max) * ih;
    const pts = data.map((d, i) => [x(i), y(d.value)]);
    const smooth = (p) => p.map((pt, i) => {
      if (i === 0) return `M${pt[0]},${pt[1]}`;
      const prev = p[i - 1], cx = (prev[0] + pt[0]) / 2;
      return `C${cx},${prev[1]} ${cx},${pt[1]} ${pt[0]},${pt[1]}`;
    }).join(" ");
    const solid = pts.slice(0, -1), dash = pts.slice(-2);
    let s = `<svg viewBox="0 0 ${w} ${h}" width="100%" style="display:block"><defs><linearGradient id="${id}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${color}" stop-opacity="0.28"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient></defs>`;
    for (let i = 0; i <= ticks; i++) {
      const v = (max * i) / ticks, yy = y(v);
      if (grid) s += `<line x1="${pad.l}" x2="${w - pad.r}" y1="${yy}" y2="${yy}" stroke="${gridColor}"/>`;
      s += `<text x="${pad.l - 10}" y="${yy + 4}" text-anchor="end" font-size="11" fill="${labelColor}" style="font-family:var(--mono)">${fmt(v)}</text>`;
    }
    data.forEach((d, i) => { s += `<text x="${x(i)}" y="${h - 8}" text-anchor="middle" font-size="11" fill="${labelColor}">${d.label}</text>`; });
    s += `<path d="${smooth(pts)} L${x(data.length - 1)},${pad.t + ih} L${pad.l},${pad.t + ih} Z" fill="url(#${id})"/>`;
    s += `<path d="${smooth(solid)}" fill="none" stroke="${stroke}" stroke-width="2.5" stroke-linecap="round"/>`;
    s += `<path d="${smooth(dash)}" fill="none" stroke="${stroke}" stroke-width="2.5" stroke-dasharray="4 5" stroke-linecap="round"/>`;
    solid.forEach((p) => { s += `<circle cx="${p[0]}" cy="${p[1]}" r="3" fill="#fff" stroke="${stroke}" stroke-width="2"/>`; });
    // Hover state on September, to show the tooltip design.
    const hi = 8, hp = pts[hi];
    s += `<line x1="${hp[0]}" x2="${hp[0]}" y1="${pad.t}" y2="${pad.t + ih}" stroke="${stroke}" stroke-opacity="0.35" stroke-dasharray="3 3"/>`;
    s += `<circle cx="${hp[0]}" cy="${hp[1]}" r="6" fill="${stroke}" stroke="#fff" stroke-width="2.5"/>`;
    s += `<g transform="translate(${hp[0] - 82},${hp[1] - 58})"><rect width="164" height="44" rx="8" fill="${tip}"/><text x="12" y="18" font-size="11" fill="#CDD8DB">September 2026</text><text x="12" y="35" font-size="13" font-weight="600" fill="#fff" style="font-family:var(--mono)">$61,000 · 2 deals</text></g>`;
    return s + "</svg>";
  }

  // Grouped bars: won and lost deals per month.
  function bars({ data, w = 640, h = 220, colors = ["var(--sea-green)", "var(--raspberry)"], labelColor = "var(--ink-muted)", gridColor = "rgba(7,59,76,0.08)" }) {
    const pad = { l: 32, r: 12, t: 12, b: 28 };
    const iw = w - pad.l - pad.r, ih = h - pad.t - pad.b;
    const max = Math.max(4, ...data.map((d) => Math.max(d.a, d.b)));
    const band = iw / data.length, bw = Math.min(14, band / 3.2);
    const y = (v) => pad.t + ih - (v / max) * ih;
    let s = `<svg viewBox="0 0 ${w} ${h}" width="100%" style="display:block">`;
    for (let v = 0; v <= max; v++) {
      s += `<line x1="${pad.l}" x2="${w - pad.r}" y1="${y(v)}" y2="${y(v)}" stroke="${gridColor}"/>`;
      s += `<text x="${pad.l - 10}" y="${y(v) + 4}" text-anchor="end" font-size="11" fill="${labelColor}" style="font-family:var(--mono)">${v}</text>`;
    }
    data.forEach((d, i) => {
      const cx = pad.l + band * i + band / 2;
      [d.a, d.b].forEach((v, j) => {
        if (!v) return;
        const xx = cx + (j === 0 ? -bw - 1.5 : 1.5), hh = (v / max) * ih;
        s += `<rect x="${xx}" y="${y(v)}" width="${bw}" height="${hh}" rx="3" fill="${colors[j]}" ${j === 1 ? 'fill-opacity="0.75"' : ""}/>`;
      });
      s += `<text x="${cx}" y="${h - 8}" text-anchor="middle" font-size="11" fill="${labelColor}">${d.label}</text>`;
    });
    return s + "</svg>";
  }

  return { icon, line, bars };
})();
