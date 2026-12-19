// LENTERA LANGIT renderer: chase view over a projected archipelago.
// Terrain strips, sea, islands, landmarks, sky rings, runway, a built
// aircraft with lit lanterns on its wings, and a full instrument HUD
// (altitude, speed, heading, fuel, hull, artificial horizon, compass).

export function project(g, wx, wy, wz, W, H) {
  const dz = wz - g.z;
  if (dz < 8) return null;
  const f = 620 / dz;
  const horizon = H * 0.44 + g.pitch * 46;
  return {
    x: W / 2 + (wx - g.x) * f - g.bank * 60,
    y: horizon + (g.alt - wy) * f * 0.62,
    s: f, dz,
  };
}

function terrainHeight(x, z) {
  const island = Math.sin(z * 0.0016 + Math.sin(x * 0.002) * 2.2) + Math.cos(x * 0.0011 - z * 0.0007);
  return Math.max(0, island - 0.18) * 78;
}

export function drawScene(ctx, g, W, H, t) {
  const route = g.world.route;
  const sky = ctx.createLinearGradient(0, 0, 0, H * 0.62);
  sky.addColorStop(0, route.sky[0]); sky.addColorStop(1, route.sky[1]);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  // sun + clouds
  ctx.fillStyle = 'rgba(255,244,200,0.95)';
  ctx.beginPath(); ctx.arc(W * 0.82, H * 0.14, 34, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.82)';
  for (let i = 0; i < 14; i++) {
    const cz = ((i * 977 + Math.floor(g.z / 300) * 300) % 4200);
    const cx = ((i * 613) % 1600) - 800;
    const p = project(g, g.x + cx, 300 + (i % 4) * 26, g.z + 500 + cz, W, H);
    if (!p) continue;
    const r = Math.max(6, 90 * p.s);
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, r * 1.9, r * 0.52, 0, 0, 7);
    ctx.ellipse(p.x - r, p.y + r * 0.18, r * 1.1, r * 0.4, 0, 0, 7);
    ctx.fill();
  }
  // sea + terrain strips, far to near
  const horizon = H * 0.44 + g.pitch * 46;
  ctx.fillStyle = route.sea; ctx.fillRect(0, horizon, W, H - horizon);
  for (let i = 26; i >= 1; i--) {
    const z0 = g.z + i * 170, z1 = z0 + 170;
    const shade = 1 - i / 34;
    for (let xi = -9; xi <= 9; xi++) {
      const wx = xi * 190;
      const h0 = terrainHeight(wx, z0), h1 = terrainHeight(wx, z1);
      if (h0 < 3 && h1 < 3) continue;
      const a = project(g, wx - 96, h0, z0, W, H), b = project(g, wx + 96, h0, z0, W, H);
      const c = project(g, wx + 96, h1, z1, W, H), d = project(g, wx - 96, h1, z1, W, H);
      if (!a || !b || !c || !d) continue;
      ctx.fillStyle = mix(route.land, route.hill, Math.min(1, h0 / 80), shade);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(c.x, c.y); ctx.lineTo(d.x, d.y); ctx.closePath(); ctx.fill();
    }
  }
  // landmarks: little towers with name flags
  ctx.textAlign = 'center';
  for (const lm of g.world.landmarks) {
    const base = project(g, lm.x, 0, lm.z, W, H), top = project(g, lm.x, lm.h, lm.z, W, H);
    if (!base || !top || base.dz > 3800) continue;
    const wdt = Math.max(2, 26 * base.s);
    ctx.fillStyle = '#f4ead8'; ctx.fillRect(top.x - wdt / 2, top.y, wdt, base.y - top.y);
    ctx.fillStyle = '#c0392b'; ctx.fillRect(top.x - wdt / 2, top.y, wdt, Math.max(2, 8 * base.s));
    if (base.dz < 1900) {
      ctx.fillStyle = 'rgba(20,40,60,0.85)';
      ctx.font = `600 ${Math.max(10, 30 * base.s)}px system-ui`;
      ctx.fillText(lm.name, top.x, top.y - 8);
    }
  }
  // parcel pads
  for (const pad of g.world.pads) {
    const p = project(g, pad.x, 0, pad.z, W, H);
    if (!p || p.dz > 3600) continue;
    const r = Math.max(4, pad.r * p.s);
    ctx.strokeStyle = pad.delivered ? '#7be495' : '#ffd166';
    ctx.lineWidth = Math.max(2, 7 * p.s);
    ctx.beginPath(); ctx.ellipse(p.x, p.y, r, r * 0.34, 0, 0, 7); ctx.stroke();
    ctx.fillStyle = pad.delivered ? '#7be495' : '#fff3c4';
    ctx.font = `700 ${Math.max(10, 34 * p.s)}px system-ui`;
    ctx.fillText(pad.delivered ? '✓ ' + pad.type : '📦 ' + pad.type, p.x, p.y - r * 0.5);
  }
  // runway at route end
  drawRunway(ctx, g, W, H);
  // sky rings, far to near; next ring pulses gold
  const next = g.world.rings.find((r) => !r.hit && !r.missed && r.z > g.z);
  const sorted = [...g.world.rings].sort((a, b) => b.z - a.z);
  for (const ring of sorted) {
    const p = project(g, ring.x, ring.alt, ring.z, W, H);
    if (!p || p.dz > 4200) continue;
    const r = Math.max(3, ring.r * p.s);
    const isNext = ring === next;
    ctx.strokeStyle = ring.hit ? 'rgba(123,228,149,0.9)' : ring.missed ? 'rgba(160,160,160,0.45)' : isNext ? '#ffd166' : 'rgba(255,255,255,0.85)';
    ctx.lineWidth = Math.max(2, (isNext ? 11 + Math.sin(t * 5) * 2.5 : 8) * p.s);
    ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7); ctx.stroke();
    if (isNext && p.dz < 2400) {
      ctx.fillStyle = '#7a5200'; ctx.font = `800 ${Math.min(26, Math.max(11, 40 * p.s))}px system-ui`;
      ctx.fillText('CINCIN', p.x, p.y - r - 8);
    }
  }
  // falling parcels
  for (const p of g.falling) {
    const q = project(g, p.x, p.alt, p.z, W, H);
    if (!q) continue;
    ctx.font = `${Math.max(12, 60 * q.s)}px system-ui`;
    ctx.fillText('🪂', q.x, q.y);
  }
  // rain / fog
  const w = g.world.weather;
  if (w.rain) {
    ctx.strokeStyle = 'rgba(200,225,245,0.5)'; ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let i = 0; i < 90 * w.rain; i++) {
      const rx = (i * 173 + t * 620) % W, ry = (i * 291 + t * 900) % H;
      ctx.moveTo(rx, ry); ctx.lineTo(rx - 5, ry + 15);
    }
    ctx.stroke();
  }
  if (w.fog > 0.12) { ctx.fillStyle = `rgba(235,242,245,${w.fog * 0.42})`; ctx.fillRect(0, horizon - 60, W, H * 0.5); }
  drawAircraft(ctx, g, W, H, t);
  drawHud(ctx, g, W, H);
}

function drawRunway(ctx, g, W, H) {
  const z0 = g.world.length - 700, z1 = g.world.length;
  const a = project(g, -60, 0, z0, W, H), b = project(g, 60, 0, z0, W, H);
  const c = project(g, 60, 0, z1, W, H), d = project(g, -60, 0, z1, W, H);
  if (!a || !b || !c || !d) return;
  ctx.fillStyle = '#3c4653';
  ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(c.x, c.y); ctx.lineTo(d.x, d.y); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo((a.x + b.x) / 2, a.y); ctx.lineTo((c.x + d.x) / 2, c.y); ctx.stroke();
  ctx.fillStyle = '#ffd166'; ctx.font = '800 15px system-ui'; ctx.textAlign = 'center';
  ctx.fillText('LANDASAN ' + g.world.route.to.toUpperCase(), (a.x + b.x) / 2, a.y - 10);
}

export function drawAircraft(ctx, g, W, H, t) {
  const cx = W / 2 + g.bank * 26, cy = H * 0.74 + Math.sin(t * 2.2) * 3 - g.pitch * 12;
  const shakeX = g.shake ? (Math.random() - 0.5) * 14 * g.shake : 0;
  ctx.save(); ctx.translate(cx + shakeX, cy); ctx.rotate(g.bank * 0.42);
  const plane = g.plane;
  // wings
  ctx.fillStyle = plane.wing;
  ctx.beginPath(); ctx.moveTo(-215, 26); ctx.lineTo(-38, -6); ctx.lineTo(-30, 20); ctx.lineTo(-205, 48); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(215, 26); ctx.lineTo(38, -6); ctx.lineTo(30, 20); ctx.lineTo(205, 48); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.16)';
  ctx.fillRect(-215, 40, 180, 7); ctx.fillRect(35, 40, 180, 7);
  // lit lanterns along the wings: one per delivered parcel (the twist, visible)
  for (let i = 0; i < 12; i++) {
    const side = i % 2 ? 1 : -1, slot = Math.floor(i / 2);
    const lx = side * (62 + slot * 30), ly = 16 + slot * 5;
    const lit = i < g.lanterns;
    if (lit) {
      const glow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 30);
      glow.addColorStop(0, 'rgba(255,209,102,0.85)'); glow.addColorStop(1, 'rgba(255,209,102,0)');
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(lx, ly, 30, 0, 7); ctx.fill();
    }
    ctx.fillStyle = lit ? '#ffd166' : 'rgba(90,90,90,0.55)';
    ctx.beginPath(); ctx.ellipse(lx, ly, 8, 11, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(90,50,0,0.7)'; ctx.lineWidth = 1.4; ctx.stroke();
  }
  // fuselage + tail
  ctx.fillStyle = plane.color;
  ctx.beginPath(); ctx.ellipse(0, 2, 38, 56, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-52, 66); ctx.lineTo(0, 44); ctx.lineTo(52, 66); ctx.lineTo(40, 82); ctx.lineTo(-40, 82); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#dff3fb';
  ctx.beginPath(); ctx.ellipse(0, -22, 24, 34, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#274b63';
  ctx.beginPath(); ctx.ellipse(0, -30, 15, 20, 0, 0, 7); ctx.fill();
  // propeller blur
  ctx.fillStyle = 'rgba(40,40,40,0.28)';
  ctx.beginPath(); ctx.ellipse(0, -72, 58, 9, Math.sin(t * 40) * 0.4, 0, 7); ctx.fill();
  ctx.fillStyle = '#333'; ctx.beginPath(); ctx.arc(0, -70, 8, 0, 7); ctx.fill();
  ctx.restore();
}

function gauge(ctx, x, y, r, label, value, frac, color) {
  ctx.fillStyle = 'rgba(12,26,40,0.82)';
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  ctx.strokeStyle = '#9fd8e8'; ctx.lineWidth = 2; ctx.stroke();
  const a0 = Math.PI * 0.75, a1 = a0 + Math.max(0, Math.min(1, frac)) * Math.PI * 1.5;
  ctx.strokeStyle = color; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(x, y, r - 7, a0, a1); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.textAlign = 'center';
  ctx.font = `800 ${r * 0.52}px system-ui`; ctx.fillText(value, x, y + r * 0.12);
  ctx.font = `700 ${r * 0.3}px system-ui`; ctx.fillStyle = '#bfe3f2';
  ctx.fillText(label, x, y + r * 0.58);
}

export function drawHud(ctx, g, W, H) {
  const headingDeg = ((g.heading * 180 / Math.PI) % 360 + 360) % 360;
  gauge(ctx, 76, H - 76, 58, 'ALT m', String(Math.round(g.alt)), g.alt / 320, '#7be495');
  gauge(ctx, 196, H - 76, 58, 'KM/J', String(Math.round(g.speed * 3.6)), g.speed / 130, '#ffd166');
  gauge(ctx, W - 76, H - 76, 58, 'BENSIN', String(Math.max(0, Math.round(g.fuel))), g.fuel / g.plane.fuel, g.fuel < 22 ? '#ff6b6b' : '#6bcbef');
  gauge(ctx, W - 196, H - 76, 58, 'LAMBUNG', String(Math.max(0, Math.round(g.hull))), g.hull / g.plane.hull, g.hull < 40 ? '#ff6b6b' : '#f2a03d');
  // compass strip
  ctx.fillStyle = 'rgba(12,26,40,0.82)';
  roundRect(ctx, W / 2 - 170, 14, 340, 44, 10); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.font = '800 20px system-ui';
  const dirs = ['U', 'TL', 'T', 'TG', 'S', 'BD', 'B', 'BL'];
  ctx.fillText(`${dirs[Math.round(headingDeg / 45) % 8]}  ${String(Math.round(headingDeg)).padStart(3, '0')}°`, W / 2, 43);
  // artificial horizon
  ctx.save(); ctx.beginPath(); ctx.arc(330, H - 76, 50, 0, 7); ctx.clip();
  ctx.translate(330, H - 76); ctx.rotate(-g.bank * 0.6);
  ctx.fillStyle = '#4a90c4'; ctx.fillRect(-70, -70 + g.pitch * 26, 140, 70);
  ctx.fillStyle = '#8a6b4f'; ctx.fillRect(-70, g.pitch * 26, 140, 70);
  ctx.restore();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(300, H - 76); ctx.lineTo(322, H - 76); ctx.moveTo(338, H - 76); ctx.lineTo(360, H - 76); ctx.stroke();
  // route / score panel
  ctx.fillStyle = 'rgba(12,26,40,0.82)';
  roundRect(ctx, 14, 14, 372, 104, 12); ctx.fill();
  ctx.fillStyle = '#ffd166'; ctx.textAlign = 'left'; ctx.font = '800 19px system-ui';
  ctx.fillText(`${g.world.route.from} → ${g.world.route.to}`, 28, 42);
  ctx.fillStyle = '#fff'; ctx.font = '700 16px system-ui';
  ctx.fillText(`Cincin ${g.ringsHit}/${g.world.rings.length}   Paket ${g.parcelsDone}/${g.world.pads.length}   🏮 ${g.lanterns}`, 28, 70);
  ctx.fillText(`Skor ${g.score}   Cuaca ${g.world.weather.name}`, 28, 96);
  // throttle bar
  ctx.fillStyle = 'rgba(12,26,40,0.82)'; roundRect(ctx, W - 344, 14, 330, 54, 12); ctx.fill();
  ctx.fillStyle = '#bfe3f2'; ctx.font = '700 14px system-ui'; ctx.fillText('GAS (W/S)', W - 328, 36);
  ctx.fillStyle = '#274b63'; roundRect(ctx, W - 328, 44, 298, 14, 7); ctx.fill();
  ctx.fillStyle = '#ffd166'; roundRect(ctx, W - 328, 44, 298 * g.throttle, 14, 7); ctx.fill();
  if (g.messageT > 0) {
    ctx.font = '800 30px system-ui'; ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(12,26,40,0.75)';
    const wdt = ctx.measureText(g.message).width + 44;
    roundRect(ctx, W / 2 - wdt / 2, H * 0.2, wdt, 48, 14); ctx.fill();
    ctx.fillStyle = '#ffe9a8'; ctx.fillText(g.message, W / 2, H * 0.2 + 34);
  }
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

function mix(hexA, hexB, f, shade) {
  const a = parseInt(hexA.slice(1), 16), b = parseInt(hexB.slice(1), 16);
  const ch = (sh) => Math.round((((a >> sh) & 255) * (1 - f) + ((b >> sh) & 255) * f) * (0.55 + shade * 0.45));
  return `rgb(${ch(16)},${ch(8)},${ch(0)})`;
}
