"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OBJLoader } from "three/examples/jsm/loaders/OBJLoader.js";

/**
 * Loads the 3D coach model (/models/bus3d.obj) into the Home hero banner
 * with studio lighting, automatic centering, and pointer-reactive rotation.
 */
export default function HeroCoach3D() {
  const mountRef = useRef(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      return;
    }

    const width = container.clientWidth || 380;
    const height = container.clientHeight || 220;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(4.8, 2.0, 5.4);
    camera.lookAt(0, 0.35, 0);

    // Three-point studio lighting so white coach bodywork & glass pop against emerald hero
    const ambient = new THREE.AmbientLight(0xffffff, 1.1);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.5);
    keyLight.position.set(6, 9, 7);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xa7f3d0, 0.85);
    rimLight.position.set(-6, 4, -5);
    scene.add(rimLight);

    const root = new THREE.Group();
    scene.add(root);

    // Subtle emerald ground platform
    const pad = new THREE.Mesh(
      new THREE.CylinderGeometry(2.8, 2.9, 0.08, 48),
      new THREE.MeshStandardMaterial({
        color: 0x064e3b,
        transparent: true,
        opacity: 0.42,
        roughness: 0.7,
      })
    );
    pad.position.y = -0.05;
    scene.add(pad);

    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.28,
      metalness: 0.14,
      side: THREE.DoubleSide,
    });
    bodyMat.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vBusPos;")
        .replace("#include <begin_vertex>", "#include <begin_vertex>\nvBusPos = position;");

      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vBusPos;")
        .replace(
          "#include <color_fragment>",
          `#include <color_fragment>
          vec3 pearlMint = vec3(0.92, 0.975, 0.95);
          vec3 busgoEmerald = vec3(0.0, 0.529, 0.353);
          vec3 brightMint = vec3(0.204, 0.827, 0.600);
          vec3 darkSlate = vec3(0.118, 0.161, 0.231);

          vec3 livery = pearlMint;
          float stripeBand = smoothstep(0.43, 0.45, vBusPos.y) * (1.0 - smoothstep(0.66, 0.68, vBusPos.y));
          float pinStripe = smoothstep(0.68, 0.695, vBusPos.y) * (1.0 - smoothstep(0.72, 0.735, vBusPos.y));
          livery = mix(livery, busgoEmerald, stripeBand);
          livery = mix(livery, brightMint, pinStripe);

          // Ground tires, lower skirt, and wheel arches in dark slate
          float lowerSkirt = 1.0 - smoothstep(0.26, 0.32, vBusPos.y);
          float wheelZone = (1.0 - smoothstep(0.45, 0.48, vBusPos.y)) * smoothstep(0.68, 0.74, abs(vBusPos.z));
          float darkMask = clamp(max(lowerSkirt, wheelZone), 0.0, 1.0);
          livery = mix(livery, darkSlate, darkMask);

          diffuseColor.rgb *= livery;`
        );
    };

    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x0b1f19,
      roughness: 0.08,
      metalness: 0.72,
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide,
    });

    let disposed = false;
    const loader = new OBJLoader();
    loader.load(
      "/models/bus3d.obj",
      (obj) => {
        if (disposed) return;

        obj.traverse((child) => {
          if (!child.isMesh) return;
          if (Array.isArray(child.material)) {
            child.material = child.material.map((m) =>
              m?.name === "Bus_GLASS" ? glassMat : bodyMat
            );
          } else {
            child.material = child.material?.name === "Bus_GLASS" ? glassMat : bodyMat;
          }
        });

        // Normalize size & sit wheels cleanly on y = 0
        const box = new THREE.Box3().setFromObject(obj);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        box.getSize(size);
        box.getCenter(center);

        const maxDim = Math.max(size.x, size.y, size.z) || 1;
        const targetSpan = 4.6;
        const scale = targetSpan / maxDim;

        obj.scale.setScalar(scale);
        obj.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);

        root.add(obj);
        setLoaded(true);
      },
      undefined,
      () => {
        // Keep clean empty canvas on transient fetch failure
      }
    );

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 380;
      const h = container.clientHeight || 220;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    let rafId = 0;
    let isVisible = true;
    let lastFrameTime = 0;
    const clock = new THREE.Clock();
    const tick = (now) => {
      if (!isVisible || document.hidden) {
        rafId = 0;
        return;
      }
      rafId = requestAnimationFrame(tick);
      if (now - lastFrameTime < 33) return; // cap at ~30fps for smooth low-GPU hover
      lastFrameTime = now;
      const t = clock.getElapsedTime();
      root.position.y = Math.sin(t * 2.0) * 0.03;
      root.rotation.y = Math.PI - 0.55 + Math.sin(t * 0.5) * 0.08;
      root.rotation.x = 0;
      renderer.render(scene, camera);
    };

    const startLoop = () => {
      if (!rafId && isVisible && !document.hidden) rafId = requestAnimationFrame(tick);
    };

    const io =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(([entry]) => {
            isVisible = Boolean(entry?.isIntersecting);
            if (isVisible) startLoop();
          })
        : null;
    io?.observe(container);

    const onVisibility = () => {
      if (!document.hidden) startLoop();
    };
    document.addEventListener("visibilitychange", onVisibility);

    startLoop();

    return () => {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      io?.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("resize", onResize);
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
      });
      pad.material.dispose();
      bodyMat.dispose();
      glassMat.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div className="relative h-[220px] w-full" aria-hidden="true">
      {!loaded && (
        <div className="absolute inset-0 flex items-center justify-center text-xs font-medium text-emerald-100/80">
          Loading 3D coach...
        </div>
      )}
      <div ref={mountRef} className="h-full w-full" />
    </div>
  );
}
