// LENTERA LANGIT — archipelago air-mail flight game.
// Twist: every parcel delivered lights a lantern on your wing; lanterns are
// score and weight, so each delivery changes how the plane flies.
// Depth: 12 routes · 96 sky rings · 36 parcels · 48 landmarks ·
//        4 aircraft · 6 weather systems · 3 modes.
// Controls: A/D or ←/→ bank · ↑/↓ pitch · W/S throttle · SPACE drop parcel
//           mouse steer (hold) · P pause · M mute · R restart route
import { ROUTES_12, AIRCRAFT_4, WEATHER_6, MODES_3, depthCounts } from './routes-12.js';
import { newFlight, stepFlight, autopilotInput, runDemo } from './engine-flight.js';
import { drawScene, roundRect } from './render-sky.js';
import { initAudio, setEngine, sfx, toggleMute } from './audio-synth.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const W = 1280, H = 720;
canvas.width = W; canvas.height = H;
const params = new URLSearchParams(location.search);
const counts = depthCounts();

let screen = 'title'; // title | routes | flying | result | campaign-win
let mode = 'kampanye', aircraftIndex = 0, routeIndex = 0;
let g = null, paused = false, totalScore = 0, totalLanterns = 0, routesDone = 0;
const keys = {};
let mouse = null, lastMsg = '';

function startRoute(idx) {
  routeIndex = idx;
  const seed = mode === 'harian' ? Number(new Date().toISOString().slice(0, 10).replaceAll('-', '')) : 20261219;
  g = newFlight({ routeIndex: idx, aircraftIndex, seed, mode });
  screen = 'flying'; paused = false; lastMsg = '';
}

function finishRoute() {
  totalScore += g.score; totalLanterns += g.lanterns;
  if (g.state === 'landed') routesDone++;
  screen = (mode === 'kampanye' && routeIndex === ROUTES_12.length - 1 && g.state === 'landed')
    ? 'campaign-win' : 'result';
  setEngine(0, false);
  if (g.state === 'landed') sfx.land(); else sfx.thud();
}

function inputFromKeys() {
  const input = { pitch: 0, bank: 0, throttle: 0, drop: false };
  if (keys.ArrowLeft || keys.KeyA) input.bank -= 1;
  if (keys.ArrowRight || keys.KeyD) input.bank += 1;
  if (keys.ArrowUp) input.pitch += 1;
  if (keys.ArrowDown) input.pitch -= 1;
  if (keys.KeyW) input.throttle += 1;
  if (keys.KeyS) input.throttle -= 1;
  if (mouse) {
    input.bank += Math.max(-1, Math.min(1, (mouse.x - W / 2) / 320));
    input.pitch += Math.max(-1, Math.min(1, (H * 0.45 - mouse.y) / 260));
  }
  if (keys.Space) { input.drop = true; keys.Space = false; }
  return input;
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  const t = now / 1000;
  if (screen === 'flying' && g && !paused) {
    const before = g.message;
    stepFlight(g, inputFromKeys(), dt);
    if (g.message !== before && g.message) {
      if (g.message.startsWith('Cincin!')) sfx.ring();
      else if (g.message.startsWith('Terkirim')) sfx.deliver();
      else if (g.message.startsWith('Paket dijatuhkan')) sfx.drop();
      else if (g.message.startsWith('Benturan')) sfx.thud();
    }
    setEngine(g.throttle, true);
    if (g.state !== 'flying') finishRoute();
  }
  draw(t);
  requestAnimationFrame(frame);
}

function backdrop(t) {
  if (!g) {
    g = newFlight({ routeIndex: 9, aircraftIndex, seed: 7 });
    g.lanterns = 8; g.z = 2350; g.alt = 148; g.x = -30; g.score = 1450;
    g.ringsHit = 4; g.parcelsDone = 2; g.hideHud = true;
    // a parcel mid-fall toward a glowing pad ahead: the game in one glance
    const pad = g.world.pads.find((p) => !p.delivered);
    if (pad) { pad.x = 390; pad.z = g.z + 1100; }
    g.falling = [{ x: 230, alt: 8, z: g.z + 460, vz: 50, vx: 0 }];
  }
  g.hideHud = true; // menu screens: clean scene, no instruments
  drawScene(ctx, g, W, H, t);
}

function panel(x, y, w, h) {
  ctx.fillStyle = 'rgba(10,24,40,0.88)'; roundRect(ctx, x, y, w, h, 18); ctx.fill();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.5; ctx.stroke();
}

function drawTitle(t) {
  backdrop(t); // sunset scene, lantern-lit wing, parcel falling to its pad
  panel(150, 26, 980, 392);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd166'; ctx.font = '900 72px system-ui';
  ctx.fillText('🏮 LENTERA LANGIT', W / 2, 102);
  // the twist, readable in three seconds
  ctx.font = '900 46px system-ui';
  ctx.lineWidth = 9; ctx.strokeStyle = 'rgba(90,50,0,0.9)';
  ctx.strokeText('SKOR NAIK = PESAWAT MAKIN BERAT', W / 2, 162);
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText('SKOR NAIK = PESAWAT MAKIN BERAT', W / 2, 162);
  ctx.fillStyle = '#fff'; ctx.font = '700 23px system-ui';
  ctx.fillText('Tiap paket terkirim menyalakan lentera di sayap: skor +250,', W / 2, 200);
  ctx.fillText('tapi belok melambat dan bensin makin boros. Urutan antar = strategi!', W / 2, 232);
  ctx.fillStyle = '#bfe3f2'; ctx.font = '800 24px system-ui';
  ctx.fillText(`${counts.routes} rute · ${counts.rings} cincin · ${counts.parcels} paket · ${counts.landmarks} landmark · ${counts.aircraft} pesawat · ${counts.weather} cuaca · ${counts.modes} mode`, W / 2, 272);
  MODES_3.forEach((m, i) => {
    const x = 205 + i * 300;
    ctx.fillStyle = mode === m.id ? '#ffd166' : 'rgba(255,255,255,0.14)';
    roundRect(ctx, x, 292, 282, 48, 12); ctx.fill();
    ctx.fillStyle = mode === m.id ? '#20303f' : '#fff'; ctx.font = '800 21px system-ui';
    ctx.fillText(`${i + 1}. ${m.name}`, x + 141, 324);
  });
  ctx.fillStyle = '#fff'; ctx.font = '700 19px system-ui';
  ctx.fillText(`Pesawat: ◀ ${AIRCRAFT_4[aircraftIndex].name} ▶  (←/→ ganti)`, W / 2, 372);
  ctx.fillStyle = '#ffd166'; ctx.font = '900 22px system-ui';
  ctx.fillText('ENTER — terbang!  A/D belok · ↑↓ naik-turun · W/S gas · SPASI jatuhkan paket', W / 2, 402);
}

function drawRoutes(t) {
  backdrop(t);
  panel(120, 30, 1040, 660);
  ctx.textAlign = 'center'; ctx.fillStyle = '#ffd166'; ctx.font = '900 42px system-ui';
  ctx.fillText('ATLAS 12 RUTE POS UDARA', W / 2, 84);
  ctx.fillStyle = '#bfe3f2'; ctx.font = '800 21px system-ui';
  ctx.fillText(`${counts.routes} rute · ${counts.rings} cincin · ${counts.parcels} paket · ${counts.landmarks} landmark`, W / 2, 116);
  ROUTES_12.forEach((r, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const x = 152 + col * 336, y = 132 + row * 126;
    ctx.fillStyle = i === routeIndex ? '#ffd166' : 'rgba(255,255,255,0.13)';
    roundRect(ctx, x, y, 312, 112, 14); ctx.fill();
    ctx.fillStyle = i === routeIndex ? '#20303f' : '#fff'; ctx.textAlign = 'left';
    ctx.font = '800 20px system-ui'; ctx.fillText(`${i + 1}. ${r.name}`, x + 15, y + 30);
    ctx.font = '600 15px system-ui';
    ctx.fillText(`${r.from} → ${r.to}`, x + 15, y + 54);
    ctx.fillText(`⭕ ${r.rings} cincin   📦 ${r.parcels} paket   🏛 4 landmark`, x + 15, y + 78);
    ctx.fillText(`🌦 ${WEATHER_6[r.weather].name} · ${r.time} · ✈ ${AIRCRAFT_4[i % 4].name.split(' ')[0]}`, x + 15, y + 100);
  });
  ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.font = '700 20px system-ui';
  ctx.fillText('Klik rute / ENTER untuk terbang · ESC kembali', W / 2, 664);
}

function drawResult(t, win) {
  if (g) drawScene(ctx, g, W, H, t);
  panel(340, 130, 600, 430);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd166'; ctx.font = '900 52px system-ui';
  ctx.fillText(win ? '🏆 KAMPANYE TUNTAS!' : g.state === 'landed' ? '🛬 MENDARAT!' : g.state === 'crashed' ? '💥 JATUH' : '🌫️ LANDASAN LEWAT', W / 2, 205);
  ctx.fillStyle = '#fff'; ctx.font = '700 24px system-ui';
  ctx.fillText(`${g.world.route.from} → ${g.world.route.to}`, W / 2, 250);
  ctx.font = '600 22px system-ui';
  ctx.fillText(`Cincin ${g.ringsHit}/${g.world.rings.length} · Paket ${g.parcelsDone}/${g.world.pads.length} · Lentera 🏮 ${g.lanterns}`, W / 2, 298);
  ctx.fillText(`Bensin sisa ${Math.max(0, Math.round(g.fuel))} · Lambung ${Math.max(0, Math.round(g.hull))} · Waktu ${Math.round(g.time)} dtk`, W / 2, 334);
  ctx.fillStyle = '#ffd166'; ctx.font = '900 34px system-ui';
  ctx.fillText(`Skor rute ${g.score}${win ? ` · TOTAL ${totalScore}` : ''}`, W / 2, 392);
  ctx.fillStyle = '#bfe3f2'; ctx.font = '700 20px system-ui';
  ctx.fillText(win ? `12 rute · ${totalLanterns} lentera menyala di sayapmu` : `Rute tuntas ${routesDone}/12 · total skor ${totalScore}`, W / 2, 432);
  ctx.fillStyle = '#fff'; ctx.font = '800 22px system-ui';
  ctx.fillText(mode === 'kampanye' && g.state === 'landed' && !win ? 'ENTER — rute berikutnya · R — ulangi · ESC — menu' : 'ENTER/R — terbang lagi · ESC — menu', W / 2, 500);
}

function draw(t) {
  if (screen === 'title') drawTitle(t);
  else if (screen === 'routes') drawRoutes(t);
  else if (screen === 'result') drawResult(t, false);
  else if (screen === 'campaign-win') drawResult(t, true);
  else if (g) {
    drawScene(ctx, g, W, H, t);
    if (paused) {
      ctx.fillStyle = 'rgba(10,24,40,0.6)'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.font = '900 54px system-ui';
      ctx.fillText('⏸ JEDA — P lanjut', W / 2, H / 2);
    }
  }
}

addEventListener('keydown', (e) => {
  keys[e.code] = true; initAudio();
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
  if (e.code === 'KeyM') toggleMute();
  if (e.code === 'KeyP' && screen === 'flying') paused = !paused;
  if (screen === 'title') {
    if (e.code === 'Digit1') mode = 'kampanye';
    if (e.code === 'Digit2') mode = 'harian';
    if (e.code === 'Digit3') mode = 'bebas';
    if (e.code === 'ArrowLeft') aircraftIndex = (aircraftIndex + 3) % 4;
    if (e.code === 'ArrowRight') aircraftIndex = (aircraftIndex + 1) % 4;
    if (e.code === 'Enter') { sfx.click(); if (mode === 'kampanye') screen = 'routes'; else startRoute(mode === 'harian' ? new Date().getDate() % 12 : 0); }
  } else if (screen === 'routes') {
    if (e.code === 'Enter') startRoute(routeIndex);
    if (e.code === 'Escape') screen = 'title';
  } else if (screen === 'flying' && e.code === 'KeyR') startRoute(routeIndex);
  else if (screen === 'result' || screen === 'campaign-win') {
    if (e.code === 'Enter') {
      if (mode === 'kampanye' && g.state === 'landed' && routeIndex < 11) startRoute(routeIndex + 1);
      else startRoute(routeIndex);
    }
    if (e.code === 'KeyR') startRoute(routeIndex);
    if (e.code === 'Escape') { screen = 'title'; g = null; }
  }
});
addEventListener('keyup', (e) => { keys[e.code] = false; });
canvas.addEventListener('pointerdown', (e) => {
  initAudio();
  const r = canvas.getBoundingClientRect();
  const x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * H / r.height;
  if (screen === 'title') {
    MODES_3.forEach((m, i) => { if (y > 304 + i * 56 && y < 350 + i * 56 && x > 420 && x < 860) mode = m.id; });
    if (y > 486 && y < 526) aircraftIndex = (aircraftIndex + 1) % 4;
    if (y > 548) { if (mode === 'kampanye') screen = 'routes'; else startRoute(0); }
  } else if (screen === 'routes') {
    ROUTES_12.forEach((route, i) => {
      const cx = 152 + (i % 3) * 336, cy = 132 + Math.floor(i / 3) * 126;
      if (x > cx && x < cx + 312 && y > cy && y < cy + 112) startRoute(i);
    });
  } else if (screen === 'flying') mouse = { x, y };
});
canvas.addEventListener('pointermove', (e) => {
  if (!mouse) return;
  const r = canvas.getBoundingClientRect();
  mouse = { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height };
});
addEventListener('pointerup', () => { mouse = null; });

// Deterministic scenes for screenshots and headless verification.
const shot = params.get('shot');
if (shot) {
  const setups = {
    cover: () => { aircraftIndex = 2; g = null; screen = 'title'; },
    flight: () => { g = newFlight({ routeIndex: 0, aircraftIndex: 0, seed: 3 }); g.lanterns = 3; g.z = 1500; g.alt = 132; g.score = 620; g.ringsHit = 2; g.parcelsDone = 1; g.message = 'Terkirim: kopi arabika! Lentera menyala (3) +250'; g.messageT = 9; g.flash = '+1 LENTERA  /  +BEBAN'; g.flashT = 1.2; screen = 'flying'; },
    routes: () => { g = newFlight({ routeIndex: 9, aircraftIndex: 0, seed: 7 }); g.lanterns = 6; g.z = 2600; screen = 'routes'; },
    storm: () => { g = newFlight({ routeIndex: 7, aircraftIndex: 1, seed: 5 }); g.lanterns = 5; g.z = 3100; g.alt = 118; g.bank = 0.45; g.score = 1980; g.ringsHit = 5; g.parcelsDone = 2; g.fuel = 41; screen = 'flying'; },
    win: () => { g = newFlight({ routeIndex: 11, aircraftIndex: 3, seed: 9 }); g.lanterns = 4; g.state = 'landed'; g.score = 2840; g.ringsHit = 8; g.parcelsDone = 4; g.z = g.world.length - 300; g.alt = 6; totalScore = 24180; totalLanterns = 33; screen = 'campaign-win'; },
  };
  (setups[shot] || setups.cover)();
  draw(4.2);
  document.title = 'shot-' + shot;
} else if (params.has('demo')) {
  const seed = Number(params.get('demo')) || 1;
  const results = ROUTES_12.map((r, i) => runDemo(seed, i, i % 4));
  const totals = results.reduce((a, r) => ({
    landed: a.landed + (r.state === 'landed' ? 1 : 0), score: a.score + r.score,
    rings: a.rings + r.ringsHit, parcels: a.parcels + r.parcelsDone, lanterns: a.lanterns + r.lanterns,
  }), { landed: 0, score: 0, rings: 0, parcels: 0, lanterns: 0 });
  window.__demo = { seed, counts, totals, results };
  document.title = 'demo-done';
  g = newFlight({ routeIndex: 9, aircraftIndex: 2, seed: 7 }); g.lanterns = 8; g.z = 2350;
  draw(4.2);
} else {
  requestAnimationFrame(frame);
}
