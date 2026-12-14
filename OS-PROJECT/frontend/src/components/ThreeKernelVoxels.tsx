import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { attachStudioEnv } from '../utils/threeHelpers';

export function ThreeKernelVoxels({ quantum = 3, frames = 4 }: { quantum?: number; frames?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [cam, setCam] = useState<'studio' | 'die' | 'top'>('studio');

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const w = el.clientWidth || 720;
    const h = el.clientHeight || 560;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, w / Math.max(1, h), 0.1, 100);
    if (cam === 'studio') camera.position.set(4.8, 3.8, 5.2);
    else if (cam === 'die') camera.position.set(2.5, 2.2, 3.8);
    else camera.position.set(0, 7.2, 0.2);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    el.appendChild(renderer.domElement);

    const disposeEnv = attachStudioEnv(renderer, scene);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.enableZoom = false;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.38;

    scene.add(new THREE.AmbientLight(0xfff7ed, 0.9));
    const dl = new THREE.DirectionalLight(0xffffff, 1.4);
    dl.position.set(5, 8, 5);
    scene.add(dl);

    // Anodized Graphite-Aluminum Wafer Substrate
    const substrate = new THREE.Mesh(
      new THREE.CylinderGeometry(2.6, 2.7, 0.18, 64),
      new THREE.MeshStandardMaterial({ color: 0x27272a, metalness: 0.85, roughness: 0.22 })
    );
    substrate.position.y = -0.65;
    scene.add(substrate);

    // Brushed Copper Ring Bus
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.75, 0.055, 16, 80),
      new THREE.MeshStandardMaterial({ color: 0xea580c, metalness: 0.9, roughness: 0.16 })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = -0.45;
    scene.add(ring);

    // Sapphire Glass Core Towers
    const cores: THREE.Mesh[] = [];
    for (let c = 0; c < 4; c++) {
      const cx = (c % 2 === 0 ? -1 : 1) * 1.1;
      const cz = (c < 2 ? -1 : 1) * 1.1;
      for (let k = 0; k < Math.max(2, frames); k++) {
        const hot = (c + k) % 3 === 0;
        const m = new THREE.Mesh(
          new THREE.BoxGeometry(0.76, 0.34, 0.76),
          new THREE.MeshPhysicalMaterial({
            color: hot ? 0xea580c : 0x0f766e,
            metalness: 0.25,
            roughness: 0.1,
            transmission: 0.45,
            clearcoat: 1.0,
          })
        );
        m.position.set(cx, -0.22 + k * 0.42, cz);
        m.userData = { baseY: m.position.y, idx: c * 10 + k };
        scene.add(m);
        cores.push(m);
      }
    }

    const onResize = () => {
      if (!el) return;
      const nw = el.clientWidth || 720;
      const nh = el.clientHeight || 560;
      camera.aspect = nw / Math.max(1, nh);
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', onResize);

    let raf = 0;
    const tick = (t: number) => {
      raf = requestAnimationFrame(tick);
      const sec = t * 0.001 * (0.7 + quantum * 0.15);
      cores.forEach((v) => (v.position.y = v.userData.baseY + Math.sin(sec * 2.2 + v.userData.idx) * 0.08));
      controls.update();
      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      controls.dispose();
      disposeEnv();
      renderer.dispose();
      if (renderer.domElement.parentNode === el) el.removeChild(renderer.domElement);
    };
  }, [quantum, frames, cam]);

  return (
    <div className="relative w-full h-full">
      <div ref={ref} className="w-full h-full" />
      <div className="absolute top-5 right-5 z-20 flex gap-1.5">
        {(['studio', 'die', 'top'] as const).map((m) => (
          <button key={m} onClick={() => setCam(m)} className="px-3.5 py-1.5 rounded-full text-[11px] font-mono font-bold uppercase backdrop-blur-md" style={{ background: cam === m ? '#18181b' : 'rgba(255,255,255,0.85)', color: cam === m ? '#fff' : '#18181b' }}>
            {m}
          </button>
        ))}
      </div>
    </div>
  );
}
