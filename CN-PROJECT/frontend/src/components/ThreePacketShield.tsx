import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { attachStudioEnv, createBloomPipeline, createSoftParticleTexture } from '../utils/threeHelpers';

export function ThreePacketShield({ anomalyProb = 0.72 }: { anomalyProb?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [cam, setCam] = useState<'vortex' | 'core' | 'zenith'>('vortex');

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const w = el.clientWidth || 900;
    const h = el.clientHeight || 580;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, w / Math.max(1, h), 0.1, 100);
    if (cam === 'vortex') camera.position.set(0.6, 2.1, 6.0);
    else if (cam === 'core') camera.position.set(2.4, 1.3, 3.3);
    else camera.position.set(0, 6.8, 0.3);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    el.appendChild(renderer.domElement);

    const disposeEnv = attachStudioEnv(renderer, scene);
    const { composer, bloom } = createBloomPipeline(renderer, scene, camera, w, h, 0.85, 0.2);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.enableZoom = false;

    const knot = new THREE.Mesh(
      new THREE.TorusKnotGeometry(0.95, 0.24, 160, 24),
      new THREE.MeshPhysicalMaterial({
        color: 0x0f766e,
        emissive: 0x14b8a6,
        emissiveIntensity: 0.6,
        metalness: 0.75,
        roughness: 0.15,
        iridescence: 1.0,
        clearcoat: 1.0,
      })
    );
    scene.add(knot);

    const barrier = new THREE.Mesh(
      new THREE.IcosahedronGeometry(2.15, 1),
      new THREE.MeshBasicMaterial({ color: anomalyProb > 0.55 ? 0xfb7185 : 0x2dd4bf, wireframe: true, transparent: true, opacity: 0.22 })
    );
    scene.add(barrier);

    const pkts: { mesh: THREE.Mesh; a: number; sp: number; blk: boolean; y: number }[] = [];
    for (let i = 0; i < 48; i++) {
      const blk = Math.random() < anomalyProb;
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(blk ? 0.07 : 0.05, 12, 12),
        new THREE.MeshStandardMaterial({ color: blk ? 0xfb7185 : 0xa3e635, emissive: blk ? 0xfb7185 : 0xa3e635, emissiveIntensity: 2.0 })
      );
      scene.add(m);
      pkts.push({ mesh: m, a: Math.random() * Math.PI * 2, sp: 0.8 + Math.random() * 1.4, blk, y: (Math.random() - 0.5) * 1.8 });
    }

    const pGeo = new THREE.BufferGeometry();
    const pArr = new Float32Array(700 * 3);
    for (let i = 0; i < 700; i++) {
      pArr[i * 3] = (Math.random() - 0.5) * 11;
      pArr[i * 3 + 1] = (Math.random() - 0.5) * 7;
      pArr[i * 3 + 2] = (Math.random() - 0.5) * 11;
    }
    pGeo.setAttribute('position', new THREE.BufferAttribute(pArr, 3));
    const tex = createSoftParticleTexture('#2dd4bf');
    scene.add(new THREE.Points(pGeo, new THREE.PointsMaterial({ size: 0.08, map: tex, transparent: true, opacity: 0.65, depthWrite: false, blending: THREE.AdditiveBlending })));

    const onResize = () => {
      if (!el) return;
      const nw = el.clientWidth || 900;
      const nh = el.clientHeight || 580;
      camera.aspect = nw / Math.max(1, nh);
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
      composer.setSize(nw, nh);
      bloom.resolution.set(nw, nh);
    };
    window.addEventListener('resize', onResize);

    let raf = 0;
    const tick = (t: number) => {
      raf = requestAnimationFrame(tick);
      const sec = t * 0.001;
      knot.rotation.x = sec * 0.28;
      knot.rotation.y = sec * 0.42;
      barrier.rotation.y = -sec * 0.16;
      pkts.forEach((p, idx) => {
        const ph = (sec * p.sp + idx * 0.13) % 1;
        const r = p.blk ? 2.25 + Math.abs(Math.sin(ph * Math.PI)) * 2.1 : 4.2 * (1 - ph);
        p.mesh.position.set(Math.cos(p.a) * r, p.y, Math.sin(p.a) * r);
      });
      controls.update();
      composer.render();
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      controls.dispose();
      tex.dispose();
      disposeEnv();
      composer.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === el) el.removeChild(renderer.domElement);
    };
  }, [anomalyProb, cam]);

  return (
    <div className="relative w-full h-full">
      <div ref={ref} className="w-full h-full" />
      <div className="absolute top-6 right-6 z-20 flex gap-2">
        {(['vortex', 'core', 'zenith'] as const).map((m) => (
          <button key={m} onClick={() => setCam(m)} className="px-3.5 py-1.5 rounded-full text-[11px] font-mono font-bold uppercase backdrop-blur-xl" style={{ background: cam === m ? '#2dd4bf' : 'rgba(9,20,18,0.75)', color: cam === m ? '#030908' : '#ecfdf9', border: '1px solid var(--border)' }}>
            {m}
          </button>
        ))}
      </div>
    </div>
  );
}
