/* Draws the birthday voucher as a real 1200 x 1600 PNG. */
window.Voucher = (() => {
  async function picture(src) {           // same-origin copy, so the canvas can always be exported
    const img = new Image(); let url;
    try { const r = await fetch(src); if (r.ok) url = URL.createObjectURL(await r.blob()); } catch {}
    img.src = url || src; await img.decode(); return img;
  }
  async function make(gift, name, look) {
    const W = 1200, H = 1600, c = document.createElement('canvas'), x = c.getContext('2d'); c.width = W; c.height = H;
    const [img] = await Promise.all([picture(gift.img), ...['500 60px Cormorant', 'italic 500 60px Cormorant', '400 30px LoraG', 'italic 400 30px LoraG'].map(f => document.fonts.load(f))]);
    const PAL = {
      night:   { gold: '#ecca8f', ivory: '#f8efdf', dark: '#0b1236', wash: ['#070d28', '#101a4b', '#2b2354'], foil: ['#fbe7bd', '#c0914f', '#f6dba6', '#b98546', '#f8e0b0'], sub: '#e6dcdc', body: '#f1e8e4', fine: '#cfc8d6', love: ['#ef8f9c', '#ef6f82'], star: '#fff' },
      sunset:  { gold: '#ffdca6', ivory: '#f8efdf', dark: '#3a1236', wash: ['#2b1238', '#6d2047', '#b84a40'], foil: ['#fbe7bd', '#c0914f', '#f6dba6', '#b98546', '#f8e0b0'], sub: '#e6dcdc', body: '#f1e8e4', fine: '#ecd6d0', love: ['#ffb3a8', '#ff9d92'], star: '#fff' },
      blossom: { gold: '#9c2f55', ivory: '#54152f', dark: '#fff3ee', wash: ['#f7bfcc', '#fde0df', '#fff1e6'], foil: ['#d9a35c', '#a8693a', '#e0b06e', '#a06236', '#d49c58'], sub: '#6e2c48', body: '#632640', fine: '#7a3a52', love: ['#cf4a75', '#cf4a75'], star: '#fff' }
    }, { gold, ivory, dark, wash, sub, body, fine, love, star, foil: metal } = PAL[look] || PAL.night;
    let g = x.createLinearGradient(0, 0, 0, H); [0, .6, 1].forEach((k, i) => g.addColorStop(k, wash[i])); x.fillStyle = g; x.fillRect(0, 0, W, H);
    g = x.createRadialGradient(W / 2, 760, 60, W / 2, 760, 760); g.addColorStop(0, 'rgba(255,205,130,.26)'); g.addColorStop(1, 'rgba(255,205,130,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    let r = 7; const rnd = () => (r = r * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < 230; i++) { x.globalAlpha = .15 + rnd() * .7; x.fillStyle = i % 3 ? star : gold; x.beginPath(); const sx = rnd() * W, edge = sx < 105 || sx > W - 105; if (!edge) x.globalAlpha *= .3; x.arc(sx, rnd() * H, .7 + rnd() ** 3 * 2.6, 0, 7); x.fill(); }
    x.globalAlpha = 1;
    const rr = (a, b, w, h, q) => { x.beginPath(); x.moveTo(a + q, b); x.arcTo(a + w, b, a + w, b + h, q); x.arcTo(a + w, b + h, a, b + h, q); x.arcTo(a, b + h, a, b, q); x.arcTo(a, b, a + w, b, q); x.closePath(); };
    const foil = x.createLinearGradient(0, 0, W, H); metal.forEach((k, i) => foil.addColorStop(i / 4, k));
    const spark = (a, b, s) => { x.fillStyle = foil; x.beginPath(); for (let i = 0; i < 8; i++) { const q = i * Math.PI / 4, d = i % 2 ? s * .2 : s; x.lineTo(a + Math.sin(q) * d, b - Math.cos(q) * d); } x.fill(); };
    const heart = (a, b, s, f) => { x.fillStyle = f; x.beginPath(); x.moveTo(a, b + s * .85); x.bezierCurveTo(a - s * 1.5, b - s * .2, a - s * .7, b - s * 1.15, a, b - s * .35); x.bezierCurveTo(a + s * .7, b - s * 1.15, a + s * 1.5, b - s * .2, a, b + s * .85); x.fill(); };
    x.strokeStyle = foil; x.lineWidth = 6; rr(42, 42, W - 84, H - 84, 34); x.stroke(); x.lineWidth = 2; rr(62, 62, W - 124, H - 124, 22); x.stroke();
    [[62, 62], [W - 62, 62], [62, H - 62], [W - 62, H - 62]].forEach(([a, b]) => { x.fillStyle = dark; x.beginPath(); x.arc(a, b, 24, 0, 7); x.fill(); spark(a, b, 26); });
    x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    const line = (s, y, f, col) => { x.font = f; x.fillStyle = col; let w = x.measureText(s).width; if (w > W - 200) { x.font = f.replace(/\d+px/, m => Math.floor(parseInt(m) * (W - 200) / w) + 'px'); w = x.measureText(s).width; } x.fillText(s, W / 2, y); return w; };
    const orn = (s, y, f, col, draw) => { const w = line(s, y, f, col); draw(W / 2 - w / 2 - 38, y - 12); draw(W / 2 + w / 2 + 38, y - 12); };
    orn('A Little Birthday Magic', 156, 'italic 500 48px Cormorant, Georgia, serif', gold, (a, b) => spark(a, b, 17));
    line(`Happy Birthday, ${name}!`, 252, '500 92px Cormorant, Georgia, serif', ivory);
    line('A wish from your heart, a promise from mine.', 314, 'italic 400 32px LoraG, Georgia, serif', sub);
    line('YOUR OFFICIAL BIRTHDAY WISH', 398, '400 28px LoraG, Georgia, serif', gold);
    const bw = 880, bh = 660, bx = (W - bw) / 2, by = 432;
    x.save(); x.shadowColor = 'rgba(255,205,125,.5)'; x.shadowBlur = 60; x.fillStyle = dark; rr(bx, by, bw, bh, 24); x.fill(); x.restore();
    x.save(); rr(bx, by, bw, bh, 24); x.clip(); const k = Math.max(bw / img.naturalWidth, bh / img.naturalHeight), iw = img.naturalWidth * k, ih = img.naturalHeight * k; x.drawImage(img, W / 2 - iw / 2, by + bh / 2 - ih / 2, iw, ih); x.restore();
    x.strokeStyle = foil; x.lineWidth = 5; rr(bx, by, bw, bh, 24); x.stroke();
    x.font = '500 68px Cormorant, Georgia, serif'; const rows = [''];
    for (const w of gift.name.split(' ')) { const t = (rows.at(-1) + ' ' + w).trim(); if (x.measureText(t).width > 900 && rows.at(-1)) rows.push(w); else rows[rows.length - 1] = t; }
    let y = rows.length > 1 ? 1170 : 1186; for (const s of rows) { line(s, y, '500 68px Cormorant, Georgia, serif', ivory); y += 68; }
    y -= 68; y += 58; orn('WISH CONFIRMED', y, '400 28px LoraG, Georgia, serif', gold, (a, b) => heart(a, b + 2, 12, love[0]));
    y += 66; for (const s of ['Whatever you choose, my love,', 'making you smile will always be', 'my favorite gift.']) { const w = line(s, y, 'italic 400 33px LoraG, Georgia, serif', body); if (s.endsWith('gift.')) heart(W / 2 + w / 2 + 30, y - 11, 14, love[1]); y += 47; }
    if (gift.terms) line(gift.terms, H - 148, '400 22px LoraG, Georgia, serif', fine);
    orn('Made with love, especially for you', H - 98, 'italic 500 36px Cormorant, Georgia, serif', gold, (a, b) => spark(a, b, 14));
    const blob = await new Promise(ok => c.toBlob(ok, 'image/png'));
    if (!blob || blob.size < 1e4) throw new Error('voucher export failed');
    return blob;
  }
  return { make };
})();
