"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RotateCcw } from "lucide-react";

function makeLabelTexture(text, bgHex, fgHex) {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = fgHex;
  ctx.font = "bold 32px Inter, Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, canvas.width / 2, canvas.height / 2);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const SEAT_COLORS = {
  available: { cushion: 0xffffff, accent: 0x0f172a, labelBg: "#FFFFFF", labelFg: "#0F172A" },
  selected: { cushion: 0x00875a, accent: 0x047857, labelBg: "#00875A", labelFg: "#FFFFFF" },
  booked: { cushion: 0xdbe2ea, accent: 0x94a3b8, labelBg: "#CBD5E1", labelFg: "#64748B" },
};

/**
 * Interactive Three.js 3D coach interior allowing users to orbit, inspect
 * window/aisle placement, and click seats to toggle selection.
 */
export default function SeatCabin3DCanvas({ seatLayout = [], bookedSeats = [], selected = [], onToggle }) {
  const mountRef = useRef(null);
  const sceneCtxRef = useRef(null);
  const onToggleRef = useRef(onToggle);
  const seatMeshesRef = useRef(new Map());
  const stateRef = useRef({ booked: new Set(), selected: new Set() });

  const [hoveredSeat, setHoveredSeat] = useState(null);
  const [webglSupported] = useState(() => {
    try {
      const c = document.createElement("canvas");
      return Boolean(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")));
    } catch {
      return false;
    }
  });

  useEffect(() => {
    onToggleRef.current = onToggle;
  }, [onToggle]);

  const layoutKey = useMemo(() => seatLayout.join(","), [seatLayout]);
  const bookedKey = useMemo(() => bookedSeats.join(","), [bookedSeats]);
  const selectedKey = useMemo(() => selected.join(","), [selected]);

  // Build Three.js scene once per layout
  useEffect(() => {
    if (!webglSupported) return;
    const container = mountRef.current;
    if (!container) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    } catch {
      return;
    }

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 380;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf8fafc);

    const rowsCount = Math.max(1, Math.ceil(seatLayout.length / 4));
    const cabinLength = rowsCount * 1.35 + 2.8;

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(4.8, 5.2, cabinLength * 0.55);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.maxPolarAngle = Math.PI / 2.08;
    controls.minDistance = 3.5;
    controls.maxDistance = 20;
    controls.target.set(0, 0.5, 0);
    controls.update();

    // Lighting
    const ambient = new THREE.AmbientLight(0xffffff, 0.9);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.15);
    keyLight.position.set(6, 12, 8);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xd1fae5, 0.45);
    fillLight.position.set(-6, 5, -6);
    scene.add(fillLight);

    // Coach deck & aisle
    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(4.4, 0.14, cabinLength),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.85 })
    );
    floor.position.y = -0.07;
    floor.receiveShadow = true;
    scene.add(floor);

    const aisle = new THREE.Mesh(
      new THREE.BoxGeometry(0.78, 0.02, cabinLength - 1.2),
      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.9 })
    );
    aisle.position.set(0, 0.01, 0.25);
    aisle.receiveShadow = true;
    scene.add(aisle);

    // Side glass rails (window cue)
    const wallMat = new THREE.MeshStandardMaterial({
      color: 0xbae6fd,
      transparent: true,
      opacity: 0.35,
      roughness: 0.15,
    });
    [-2.15, 2.15].forEach((x) => {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.85, cabinLength - 0.6), wallMat);
      wall.position.set(x, 0.48, 0);
      scene.add(wall);
    });

    // Driver cockpit at front (-Z)
    const frontZ = -cabinLength / 2 + 0.75;
    const dash = new THREE.Mesh(
      new THREE.BoxGeometry(4.1, 0.65, 0.7),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.6 })
    );
    dash.position.set(0, 0.35, frontZ);
    scene.add(dash);

    const wheel = new THREE.Mesh(
      new THREE.TorusGeometry(0.22, 0.04, 10, 24),
      new THREE.MeshStandardMaterial({ color: 0x00875a, roughness: 0.4 })
    );
    wheel.position.set(-1.35, 0.78, frontZ + 0.35);
    wheel.rotation.x = Math.PI / 4;
    scene.add(wheel);

    // Build 2+2 rows
    const seatGeoBase = new THREE.BoxGeometry(0.68, 0.24, 0.66);
    const seatGeoBack = new THREE.BoxGeometry(0.68, 0.74, 0.16);
    const labelGeo = new THREE.PlaneGeometry(0.46, 0.22);
    const colX = [-1.52, -0.78, 0.78, 1.52];
    const startZ = frontZ + 1.45;
    const rowStep = 1.25;

    const mapSeats = new Map();
    const clickTargets = [];

    seatLayout.forEach((seatLabel, idx) => {
      const row = Math.floor(idx / 4);
      const col = idx % 4;
      const x = colX[col];
      const z = startZ + row * rowStep;

      const group = new THREE.Group();
      group.position.set(x, 0, z);

      const cushionMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.55 });
      const backMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.55 });
      const cushion = new THREE.Mesh(seatGeoBase, cushionMat);
      cushion.position.y = 0.28;
      cushion.castShadow = true;
      cushion.userData = { seatLabel };

      const backrest = new THREE.Mesh(seatGeoBack, backMat);
      backrest.position.set(0, 0.66, 0.26);
      backrest.castShadow = true;
      backrest.userData = { seatLabel };

      const tex = makeLabelTexture(seatLabel, "#FFFFFF", "#0F172A");
      const labelMat = new THREE.MeshBasicMaterial({ map: tex, transparent: false });
      const badgeFront = new THREE.Mesh(labelGeo, labelMat);
      badgeFront.rotation.x = -0.22;
      badgeFront.position.set(0, 0.86, 0.16);

      group.add(cushion, backrest, badgeFront);
      scene.add(group);

      clickTargets.push(cushion, backrest);
      mapSeats.set(seatLabel, { group, cushionMat, backMat, labelMat });
    });

    seatMeshesRef.current = mapSeats;

    // Pointer interaction (raycast click vs orbit drag)
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downPos = { x: 0, y: 0 };

    const getHitSeat = (clientX, clientY) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickTargets, false);
      return hits[0]?.object?.userData?.seatLabel || null;
    };

    const onPointerDown = (e) => {
      downPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerMove = (e) => {
      const hit = getHitSeat(e.clientX, e.clientY);
      setHoveredSeat(hit);
      if (!hit) {
        renderer.domElement.style.cursor = "grab";
        return;
      }
      const isBooked = stateRef.current.booked.has(hit);
      renderer.domElement.style.cursor = isBooked ? "not-allowed" : "pointer";
    };

    const onPointerUp = (e) => {
      const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
      if (dist > 6) return;
      const hit = getHitSeat(e.clientX, e.clientY);
      if (!hit) return;
      if (!stateRef.current.booked.has(hit) && onToggleRef.current) {
        onToggleRef.current(hit);
      }
    };

    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointermove", onPointerMove);
    renderer.domElement.addEventListener("pointerup", onPointerUp);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 380;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    let rafId = 0;
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    sceneCtxRef.current = {
      setCameraPreset: (preset) => {
        if (preset === "front") {
          camera.position.set(0, 3.2, frontZ - 2.6);
        } else if (preset === "top") {
          camera.position.set(0, Math.max(9, cabinLength * 0.9), 0.1);
        } else {
          camera.position.set(4.8, 5.2, cabinLength * 0.55);
        }
        controls.target.set(0, 0.4, 0);
        controls.update();
      },
    };

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);
      controls.dispose();
      renderer.dispose();
      sceneCtxRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layoutKey]);

  // Sync seat material colors whenever booked/selected changes without rebuilding scene
  useEffect(() => {
    const bookedSet = new Set(bookedSeats);
    const selectedSet = new Set(selected);
    stateRef.current = { booked: bookedSet, selected: selectedSet };

    seatMeshesRef.current.forEach((parts, seatLabel) => {
      const state = bookedSet.has(seatLabel)
        ? "booked"
        : selectedSet.has(seatLabel)
          ? "selected"
          : "available";
      const palette = SEAT_COLORS[state];
      parts.cushionMat.color.setHex(palette.cushion);
      parts.backMat.color.setHex(palette.cushion);
      parts.group.position.y = state === "selected" ? 0.08 : 0;

      const nextTex = makeLabelTexture(seatLabel, palette.labelBg, palette.labelFg);
      if (nextTex) {
        if (parts.labelMat.map) parts.labelMat.map.dispose();
        parts.labelMat.map = nextTex;
        parts.labelMat.needsUpdate = true;
      }
    });
  }, [bookedKey, selectedKey, layoutKey, bookedSeats, selected]);

  if (!webglSupported) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-600">
        3D Coach View could not initialize WebGL on this device. Switch back to <strong>2D Seat Map</strong> above.
      </div>
    );
  }

  const hoveredState = hoveredSeat
    ? bookedSeats.includes(hoveredSeat)
      ? "Booked"
      : selected.includes(hoveredSeat)
        ? "Selected"
        : "Available"
    : null;

  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
      <div ref={mountRef} className="h-[360px] w-full sm:h-[400px]" />

      {/* Camera preset controls */}
      <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
        {[
          ["overview", "3D Overview"],
          ["top", "Top-Down"],
          ["front", "Front Cockpit"],
        ].map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => sceneCtxRef.current?.setCameraPreset(key)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200/90 bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-slate-700 shadow-2xs backdrop-blur-xs transition hover:border-emerald-300 hover:text-[#00875A]"
          >
            {key === "overview" && <RotateCcw className="h-3 w-3" />}
            {label}
          </button>
        ))}
      </div>

      {/* Hover / Drag Hint */}
      <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2">
        <span className="rounded-lg border border-slate-200/90 bg-white/90 px-2.5 py-1 text-[11px] font-medium text-slate-600 shadow-2xs backdrop-blur-xs">
          Drag to orbit · Scroll to zoom · Tap any seat to select
        </span>
        {hoveredSeat && (
          <span className="rounded-lg bg-slate-900/90 px-2.5 py-1 text-xs font-semibold text-white shadow-sm">
            Seat {hoveredSeat} · {hoveredState}
          </span>
        )}
      </div>
    </div>
  );
}
