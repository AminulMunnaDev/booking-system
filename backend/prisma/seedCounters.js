const prisma = require("../src/config/prisma");
const { getCityCenter, getCityTemplates } = require("../src/utils/cityCoords");

async function seedCountersIfEmpty() {
  const existingCount = await prisma.busCounter.count();
  if (existingCount > 0) {
    console.log(`BusCounter already populated (${existingCount} counters).`);
    return;
  }

  const [buses, routes] = await Promise.all([
    prisma.bus.findMany({ orderBy: { id: "asc" } }),
    prisma.route.findMany({ orderBy: { id: "asc" } }),
  ]);

  if (buses.length === 0 || routes.length === 0) {
    console.log("No buses or routes found yet; skipping BusCounter seed.");
    return;
  }

  const cities = [...new Set(routes.flatMap((r) => [r.fromCity, r.toCity]))];
  const created = [];

  for (let bIdx = 0; bIdx < buses.length; bIdx++) {
    const bus = buses[bIdx];
    const shortBus = bus.name.split(" ")[0];

    for (const city of cities) {
      const templates = getCityTemplates(city);
      const center = getCityCenter(city) || { lat: 23.8103, lng: 90.4125 };

      const cityTemplates = templates || [
        {
          area: "Central Terminal",
          address: `Main Bus Terminal, ${city}`,
          landmark: `${city} Town Center`,
          lat: center.lat,
          lng: center.lng,
        },
      ];

      for (let tIdx = 0; tIdx < cityTemplates.length; tIdx++) {
        const tpl = cityTemplates[tIdx];
        // Slight offset per bus company so markers for different operators never sit directly on top of each other
        const jitterLat = (bIdx - 1) * 0.0022;
        const jitterLng = ((bIdx % 3) - 1) * 0.0025;

        created.push({
          busId: bus.id,
          city,
          name: `${shortBus} — ${tpl.area} Counter`,
          address: tpl.address,
          landmark: tpl.landmark,
          phone: `017${String(10000000 + bIdx * 1000 + tIdx * 37).slice(0, 8)}`,
          latitude: Number((tpl.lat + jitterLat).toFixed(6)),
          longitude: Number((tpl.lng + jitterLng).toFixed(6)),
        });
      }
    }
  }

  if (created.length > 0) {
    await prisma.busCounter.createMany({ data: created });
    console.log(`Seeded ${created.length} BusCounter rows across ${buses.length} buses and ${cities.length} cities.`);
  }
}

module.exports = seedCountersIfEmpty;

if (require.main === module) {
  require("dotenv").config();
  seedCountersIfEmpty()
    .catch((e) => {
      console.error(e);
      process.exit(1);
    })
    .finally(() => prisma.$disconnect());
}
