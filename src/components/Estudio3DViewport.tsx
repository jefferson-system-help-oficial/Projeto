import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { makePreset, makeScenery, setupEnvironment } from '../pack/assets/index.js';

interface Estudio3DViewportProps {
  preset?: string;
  fundo?: string;
  horario?: string;
  clothingColor?: string;
  hairColor?: string;
  heldItem?: string;
  expression?: string;
}

export function Estudio3DViewport({
  preset = 'programador',
  fundo = 'estudio',
  horario = 'dia',
  clothingColor = '#2563eb',
  hairColor = '#1e293b',
  heldItem = 'smartphone',
  expression = 'happy',
}: Estudio3DViewportProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 400;
    const height = container.clientHeight || 360;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(fundo === 'espaco' ? '#0f172a' : '#e2e8f0');

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 200);
    camera.position.set(0, 2.0, 5.0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    container.appendChild(renderer.domElement);

    const env = setupEnvironment(scene, { time: horario, area: 15 });
    scene.add(env.sun.target);

    // Add character 3D model
    const charGroup = new THREE.Group();
    try {
      const res = makePreset(preset, {
        overrides: {
          held: heldItem !== 'nenhum' ? heldItem : undefined,
          expression,
        },
      });
      charGroup.add(res.root || (res as unknown as THREE.Object3D));
    } catch {
      const res = makePreset('homem');
      charGroup.add(res.root || (res as unknown as THREE.Object3D));
    }
    scene.add(charGroup);

    // Add scenery prop
    const sceneryGroup = new THREE.Group();
    try {
      const sc = makeScenery('computador_setup');
      if (sc) {
        sc.position.set(0, 0, -2.2);
        sceneryGroup.add(sc);
      }
    } catch {}
    scene.add(sceneryGroup);

    let animationFrameId: number;
    const clock = new THREE.Clock();

    const animateScene = () => {
      animationFrameId = requestAnimationFrame(animateScene);
      const t = clock.getElapsedTime();
      charGroup.rotation.y = Math.sin(t * 0.6) * 0.4;
      renderer.render(scene, camera);
    };
    animateScene();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [preset, fundo, horario, clothingColor, hairColor, heldItem, expression]);

  return <div ref={containerRef} className="w-full h-full min-h-[380px] rounded-xl overflow-hidden relative bg-slate-950 shadow-inner" />;
}
