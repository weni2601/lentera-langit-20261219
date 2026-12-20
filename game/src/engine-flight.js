// LENTERA LANGIT flight engine: pure logic, no DOM. Deterministic per seed.
// Twist: every parcel you deliver lights a lantern on your wing. Lanterns are
// score AND weight — each lit lantern makes the plane slower to turn and
// hungrier for fuel, so delivery order is a real decision, not a checklist.
import { ROUTES_12, AIRCRAFT_4, WEATHER_6, PARCEL_TYPES_12, LANDMARKS_48 } from './routes-12.js';

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export function buildRoute(routeIndex, seed) {
  const route = ROUTES_12[routeIndex % ROUTES_12.length];
  const rng = makeRng(seed * 7919 + routeIndex * 104729 + 13);
  const rings = [];
  let x = 0, alt = 120;
  for (let i = 0; i < route.rings; i++) {
    x = Math.max(-260, Math.min(260, x + (rng() - 0.5) * 300));
    alt = Math.max(60, Math.min(240, alt + (rng() - 0.5) * 110));
    rings.push({ x, alt, z: 600 + i * 700, r: 46, hit: false, missed: false });
  }
  const pads = [];
  for (let i = 0; i < route.parcels; i++) {
    pads.push({
      x: (rng() - 0.5) * 420, z: 950 + i * 1400 + rng() * 500,
      type: PARCEL_TYPES_12[Math.floor(rng() * PARCEL_TYPES_12.length)],
      delivered: false, r: 69, // generous pad: readable target, fair drop window
    });
  }
  const landmarks = [];
  for (let i = 0; i < 4; i++) {
    landmarks.push({
      name: LANDMARKS_48[(routeIndex * 4 + i) % LANDMARKS_48.length],
      x: (rng() - 0.5) * 900, z: 400 + i * 1600 + rng() * 600, h: 30 + rng() * 90,
    });
  }
  const length = 600 + route.rings * 700 + 900;
  return { route, rings, pads, landmarks, length, weather: WEATHER_6[route.weather] };
}

export function newFlight({ routeIndex = 0, aircraftIndex = 0, seed = 1, mode = 'kampanye' }) {
  const world = buildRoute(routeIndex, seed);
  const plane = AIRCRAFT_4[aircraftIndex % AIRCRAFT_4.length];
  return {
    mode, routeIndex, seed, world, plane,
    x: 0, alt: 120, z: 0, heading: 0, bank: 0, pitch: 0,
    speed: 62, throttle: 0.62,
    fuel: plane.fuel, hull: plane.hull,
    lanterns: 0, score: 0, ringsHit: 0, parcelsDone: 0,
    parcelsAboard: world.pads.length, falling: [],
    time: 0, state: 'flying', message: '', messageT: 0, shake: 0,
    flash: '', flashT: 0,
  };
}

// input: {pitch:-1..1, bank:-1..1, throttle:-1..1, drop:bool}
export function stepFlight(g, input, dt) {
  if (g.state !== 'flying') return g;
  const w = g.world.weather;
  const weight = 1 + g.lanterns * 0.045; // lit lanterns are weight
  g.time += dt;
  g.throttle = clamp(g.throttle + (input.throttle || 0) * dt * 0.55, 0.15, 1);
  const targetSpeed = (34 + g.throttle * 78) * g.plane.speed / Math.sqrt(weight);
  g.speed += (targetSpeed - g.speed) * Math.min(1, dt * 0.9);
  g.bank += ((input.bank || 0) - g.bank) * Math.min(1, dt * 4);
  g.pitch += ((input.pitch || 0) - g.pitch) * Math.min(1, dt * 4);
  g.heading += g.bank * dt * 0.55 * g.plane.turn / weight;
  const windPush = Math.sin(g.time * 0.7 + g.z * 0.001) * w.gust * 14 + w.wind * 9;
  g.x += (Math.sin(g.heading) * g.speed + windPush) * dt;
  g.z += Math.cos(g.heading) * g.speed * dt;
  g.alt += g.pitch * dt * 46 * (g.speed / 70) - dt * Math.max(0, 44 - g.speed) * 0.55;
  g.x = clamp(g.x, -520, 520);
  g.alt = clamp(g.alt, 0, 320);
  if (g.mode !== 'bebas') {
    g.fuel -= dt * (0.3 + g.throttle * 0.62) * weight;
    if (g.fuel <= 0) { g.fuel = 0; g.throttle = 0.15; say(g, 'Bensin habis! Meluncur ke landasan…'); }
  }
  // rings
  for (const ring of g.world.rings) {
    if (ring.hit || ring.missed) continue;
    if (g.z >= ring.z) {
      const d = Math.hypot(g.x - ring.x, g.alt - ring.alt);
      if (d <= ring.r) {
        ring.hit = true; g.ringsHit++;
        const pts = 100 + Math.round((1 - d / ring.r) * 100);
        g.score += pts; say(g, `Cincin! +${pts}`);
      } else { ring.missed = true; say(g, 'Cincin terlewat'); }
    }
  }
  // parcel drop: falls with forward momentum, wind drifts it
  if (input.drop && g.parcelsAboard > 0) {
    g.parcelsAboard--;
    g.falling.push({ x: g.x, alt: g.alt, z: g.z, vz: g.speed * 0.82, vx: Math.sin(g.heading) * g.speed });
    say(g, 'Paket dijatuhkan!');
  }
  for (const p of g.falling) {
    p.alt -= dt * 34; p.z += p.vz * dt; p.x += (p.vx + w.wind * 22) * dt;
    if (p.alt <= 0 && !p.landed) {
      p.landed = true;
      const pad = g.world.pads.find((q) => !q.delivered && Math.hypot(p.x - q.x, p.z - q.z) <= q.r);
      if (pad) {
        pad.delivered = true; g.parcelsDone++; g.lanterns++;
        g.score += 250; say(g, `Terkirim: ${pad.type}! Lentera menyala (${g.lanterns}) +250`);
        g.flash = '+1 LENTERA  /  +BEBAN'; g.flashT = 1.7;
      } else say(g, 'Paket meleset dari sasaran');
    }
  }
  g.falling = g.falling.filter((p) => !p.landed);
  // ground contact
  if (g.alt <= 2) {
    const onRunway = g.z > g.world.length - 700 && Math.abs(g.x) < 60;
    if (onRunway && g.speed < 78) {
      g.state = 'landed';
      g.score += Math.round(g.fuel) * 2 + g.hull * 2;
      say(g, 'Mendarat mulus!');
    } else if (g.speed >= 78 || !onRunway) {
      g.hull -= 34; g.shake = 1; g.alt = 26; g.speed *= 0.72;
      say(g, g.hull > 0 ? 'Benturan! Lambung rusak' : 'Pesawat jatuh');
      if (g.hull <= 0) { g.hull = 0; g.state = 'crashed'; }
    }
  }
  if (g.z >= g.world.length && g.state === 'flying') {
    // flew past the strip: turn-around grace, count as landed if slow & low else missed approach
    if (g.alt < 60 && g.speed < 85) { g.state = 'landed'; g.score += Math.round(g.fuel) * 2; say(g, 'Mendarat di ujung landasan!'); }
    else { g.state = 'missed'; say(g, 'Landasan terlewat — putar balik besok'); }
  }
  if (g.messageT > 0) g.messageT -= dt;
  if (g.flashT > 0) g.flashT -= dt;
  if (g.shake > 0) g.shake = Math.max(0, g.shake - dt * 2);
  return g;
}

// Where a parcel dropped right now will land: same momentum + wind drift
// the falling-parcel step applies, solved in closed form for the reticle.
export function dropPrediction(g) {
  const fallTime = Math.max(0, g.alt) / 34;
  const vx = Math.sin(g.heading) * g.speed + g.world.weather.wind * 22;
  return {
    x: g.x + vx * fallTime,
    z: g.z + g.speed * 0.82 * fallTime,
    fallTime,
  };
}

// The twist in numbers, for the HUD: lanterns are score and weight at once.
export function lanternStats(g) {
  const weight = 1 + g.lanterns * 0.045;
  return {
    lanterns: g.lanterns,
    scoreBonus: g.lanterns * 250,
    turnPenaltyPct: Math.round((1 - 1 / weight) * 100),
    fuelPenaltyPct: Math.round((weight - 1) * 100),
  };
}

function say(g, text) { g.message = text; g.messageT = 2.6; }
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

// Autopilot used by ?demo= and the headless tests: aims at the next ring,
// drops parcels over pads, then lines up and lands.
export function autopilotInput(g) {
  const input = { pitch: 0, bank: 0, throttle: 0, drop: false };
  const nextRing = g.world.rings.find((r) => !r.hit && !r.missed && r.z > g.z - 40);
  const nextPad = g.world.pads.find((p) => !p.delivered && p.z > g.z);
  let tx = 0, talt = 110;
  const landing = !nextRing && g.z > g.world.length - 1600;
  if (landing) { tx = 0; talt = Math.max(4, 110 * (g.world.length - g.z) / 1600); }
  else if (nextPad && g.parcelsAboard > 0 && (!nextRing || nextPad.z < nextRing.z + 350)) {
    // steer to the release point, not the pad: momentum + wind carry it home
    const fallTime = 88 / 34;
    tx = nextPad.x - g.world.weather.wind * 22 * fallTime; talt = 88;
  }
  else if (nextRing) { tx = nextRing.x; talt = nextRing.alt; }
  const tz = landing ? g.world.length : nextPad && g.parcelsAboard > 0 && (!nextRing || nextPad.z < nextRing.z + 350) ? nextPad.z : nextRing ? nextRing.z : g.world.length;
  const desiredHeading = Math.atan2(tx - g.x, Math.max(120, tz - g.z));
  let headingErr = desiredHeading - g.heading;
  while (headingErr > Math.PI) headingErr -= Math.PI * 2;
  while (headingErr < -Math.PI) headingErr += Math.PI * 2;
  input.bank = clamp(headingErr * 2.4, -1, 1);
  input.pitch = clamp((talt - g.alt) / 55, -1, 1);
  const wantThrottle = landing ? 0.28 : 0.72;
  input.throttle = clamp((wantThrottle - g.throttle) * 3, -1, 1);
  if (nextPad && g.parcelsAboard > 0 && g.falling.length === 0) {
    const pred = dropPrediction(g);
    const err = Math.hypot(pred.x - nextPad.x, pred.z - nextPad.z);
    if (err <= nextPad.r * 0.72) input.drop = true;
  }
  return input;
}

export function runDemo(seed = 1, routeIndex = 0, aircraftIndex = 0) {
  const g = newFlight({ routeIndex, aircraftIndex, seed });
  let steps = 0;
  while (g.state === 'flying' && steps < 60 * 600) { stepFlight(g, autopilotInput(g), 1 / 60); steps++; }
  return {
    state: g.state, score: g.score, ringsHit: g.ringsHit, rings: g.world.rings.length,
    parcelsDone: g.parcelsDone, parcels: g.world.pads.length, lanterns: g.lanterns,
    fuel: Math.round(g.fuel), hull: g.hull, seconds: Math.round(g.time),
  };
}
