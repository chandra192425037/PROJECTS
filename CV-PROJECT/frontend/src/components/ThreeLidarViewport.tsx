import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { attachStudioEnv, createSoftParticleTexture } from '../utils/threeHelpers';

interface Detection {
  label: string;
  confidence: number;
  distance_m?: number;
  depth_m?: number;
}

export function ThreeLidarViewport({ detections, weather }: { detections: Detection[]; weather: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [cam, setCam] = useState<'spatial' | 'bev' | 'lane'>('spatial');
  const [selected, setSelected] = useState<string>('Hover any transmissive obstacle prism');

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const w = el.clientWidth || 900;
    const h = el.clientHeight || 560;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, w / Math.max(1, h), 0.1, 100);
    if (cam === 'spatial') camera.position.set(4.5, 3.6, 8.2);
    else if (cam === 'bev') camera.position.set(0, 12.0, 0.5);
    else camera.position.set(0, 1.8, 6.2);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    el.appendChild(renderer.domElement);

    const disposeEnv = attachStudioEnv(renderer, scene);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.enableZoom = false;
    controls.autoRotate = cam === 'spatial';
    controls.autoRotateSpeed = 0.4;

    scene.add(new THREE.AmbientLight(0xffffff, 0.9));
    const key = new THREE.DirectionalLight(0xffffff, 1.4);
    key.position.set(5, 8, 5);
    scene.add(key);

    // Subtle Architectural Ceramic Horizon Ring Set
    [2.5, 4.5, 6.8].forEach((r) => {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(r - 0.02, r, 96),
        new THREE.MeshBasicMaterial({ color: 0x121216, transparent: true, opacity: 0.12, side: THREE.DoubleSide })
      );
      ring.rotation.x = -Math.PI / 2;
      scene.add(ring);
    });

    // Sweeping Pulse Sonar Ring
    const sonar = new THREE.Mesh(
      new THREE.RingGeometry(0.95, 1.05, 64),
      new THREE.MeshBasicMaterial({ color: 0xff3b1d, transparent: true, opacity: 0.55, side: THREE.DoubleSide })
    );
    sonar.rotation.x = -Math.PI / 2;
    scene.add(sonar);

    // Soft Glowing LiDAR Sprites (2,600 pts)
    const pCount = 2600;
    const pos = new Float32Array(pCount * 3);
    const cols = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      const rad = 1.2 + Math.random() * 8.5;
      const a = Math.random() * Math.PI * 2;
      pos[i * 3] = Math.cos(a) * rad;
      pos[i * 3 + 1] = (Math.random() > 0.88 ? Math.random() * 1.6 : 0.04) + Math.sin(a * 3) * 0.08;
      pos[i * 3 + 2] = Math.sin(a) * rad - 1.2;
      const t = Math.max(0, 1 - rad / 9);
      const c = new THREE.Color().setHSL(0.03 + (1 - t) * 0.35, 0.85, 0.48);
      cols[i * 3] = c.r;
      cols[i * 3 + 1] = c.g;
      cols[i * 3 + 2] = c.b;
    }
    const cloudGeo = new THREE.BufferGeometry();
    cloudGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    cloudGeo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    const tex = createSoftParticleTexture('#ffffff');
    const cloud = new THREE.Points(cloudGeo, new THREE.PointsMaterial({ size: 0.11, map: tex, vertexColors: true, transparent: true, opacity: 0.78, depthWrite: false }));
    scene.add(cloud);

    // Ego Sculpted Ceramic Pod
    const ego = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.45, 1.2, 8, 24),
      new THREE.MeshPhysicalMaterial({ color: 0x18181b, metalness: 0.5, roughness: 0.15, clearcoat: 1.0 })
    );
    ego.rotation.x = Math.PI / 2;
    ego.position.set(0, 0.45, 3.2);
    scene.add(ego);

    // Transmissive Frosted Glass Detection Prisms
    const list = detections.length ? detections : [
      { label: 'WaterloggedPothole', confidence: 0.94, distance_m: 14.0 },
      { label: 'HeavyTruck', confidence: 0.96, distance_m: 26.0 },
      { label: 'Pedestrian', confidence: 0.91, distance_m: 11.2 },
    ];
    const prisms: THREE.Mesh[] = [];
    const pMap = new Map<THREE.Object3D, Detection>();
    list.slice(0, 7).forEach((d, idx) => {
      const dist = d.distance_m ?? d.depth_m ?? 14 + idx * 4;
      const isCrit = d.label.toLowerCase().includes('pedestrian') || d.label.toLowerCase().includes('pothole') || dist < 16;
      const boxH = d.label.toLowerCase().includes('truck') ? 1.45 : 0.95;
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(1.0, boxH, 1.25),
        new THREE.MeshPhysicalMaterial({
          color: isCrit ? 0xff3b1d : 0x059669,
          metalness: 0.1,
          roughness: 0.12,
          transmission: 0.55,
          thickness: 0.5,
          clearcoat: 1.0,
          transparent: true,
          opacity: 0.85,
        })
      );
      m.position.set(((idx % 3) - 1) * 2.2, boxH / 2 + 0.05, 1.5 - (dist / 42) * 8.5);
      scene.add(m);
      prisms.push(m);
      pMap.set(m, d);
    });

    const ray = new THREE.Raycaster();
    const ptr = new THREE.Vector2();
    const onMove = (e: MouseEvent) => {
      const r = renderer.domElement.getBoundingClientRect();
      ptr.x = ((e.clientX - r.left) / r.width) * 2 - 1;
      ptr.y = -((e.clientY - r.top) / r.height) * 2 + 1;
      ray.setFromCamera(ptr, camera);
      const hits = ray.intersectObjects(prisms);
      if (hits.length) {
        const d = pMap.get(hits[0].object);
        if (d) setSelected(`${d.label} • Confidence ${Math.round(d.confidence * 100)}% • ${(d.distance_m ?? d.depth_m ?? 15).toFixed(1)}m`);
      }
    };
    renderer.domElement.addEventListener('mousemove', onMove);

    const onResize = () => {
      if (!el) return;
      const nw = el.clientWidth || 900;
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
      const pulse = 1 + ((sec * 1.1) % 5.5);
      sonar.scale.set(pulse, pulse, 1);
      (sonar.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.5 - pulse * 0.08);
      controls.update();
      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('mousemove', onMove);
      controls.dispose();
      tex.dispose();
      disposeEnv();
      renderer.dispose();
      if (renderer.domElement.parentNode === el) el.removeChild(renderer.domElement);
    };
  }, [detections, weather, cam]);

  return (
    <div className="relative w-full h-full">
      <div ref={ref} className="w-full h-full" />
      <div className="absolute top-6 right-6 z-20 flex gap-2">
        {(['spatial', 'bev', 'lane'] as const).map((m) => (
          <button key={m} onClick={() => setCam(m)} className="px-3.5 py-1.5 rounded-full text-[11px] font-mono font-bold uppercase backdrop-blur-xl" style={{ background: cam === m ? '#121216' : 'rgba(255,255,255,0.8)', color: cam === m ? '#fff' : '#121216', border: '1px solid var(--border)' }}>
            {m}
          </button>
        ))}
      </div>
      <div className="absolute bottom-24 left-1/2 -translate-x-1/2 z-20 px-4 py-1.5 rounded-full text-xs font-mono backdrop-blur-xl" style={{ background: 'rgba(255,255,255,0.82)', border: '1px solid var(--border)' }}>
        {selected}
      </div>
    </div>
  );
}
