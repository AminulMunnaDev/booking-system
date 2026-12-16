"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

/**
 * Lightweight stylized Three.js 3D emerald coach scene for the Home hero card.
 */
export default function HeroCoach3D() {
  const mountRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return;
    }

    const width = container.clientWidth || 320;
    const height = container.clientHeight || 220;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 50);
    camera.position.set(4.5, 2.5, 5.2);
    camera.lookAt(0, 0.45, 0);

    const ambient = new THREE.AmbientLight(0xffffff, 1.05);
    scene.add(ambient);
    const sun = new THREE.DirectionalLight(0xffffff, 1.3);
    sun.position.set(5, 8, 6);
    scene.add(sun);

    const coach = new THREE.Group();

    // Lower body (#FFFFFF) + Emerald stripe (#00875A) + Cabin roof (#ECFDF5)
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(3.4, 1.1, 1.3),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 })
    );
    body.position.y = 0.72;
    coach.add(body);

    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(3.44, 0.24, 1.33),
      new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.4 })
    );
    stripe.position.y = 0.56;
    coach.add(stripe);

    // Side & front tinted windows
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.15, metalness: 0.2 });
    const sideWindows = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.44, 1.34), glassMat);
    sideWindows.position.set(-0.1, 0.96, 0);
    coach.add(sideWindows);

    const windshield = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.55, 1.12), glassMat);
    windshield.position.set(1.68, 0.92, 0);
    coach.add(windshield);

    // 4 wheels
    const wheelGeo = new THREE.CylinderGeometry(0.26, 0.26, 0.16, 20);
    wheelGeo.rotateX(Math.PI / 2);
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.8 });
    [
      [-1.05, 0.26, 0.62],
      [1.05, 0.26, 0.62],
      [-1.05, 0.26, -0.62],
      [1.05, 0.26, -0.62],
    ].forEach(([wx, wy, wz]) => {
      const w = new THREE.Mesh(wheelGeo, tireMat);
      w.position.set(wx, wy, wz);
      coach.add(w);
    });

    // Stylized highway pad
    const road = new THREE.Mesh(
      new THREE.BoxGeometry(5.4, 0.08, 2.2),
      new THREE.MeshStandardMaterial({ color: 0x064e3b, transparent: true, opacity: 0.45 })
    );
    road.position.y = -0.04;
    scene.add(road);

    scene.add(coach);

    let pointerX = 0;
    const onMove = (e) => {
      const rect = container.getBoundingClientRect();
      pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 0.4;
    };
    container.addEventListener("pointermove", onMove);

    let rafId = 0;
    const clock = new THREE.Clock();
    const tick = () => {
      rafId = requestAnimationFrame(tick);
      const t = clock.getElapsedTime();
      coach.position.y = Math.sin(t * 2.2) * 0.04;
      coach.rotation.y = -0.35 + Math.sin(t * 0.7) * 0.14 + pointerX;
      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(rafId);
      container.removeEventListener("pointermove", onMove);
      renderer.dispose();
    };
  }, []);

  return <div ref={mountRef} className="h-[210px] w-full" aria-hidden="true" />;
}
