"use client";

import { useEffect, useMemo, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { DEFAULT_MAP_CENTER, STOP_TYPE_META, directionsUrl, fetchRoadRoute } from "@/lib/map";

function escapeHtml(value) {
  return String(value || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function createPinIcon(type, active) {
  const meta = STOP_TYPE_META[type] || STOP_TYPE_META.BOARDING;
  const size = active ? 32 : 24;
  const ring = active ? "box-shadow: 0 0 0 6px rgba(0, 135, 90, 0.22), 0 6px 14px rgba(15, 23, 42, 0.28);" : "box-shadow: 0 4px 10px rgba(15, 23, 42, 0.25);";
  const inner = active ? 10 : 8;

  return L.divIcon({
    className: "busgo-map-pin",
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
    html: `<div style="width:${size}px;height:${size}px;border-radius:9999px;background:${meta.pinBg};border:3px solid #ffffff;display:flex;align-items:center;justify-content:center;transition:transform 0.18s ease;${ring}"><span style="width:${inner}px;height:${inner}px;border-radius:9999px;background:#ffffff;display:block;"></span></div>`,
  });
}

function buildPopupHtml(marker) {
  const meta = STOP_TYPE_META[marker.type] || STOP_TYPE_META.BOARDING;
  const busLine = marker.busName
    ? `<div style="margin-top:4px;font-size:11px;font-weight:600;color:#00875A;">${escapeHtml(marker.busName)}</div>`
    : "";
  const timeLine = marker.stopTime
    ? `<span style="margin-left:6px;background:#F1F5F9;color:#334155;padding:1px 6px;border-radius:999px;font-size:10px;font-weight:700;">${escapeHtml(marker.stopTime)}</span>`
    : "";
  const landmarkLine = marker.landmark
    ? `<div style="margin-top:3px;font-size:11px;color:#64748B;">Landmark: ${escapeHtml(marker.landmark)}</div>`
    : "";
  const phoneLine = marker.phone
    ? `<div style="margin-top:2px;font-size:11px;color:#475569;">Tel: ${escapeHtml(marker.phone)}</div>`
    : "";

  return `
    <div style="min-width:190px;max-width:250px;font-family:inherit;">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
        <span style="background:${meta.pinBg};color:#fff;padding:2px 8px;border-radius:999px;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.04em;">${escapeHtml(meta.label)}</span>
        ${timeLine}
      </div>
      <div style="margin-top:6px;font-size:13px;font-weight:700;color:#0F172A;line-height:1.3;">${escapeHtml(marker.name)}</div>
      ${busLine}
      <div style="margin-top:4px;font-size:11px;color:#475569;line-height:1.4;">${escapeHtml(marker.address || marker.city)}</div>
      ${landmarkLine}
      ${phoneLine}
      <a href="${directionsUrl(marker.latitude, marker.longitude, marker.name)}" target="_blank" rel="noopener noreferrer" style="display:inline-block;margin-top:8px;font-size:11px;font-weight:700;color:#00875A;text-decoration:none;">
        Get Directions →
      </a>
    </div>
  `;
}

/**
 * Interactive Leaflet canvas supporting route polylines, custom counter pins,
 * focus fly-to, and optional click-to-pick coordinates for Admin forms.
 */
export default function LeafletMapCanvas({
  markers = [],
  waypoints = [],
  selectedId = null,
  onSelectMarker,
  onPickLocation,
  pickedLocation = null,
  heightClass = "h-[340px]",
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const layersRef = useRef({ route: null, markers: null, picker: null });
  const markerInstancesRef = useRef(new Map());
  const onSelectRef = useRef(onSelectMarker);
  const onPickRef = useRef(onPickLocation);

  useEffect(() => {
    onSelectRef.current = onSelectMarker;
    onPickRef.current = onPickLocation;
  }, [onSelectMarker, onPickLocation]);

  const markerKey = useMemo(
    () => markers.map((m) => `${m.id}:${m.latitude}:${m.longitude}:${m.type}`).join("|"),
    [markers]
  );
  const waypointKey = useMemo(
    () => waypoints.map(([lat, lng]) => `${lat},${lng}`).join("|"),
    [waypoints]
  );

  // Initialize Leaflet map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: DEFAULT_MAP_CENTER,
      zoom: 7,
      scrollWheelZoom: true,
    });

    L.tileLayer("https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png", {
      attribution: "&copy; OpenStreetMap &copy; CARTO",
      subdomains: "abcd",
      maxZoom: 19,
    }).addTo(map);

    layersRef.current.route = L.layerGroup().addTo(map);
    layersRef.current.markers = L.layerGroup().addTo(map);
    layersRef.current.picker = L.layerGroup().addTo(map);

    map.on("click", (e) => {
      if (onPickRef.current) {
        onPickRef.current(
          Number(e.latlng.lat.toFixed(6)),
          Number(e.latlng.lng.toFixed(6))
        );
      }
    });

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Draw route polyline (OSRM road path with instant dashed fallback)
  useEffect(() => {
    const map = mapRef.current;
    const routeLayer = layersRef.current.route;
    if (!map || !routeLayer) return;

    routeLayer.clearLayers();
    if (waypoints.length < 2) return;

    const controller = new AbortController();

    const drawPath = (coords, dashed) => {
      routeLayer.clearLayers();
      L.polyline(coords, {
        color: "#A7F3D0",
        weight: 8,
        opacity: 0.75,
        lineCap: "round",
        lineJoin: "round",
      }).addTo(routeLayer);

      L.polyline(coords, {
        color: "#00875A",
        weight: 4,
        opacity: 0.95,
        dashArray: dashed ? "8 8" : undefined,
        lineCap: "round",
        lineJoin: "round",
      }).addTo(routeLayer);
    };

    // Draw instant dashed preview while OSRM road geometry loads
    drawPath(waypoints, true);

    fetchRoadRoute(waypoints, controller.signal).then((roadCoords) => {
      if (!controller.signal.aborted && roadCoords.length >= 2) {
        drawPath(roadCoords, roadCoords === waypoints);
      }
    });

    return () => controller.abort();
  }, [waypointKey, waypoints]);

  // Draw markers and fit bounds when marker list changes
  useEffect(() => {
    const map = mapRef.current;
    const markersLayer = layersRef.current.markers;
    if (!map || !markersLayer) return;

    markersLayer.clearLayers();
    markerInstancesRef.current.clear();

    const boundsCoords = [];

    markers.forEach((m) => {
      if (typeof m.latitude !== "number" || typeof m.longitude !== "number") return;
      const isSelected = selectedId !== null && String(m.id) === String(selectedId);
      const leafletMarker = L.marker([m.latitude, m.longitude], {
        icon: createPinIcon(m.type, isSelected),
        zIndexOffset: isSelected ? 500 : 0,
      }).addTo(markersLayer);

      leafletMarker.bindPopup(buildPopupHtml(m));
      leafletMarker.on("click", () => {
        if (onSelectRef.current) onSelectRef.current(m);
      });

      markerInstancesRef.current.set(String(m.id), leafletMarker);
      boundsCoords.push([m.latitude, m.longitude]);
    });

    waypoints.forEach((wp) => boundsCoords.push(wp));

    if (boundsCoords.length === 1) {
      map.setView(boundsCoords[0], 13);
    } else if (boundsCoords.length > 1) {
      map.fitBounds(L.latLngBounds(boundsCoords), { padding: [40, 40], maxZoom: 13 });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [markerKey, waypointKey]);

  // Update active marker highlight & flyTo when user clicks a counter card
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    markers.forEach((m) => {
      const instance = markerInstancesRef.current.get(String(m.id));
      if (!instance) return;
      const isSelected = selectedId !== null && String(m.id) === String(selectedId);
      instance.setIcon(createPinIcon(m.type, isSelected));
      instance.setZIndexOffset(isSelected ? 500 : 0);
      if (isSelected) {
        map.flyTo([m.latitude, m.longitude], Math.max(map.getZoom(), 13), { duration: 0.55 });
        instance.openPopup();
      }
    });
  }, [selectedId, markers]);

  // Render picked pin for Admin CounterFormDialog
  useEffect(() => {
    const map = mapRef.current;
    const pickerLayer = layersRef.current.picker;
    if (!map || !pickerLayer) return;

    pickerLayer.clearLayers();
    if (!pickedLocation || typeof pickedLocation.lat !== "number" || typeof pickedLocation.lng !== "number") return;

    const pin = L.marker([pickedLocation.lat, pickedLocation.lng], {
      icon: createPinIcon("BOARDING", true),
    }).addTo(pickerLayer);
    pin.bindPopup(
      `<div style="font-size:12px;font-weight:700;color:#0F172A;">Selected Counter Location<div style="font-weight:500;color:#64748B;margin-top:2px;">${pickedLocation.lat}, ${pickedLocation.lng}</div></div>`
    );
    map.panTo([pickedLocation.lat, pickedLocation.lng]);
  }, [pickedLocation]);

  return (
    <div
      ref={containerRef}
      className={`w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 ${heightClass}`}
    />
  );
}
