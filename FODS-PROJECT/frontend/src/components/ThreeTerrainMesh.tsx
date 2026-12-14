import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { attachStudioEnv, createSoftParticleTexture } from '../utils/threeHelpers';

export function ThreeTerrainMesh({ rainIntensity = 80, waterStage = 2.6 }: { rainIntensity?: number; waterStage?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [cam, setCam] = useState<'sculpt' | 'gorge' | 'top'>('sculpt');

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const w = el.clientWidth || 720;
    const h = el.clientHeight || 580;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, w / Math.max(1, h), 0.1, 100);
    if (cam === 'sculpt') camera.position.set(4.8, 3.6, 5.2);
    else if (cam === 'gorge') camera.position.set(-4.6, 1.9, 3.6);
    else camera.position.set(0, 7.6, 0.2);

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
    controls.autoRotateSpeed = 0.28;

    scene.add(new THREE.AmbientLight(0xd1fae5, 0.9));
    const sun = new THREE.DirectionalLight(0xffffff, 1.4);
    sun.position.set(4, 8, 5);
    scene.add(sun);

    const geo = new THREE.PlaneGeometry(6.6, 6.6, 84, 84);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const cols = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const canyon = Math.abs(x + Math.sin(z * 0.7) * 0.6);
      const elev = Math.pow(canyon, 1.32) * 0.48 + 0.18 * Math.sin(x * 1.9) * Math.cos(z * 1.7) - 0.55;
      pos.setY(i, elev);
      const t = THREE.MathUtils.clamp((elev + 0.6) / 2.4, 0, 1);
      const c = new THREE.Color().setHSL(0.41 - t * 0.1, 0.58, 0.25 + t * 0.42);
      cols[i * 3] = c.r;
      cols[i * 3 + 1] = c.g;
      cols[i * 3 + 2] = c.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    geo.computeVertexNormals();

    scene.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.15 })));

    const waterY = -0.45 + (waterStage / 6.0) * 1.4;
    const water = new THREE.Mesh(
      new THREE.PlaneGeometry(6.55, 6.55, 32, 32),
      new THREE.MeshPhysicalMaterial({
        color: waterStage > 3.6 ? 0xea580c : 0x10b981,
        transmission: 0.72,
        thickness: 0.6,
        roughness: 0.08,
        clearcoat: 1.0,
        transparent: true,
        opacity: 0.72,
      })
    );
    water.rotation.x = -Math.PI / 2;
    water.position.y = waterY;
    scene.add(water);

    const dropCount = Math.min(700, Math.max(80, Math.round(rainIntensity * 4)));
    const rPos = new Float32Array(dropCount * 3);
    for (let i = 0; i < dropCount; i++) {
      rPos[i * 3] = (Math.random() - 0.5) * 6.0;
      rPos[i * 3 + 1] = Math.random() * 4.5;
      rPos[i * 3 + 2] = (Math.random() - 0.5) * 6.0;
    }
    const rGeo = new THREE.BufferGeometry();
    rGeo.setAttribute('position', new THREE.BufferAttribute(rPos, 3));
    const tex = createSoftParticleTexture('#10b981');
    const rain = new THREE.Points(rGeo, new THREE.PointsMaterial({ size: 0.09, map: tex, transparent: true, opacity: 0.65, depthWrite: false }));
    scene.add(rain);

    const onResize = () => {
      if (!el) return;
      const nw = el.clientWidth || 720;
      const nh = el.clientHeight || 580;
      camera.aspect = nw / Math.max(1, nh);
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', onResize);

    let raf = 0;
    const tick = (t: number) => {
      raf = requestAnimationFrame(tick);
      const sec = t * 0.001;
      water.position.y = waterY + Math.sin(sec * 2.0) * 0.035;
      const arr = (rGeo.attributes.position as THREE.BufferAttribute).array as Float32Array;
      for (let i = 0; i < dropCount; i++) {
        arr[i * 3 + 1] -= 0.042 + rainIntensity * 0.0004;
        if (arr[i * 3 + 1] < -0.3) arr[i * 3 + 1] = 4.2;
      }
      rGeo.attributes.position.needsUpdate = true;
      controls.update();
      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      controls.dispose();
      tex.dispose();
      disposeEnv();
      renderer.dispose();
      if (renderer.domElement.parentNode === el) el.removeChild(renderer.domElement);
    };
  }, [rainIntensity, waterStage, cam]);

  return (
    <div className="relative w-full h-full">
      <div ref={ref} className="w-full h-full" />
      <div className="absolute top-5 right-5 z-20 flex gap-1.5">
        {(['sculpt', 'gorge', 'top'] as const).map((m) => (
          <button key={m} onClick={() => setCam(m)} className="px-3.5 py-1.5 rounded-full text-[11px] font-mono font-bold uppercase backdrop-blur-md" style={{ background: cam === m ? '#064e3b' : 'rgba(255,255,255,0.85)', color: cam === m ? '#fff' : '#064e3b' }}>
            {m}
          </button>
        ))}
      </div>
    </div>
  );
}
