// LENTERA LANGIT data tables: 12 archipelago mail routes, 96 sky rings,
// 36 parcels, 48 landmarks, 4 aircraft, 6 weather systems, 3 modes.
// Every count claimed on the cover and in the README is counted from these tables.

export const AIRCRAFT_4 = [
  { id: 'capung', name: 'Capung Kayu', speed: 1.0, turn: 1.15, fuel: 100, hull: 100, color: '#e4572e', wing: '#f2a03d', blurb: 'Nimble bamboo mailplane. Forgiving turns.' },
  { id: 'elang', name: 'Elang Baja', speed: 1.22, turn: 0.92, fuel: 88, hull: 110, color: '#2e6f8e', wing: '#9fd8e8', blurb: 'Fast steel courier. Thirsty, tough.' },
  { id: 'kunang', name: 'Kunang Malam', speed: 0.94, turn: 1.05, fuel: 118, hull: 92, color: '#5b4b8a', wing: '#ffd166', blurb: 'Night flyer with lantern racks and big tanks.' },
  { id: 'rajawali', name: 'Rajawali Emas', speed: 1.12, turn: 1.0, fuel: 104, hull: 122, color: '#b8860b', wing: '#ffe9a8', blurb: 'Golden flagship. Balanced, expensive to bend.' },
];

export const WEATHER_6 = [
  { id: 'cerah', name: 'Cerah', wind: 0.0, gust: 0.0, fog: 0.0, rain: 0 },
  { id: 'angin-laut', name: 'Angin Laut', wind: 0.35, gust: 0.15, fog: 0.05, rain: 0 },
  { id: 'kabut-pagi', name: 'Kabut Pagi', wind: 0.1, gust: 0.05, fog: 0.55, rain: 0 },
  { id: 'hujan-rintik', name: 'Hujan Rintik', wind: 0.2, gust: 0.2, fog: 0.25, rain: 1 },
  { id: 'badai-sore', name: 'Badai Sore', wind: 0.7, gust: 0.6, fog: 0.35, rain: 2 },
  { id: 'senja-tenang', name: 'Senja Tenang', wind: 0.05, gust: 0.0, fog: 0.1, rain: 0 },
];

export const PARCEL_TYPES_12 = [
  'surat cinta', 'kopi arabika', 'batik sutra', 'rempah pala', 'bibit padi',
  'obat demam', 'peta laut', 'wayang kulit', 'gula aren', 'teh melati',
  'kerang mutiara', 'buku cerita',
];

// 12 routes. rings sum to 96, parcels sum to 36, landmarks 4 per route = 48.
export const ROUTES_12 = [
  { name: 'Teluk Fajar', from: 'Pelabuhan Aru', to: 'Pulau Sagu', rings: 6, parcels: 2, weather: 0, sky: ['#7ec8e3', '#dff3fb'], sea: '#1d7a8c', land: '#3e9b4f', hill: '#2c7a3f', time: 'Pagi' },
  { name: 'Selat Koral', from: 'Pulau Sagu', to: 'Kota Nelayan', rings: 7, parcels: 3, weather: 1, sky: ['#6fb7dd', '#e8f6fd'], sea: '#1668a0', land: '#57a773', hill: '#3c8560', time: 'Siang' },
  { name: 'Kabut Danau', from: 'Kota Nelayan', to: 'Desa Apung', rings: 7, parcels: 3, weather: 2, sky: ['#a8c3cf', '#eef4f2'], sea: '#4a7d8c', land: '#6a9a6b', hill: '#4d7a52', time: 'Subuh' },
  { name: 'Lereng Kopi', from: 'Desa Apung', to: 'Kebun Tinggi', rings: 8, parcels: 3, weather: 0, sky: ['#87bfe8', '#fdf3d8'], sea: '#2a8ca8', land: '#4c9560', hill: '#356b45', time: 'Pagi' },
  { name: 'Gurun Garam', from: 'Kebun Tinggi', to: 'Oasis Putih', rings: 8, parcels: 3, weather: 1, sky: ['#f2c879', '#fdeeda'], sea: '#3a9bb5', land: '#d9b36c', hill: '#b98f45', time: 'Tengah hari' },
  { name: 'Hutan Hujan', from: 'Oasis Putih', to: 'Kampung Rimba', rings: 8, parcels: 3, weather: 3, sky: ['#7fa8b8', '#dfeeea'], sea: '#2f7d8a', land: '#2e7d46', hill: '#1f5c33', time: 'Sore hujan' },
  { name: 'Kawah Bara', from: 'Kampung Rimba', to: 'Pos Vulkano', rings: 9, parcels: 3, weather: 1, sky: ['#e8a37c', '#fde8d7'], sea: '#4a6b8a', land: '#8a6b4f', hill: '#5f4630', time: 'Senja' },
  { name: 'Badai Selatan', from: 'Pos Vulkano', to: 'Mercusuar Ujung', rings: 9, parcels: 3, weather: 4, sky: ['#5a6b85', '#c9d4e2'], sea: '#274b63', land: '#4f7a5e', hill: '#37573f', time: 'Badai' },
  { name: 'Sawah Bertingkat', from: 'Mercusuar Ujung', to: 'Lumbung Padi', rings: 8, parcels: 3, weather: 0, sky: ['#8fd0e8', '#f4fbdf'], sea: '#2a94a8', land: '#7ab648', hill: '#5c9440', time: 'Pagi' },
  { name: 'Kota Lentera', from: 'Lumbung Padi', to: 'Kota Lentera', rings: 8, parcels: 3, weather: 5, sky: ['#f0a868', '#fde3c8'], sea: '#38618c', land: '#5e8f5a', hill: '#426b42', time: 'Senja' },
  { name: 'Puncak Salju', from: 'Kota Lentera', to: 'Stasiun Awan', rings: 9, parcels: 3, weather: 2, sky: ['#b8d4ea', '#ffffff'], sea: '#5a8ab0', land: '#dfe9ee', hill: '#a8c0cc', time: 'Subuh' },
  { name: 'Pulang Kampung', from: 'Stasiun Awan', to: 'Pelabuhan Aru', rings: 9, parcels: 4, weather: 5, sky: ['#f7b267', '#fff0d6'], sea: '#1d6f8c', land: '#4c9560', hill: '#356b45', time: 'Senja emas' },
];

export const LANDMARKS_48 = [
  'mercusuar', 'jembatan bambu', 'menara air', 'kincir angin',
  'pasar terapung', 'kuil batu', 'dermaga kayu', 'sawah teras',
  'air terjun', 'gua kapur', 'pelabuhan feri', 'taman kota',
  'pabrik teh', 'tambak garam', 'hutan bakau', 'bukit kapur',
  'stasiun kecil', 'menara jam', 'kebun kelapa', 'danau kawah',
  'jembatan gantung', 'benteng tua', 'ladang jagung', 'sungai berkelok',
  'pulau karang', 'teluk sempit', 'gunung kembar', 'lembah kabut',
  'desa nelayan', 'kebun cengkeh', 'sumur minyak tua', 'padang ilalang',
  'hutan pinus', 'rawa gambut', 'tebing kapur', 'muara sungai',
  'kota tua', 'alun-alun', 'menara pandang', 'kebun teh',
  'pelabuhan ikan', 'jembatan baja', 'waduk biru', 'bukit pasir',
  'hutan jati', 'kawah belerang', 'pulau penyu', 'gerbang kota',
];

export const MODES_3 = [
  { id: 'kampanye', name: 'Kampanye 12 Rute', blurb: 'Fly all 12 mail routes. Earn a lantern for every parcel delivered.' },
  { id: 'harian', name: 'Rute Harian', blurb: 'One seeded route a day, stormier, double score.' },
  { id: 'bebas', name: 'Terbang Bebas', blurb: 'Free flight over the archipelago. No fuel, no failing.' },
];

export function depthCounts() {
  return {
    routes: ROUTES_12.length,
    rings: ROUTES_12.reduce((s, r) => s + r.rings, 0),
    parcels: ROUTES_12.reduce((s, r) => s + r.parcels, 0),
    landmarks: LANDMARKS_48.length,
    aircraft: AIRCRAFT_4.length,
    weather: WEATHER_6.length,
    modes: MODES_3.length,
    parcelTypes: PARCEL_TYPES_12.length,
  };
}
