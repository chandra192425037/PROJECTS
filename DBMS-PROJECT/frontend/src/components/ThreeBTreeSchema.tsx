import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { attachStudioEnv } from '../utils/threeHelpers';

export function ThreeBTreeSchema({ fullScan = false }: { fullScan?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [cam, setCam] = useState<'crystal' | 'leaf' | 'top'>('crystal');

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const w = el.clientWidth || 900;
    const h = el.clientHeight || 560;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, w / Math.max(1, h), 0.1, 100);
    if (cam === 'crystal') camera.position.set(0.6, 2.8, 6.4);
    else if (cam === 'leaf') camera.position.set(3.5, 1.1, 4.2);
    else camera.position.set(0, 7.2, 0.4);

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

    scene.add(new THREE.AmbientLight(0xf3e8ff, 0.95));
    const dl = new THREE.DirectionalLight(0xffffff, 1.3);
    dl.position.set(3, 6, 5);
    scene.add(dl);

    const col = fullScan ? 0xdb2777 : 0x7c3aed;
    const rootPos = new THREE.Vector3(0, 1.85, 0);
    const root = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.55, 0),
      new THREE.MeshPhysicalMaterial({ color: col, metalness: 0.15, roughness: 0.08, transmission: 0.6, clearcoat: 1.0, iridescence: 0.9 })
    );
    root.position.copy(rootPos);
    scene.add(root);

    const branches = [
      new THREE.Vector3(-1.85, 0.25, -0.85),
      new THREE.Vector3(1.85, 0.25, -0.85),
      new THREE.Vector3(-1.85, 0.25, 0.85),
      new THREE.Vector3(1.85, 0.25, 0.85),
    ];

    const orbs: { mesh: THREE.Mesh; a: THREE.Vector3; b: THREE.Vector3; off: number }[] = [];
    branches.forEach((bp, i) => {
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(0.75, 0.35, 0.55),
        new THREE.MeshPhysicalMaterial({ color: i === 1 ? col : 0xa78bfa, transmission: 0.45, roughness: 0.12, clearcoat: 1.0 })
      );
      m.position.copy(bp);
      scene.add(m);
      scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([rootPos, bp]), new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: 0.65 })));
      for (let l = -1; l <= 1; l += 2) {
        const lp = new THREE.Vector3(bp.x + l * 0.72, -1.25, bp.z);
        const leaf = new THREE.Mesh(
          new THREE.BoxGeometry(0.52, 0.26, 0.44),
          new THREE.MeshPhysicalMaterial({ color: (i === 1 && l === 1) || fullScan ? col : 0xddd6fe, roughness: 0.15, clearcoat: 1.0 })
        );
        leaf.position.copy(lp);
        scene.add(leaf);
        scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([bp, lp]), new THREE.LineBasicMaterial({ color: 0x8b5cf6, transparent: true, opacity: 0.45 })));
        if (i === 1 || fullScan) {
          const orb = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 12), new THREE.MeshBasicMaterial({ color: col }));
          scene.add(orb);
          orbs.push({ mesh: orb, a: rootPos, b: lp, off: i * 0.2 + l * 0.1 });
        }
      }
    });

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
      root.rotation.y = sec * 0.7;
      orbs.forEach((o) => o.mesh.position.lerpVectors(o.a, o.b, (sec * 0.75 + o.off) % 1));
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
  }, [fullScan, cam]);

  return (
    <div className="relative w-full h-full">
      <div ref={ref} className="w-full h-full" />
      <div className="absolute top-6 right-6 z-20 flex gap-1.5">
        {(['crystal', 'leaf', 'top'] as const).map((m) => (
          <button key={m} onClick={() => setCam(m)} className="px-3.5 py-1.5 rounded-full text-[11px] font-mono font-bold uppercase backdrop-blur-md" style={{ background: cam === m ? '#7c3aed' : 'rgba(255,255,255,0.85)', color: cam === m ? '#fff' : '#1e1533' }}>
            {m}
          </button>
        ))}
      </div>
    </div>
  );
}
