// Kodla cizilen piksel sahneler. Tum sahneler 160x90'lik sanal alanda cizilir.
(function () {
  const VW = 160, VH = 90;

  function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

  function sky(c, top, bottom, t, seed = 7, stars = true) {
    const bands = 8;
    for (let i = 0; i < bands; i++) {
      c.fillStyle = mix(top, bottom, i / (bands - 1));
      c.fillRect(0, Math.floor(i * VH / bands), VW, Math.ceil(VH / bands) + 1);
    }
    if (!stars) return;
    const r = rng(seed);
    for (let i = 0; i < 40; i++) {
      const x = Math.floor(r() * VW), y = Math.floor(r() * VH * 0.6), ph = r() * 6;
      const on = Math.sin(t * 2 + ph) > -0.3;
      c.fillStyle = on ? '#ffffff' : '#9fb4ff';
      c.fillRect(x, y, 1, 1);
      if (i % 9 === 0 && on) { c.fillRect(x - 1, y, 3, 1); c.fillRect(x, y - 1, 1, 3); }
    }
  }
  function hex(h) { h = h.replace('#', ''); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)); }
  function mix(a, b, k) { const A = hex(a), B = hex(b); return 'rgb(' + A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(',') + ')'; }
  function px(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, h); }
  function circle(c, cx, cy, r, col) { c.fillStyle = col; for (let y = -r; y <= r; y++) { const w = Math.round(Math.sqrt(r * r - y * y)); c.fillRect(cx - w, cy + y, w * 2 + 1, 1); } }
  function label(c, text, x, y, size, col, shadow) {
    c.font = size + 'px Dogica, monospace'; c.textBaseline = 'alphabetic'; y += Math.round(size * .875);
    if (shadow) { c.fillStyle = shadow; c.fillText(text, x + 1, y + 1); }
    c.fillStyle = col; c.fillText(text, x, y);
  }
  function ctext(c, text, y, size, col, shadow) { c.font = size + 'px Dogica, monospace'; const w = c.measureText(text).width; label(c, text, Math.round((VW - w) / 2), y, size, col, shadow); }

  function plane(c, x, y, a, b) {
    px(c, x, y + 3, 54, 7, a); px(c, x + 54, y + 4, 8, 5, a); px(c, x + 62, y + 6, 6, 2, a); px(c, x + 34, y, 15, 4, '#ffd98a'); px(c, x + 30, y + 1, 4, 3, a);
    for (let i = 0; i < 11; i++) px(c, x + 2 + i, y + 3 - i, 9 - i * .4, 1, b); for (let i = 0; i < 9; i++) px(c, x + 14 + i * .6, y + 9 + i, 24 - i * 1.9, 1, b); px(c, x, y + 9, 12, 2, b); px(c, x + 20, y + 5, 5, 3, '#e53935'); px(c, x + 22, y + 6, 2, 1, '#ffffff');
  }
  // 8-bit oyunlarin kendi baslik goruntusu
  function mini(k) { let s = null; return (c) => { const G = window.HydroGames && window.HydroGames[k]; if (!G) return px(c, 0, 0, VW, VH, '#000'); if (!s) { s = document.createElement('canvas'); s.width = 160; s.height = 144; G.reset(); G.draw(s.getContext('2d'), { held: {}, hit: new Set() }); } c.drawImage(s, 0, 30, 160, 90, 0, 0, 160, 90); }; }

  const SCENES = {
    // Baslik ekrani: ay isiginda deniz ve yelkenli (Hydro = su)
    title(c, t) {
      sky(c, '#0b1033', '#3a2f7a', t, 3);
      circle(c, 128, 20, 8, '#fff6d5'); circle(c, 131, 18, 2, '#e8dfb8'); circle(c, 125, 23, 1, '#e8dfb8');
      // uzak sehir isiklari
      for (let i = 0; i < 18; i++) { const h = 3 + (i * 7) % 9; px(c, 4 + i * 5, 58 - h, 4, h, '#1b1846'); if ((i + Math.floor(t)) % 3) px(c, 5 + i * 5, 56 - h + 2, 1, 1, '#ffd166'); }
      // deniz
      for (let y = 58; y < VH; y++) { px(c, 0, y, VW, 1, mix('#2340a8', '#0a1546', (y - 58) / 32)); }
      for (let i = 0; i < 26; i++) { const y = 60 + (i * 5) % 28, x = ((i * 37 + t * (6 + i % 4)) % (VW + 20)) - 10; px(c, x, y, 6 + i % 5, 1, '#5b8cff'); }
      // ayin denizdeki yansimasi
      for (let y = 60; y < 86; y += 3) px(c, 124 + Math.sin(t * 3 + y) * 2, y, 8 - (y - 60) / 5, 1, '#fff2b0');
      // yelkenli
      const bx = ((t * 8) % (VW + 40)) - 30, by = 54 + Math.sin(t * 2) * 1;
      px(c, bx, by + 6, 18, 3, '#3a1d12'); px(c, bx + 2, by + 9, 14, 1, '#2a120a');
      px(c, bx + 8, by - 8, 1, 14, '#e9e6ff');
      for (let i = 0; i < 12; i++) px(c, bx + 9, by - 8 + i, Math.floor(i * 0.7), 1, '#ffffff');
      for (let i = 0; i < 8; i++) px(c, bx + 7 - Math.floor(i * 0.6), by - 4 + i, Math.floor(i * 0.6), 1, '#ff9ccc');
    },
    perfume(c, t) {
      sky(c, '#3d0f4f', '#ff7eb6', t, 11);
      px(c, 0, 72, VW, 18, '#2a0b36');
      // sise
      px(c, 66, 28, 28, 40, '#ffc2e2'); px(c, 68, 30, 24, 36, '#ff8fc8');
      px(c, 70, 34, 6, 26, '#ffd9ee');
      px(c, 74, 20, 12, 8, '#f5d36b'); px(c, 76, 16, 8, 4, '#d4a73a');
      px(c, 72, 44, 16, 10, '#fff4fb'); label(c, 'H', 77, 46, 8, '#9b2f73');
      px(c, 62, 68, 36, 3, '#1a0622');
      // parlamalar
      for (let i = 0; i < 6; i++) { const a = t * 1.5 + i; const x = 80 + Math.cos(a) * (30 + i * 3), y = 40 + Math.sin(a * 1.3) * 20; px(c, x, y, 1, 1, '#ffffff'); if (i % 2) { px(c, x - 1, y, 3, 1, '#ffffff'); px(c, x, y - 1, 1, 3, '#ffffff'); } }
    },
    pizza(c, t) {
      sky(c, '#3a1405', '#f3722c', t, 19, false);
      for (let i = 0; i < 10; i++) px(c, i * 16 + ((Math.floor(t * 2) + i) % 2) * 4, 6 + (i % 3) * 8, 6, 2, '#ffb26b');
      px(c, 0, 74, VW, 16, '#5c2a12'); for (let x = 0; x < VW; x += 8) px(c, x, 74, 4, 16, '#6e3417');
      circle(c, 80, 46, 30, '#e0a050'); circle(c, 80, 46, 26, '#f6c453'); circle(c, 80, 46, 24, '#f2a93b');
      [[70, 36], [90, 34], [82, 52], [64, 54], [96, 54], [78, 44], [92, 46]].forEach(([x, y]) => { circle(c, x, y, 3, '#c0392b'); px(c, x - 1, y - 1, 1, 1, '#e35d4f'); });
      [[74, 30], [86, 58], [100, 42], [60, 44]].forEach(([x, y]) => px(c, x, y, 3, 2, '#2e8b57'));
      // dilim + buhar
      for (let i = 0; i < 3; i++) { const y = 10 + ((t * 10 + i * 8) % 18); px(c, 70 + i * 10 + Math.sin(t * 3 + i) * 2, y, 1, 3, 'rgba(255,255,255,.7)'); }
    },
    building(c, t) {
      sky(c, '#07142e', '#28527a', t, 23);
      circle(c, 30, 18, 6, '#e8f8ff');
      px(c, 0, 80, VW, 10, '#0b1a2e');
      // rezidans kulesi
      px(c, 60, 14, 40, 66, '#1d3557'); px(c, 58, 12, 44, 4, '#457b9d'); px(c, 78, 4, 2, 8, '#a8dadc'); px(c, 78, 3, 2, 1, Math.sin(t * 4) > 0 ? '#ff4d4d' : '#7a1a1a');
      for (let y = 18; y < 76; y += 6) for (let x = 63; x < 98; x += 6) {
        const on = ((x * 7 + y * 3 + Math.floor(t / 2)) % 5) > 1;
        px(c, x, y, 4, 3, on ? '#ffd166' : '#2b4a6f');
      }
      px(c, 20, 60, 22, 20, '#14243d'); px(c, 120, 58, 26, 22, '#14243d');
    },
    strike(c, t) {
      sky(c, '#1a1030', '#e07a3a', t, 29);
      circle(c, 122, 40, 9, '#ffd98a');
      for (let i = 0; i < 12; i++) { const h = 10 + (i * 11) % 18; px(c, i * 14, 68 - h, 12, h, '#2a1a3a'); if (i % 2) px(c, i * 14 + 4, 72 - h, 2, 2, '#ffd166'); }
      px(c, 0, 68, VW, 22, '#3b2a22'); px(c, 0, 68, VW, 1, '#8a5a3a');
      // asker + tufek
      px(c, 34, 36, 10, 9, '#6b5a38'); px(c, 40, 40, 5, 3, '#14150f'); px(c, 32, 45, 14, 15, '#8a7448'); px(c, 34, 48, 10, 8, '#33351f');
      px(c, 33, 60, 5, 12, '#6b5a38'); px(c, 41, 60, 5, 12, '#6b5a38'); px(c, 32, 72, 7, 2, '#14150f'); px(c, 41, 72, 7, 2, '#14150f');
      px(c, 42, 49, 22, 3, '#14150f'); px(c, 64, 50, 8, 1, '#14150f'); px(c, 50, 52, 3, 5, '#14150f'); px(c, 44, 50, 8, 3, '#c9a66b');
      // ates ve izli mermi
      const k = (t * 1.6) % 1;
      if (k < .25) { px(c, 72, 48, 5, 5, '#ffd166'); px(c, 77, 50, 3, 1, '#ffffff'); }
      px(c, 76 + k * 80, 50, 10, 1, '#fff2b0');
      // nisangah
      const x = 118 + Math.sin(t * 1.2) * 5, y = 50;
      px(c, x - 8, y, 5, 1, '#6bff6b'); px(c, x + 4, y, 5, 1, '#6bff6b'); px(c, x, y - 8, 1, 5, '#6bff6b'); px(c, x, y + 4, 1, 5, '#6bff6b');
    },
    watch(c, t) {
      sky(c, '#1a0808', '#5a1c1c', t, 43, false);
      for (let i = 0; i < 9; i++) px(c, 0, 74 + i * 2, VW, 2, i % 2 ? '#4a1414' : '#571a1a');
      px(c, 70, 2, 20, 20, '#8f969c'); px(c, 70, 66, 20, 22, '#8f969c'); for (let y = 4; y < 88; y += 5) if (y < 20 || y > 68) { px(c, 70, y, 20, 1, '#5b6167'); px(c, 77, y, 6, 4, '#c3c9ce'); }
      circle(c, 80, 44, 27, '#aeb5ba'); circle(c, 80, 44, 25, '#12324a'); circle(c, 80, 44, 20, '#0e4a66'); circle(c, 80, 44, 14, '#13607f'); px(c, 107, 42, 5, 5, '#c3c9ce');
      for (let i = 0; i < 12; i++) { const an = i * Math.PI / 6; px(c, 80 + Math.sin(an) * 17 - 1, 44 - Math.cos(an) * 17 - 1, 2, 2, '#e8fff6'); }
      const hand = (an, l, col, w) => { for (let k = 0; k < l; k++) px(c, 80 + Math.sin(an) * k - (w >> 1), 44 - Math.cos(an) * k - (w >> 1), w, w, col); };
      const d = new Date(), m = d.getMinutes() / 60; hand((d.getHours() % 12 + m) / 12 * 6.2832, 9, '#ffffff', 2); hand(m * 6.2832, 15, '#ffffff', 2); hand(Math.floor(t) / 60 * 6.2832, 17, '#ff8a3c', 1);
      const k = (t * .4) % 1; [[24, 30, 7], [136, 28, 6], [28, 62, 5], [132, 62, 7]].forEach(([x, y, r], i) => { const yy = y + Math.sin(t * 1.4 + i) * 3; circle(c, x, yy | 0, r, '#c8964e'); circle(c, x, yy | 0, r - 3, '#5a1c1c'); for (let q = 0; q < 8; q++) { const an = q * .785 + (i % 2 ? -t : t); px(c, x + Math.cos(an) * (r + 1), yy + Math.sin(an) * (r + 1), 2, 2, '#c8964e'); } });
    },
    phone(c, t) {
      sky(c, '#0a1230', '#2f6bd8', t, 47, false);
      px(c, 0, 76, VW, 14, '#0c1838'); px(c, 0, 76, VW, 1, '#6ea2ff');
      const tool = (x, y) => { px(c, x, y, 3, 20, '#cfd6e6'); px(c, x - 1, y + 20, 5, 16, '#ff5a4f'); };
      tool(24, 26); px(c, 128, 24, 12, 4, '#cfd6e6'); px(c, 132, 28, 4, 34, '#cfd6e6'); px(c, 131, 44, 6, 18, '#ffb000');
      px(c, 61, 6, 38, 74, '#10131c'); px(c, 60, 8, 40, 70, '#10131c'); px(c, 63, 10, 34, 66, '#dfeaff'); px(c, 74, 12, 12, 3, '#10131c');
      px(c, 66, 20, 28, 16, '#2f6bd8'); label(c, 'CEP', 70, 24, 8, '#fff');
      for (let i = 0; i < 6; i++) px(c, 66 + (i % 3) * 10, 41 + (i / 3 | 0) * 10, 8, 8, ['#ff5a4f', '#ffb000', '#29c76f', '#7a5cff', '#2f8cff', '#ff7eb6'][i]);
      px(c, 66, 64, 28, 6, '#10131c'); px(c, 66, 64, 28 * ((t * .5) % 1), 6, '#29c76f');
    },
    eyebag(c, t) {
      sky(c, '#d8d2c6', '#a79a86', t, 53, false);
      const open = (Math.sin(t * .9) > -.96) ? 1 : .15;
      for (let x = -58; x <= 58; x++) { const h = Math.sqrt(1 - (x / 59) ** 2) * 28 * open; px(c, 80 + x, 45 - h, 1, h * 2, '#f7f3ea'); px(c, 80 + x, 43 - h, 1, 3, '#3a2a1e'); px(c, 80 + x, 44 + h, 1, 1, '#8a705a'); }
      if (open === 1) { const e = Math.sin(t * .7) * 6 | 0; circle(c, 80 + e, 45, 25, '#4a3018'); circle(c, 80 + e, 45, 23, '#8a5a2a'); for (let i = 0; i < 22; i++) { const an = i * .2856; px(c, 80 + e + Math.cos(an) * 19, 45 + Math.sin(an) * 19, 2, 2, '#c08a48'); } circle(c, 80 + e, 45, 15, '#0b0908');
        px(c, 73 + e, 38, 14, 17, '#d8482f'); px(c, 75 + e, 35, 10, 3, '#d8482f'); px(c, 77 + e, 33, 6, 2, '#f0e8dc'); px(c, 75 + e, 46, 10, 7, '#a8331f'); px(c, 75 + e, 46, 10, 1, '#f0e8dc'); px(c, 88 + e, 32, 5, 5, '#ffffff'); }
      for (let i = -5; i <= 5; i++) px(c, 80 + i * 10, 10 + Math.abs(i) * 2.2, 1, 7, '#3a2a1e');
    },
    bag(c, t) {
      sky(c, '#0f2a24', '#3f8f6d', t, 59, false);
      px(c, 0, 76, VW, 14, '#123229'); for (let x = 0; x < VW; x += 10) px(c, x + (t * 6) % 10, 80, 5, 1, '#e8dcc0');
      px(c, 70, 8, 20, 4, '#1d1a18'); px(c, 68, 10, 3, 8, '#1d1a18'); px(c, 89, 10, 3, 8, '#1d1a18');
      px(c, 56, 16, 48, 60, '#e0a83a'); px(c, 58, 14, 44, 4, '#e0a83a'); px(c, 56, 16, 5, 60, '#b88224'); px(c, 99, 16, 5, 60, '#b88224');
      px(c, 60, 32, 40, 2, '#1d1a18'); px(c, 63, 48, 34, 22, '#f0be56'); px(c, 63, 48, 34, 2, '#1d1a18'); px(c, 92, 34, 3, 6, '#cfd6e6'); px(c, 74, 20, 12, 8, '#fff6e0'); label(c, 'H', 77, 20, 8, '#1d1a18');
      const n = (t * 5) % 34; px(c, 63 + n, 40 + (Math.floor(t * 10) % 2) * 5, 1, 12, '#ffffff'); for (let i = 0; i < n; i += 4) px(c, 63 + i, 53, 2, 1, '#8a5a14');
    },
    jet(c, t) {
      sky(c, '#1c4f9c', '#bfe0ff', t, 61, false);
      for (let i = 0; i < 9; i++) { const x = ((i * 41 - t * (14 + i * 5)) % 200 + 200) % 200 - 30, y = 10 + (i * 23) % 74; px(c, x, y, 22, 4, 'rgba(255,255,255,.75)'); px(c, x + 5, y - 3, 11, 3, 'rgba(255,255,255,.75)'); }
      const y = 42 + Math.sin(t * 1.6) * 4 | 0; plane(c, 42, y, '#7f8b98', '#566270');
      for (let i = 0; i < 4; i++) px(c, 34 - i * 6 - (t * 30 % 5), y + 5, 6, 3, i % 2 ? '#ffb000' : '#ff6a2a');
    },
    kalkan(c, t) { // parcalar ayrilir, durur, birlesir
      sky(c, '#c3cbbd', '#98a392', t, 79, false);
      const w = (t * .22) % 1, e = x => x * x * (3 - 2 * x), k = w < .3 ? 0 : w < .45 ? e((w - .3) / .15) : w < .8 ? 1 : e((1 - w) / .2);
      const parts = [], part = (dx, dy, f) => parts.push(s => f((x, y, a, b, col) => px(c, x + Math.round(dx * k) + s * 4, y + Math.round(dy * k) + s * 5, a, b, s ? '#87927f' : col)));
      part(-24, 0, p => { for (let y = 0; y < 26; y++) p(48 - (y >> 2), 47 + y, 17, 1, y % 5 ? '#33373d' : '#454a52'); p(38, 73, 24, 4, '#4d5b3f'); });
      part(0, 4, p => { p(42, 36, 74, 9, '#5f6f4e'); p(42, 36, 74, 2, '#74865f'); p(92, 45, 22, 3, '#4d5b3f'); for (let y = 0; y < 27; y++) p(46 - (y >> 2), 45 + y, 23, 1, '#5f6f4e'); for (let y = 0; y < 18; y += 3) for (let x = 0; x < 15; x += 3) p(49 + x - (y >> 2), 50 + y, 1, 1, '#465339'); p(68, 56, 24, 3, '#5f6f4e'); p(89, 45, 3, 12, '#5f6f4e'); p(77, 45, 3, 8, '#c88a4a'); });
      part(26, -4, p => { p(60, 26, 64, 5, '#c88a4a'); p(60, 26, 64, 1, '#efb878'); p(121, 27, 3, 3, '#3a2413'); });
      part(0, -15, p => { p(40, 22, 80, 13, '#2b2f36'); p(40, 22, 80, 2, '#4a505a'); for (let i = 0; i < 5; i++) { p(44 + i * 3, 25, 1, 8, '#14161a'); p(104 + i * 3, 25, 1, 8, '#14161a'); } p(70, 24, 22, 5, k > .02 ? '#14161a' : '#c88a4a'); p(43, 19, 5, 3, '#14161a'); p(114, 20, 3, 2, '#14161a'); });
      for (const s of [1, 0]) parts.forEach(f => f(s)); // once golgeler, sonra parcalar
    },
    filo(c, t) {
      sky(c, '#0b0f24', '#c8502e', t, 67); for (let i = 0; i < 14; i++) { const h = 6 + (i * 13) % 16; for (let k = 0; k < h; k += 2) px(c, i * 13 - k * .6, 90 - h + k, 6 + k * 1.2, 2, '#140f1c'); }
      const y = 52 + Math.sin(t * 1.3) * 5 | 0; plane(c, 16, y, '#2a2f3a', '#171a22'); px(c, 8 - (t * 30 % 4), y + 5, 8, 3, '#7fd4ff');
      const x = 122 + Math.sin(t) * 5 | 0, ey = 24 + Math.cos(t * 1.7) * 5 | 0; px(c, x, ey, 14, 3, '#5a1f1f'); px(c, x + 8, ey - 5, 4, 5, '#5a1f1f'); px(c, x + 3, ey + 3, 6, 3, '#431414');
      px(c, x - 5, ey - 9, 6, 1, '#6bff6b'); px(c, x - 5, ey - 9, 1, 6, '#6bff6b'); px(c, x + 14, ey + 9, 6, 1, '#6bff6b'); px(c, x + 19, ey + 4, 1, 6, '#6bff6b');
      const k = (t * .7) % 1, mx = 76 + (x - 76) * k, my = y + 6 + (ey - y - 6) * k; for (let i = 1; i < 7; i++) px(c, mx - i * 4, my + i * 1.6, 3, 2, 'rgba(255,255,255,' + (.8 - i * .11) + ')'); px(c, mx, my, 5, 2, '#ffffff');
    },
    f1(c, t) {
      sky(c, '#3f9ae0', '#d8f1ff', t, 71, false); px(c, 0, 40, VW, 50, '#4fae4a'); for (let i = 0; i < 9; i++) { const x = ((i * 24 - t * 26) % 210 + 210) % 210 - 24; circle(c, x | 0, 36, 6, '#2f7f3a'); px(c, x - 1, 40, 2, 5, '#6a4526'); }
      px(c, 0, 52, VW, 30, '#4a4d57'); for (let i = 0; i < 24; i++) { const x = ((i * 8 - t * 90) % 192 + 192) % 192 - 16; px(c, x, 50, 8, 3, i % 2 ? '#ffffff' : '#e53935'); px(c, x, 81, 8, 3, i % 2 ? '#e53935' : '#ffffff'); }
      for (let i = 0; i < 6; i++) px(c, ((i * 32 - t * 120) % 192 + 192) % 192 - 16, 66, 14, 1, '#e8e8e8');
      const car = (x, y, a, b) => { px(c, x + 2, y + 13, 52, 2, '#33353d'); px(c, x, y, 3, 9, b); px(c, x, y, 9, 2, a); px(c, x + 3, y + 6, 40, 6, a); px(c, x + 16, y + 3, 14, 4, a); px(c, x + 22, y - 1, 6, 5, '#ffd166'); px(c, x + 22, y + 1, 6, 1, '#14151a'); px(c, x + 42, y + 8, 12, 3, a); px(c, x + 50, y + 10, 7, 2, b); px(c, x + 10, y + 8, 24, 2, b); for (const w of [7, 41]) { circle(c, x + w, y + 10, 4, '#14151a'); circle(c, x + w, y + 10, 1, '#d0d4dc'); } };
      car(88 + Math.sin(t * .8) * 8 | 0, 52, '#1fb8a8', '#0c4f55'); car(28 + Math.sin(t * 1.1) * 10 | 0, 64 + (Math.floor(t * 12) % 2), '#ff3b30', '#ffffff');
    },
    tosbik(c, t) {
      sky(c, '#79c8f2', '#fdf0cf', t, 73, false);
      px(c, 18, 20, 124, 52, '#f4efe4'); px(c, 14, 16, 132, 6, '#2f7d5b'); px(c, 44, 6, 72, 12, '#2f7d5b'); ctext(c, 'GALERI', 8, 8, '#ffffff', '#1d5139');
      px(c, 24, 28, 74, 44, '#a8dcee'); for (let i = 0; i < 3; i++) px(c, 48 + i * 25, 28, 2, 44, '#f4efe4'); px(c, 106, 34, 28, 38, '#7a5a40'); px(c, 128, 52, 2, 3, '#ffd166');
      px(c, 0, 72, VW, 18, '#8d929c'); px(c, 0, 72, VW, 2, '#c9ced6');
      const x = ((t * 22) % 230) - 50, y = 62; px(c, x + 8, y, 26, 9, '#ffb000'); px(c, x + 11, y + 2, 9, 6, '#d8f4ff'); px(c, x + 22, y + 2, 9, 6, '#d8f4ff'); px(c, x, y + 8, 46, 10, '#ffb000'); px(c, x + 42, y + 10, 4, 3, '#fff6c8'); px(c, x, y + 10, 2, 3, '#ff4d4d'); circle(c, x + 11 | 0, y + 18, 5, '#22252c'); circle(c, x + 35 | 0, y + 18, 5, '#22252c'); circle(c, x + 11 | 0, y + 18, 2, '#c9ced6'); circle(c, x + 35 | 0, y + 18, 2, '#c9ced6');
    },
    mrace: mini('race'), mplat: mini('plat'),
    mshoot(c, t) {
      sky(c, '#04050f', '#2a1450', t, 79); const x = 80 + Math.sin(t) * 30 | 0, e = 80 + Math.sin(t * .7) * 40 | 0;
      px(c, e - 20, 16, 40, 6, '#6b1fa8'); px(c, e - 12, 10, 24, 6, '#9333ea'); px(c, e - 4, 12, 8, 7, '#ff4d6d');
      for (let i = 0; i < 5; i++) px(c, e - 12 + i * 6, 28 + Math.abs(i - 2) * -3 + (t * 14) % 26, 3, 3, '#ff6bcb');
      for (let i = 0; i < 4; i++) px(c, x, 66 - ((t * 70 + i * 16) % 64), 1, 6, '#7fffff');
      px(c, x - 1, 66, 3, 4, '#7fffff'); px(c, x - 4, 70, 9, 4, '#1cc5c5'); px(c, x - 10, 74, 21, 4, '#1cc5c5'); px(c, x - 2, 78, 5, 3 + (t * 12 | 0) % 2, '#ffd93d');
    },
    csharp(c, t) {
      sky(c, '#1e0b33', '#68217a', t, 31);
      // altigen
      for (let y = -24; y <= 24; y++) { const w = 26 - Math.max(0, Math.abs(y) - 10); px(c, 80 - w, 45 + y, w * 2, 1, Math.abs(y) > 21 ? '#9b4dca' : '#7b2fa8'); }
      ctext(c, 'C#', 33, 24, '#ffffff', '#3d0f4f');
      for (let i = 0; i < 5; i++) label(c, ['{ }', ';', '=>', '[ ]', '()'][i], 8 + i * 32, 74 + Math.sin(t * 2 + i) * 2, 8, '#c9a6ff');
    },
    python(c, t) {
      sky(c, '#0d1b2a', '#1f4e79', t, 37);
      px(c, 52, 22, 30, 24, '#3776ab'); px(c, 62, 16, 20, 8, '#3776ab'); px(c, 66, 18, 3, 3, '#ffffff');
      px(c, 78, 44, 30, 24, '#ffd43b'); px(c, 78, 66, 20, 8, '#ffd43b'); px(c, 91, 69, 3, 3, '#ffffff');
      px(c, 40, 34, 14, 12, '#3776ab'); px(c, 106, 44, 14, 12, '#ffd43b');
      ctext(c, 'PYTHON', 78, 8, '#e0f0ff', '#0d1b2a');
      label(c, '>>>', 6 + (Math.floor(t * 2) % 2), 6, 8, '#7fd4ff');
    },
    unity(c, t) {
      sky(c, '#111317', '#3b3f48', t, 41);
      // donen kup (izometrik tel cerceve)
      const a = t * 0.8, cx = 80, cy = 44, s = 20;
      const P = [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]].map(([x, y, z]) => {
        const X = x * Math.cos(a) - z * Math.sin(a), Z = x * Math.sin(a) + z * Math.cos(a);
        const Y = y * Math.cos(0.5) - Z * Math.sin(0.5);
        return [cx + X * s, cy + Y * s];
      });
      c.fillStyle = '#ffffff';
      [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]].forEach(([i, j]) => {
        const [x1, y1] = P[i], [x2, y2] = P[j], n = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1));
        for (let k = 0; k <= n; k++) c.fillRect(Math.round(x1 + (x2 - x1) * k / n), Math.round(y1 + (y2 - y1) * k / n), 1, 1);
      });
      ctext(c, 'UNITY', 78, 8, '#ffffff', '#000000');
    },
    prompt(c, t) {
      sky(c, '#04130c', '#0b3d2e', t, 43);
      px(c, 24, 14, 112, 64, '#0a0f0d'); px(c, 24, 14, 112, 8, '#1f2d27');
      circle(c, 29, 17, 1, '#ff5f56'); circle(c, 34, 17, 1, '#ffbd2e'); circle(c, 39, 17, 1, '#27c93f');
      const lines = ['> fikir', '> prompt yaz', '> sonucu incele', '> tekrar dene'];
      const shown = Math.floor(t * 1.2) % (lines.length + 2);
      lines.slice(0, Math.min(shown, lines.length)).forEach((l, i) => label(c, l, 30, 26 + i * 11, 8, '#7CFFB2'));
      if (Math.floor(t * 3) % 2) px(c, 30 + (shown < lines.length ? 0 : 0), 26 + Math.min(shown, lines.length - 1) * 11 + 9, 6, 1, '#7CFFB2');
      for (let i = 0; i < 4; i++) { const x = 140 + Math.cos(t + i) * 8, y = 30 + i * 12; px(c, x, y, 1, 1, '#b8ffd9'); px(c, x - 1, y, 3, 1, '#b8ffd9'); px(c, x, y - 1, 1, 3, '#b8ffd9'); }
    },
    about(c, t) {
      sky(c, '#07070c', '#1a1240', t, 51);
      for (let i = 0; i < 10; i++) { const x = (i * 37 + t * 6) % 170 - 5, y = 70 + (i * 13) % 18; px(c, x, y, 1, 1, '#ffd166'); if (Math.sin(t * 3 + i) > .5) { px(c, x - 1, y, 3, 1, '#ffd166'); px(c, x, y - 1, 1, 3, '#ffd166'); } }
    }
  };

  // Sahneyi 160x90'lik ortak bir tuvale cizer ve o tuvali dondurur
  const buf = document.createElement('canvas'); buf.width = VW; buf.height = VH;
  const bctx = buf.getContext('2d');
  function renderArt(kind, t) {
    bctx.imageSmoothingEnabled = false;
    bctx.clearRect(0, 0, VW, VH);
    (SCENES[kind] || SCENES.title)(bctx, t);
    return buf;
  }

  window.PixelArt = { renderArt, VW, VH };
})();
