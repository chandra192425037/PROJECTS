import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { attachStudioEnv } from '../utils/threeHelpers';

export function ThreeMicrogridWave({ vrms = 230, thd = 3.2 }: { vrms?: number; thd?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [cam, setCam] = useState<'coils' | 'fft' | 'top'>('coils');

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const w = el.clientWidth || 720;
    const h = el.clientHeight || 560;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, w / Math.max(1, h), 0.1, 100);
    if (cam === 'coils') camera.position.set(0.4, 2.8, 6.2);
    else if (cam === 'fft') camera.position.set(4.0, 2.2, 4.4);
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

    scene.add(new THREE.AmbientLight(0xffffff, 0.9));
    const dl = new THREE.DirectionalLight(0xffffff, 1.3);
    dl.position.set(4, 7, 5);
    scene.add(dl);

    // 3 Volumetric Phase Ribbon Helices via PBR metallic tubes
    const cols = [0x0f766e, 0xd97706, 0xe11d48];
    const coils = cols.map((c, idx) => {
      const pts: THREE.Vector3[] = [];
      const amp = (vrms / 230) * 0.95;
      const shift = idx * ((Math.PI * 2) / 3);
      for (let i = 0; i <= 72; i++) {
        const x = -3.4 + (i / 72) * 6.8;
        const y = Math.sin(x * 1.6 + shift) * amp + (thd * 0.028) * Math.sin(x * 5.0);
        const z = Math.cos(x * 1.6 + shift) * amp * 0.55;
        pts.push(new THREE.Vector3(x, y + 0.5, z));
      }
      const mesh = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 96, 0.08, 12, false),
        new THREE.MeshPhysicalMaterial({ color: c, metalness: 0.6, roughness: 0.18, clearcoat: 1.0 })
      );
      scene.add(mesh);
      return mesh;
    });

    // Metallic Stator Ring
    const stator = new THREE.Mesh(
      new THREE.TorusGeometry(1.55, 0.04, 16, 80),
      new THREE.MeshStandardMaterial({ color: 0x11221d, metalness: 0.88, roughness: 0.18 })
    );
    stator.rotation.y = Math.PI / 2;
    scene.add(stator);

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
      coils.forEach((m, i) => (m.rotation.x = sec * 0.65 + i * 0.2));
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
  }, [vrms, thd, cam]);

  return (
    <div className="relative w-full h-full">
      <div ref={ref} className="w-full h-full" />
      <div className="absolute top-5 right-5 z-20 flex gap-1.5">
        {(['coils', 'fft', 'top'] as const).map((m) => (
          <button key={m} onClick={() => setCam(m)} className="px-3.5 py-1.5 rounded-full text-[11px] font-mono font-bold uppercase backdrop-blur-md" style={{ background: cam === m ? '#0f766e' : 'rgba(255,255,255,0.85)', color: cam === m ? '#fff' : '#11221d' }}>
            {m}
          </button>
        ))}
      </div>
    </div>
  );
}
