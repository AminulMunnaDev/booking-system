export const DEFAULT_MAP_CENTER = [23.8103, 90.4125];

export const STOP_TYPE_META = {
  BOARDING: {
    label: "Boarding",
    pinBg: "#00875A",
    badgeClass: "border-emerald-200 bg-emerald-50 text-[#00875A]",
    dotClass: "bg-[#00875A]",
  },
  REST: {
    label: "Rest Stop",
    pinBg: "#F59E0B",
    badgeClass: "border-amber-200 bg-amber-50 text-amber-800",
    dotClass: "bg-amber-500",
  },
  DROPPING: {
    label: "Dropping",
    pinBg: "#0F172A",
    badgeClass: "border-slate-300 bg-slate-100 text-slate-800",
    dotClass: "bg-slate-900",
  },
};

export function directionsUrl(lat, lng, label) {
  const q = label ? `${lat},${lng} (${label})` : `${lat},${lng}`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
}

// Fetches road polyline coordinates between [lat, lng] waypoints via free OSRM API.
// Falls back cleanly to direct waypoint pairs if network/OSRM is unavailable.
export async function fetchRoadRoute(waypoints, signal) {
  if (!Array.isArray(waypoints) || waypoints.length < 2) return [];
  const coordsParam = waypoints.map(([lat, lng]) => `${lng},${lat}`).join(";");
  try {
    const res = await fetch(
      `https://router.project-osrm.org/route/v1/driving/${coordsParam}?overview=full&geometries=geojson`,
      { signal }
    );
    if (!res.ok) return waypoints;
    const json = await res.json();
    const coords = json?.routes?.[0]?.geometry?.coordinates;
    if (Array.isArray(coords) && coords.length > 1) {
      return coords.map(([lng, lat]) => [lat, lng]);
    }
  } catch {
    // Graceful fallback to direct route polyline
  }
  return waypoints;
}
