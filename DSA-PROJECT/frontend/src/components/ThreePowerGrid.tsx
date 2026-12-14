import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { attachStudioEnv, createBloomPipeline, createSoftParticleTexture } from '../utils/threeHelpers';

export function ThreePowerGrid({
  activePath = ['SOLAR_NORTH', 'SUBSTATION_ALPHA', 'METRO_SWITCH', 'HOSPITAL_HUB'],
  solarMw = 150,
  onPickNode,
}: {
  activePath?: string[];
  solarMw?: number;
  onPickNode?: (id: string) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [cam, setCam] = useState<'kinetic' | 'close' | 'top'>('kinetic');
  const [hoverInfo, setHoverInfo] = useState<string | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const w = el.clientWidth || 900;
    const h = el.clientHeight || 580;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, w / Math.max(1, h), 0.1, 100);
    if (cam === 'kinetic') camera.position.set(0.4, 3.8, 6.4);
    else if (cam === 'close') camera.position.set(2.8, 2.2, 3.8);
    else camera.position.set(0, 8.2, 0.2);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    el.appendChild(renderer.domElement);

    const disposeEnv = attachStudioEnv(renderer, scene);
    const { composer, bloom } = createBloomPipeline(renderer, scene, camera, w, h, 0.85, 0.22);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.enableZoom = false;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.42;

    const coords: Record<string, [number, number, number]> = {
      SOLAR_NORTH: [-3.1, 0.5, -1.6],
      WIND_COAST: [-3.1, 0.5, 1.6],
      SUBSTATION_ALPHA: [-0.8, 0.25, -0.75],
      SUBSTATION_BETA: [-0.8, 0.25, 1.05],
      METRO_SWITCH: [1.45, 0.35, -0.2],
      HOSPITAL_HUB: [3.2, 0.75, 0.2],
    };

    const pickables: THREE.Mesh[] = [];
    const idMap = new Map<THREE.Object3D, string>();
    const crystals: THREE.Mesh[] = [];

    Object.entries(coords).forEach(([id, [x, y, z]]) => {
      const act = activePath.includes(id);
      const pylon = new THREE.Mesh(
        new THREE.OctahedronGeometry(act ? 0.36 : 0.26, 0),
        new THREE.MeshPhysicalMaterial({
          color: act ? 0xd2ff3a : 0x3b4434,
          emissive: act ? 0x99cc11 : 0x000000,
          emissiveIntensity: act ? 1.5 : 0,
          metalness: 0.3,
          roughness: 0.12,
          clearcoat: 1.0,
        })
      );
      pylon.position.set(x, y, z);
      scene.add(pylon);
      pickables.push(pylon);
      idMap.set(pylon, id);
      crystals.push(pylon);

      const halo = new THREE.Mesh(
        new THREE.TorusGeometry(0.5, 0.014, 8, 48),
        new THREE.MeshBasicMaterial({ color: act ? 0xd2ff3a : 0x4b5563, transparent: true, opacity: act ? 0.6 : 0.2 })
      );
      halo.rotation.x = Math.PI / 2;
      halo.position.set(x, y - 0.35, z);
      scene.add(halo);
    });

    const edges: [string, string][] = [
      ['SOLAR_NORTH', 'SUBSTATION_ALPHA'],
      ['WIND_COAST', 'SUBSTATION_BETA'],
      ['SUBSTATION_ALPHA', 'SUBSTATION_BETA'],
      ['SUBSTATION_ALPHA', 'METRO_SWITCH'],
      ['SUBSTATION_BETA', 'METRO_SWITCH'],
      ['METRO_SWITCH', 'HOSPITAL_HUB'],
      ['SUBSTATION_BETA', 'HOSPITAL_HUB'],
    ];

    const orbs: { mesh: THREE.Mesh; a: THREE.Vector3; b: THREE.Vector3; off: number }[] = [];
    edges.forEach(([u, v], idx) => {
      const a = new THREE.Vector3(...coords[u]);
      const b = new THREE.Vector3(...coords[v]);
      const act = activePath.includes(u) && activePath.includes(v);
      scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([a, b]), new THREE.LineBasicMaterial({ color: act ? 0xd2ff3a : 0x374151, transparent: true, opacity: act ? 0.95 : 0.35 })));
      if (act) {
        const orb = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 16), new THREE.MeshBasicMaterial({ color: 0xffffff }));
        scene.add(orb);
        orbs.push({ mesh: orb, a, b, off: idx * 0.22 });
      }
    });

    const pGeo = new THREE.BufferGeometry();
    const pArr = new Float32Array(600 * 3);
    for (let i = 0; i < 600; i++) {
      pArr[i * 3] = (Math.random() - 0.5) * 10;
      pArr[i * 3 + 1] = Math.random() * 4 - 0.6;
      pArr[i * 3 + 2] = (Math.random() - 0.5) * 8;
    }
    pGeo.setAttribute('position', new THREE.BufferAttribute(pArr, 3));
    const tex = createSoftParticleTexture('#d2ff3a');
    scene.add(new THREE.Points(pGeo, new THREE.PointsMaterial({ size: 0.08, map: tex, transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending })));

    const ray = new THREE.Raycaster();
    const ptr = new THREE.Vector2();
    const onMove = (e: MouseEvent) => {
      const r = renderer.domElement.getBoundingClientRect();
      ptr.x = ((e.clientX - r.left) / r.width) * 2 - 1;
      ptr.y = -((e.clientY - r.top) / r.height) * 2 + 1;
      ray.setFromCamera(ptr, camera);
      const hits = ray.intersectObjects(pickables);
      if (hits.length) {
        const id = idMap.get(hits[0].object);
        setHoverInfo(id ? `Substation ${id} — Click to toggle endpoint` : null);
      } else setHoverInfo(null);
    };
    const onClick = () => {
      ray.setFromCamera(ptr, camera);
      const hits = ray.intersectObjects(pickables);
      if (hits.length && onPickNode) {
        const id = idMap.get(hits[0].object);
        if (id) onPickNode(id);
      }
    };
    renderer.domElement.addEventListener('mousemove', onMove);
    renderer.domElement.addEventListener('click', onClick);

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
      const sec = t * 0.001 * (0.6 + solarMw / 240);
      crystals.forEach((c, i) => (c.rotation.y = sec * 0.8 + i));
      orbs.forEach((o) => o.mesh.position.lerpVectors(o.a, o.b, (sec + o.off) % 1));
      controls.update();
      composer.render();
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('mousemove', onMove);
      renderer.domElement.removeEventListener('click', onClick);
      controls.dispose();
      tex.dispose();
      disposeEnv();
      composer.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === el) el.removeChild(renderer.domElement);
    };
  }, [activePath.join(','), solarMw, cam]);

  return (
    <div className="relative w-full h-full">
      <div ref={ref} className="w-full h-full" />
      <div className="absolute top-6 right-6 z-20 flex gap-2">
        {(['kinetic', 'close', 'top'] as const).map((m) => (
          <button key={m} onClick={() => setCam(m)} className="px-3.5 py-1.5 rounded-full text-[11px] font-mono font-bold uppercase backdrop-blur-xl" style={{ background: cam === m ? 'var(--accent)' : 'rgba(16,19,14,0.75)', color: cam === m ? '#070806' : '#f5f9ef', border: '1px solid var(--border)' }}>
            {m}
          </button>
        ))}
      </div>
      {hoverInfo && (
        <div className="absolute bottom-24 left-1/2 -translate-x-1/2 z-20 px-4 py-1.5 rounded-full text-xs font-mono backdrop-blur-xl" style={{ background: 'rgba(10,12,8,0.86)', border: '1px solid var(--accent)', color: 'var(--accent)' }}>
          {hoverInfo}
        </div>
      )}
    </div>
  );
}
