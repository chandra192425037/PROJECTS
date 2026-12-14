import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { attachStudioEnv, createBloomPipeline, createSoftParticleTexture } from '../utils/threeHelpers';

export function ThreeDispatchCity({ dispatchPath = ['AMBULANCE_BASE', 'CENTRAL_JUNCTION', 'TRAUMA_CENTER'], blocked = '' }: { dispatchPath?: string[]; blocked?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [cam, setCam] = useState<'sector' | 'rescue' | 'top'>('sector');

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const w = el.clientWidth || 900;
    const h = el.clientHeight || 580;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, w / Math.max(1, h), 0.1, 100);
    if (cam === 'sector') camera.position.set(4.5, 4.2, 5.8);
    else if (cam === 'rescue') camera.position.set(0, 2.2, 4.8);
    else camera.position.set(0, 8.0, 0.3);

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

    for (let x = -3; x <= 3; x += 1.5) {
      for (let z = -2; z <= 2; z += 1.3) {
        const bH = 0.45 + ((Math.abs(x * 7 + z * 11) % 5) * 0.35);
        const m = new THREE.Mesh(
          new THREE.BoxGeometry(0.85, bH, 0.85),
          new THREE.MeshPhysicalMaterial({ color: 0x26121b, roughness: 0.25, metalness: 0.45, clearcoat: 0.9, transparent: true, opacity: 0.82 })
        );
        m.position.set(x, bH / 2 - 0.5, z);
        scene.add(m);
      }
    }

    const spots: Record<string, THREE.Vector3> = {
      AMBULANCE_BASE: new THREE.Vector3(-2.6, 0.5, 1.4),
      CENTRAL_JUNCTION: new THREE.Vector3(-0.3, 0.6, -0.4),
      BRIDGE_EAST: new THREE.Vector3(0.9, 0.6, 1.2),
      TRAUMA_CENTER: new THREE.Vector3(2.8, 0.8, -0.8),
    };

    const routePts = dispatchPath.map((n) => spots[n] || new THREE.Vector3(0, 0.6, 0));
    const curve = new THREE.CatmullRomCurve3((routePts.length >= 2 ? routePts : [spots.AMBULANCE_BASE, spots.TRAUMA_CENTER]).map((v) => v.clone().setY(0.95)));
    scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(48)), new THREE.LineBasicMaterial({ color: 0xfde047 })));

    const beacon = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.32, 0),
      new THREE.MeshStandardMaterial({ color: 0xfb7185, emissive: 0xfb7185, emissiveIntensity: 1.8 })
    );
    beacon.position.copy(spots.TRAUMA_CENTER);
    scene.add(beacon);

    const drone = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 16, 16),
      new THREE.MeshStandardMaterial({ color: 0x34d399, emissive: 0x34d399, emissiveIntensity: 2.2 })
    );
    scene.add(drone);

    const pGeo = new THREE.BufferGeometry();
    const pArr = new Float32Array(600 * 3);
    for (let i = 0; i < 600; i++) {
      pArr[i * 3] = (Math.random() - 0.5) * 10;
      pArr[i * 3 + 1] = Math.random() * 4;
      pArr[i * 3 + 2] = (Math.random() - 0.5) * 8;
    }
    pGeo.setAttribute('position', new THREE.BufferAttribute(pArr, 3));
    const tex = createSoftParticleTexture('#fb7185');
    scene.add(new THREE.Points(pGeo, new THREE.PointsMaterial({ size: 0.08, map: tex, transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending })));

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
      drone.position.copy(curve.getPoint((sec * 0.35) % 1));
      beacon.rotation.y = sec * 1.3;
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
  }, [dispatchPath.join(','), blocked, cam]);

  return (
    <div className="relative w-full h-full">
      <div ref={ref} className="w-full h-full" />
      <div className="absolute top-6 right-6 z-20 flex gap-2">
        {(['sector', 'rescue', 'top'] as const).map((m) => (
          <button key={m} onClick={() => setCam(m)} className="px-3.5 py-1.5 rounded-full text-[11px] font-mono font-bold uppercase backdrop-blur-xl" style={{ background: cam === m ? '#fb7185' : 'rgba(26,11,19,0.75)', color: cam === m ? '#11050b' : '#fff1f2', border: '1px solid var(--border)' }}>
            {m}
          </button>
        ))}
      </div>
    </div>
  );
}
