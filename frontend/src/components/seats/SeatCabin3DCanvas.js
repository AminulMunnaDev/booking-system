"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { Minus, Plus, RotateCcw } from "lucide-react";

function makeLabelTexture(text, state) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 144;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const styles = {
    available: { bg: "#FFFFFF", border: "#CBD5E1", fg: "#0F172A" },
    selected: { bg: "#00875A", border: "#34D399", fg: "#FFFFFF" },
    booked: { bg: "#E2E8F0", border: "#CBD5E1", fg: "#94A3B8" },
  };
  const s = styles[state] || styles.available;

  // Rounded badge card
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const r = 24;
  ctx.beginPath();
  ctx.roundRect(10, 10, canvas.width - 20, canvas.height - 20, r);
  ctx.fillStyle = s.bg;
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = s.border;
  ctx.stroke();

  // Crisp readable seat number
  ctx.fillStyle = s.fg;
  ctx.font = "800 58px Inter, Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const display = state === "selected" ? `✓ ${text}` : text;
  ctx.fillText(display, canvas.width / 2, canvas.height / 2 + 2);

  if (state === "booked") {
    ctx.strokeStyle = "#94A3B8";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(54, canvas.height / 2);
    ctx.lineTo(canvas.width - 54, canvas.height / 2);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.generateMipmaps = false;
  tex.minFilter = THREE.LinearFilter;
  return tex;
}

const SEAT_PALETTES = {
  available: { cushion: 0xffffff, back: 0xe2e8f0 },
  selected: { cushion: 0x00875a, back: 0x059669 },
  booked: { cushion: 0xdbe2ea, back: 0x94a3b8 },
};

/**
 * Lightweight, smooth top-down 3D coach seat selector:
 * - Zero shadow-map overhead (fast Lambert lighting)
 * - Minimal draw calls (3 meshes/seat, shared geometries & materials)
 * - On-demand rendering + throttled hover raycasting
 */
export default function SeatCabin3DCanvas({ seatLayout = [], bookedSeats = [], selected = [], onToggle }) {
  const mountRef = useRef(null);
  const sceneCtxRef = useRef(null);
  const onToggleRef = useRef(onToggle);
  const seatMeshesRef = useRef(new Map());
  const sharedMatsRef = useRef(null);
  const textureCacheRef = useRef(new Map());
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
    const height = container.clientHeight || 420;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf1f5f9);

    const rowsCount = Math.max(1, Math.ceil(seatLayout.length / 4));
    const rowStep = 1.22;
    const cabinLength = rowsCount * rowStep + 3.2;
    const busWidth = 4.6;
    const frontZ = -cabinLength / 2;
    const rearZ = cabinLength / 2;

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.2, 120);

    const computeTopViewPose = (w, h) => {
      const aspect = Math.max(0.55, w / Math.max(1, h));
      const vFovRad = THREE.MathUtils.degToRad(camera.fov);
      const halfSpanZ = (cabinLength + 1.4) / 2;
      const halfSpanX = (busWidth + 1.4) / 2;
      const distForLength = halfSpanZ / Math.tan(vFovRad / 2);
      const distForWidth = halfSpanX / (Math.tan(vFovRad / 2) * aspect);
      const camY = Math.max(8.5, Math.max(distForLength, distForWidth) * 0.98);
      return {
        pos: new THREE.Vector3(0, camY, 0.45),
        target: new THREE.Vector3(0, 0.25, 0),
      };
    };

    const initialPose = computeTopViewPose(width, height);
    camera.position.copy(initialPose.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableRotate = false; // fixed top-down 3D angle — no accidental spinning
    controls.enableZoom = true;
    controls.enablePan = true;
    controls.screenSpacePanning = true;
    controls.mouseButtons = {
      LEFT: THREE.MOUSE.PAN,
      MIDDLE: THREE.MOUSE.DOLLY,
      RIGHT: THREE.MOUSE.PAN,
    };
    controls.touches = {
      ONE: THREE.TOUCH.PAN,
      TWO: THREE.TOUCH.DOLLY_PAN,
    };
    controls.enableDamping = true;
    controls.dampingFactor = 0.12;
    controls.minDistance = 4.2;
    controls.maxDistance = Math.max(24, initialPose.pos.y * 1.45);
    controls.target.copy(initialPose.target);
    controls.update();

    // Clamp pan bounds so users can scroll smoothly front-to-back without losing the coach
    const maxPanX = busWidth * 0.55;
    const maxPanZ = cabinLength * 0.52;
    const clampPan = () => {
      const clampedX = THREE.MathUtils.clamp(controls.target.x, -maxPanX, maxPanX);
      const clampedZ = THREE.MathUtils.clamp(controls.target.z, -maxPanZ, maxPanZ);
      const dx = clampedX - controls.target.x;
      const dz = clampedZ - controls.target.z;
      if (dx !== 0 || dz !== 0) {
        controls.target.x = clampedX;
        controls.target.z = clampedZ;
        camera.position.x += dx;
        camera.position.z += dz;
      }
    };

    // On-demand RAF: renders smoothly while panning/zooming, 0% GPU when idle
    let rafId = 0;
    let dampingFrames = 0;
    const renderFrame = () => {
      rafId = 0;
      controls.update();
      clampPan();
      renderer.render(scene, camera);
      if (dampingFrames > 0) {
        dampingFrames -= 1;
        rafId = requestAnimationFrame(renderFrame);
      }
    };
    const requestRender = (frames = 1) => {
      dampingFrames = Math.max(dampingFrames, frames);
      if (!rafId) rafId = requestAnimationFrame(renderFrame);
    };

    const onControlsChange = () => requestRender(14);
    controls.addEventListener("change", onControlsChange);

    // Fast, crisp 2-light setup (no expensive shadow map pass)
    scene.add(new THREE.HemisphereLight(0xffffff, 0xcbd5e1, 1.1));
    const dirLight = new THREE.DirectionalLight(0xffffff, 1.0);
    dirLight.position.set(6, 14, 5);
    scene.add(dirLight);

    // Fast Lambert materials for coach shell
    const bodyPearlMat = new THREE.MeshLambertMaterial({ color: 0xf8fafc });
    const emeraldTrimMat = new THREE.MeshLambertMaterial({ color: 0x00875a });
    const darkChassisMat = new THREE.MeshLambertMaterial({ color: 0x1e293b });
    const floorMat = new THREE.MeshLambertMaterial({ color: 0x334155 });
    const aisleMat = new THREE.MeshLambertMaterial({ color: 0x475569 });
    const aisleLedMat = new THREE.MeshBasicMaterial({ color: 0x34d399 });
    const glassMat = new THREE.MeshBasicMaterial({ color: 0x93c5fd, transparent: true, opacity: 0.36 });
    const headlightMat = new THREE.MeshBasicMaterial({ color: 0xfde68a });
    const taillightMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e });

    // 6 shared Lambert materials for all seats
    const sharedSeatMats = {
      available: {
        cushion: new THREE.MeshLambertMaterial({ color: SEAT_PALETTES.available.cushion }),
        back: new THREE.MeshLambertMaterial({ color: SEAT_PALETTES.available.back }),
      },
      selected: {
        cushion: new THREE.MeshLambertMaterial({ color: SEAT_PALETTES.selected.cushion }),
        back: new THREE.MeshLambertMaterial({ color: SEAT_PALETTES.selected.back }),
      },
      booked: {
        cushion: new THREE.MeshLambertMaterial({ color: SEAT_PALETTES.booked.cushion }),
        back: new THREE.MeshLambertMaterial({ color: SEAT_PALETTES.booked.back }),
      },
    };
    sharedMatsRef.current = sharedSeatMats;

    // Coach Structural Shell (clean & low draw-call count)
    const shell = new THREE.Group();
    scene.add(shell);

    // Soft grounded shadow plate under the bus (fake contact shadow = 0 GPU shadow cost!)
    const shadowPlate = new THREE.Mesh(
      new THREE.PlaneGeometry(busWidth + 1.1, cabinLength + 1.1),
      new THREE.MeshBasicMaterial({ color: 0xcbd5e1, transparent: true, opacity: 0.65 })
    );
    shadowPlate.rotation.x = -Math.PI / 2;
    shadowPlate.position.y = -0.3;
    shell.add(shadowPlate);

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(busWidth + 0.16, 0.28, cabinLength + 0.18), darkChassisMat);
    chassis.position.y = -0.15;
    shell.add(chassis);

    const interiorFloor = new THREE.Mesh(new THREE.BoxGeometry(busWidth - 0.16, 0.08, cabinLength - 0.3), floorMat);
    interiorFloor.position.y = 0;
    shell.add(interiorFloor);

    const aisleStrip = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.03, cabinLength - 2.2), aisleMat);
    aisleStrip.position.set(0, 0.05, 0.45);
    shell.add(aisleStrip);

    const ledGeo = new THREE.BoxGeometry(0.035, 0.02, cabinLength - 2.3);
    [-0.43, 0.43].forEach((lx) => {
      const led = new THREE.Mesh(ledGeo, aisleLedMat);
      led.position.set(lx, 0.06, 0.45);
      shell.add(led);
    });

    // Side walls, emerald beltline, glass, roof rails & 4 wheels
    const sideLowerGeo = new THREE.BoxGeometry(0.16, 0.62, cabinLength);
    const sideStripeGeo = new THREE.BoxGeometry(0.18, 0.14, cabinLength + 0.02);
    const sideGlassGeo = new THREE.BoxGeometry(0.06, 0.5, cabinLength - 0.7);
    const roofRailGeo = new THREE.BoxGeometry(0.24, 0.12, cabinLength + 0.08);
    const wheelGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.24, 14);
    wheelGeo.rotateZ(Math.PI / 2);

    [-1, 1].forEach((side) => {
      const xWall = side * (busWidth / 2);

      const lowerSide = new THREE.Mesh(sideLowerGeo, bodyPearlMat);
      lowerSide.position.set(xWall, 0.28, 0);
      shell.add(lowerSide);

      const stripe = new THREE.Mesh(sideStripeGeo, emeraldTrimMat);
      stripe.position.set(xWall + side * 0.01, 0.56, 0);
      shell.add(stripe);

      const windowGlass = new THREE.Mesh(sideGlassGeo, glassMat);
      windowGlass.position.set(xWall, 0.86, 0);
      shell.add(windowGlass);

      const roofRail = new THREE.Mesh(roofRailGeo, bodyPearlMat);
      roofRail.position.set(xWall - side * 0.04, 1.15, 0);
      shell.add(roofRail);

      [frontZ + 1.85, rearZ - 1.85].forEach((wz) => {
        const tire = new THREE.Mesh(wheelGeo, darkChassisMat);
        tire.position.set(xWall + side * 0.06, 0.06, wz);
        shell.add(tire);
      });
    });

    // Front Nose, Windshield, Headlights & Mirrors
    const frontHood = new THREE.Mesh(new THREE.BoxGeometry(busWidth + 0.16, 0.64, 0.46), bodyPearlMat);
    frontHood.position.set(0, 0.3, frontZ);
    shell.add(frontHood);

    const frontGrille = new THREE.Mesh(new THREE.BoxGeometry(busWidth * 0.62, 0.2, 0.1), emeraldTrimMat);
    frontGrille.position.set(0, 0.14, frontZ - 0.22);
    shell.add(frontGrille);

    const windshield = new THREE.Mesh(new THREE.BoxGeometry(busWidth - 0.24, 0.54, 0.08), glassMat);
    windshield.position.set(0, 0.86, frontZ + 0.06);
    windshield.rotation.x = 0.16;
    shell.add(windshield);

    const frontCap = new THREE.Mesh(new THREE.BoxGeometry(busWidth + 0.1, 0.14, 0.78), bodyPearlMat);
    frontCap.position.set(0, 1.15, frontZ + 0.34);
    shell.add(frontCap);

    const lampGeo = new THREE.BoxGeometry(0.42, 0.14, 0.1);
    [-1.65, 1.65].forEach((hx) => {
      const lamp = new THREE.Mesh(lampGeo, headlightMat);
      lamp.position.set(hx, 0.18, frontZ - 0.22);
      shell.add(lamp);
    });

    const mirrorGeo = new THREE.BoxGeometry(0.28, 0.18, 0.14);
    [-1, 1].forEach((side) => {
      const mirror = new THREE.Mesh(mirrorGeo, darkChassisMat);
      mirror.position.set(side * (busWidth / 2 + 0.22), 0.72, frontZ + 0.2);
      shell.add(mirror);
    });

    // Rear Bulkhead & Taillights
    const rearWall = new THREE.Mesh(new THREE.BoxGeometry(busWidth + 0.14, 1.1, 0.3), bodyPearlMat);
    rearWall.position.set(0, 0.55, rearZ);
    shell.add(rearWall);

    const rearCap = new THREE.Mesh(new THREE.BoxGeometry(busWidth + 0.1, 0.14, 0.6), bodyPearlMat);
    rearCap.position.set(0, 1.15, rearZ - 0.2);
    shell.add(rearCap);

    const tailGeo = new THREE.BoxGeometry(0.45, 0.14, 0.1);
    [-1.65, 1.65].forEach((tx) => {
      const tail = new THREE.Mesh(tailGeo, taillightMat);
      tail.position.set(tx, 0.34, rearZ + 0.14);
      shell.add(tail);
    });

    // Driver Cockpit & Entry Step
    const cockpitZ = frontZ + 1.02;
    const dash = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.48, 0.48), darkChassisMat);
    dash.position.set(1.22, 0.26, frontZ + 0.5);
    shell.add(dash);

    const wheelRim = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.038, 8, 18), emeraldTrimMat);
    wheelRim.position.set(1.22, 0.66, frontZ + 0.74);
    wheelRim.rotation.x = Math.PI / 3.2;
    shell.add(wheelRim);

    const driverSeat = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.55, 0.58), darkChassisMat);
    driverSeat.position.set(1.22, 0.32, cockpitZ + 0.28);
    shell.add(driverSeat);

    const doorStep = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.04, 0.82), emeraldTrimMat);
    doorStep.position.set(-1.52, 0.05, cockpitZ);
    shell.add(doorStep);

    // Clean 3-part 2+2 Coach Seats (larger cushion + crisp high-contrast pill label)
    const cushionGeo = new THREE.BoxGeometry(0.76, 0.22, 0.68);
    const backrestGeo = new THREE.BoxGeometry(0.74, 0.68, 0.16);
    const labelPlaneGeo = new THREE.PlaneGeometry(0.64, 0.36);

    const colX = [-1.62, -0.82, 0.82, 1.62];
    const startZ = frontZ + 2.2;

    const mapSeats = new Map();
    const clickTargets = [];
    const texCache = textureCacheRef.current;

    const getCachedLabelTex = (seatLabel, state) => {
      const key = `${seatLabel}:${state}`;
      let tex = texCache.get(key);
      if (!tex) {
        tex = makeLabelTexture(seatLabel, state);
        if (tex) texCache.set(key, tex);
      }
      return tex;
    };

    seatLayout.forEach((seatLabel, idx) => {
      const row = Math.floor(idx / 4);
      const col = idx % 4;
      const x = colX[col];
      const z = startZ + row * rowStep;

      const group = new THREE.Group();
      group.position.set(x, 0.04, z);

      const mats = sharedSeatMats.available;
      const cushion = new THREE.Mesh(cushionGeo, mats.cushion);
      cushion.position.set(0, 0.16, -0.04);
      cushion.userData = { seatLabel };

      const backrest = new THREE.Mesh(backrestGeo, mats.back);
      backrest.position.set(0, 0.5, 0.25);
      backrest.rotation.x = 0.1;
      backrest.userData = { seatLabel };

      const labelMat = new THREE.MeshBasicMaterial({
        map: getCachedLabelTex(seatLabel, "available"),
        transparent: true,
      });
      const topBadge = new THREE.Mesh(labelPlaneGeo, labelMat);
      topBadge.rotation.x = -Math.PI / 2;
      topBadge.position.set(0, 0.28, -0.06);

      group.add(cushion, backrest, topBadge);
      scene.add(group);

      clickTargets.push(cushion, backrest);
      mapSeats.set(seatLabel, { group, cushion, backrest, labelMat, state: "available" });
    });

    seatMeshesRef.current = mapSeats;

    // Throttled pointer hover + click raycasting
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downPos = { x: 0, y: 0 };
    let pointerDown = false;
    let lastHovered = null;
    let lastHoverCheck = 0;

    const getHitSeat = (clientX, clientY) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickTargets, false);
      return hits[0]?.object?.userData?.seatLabel || null;
    };

    const onPointerDown = (e) => {
      pointerDown = true;
      downPos = { x: e.clientX, y: e.clientY };
      if (!lastHovered) renderer.domElement.style.cursor = "grabbing";
    };

    const onPointerMove = (e) => {
      if (pointerDown) {
        const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
        if (dist > 4) renderer.domElement.style.cursor = "grabbing";
        return;
      }
      const now = performance.now();
      if (now - lastHoverCheck < 40) return;
      lastHoverCheck = now;

      const hit = getHitSeat(e.clientX, e.clientY);
      if (hit !== lastHovered) {
        lastHovered = hit;
        setHoveredSeat(hit);
        renderer.domElement.style.cursor = !hit
          ? "grab"
          : stateRef.current.booked.has(hit)
            ? "not-allowed"
            : "pointer";
      }
    };

    const onPointerUp = (e) => {
      pointerDown = false;
      const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
      renderer.domElement.style.cursor = !lastHovered
        ? "grab"
        : stateRef.current.booked.has(lastHovered)
          ? "not-allowed"
          : "pointer";
      if (dist > 6) return;
      const hit = getHitSeat(e.clientX, e.clientY);
      if (hit && !stateRef.current.booked.has(hit) && onToggleRef.current) {
        onToggleRef.current(hit);
      }
    };

    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointermove", onPointerMove);
    renderer.domElement.addEventListener("pointerup", onPointerUp);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 420;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender(2);
    };

    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(handleResize) : null;
    ro?.observe(container);
    window.addEventListener("resize", handleResize);

    sceneCtxRef.current = {
      requestRender,
      getCachedLabelTex,
      resetView: () => {
        const w = container.clientWidth || 640;
        const h = container.clientHeight || 420;
        const pose = computeTopViewPose(w, h);
        camera.position.copy(pose.pos);
        controls.target.copy(pose.target);
        controls.update();
        requestRender(4);
      },
      zoomBy: (factor) => {
        const offset = camera.position.clone().sub(controls.target);
        const nextLen = THREE.MathUtils.clamp(
          offset.length() * factor,
          controls.minDistance,
          controls.maxDistance
        );
        offset.setLength(nextLen);
        camera.position.copy(controls.target).add(offset);
        controls.update();
        requestRender(4);
      },
    };

    requestRender(2);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      ro?.disconnect();
      window.removeEventListener("resize", handleResize);
      controls.removeEventListener("change", onControlsChange);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);

      const disposedGeos = new Set();
      const disposedMats = new Set();
      scene.traverse((obj) => {
        if (obj.geometry && !disposedGeos.has(obj.geometry)) {
          disposedGeos.add(obj.geometry);
          obj.geometry.dispose();
        }
        if (obj.material) {
          const list = Array.isArray(obj.material) ? obj.material : [obj.material];
          list.forEach((m) => {
            if (!disposedMats.has(m)) {
              disposedMats.add(m);
              m.dispose();
            }
          });
        }
      });
      texCache.forEach((t) => t.dispose());
      texCache.clear();

      controls.dispose();
      renderer.dispose();
      sceneCtxRef.current = null;
      sharedMatsRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layoutKey, webglSupported]);

  // Diff-only seat updates
  useEffect(() => {
    const bookedSet = new Set(bookedSeats);
    const selectedSet = new Set(selected);
    stateRef.current = { booked: bookedSet, selected: selectedSet };

    const sharedMats = sharedMatsRef.current;
    const ctx = sceneCtxRef.current;
    if (!sharedMats || !ctx) return;

    let changed = false;
    seatMeshesRef.current.forEach((parts, seatLabel) => {
      const nextState = bookedSet.has(seatLabel)
        ? "booked"
        : selectedSet.has(seatLabel)
          ? "selected"
          : "available";
      if (parts.state === nextState) return;

      changed = true;
      parts.state = nextState;
      const mats = sharedMats[nextState];
      parts.cushion.material = mats.cushion;
      parts.backrest.material = mats.back;
      parts.group.position.y = nextState === "selected" ? 0.12 : 0.04;

      const nextTex = ctx.getCachedLabelTex(seatLabel, nextState);
      if (nextTex && parts.labelMat.map !== nextTex) {
        parts.labelMat.map = nextTex;
        parts.labelMat.needsUpdate = true;
      }
    });

    if (changed) ctx.requestRender(1);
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
    <div
      data-lenis-prevent
      className="relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-100"
    >
      <div ref={mountRef} className="h-[400px] w-full sm:h-[460px]" />

      {/* Top-view Zoom & Reset Controls */}
      <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => sceneCtxRef.current?.resetView()}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200/90 bg-white/95 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 shadow-2xs backdrop-blur-xs transition hover:border-emerald-300 hover:text-[#00875A]"
        >
          <RotateCcw className="h-3 w-3" />
          Fit Top View
        </button>
        <button
          type="button"
          aria-label="Zoom in"
          onClick={() => sceneCtxRef.current?.zoomBy(0.82)}
          className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200/90 bg-white/95 text-slate-700 shadow-2xs backdrop-blur-xs transition hover:border-emerald-300 hover:text-[#00875A]"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          aria-label="Zoom out"
          onClick={() => sceneCtxRef.current?.zoomBy(1.22)}
          className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200/90 bg-white/95 text-slate-700 shadow-2xs backdrop-blur-xs transition hover:border-emerald-300 hover:text-[#00875A]"
        >
          <Minus className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Top-right compact legend */}
      <div className="pointer-events-none absolute right-3 top-3 hidden items-center gap-2.5 rounded-lg border border-slate-200/90 bg-white/95 px-2.5 py-1.5 text-[11px] font-semibold text-slate-600 shadow-2xs backdrop-blur-xs sm:flex">
        <span className="inline-flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-xs border border-slate-300 bg-white" />
          Available
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-xs bg-[#00875A]" />
          Selected
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-xs bg-slate-300" />
          Booked
        </span>
      </div>

      {/* Hover & Direction Legend */}
      <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2">
        <span className="rounded-lg border border-slate-200/90 bg-white/95 px-2.5 py-1 text-[11px] font-medium text-slate-600 shadow-2xs backdrop-blur-xs">
          Scroll / pinch to zoom · Drag to pan · Tap any seat to select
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
