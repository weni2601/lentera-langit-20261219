# 🏮 LENTERA LANGIT — 12 rute · 96 cincin · 36 paket · 48 landmark · 4 pesawat · 6 cuaca · 3 mode

[![make.fun competition](https://make.fun/badge/best-flight-game-20261219-1200.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)
[![make.fun rank](https://make.fun/badge/best-flight-game-20261219-1200/weni2601/lentera-langit-20261219/rank.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)
[![make.fun reward](https://make.fun/badge/best-flight-game-20261219-1200/weni2601/lentera-langit-20261219/reward.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)

**Twist — SKOR NAIK = PESAWAT MAKIN BERAT:** every parcel you deliver lights
a lantern on your wing (+250 score) — and lit lanterns are weight. Each
delivery makes the plane slower to turn and hungrier for fuel, and the HUD
spells out the trade (`Lentera 7 = Skor +1750 · Beban +7 · belok melambat
24% · bensin boros +32%`), so the order you fly the route is a real decision.

Fly archipelago air-mail: thread sky rings, drop parcels onto glowing pads
with a live drop predictor (momentum + wind drift solved for you, `DROP NOW`
when the reticle is on the pad), manage throttle, fuel and hull through six
weather systems, and land on the strip at the far island.

## Depth (all implemented, counted from the data tables)

- **12 routes** across the archipelago, each with its own sky, sea, terrain and time of day
- **96 sky rings** and **36 parcels** (12 parcel types: kopi arabika, batik sutra, obat demam…)
- **48 named landmarks** — mercusuar, pasar terapung, kawah belerang, pulau penyu…
- **4 aircraft** with different speed / turn / fuel / hull trade-offs
- **6 weather systems** — cerah, angin laut, kabut pagi, hujan rintik, badai sore, senja tenang
- **3 modes** — Kampanye 12 Rute, Rute Harian (seeded), Terbang Bebas

## Controls

`A/D` or `←/→` bank · `↑/↓` pitch · `W/S` throttle · `SPACE` drop parcel ·
hold mouse to steer · `P` pause · `M` mute · `R` restart route

HUD shows altitude, speed, heading compass, fuel, hull, throttle and an
artificial horizon. Sound is synthesized WebAudio (engine hum tracks throttle).

## Run

Open `game/index.html` in a desktop browser — static files, no network, no
build step. `?demo=<seed>` runs the autopilot through all 12 routes;
`?shot=cover|flight|routes|storm|win` renders deterministic scenes.

Entry program: `node main.ts` copies `game/` + `screenshots/` to the output
directory and writes `dossier.json` via the vendored make.fun library.
MIT licensed.
