import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { attachStudioEnv, createBloomPipeline, createSoftParticleTexture } from '../utils/threeHelpers';

export function ThreeLossManifold({ learningRate = 1.0 }: { learningRate?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [cam, setCam] = useState<'chrome' | 'dive' | 'zenith'>('chrome');

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const w = el.clientWidth || 900;
    const h = el.clientHeight || 580;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, w / Math.max(1, h), 0.1, 100);
    if (cam === 'chrome') camera.position.set(4.8, 3.6, 5.2);
    else if (cam === 'dive') camera.position.set(2.0, 2.0, 3.3);
    else camera.position.set(0, 7.2, 0.3);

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
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.38;

    const fn = (x: number, z: number) =>
      0.21 * (x * x + z * z) + 0.34 * Math.sin(x * 1.55) * Math.cos(z * 1.55) - 0.72 * Math.exp(-((x - 0.5) ** 2 + (z + 0.4) ** 2));

    const geo = new THREE.PlaneGeometry(6.0, 6.0, 72, 72);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) pos.setY(i, fn(pos.getX(i), pos.getZ(i)));
    geo.computeVertexNormals();

    // Iridescent Liquid-Chrome Physical Manifold
    const manifold = new THREE.Mesh(
      geo,
      new THREE.MeshPhysicalMaterial({
        color: 0x22182c,
        metalness: 0.92,
        roughness: 0.14,
        iridescence: 1.0,
        iridescenceIOR: 1.4,
        clearcoat: 1.0,
      })
    );
    scene.add(manifold);

    // Three Neon Bloom Gradient Descent Nodes
    const racers = [
      { color: 0xec4899, phase: 0.0, spd: 1.4, rad: 2.2 },
      { color: 0xa855f7, phase: 2.1, spd: 1.1, rad: 2.4 },
      { color: 0xfbbf24, phase: 4.2, spd: 1.75, rad: 1.85 },
    ].map((c) => {
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(0.13, 24, 24),
        new THREE.MeshStandardMaterial({ color: c.color, emissive: c.color, emissiveIntensity: 2.4 })
      );
      scene.add(m);
      return { ...c, mesh: m };
    });

    const pGeo = new THREE.BufferGeometry();
    const pArr = new Float32Array(700 * 3);
    for (let i = 0; i < 700; i++) {
      pArr[i * 3] = (Math.random() - 0.5) * 9;
      pArr[i * 3 + 1] = Math.random() * 4 - 0.5;
      pArr[i * 3 + 2] = (Math.random() - 0.5) * 9;
    }
    pGeo.setAttribute('position', new THREE.BufferAttribute(pArr, 3));
    const tex = createSoftParticleTexture('#ec4899');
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
      const sec = t * 0.001 * learningRate;
      racers.forEach((r) => {
        const dec = 0.24 + 0.76 * Math.abs(Math.sin(sec * 0.38 + r.phase));
        const x = 0.5 + Math.cos(sec * r.spd + r.phase) * r.rad * dec;
        const z = -0.4 + Math.sin(sec * r.spd + r.phase) * r.rad * dec;
        r.mesh.position.set(x, fn(x, z) + 0.14, z);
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
  }, [learningRate, cam]);

  return (
    <div className="relative w-full h-full">
      <div ref={ref} className="w-full h-full" />
      <div className="absolute top-6 right-6 z-20 flex gap-2">
        {(['chrome', 'dive', 'zenith'] as const).map((m) => (
          <button key={m} onClick={() => setCam(m)} className="px-3.5 py-1.5 rounded-full text-[11px] font-mono font-bold uppercase backdrop-blur-xl" style={{ background: cam === m ? 'var(--accent)' : 'rgba(18,17,24,0.75)', color: '#fff', border: '1px solid var(--border)' }}>
            {m}
          </button>
        ))}
      </div>
    </div>
  );
}
