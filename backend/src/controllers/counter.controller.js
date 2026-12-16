const prisma = require("../config/prisma");
const AppError = require("../utils/AppError");
const parseId = require("../utils/parseId");
const { getCityCenter } = require("../utils/cityCoords");

const counterInclude = {
  bus: { select: { id: true, name: true, type: true } },
};

function parseIdsParam(raw) {
  if (!raw) return [];
  return String(raw)
    .split(",")
    .map((v) => Number(v.trim()))
    .filter((n) => Number.isInteger(n) && n > 0);
}

// GET /api/counters?city=&cities=&busId=&busIds=
async function listPublicCounters(req, res, next) {
  try {
    const where = {};
    const cities = req.query.cities
      ? String(req.query.cities)
          .split(",")
          .map((c) => c.trim())
          .filter(Boolean)
      : req.query.city
        ? [String(req.query.city).trim()]
        : [];

    if (cities.length > 0) {
      where.city = { in: cities };
    }

    const busIds = parseIdsParam(req.query.busIds || req.query.busId);
    if (busIds.length > 0) {
      where.OR = [{ busId: { in: busIds } }, { busId: null }];
    }

    const counters = await prisma.busCounter.findMany({
      where,
      include: counterInclude,
      orderBy: [{ city: "asc" }, { name: "asc" }],
    });

    const cityCenters = {};
    cities.forEach((city) => {
      const center = getCityCenter(city);
      if (center) cityCenters[city] = center;
    });

    res.json({ data: counters, cityCenters });
  } catch (err) {
    next(err);
  }
}

// GET /api/admin/counters
async function listCounters(req, res, next) {
  try {
    const where = {};
    if (req.query.city) where.city = String(req.query.city).trim();
    if (req.query.busId) where.busId = parseId(req.query.busId);

    const counters = await prisma.busCounter.findMany({
      where,
      include: {
        ...counterInclude,
        _count: { select: { tripStops: true } },
      },
      orderBy: [{ city: "asc" }, { busId: "asc" }, { name: "asc" }],
    });

    res.json({ data: counters });
  } catch (err) {
    next(err);
  }
}

// POST /api/admin/counters
async function createCounter(req, res, next) {
  try {
    const { busId, city, name, address, landmark, phone, latitude, longitude } = req.body;
    if (busId) {
      const bus = await prisma.bus.findUnique({ where: { id: busId } });
      if (!bus) throw new AppError("Bus not found", 404);
    }

    const counter = await prisma.busCounter.create({
      data: {
        busId: busId || null,
        city,
        name,
        address,
        landmark: landmark || null,
        phone: phone || null,
        latitude,
        longitude,
      },
      include: counterInclude,
    });

    res.status(201).json({ message: "Counter created", data: counter });
  } catch (err) {
    next(err);
  }
}

// PUT /api/admin/counters/:id
async function updateCounter(req, res, next) {
  try {
    const id = parseId(req.params.id);
    const { busId, city, name, address, landmark, phone, latitude, longitude } = req.body;
    if (busId) {
      const bus = await prisma.bus.findUnique({ where: { id: busId } });
      if (!bus) throw new AppError("Bus not found", 404);
    }

    const counter = await prisma.busCounter.update({
      where: { id },
      data: {
        busId: busId || null,
        city,
        name,
        address,
        landmark: landmark || null,
        phone: phone || null,
        latitude,
        longitude,
      },
      include: counterInclude,
    });

    res.json({ message: "Counter updated", data: counter });
  } catch (err) {
    next(err);
  }
}

// DELETE /api/admin/counters/:id
async function deleteCounter(req, res, next) {
  try {
    const id = parseId(req.params.id);
    await prisma.busCounter.delete({ where: { id } });
    res.json({ message: "Counter deleted" });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listPublicCounters,
  listCounters,
  createCounter,
  updateCounter,
  deleteCounter,
};
