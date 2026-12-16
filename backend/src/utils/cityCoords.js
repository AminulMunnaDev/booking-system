// Geographic centers and common bus terminal coordinates across Bangladesh cities.
// Used for map centering, route polyline fallbacks, and seeding company counters.

const CITY_CENTERS = {
  dhaka: { city: "Dhaka", lat: 23.8103, lng: 90.4125 },
  chattogram: { city: "Chattogram", lat: 22.3569, lng: 91.7832 },
  chittagong: { city: "Chattogram", lat: 22.3569, lng: 91.7832 },
  sylhet: { city: "Sylhet", lat: 24.8949, lng: 91.8687 },
  "cox's bazar": { city: "Cox's Bazar", lat: 21.4272, lng: 92.0058 },
  "coxs bazar": { city: "Cox's Bazar", lat: 21.4272, lng: 92.0058 },
  rajshahi: { city: "Rajshahi", lat: 24.3745, lng: 88.6042 },
  khulna: { city: "Khulna", lat: 22.8456, lng: 89.5403 },
  rangpur: { city: "Rangpur", lat: 25.7439, lng: 89.2752 },
  barishal: { city: "Barishal", lat: 22.701, lng: 90.3535 },
  barisal: { city: "Barishal", lat: 22.701, lng: 90.3535 },
  cumilla: { city: "Cumilla", lat: 23.4607, lng: 91.1809 },
  comilla: { city: "Cumilla", lat: 23.4607, lng: 91.1809 },
  bogura: { city: "Bogura", lat: 24.8465, lng: 89.3773 },
  bogra: { city: "Bogura", lat: 24.8465, lng: 89.3773 },
  mymensingh: { city: "Mymensingh", lat: 24.7471, lng: 90.4203 },
  jessore: { city: "Jashore", lat: 23.1664, lng: 89.2081 },
  jashore: { city: "Jashore", lat: 23.1664, lng: 89.2081 },
};

const COUNTER_TEMPLATES = {
  dhaka: [
    {
      area: "Kallyanpur",
      address: "Mirpur Rd, Kallyanpur Bus Stand, Dhaka 1207",
      landmark: "Opposite Kallyanpur Girls School",
      lat: 23.7746,
      lng: 90.3611,
    },
    {
      area: "Arambagh",
      address: "Inner Circular Rd, Arambagh, Motijheel, Dhaka 1000",
      landmark: "Near Notre Dame College",
      lat: 23.7327,
      lng: 90.4189,
    },
    {
      area: "Gabtoli",
      address: "Gabtoli Inter-District Terminal, Mirpur, Dhaka 1216",
      landmark: "Main Terminal Counter Row",
      lat: 23.7764,
      lng: 90.3446,
    },
  ],
  chattogram: [
    {
      area: "Dampara",
      address: "110 CDA Ave, Dampara, Chattogram 4000",
      landmark: "Near WASA Circle",
      lat: 22.3519,
      lng: 91.8195,
    },
    {
      area: "AK Khan",
      address: "AK Khan Gate, Pahartali, Chattogram 4202",
      landmark: "Highway Entry Counter",
      lat: 22.3694,
      lng: 91.7972,
    },
  ],
  sylhet: [
    {
      area: "Kadamtali",
      address: "Kadamtali Central Bus Terminal, Sylhet 3100",
      landmark: "Main Gate Counter Bay",
      lat: 24.8834,
      lng: 91.8648,
    },
    {
      area: "Humayun Rashid Chattar",
      address: "South Surma Highway Crossing, Sylhet",
      landmark: "Beside Roundabout",
      lat: 24.8789,
      lng: 91.8705,
    },
  ],
  "cox's bazar": [
    {
      area: "Kolatoli",
      address: "Kolatoli Dolphin Mor, Cox's Bazar 4700",
      landmark: "Near Marine Drive Junction",
      lat: 21.4186,
      lng: 91.9841,
    },
    {
      area: "Jhautala",
      address: "Main Road, Jhautala, Cox's Bazar 4700",
      landmark: "Opposite Radiant Fish World",
      lat: 21.4384,
      lng: 91.9781,
    },
  ],
  rajshahi: [
    {
      area: "Shiroil",
      address: "Station Rd, Shiroil Bus Stand, Rajshahi 6000",
      landmark: "Near Rajshahi Railway Station",
      lat: 24.3728,
      lng: 88.6054,
    },
  ],
  khulna: [
    {
      area: "Sonadanga",
      address: "Sonadanga Bus Terminal, Khulna 9100",
      landmark: "Terminal Main Entrance",
      lat: 22.8168,
      lng: 89.5432,
    },
    {
      area: "Royal More",
      address: "Khan Jahan Ali Rd, Royal More, Khulna",
      landmark: "City Center Counter",
      lat: 22.8117,
      lng: 89.5613,
    },
  ],
  rangpur: [
    {
      area: "Kamarkatcha Terminal",
      address: "Central Bus Terminal, Rangpur 5400",
      landmark: "Near Terminal Gate 2",
      lat: 25.7544,
      lng: 89.2297,
    },
    {
      area: "Jahaj Company More",
      address: "Station Rd, Jahaj Company More, Rangpur",
      landmark: "City Point Counter",
      lat: 25.7484,
      lng: 89.2512,
    },
  ],
  barishal: [
    {
      area: "Nathullabad",
      address: "Nathullabad Central Bus Terminal, Barishal 8200",
      landmark: "Main Highway Terminal",
      lat: 22.7176,
      lng: 90.3484,
    },
  ],
};

function normalizeCityKey(name) {
  return String(name || "").trim().toLowerCase();
}

function getCityCenter(city) {
  const key = normalizeCityKey(city);
  return CITY_CENTERS[key] || null;
}

function getCityTemplates(city) {
  const key = normalizeCityKey(city);
  if (key === "chittagong") return COUNTER_TEMPLATES.chattogram;
  if (key === "coxs bazar") return COUNTER_TEMPLATES["cox's bazar"];
  if (key === "barisal") return COUNTER_TEMPLATES.barishal;
  return COUNTER_TEMPLATES[key] || null;
}

module.exports = { getCityCenter, getCityTemplates, normalizeCityKey };
