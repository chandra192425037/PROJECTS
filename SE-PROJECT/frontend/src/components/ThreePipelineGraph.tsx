import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { attachStudioEnv } from '../utils/threeHelpers';

export function ThreePipelineGraph({ riskPct = 42 }: { riskPct?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [cam, setCam] = useState<'chrome' | 'canary' | 'top'>('chrome');

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const w = el.clientWidth || 720;
    const h = el.clientHeight || 560;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, w / Math.max(1, h), 0.1, 100);
    if (cam === 'chrome') camera.position.set(0.5, 2.6, 6.0);
    else if (cam === 'canary') camera.position.set(3.2, 1.5, 3.8);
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
    controls.autoRotateSpeed = 0.4;

    scene.add(new THREE.AmbientLight(0xffffff, 0.9));
    const dl = new THREE.DirectionalLight(0xffffff, 1.5);
    dl.position.set(4, 7, 4);
    scene.add(dl);

    const col = riskPct > 65 ? 0xe11d48 : riskPct > 35 ? 0xd97706 : 0x0d9488;
    const pts = [
      new THREE.Vector3(-2.6, 0, 0),
      new THREE.Vector3(-1.2, 0.95, 0.65),
      new THREE.Vector3(-1.2, -0.95, -0.65),
      new THREE.Vector3(0.15, 0.1, 0.1),
      new THREE.Vector3(1.5, 0.85, -0.6),
      new THREE.Vector3(1.5, -0.75, 0.65),
      new THREE.Vector3(2.8, 0, 0),
    ];

    pts.forEach((p, idx) => {
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(idx === 3 ? 0.48 : 0.28, 32, 32),
        new THREE.MeshPhysicalMaterial({
          color: idx === 3 || idx === 6 ? col : 0x111315,
          metalness: 0.88,
          roughness: 0.12,
          clearcoat: 1.0,
        })
      );
      m.position.copy(p);
      scene.add(m);
    });

    [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [3, 5], [4, 6], [5, 6]].forEach(([a, b]) => {
      scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([pts[a], pts[b]]), new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: 0.7 })));
    });

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.05, 0.032, 16, 80),
      new THREE.MeshStandardMaterial({ color: col, metalness: 0.85, roughness: 0.15 })
    );
    ring.position.copy(pts[3]);
    scene.add(ring);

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
      const s = t * 0.001;
      ring.rotation.x = s * 0.7;
      ring.rotation.y = s * 0.5;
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
  }, [riskPct, cam]);

  return (
    <div className="relative w-full h-full">
      <div ref={ref} className="w-full h-full" />
      <div className="absolute top-5 right-5 z-20 flex gap-1.5">
        {(['chrome', 'canary', 'top'] as const).map((m) => (
          <button key={m} onClick={() => setCam(m)} className="px-3.5 py-1.5 rounded-full text-[11px] font-mono font-bold uppercase backdrop-blur-md" style={{ background: cam === m ? '#0f1115' : 'rgba(255,255,255,0.85)', color: cam === m ? '#fff' : '#0f1115' }}>
            {m}
          </button>
        ))}
      </div>
    </div>
  );
}
