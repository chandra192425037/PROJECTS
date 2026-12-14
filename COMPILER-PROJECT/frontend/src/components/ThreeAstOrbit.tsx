import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { attachStudioEnv } from '../utils/threeHelpers';

export function ThreeAstOrbit({ taintedCount = 1, securityPassed = false }: { taintedCount?: number; securityPassed?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [cam, setCam] = useState<'gyro' | 'ir' | 'top'>('gyro');

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const w = el.clientWidth || 720;
    const h = el.clientHeight || 560;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, w / Math.max(1, h), 0.1, 100);
    if (cam === 'gyro') camera.position.set(0.6, 2.5, 5.8);
    else if (cam === 'ir') camera.position.set(3.2, 1.4, 3.6);
    else camera.position.set(0, 6.8, 0.2);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    el.appendChild(renderer.domElement);

    const disposeEnv = attachStudioEnv(renderer, scene);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.enableZoom = false;

    scene.add(new THREE.AmbientLight(0xffffff, 0.9));
    const dl = new THREE.DirectionalLight(0xffffff, 1.4);
    dl.position.set(4, 7, 4);
    scene.add(dl);

    const core = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.65, 1),
      new THREE.MeshPhysicalMaterial({ color: securityPassed ? 0x059669 : 0xdc2626, metalness: 0.25, roughness: 0.1, transmission: 0.55, clearcoat: 1.0 })
    );
    scene.add(core);

    const rings = [1.15, 1.8, 2.45].map((rad, i) => {
      const mesh = new THREE.Mesh(
        new THREE.TorusGeometry(rad, 0.032, 16, 96),
        new THREE.MeshStandardMaterial({ color: i === 2 && !securityPassed ? 0xdc2626 : 0x7c3aed, metalness: 0.88, roughness: 0.15 })
      );
      mesh.rotation.x = Math.PI / 2 + i * 0.28;
      scene.add(mesh);
      return mesh;
    });

    const tokens: { mesh: THREE.Mesh; rad: number; speed: number; off: number }[] = [];
    const total = Math.max(6, taintedCount * 3 + 6);
    for (let i = 0; i < total; i++) {
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(0.2, 0.2, 0.2),
        new THREE.MeshStandardMaterial({ color: i < taintedCount ? 0xdc2626 : 0x121212, metalness: 0.7, roughness: 0.2 })
      );
      scene.add(m);
      tokens.push({ mesh: m, rad: 1.15 + (i % 3) * 0.65, speed: 0.55 + (i % 3) * 0.25, off: i * 0.85 });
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
      const sec = t * 0.001;
      core.rotation.y = sec * 0.6;
      rings.forEach((r, idx) => (r.rotation.y = sec * (idx % 2 === 0 ? 0.4 : -0.35)));
      tokens.forEach((tk) => {
        const a = sec * tk.speed + tk.off;
        tk.mesh.position.set(Math.cos(a) * tk.rad, Math.sin(a * 1.4) * 0.4, Math.sin(a) * tk.rad);
      });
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
  }, [taintedCount, securityPassed, cam]);

  return (
    <div className="relative w-full h-full">
      <div ref={ref} className="w-full h-full" />
      <div className="absolute top-5 right-5 z-20 flex gap-1.5">
        {(['gyro', 'ir', 'top'] as const).map((m) => (
          <button key={m} onClick={() => setCam(m)} className="px-3.5 py-1.5 rounded-full text-[11px] font-mono font-bold uppercase backdrop-blur-md" style={{ background: cam === m ? '#7c3aed' : 'rgba(255,255,255,0.85)', color: cam === m ? '#fff' : '#121212' }}>
            {m}
          </button>
        ))}
      </div>
    </div>
  );
}
