import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { attachStudioEnv, createBloomPipeline, createSoftParticleTexture } from '../utils/threeHelpers';

interface RegionNode {
  id: string;
  name: string;
  provider: string;
  status: 'HEALTHY' | 'DEGRADED' | 'OFFLINE';
  base_latency_ms: number;
  carbon_gco2_kwh: number;
}

export function ThreeOrbitalGlobe({
  regions,
  onSelectRegion,
}: {
  regions: RegionNode[];
  onSelectRegion?: (r: RegionNode) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [camMode, setCamMode] = useState<'cinematic' | 'apac' | 'zenith'>('cinematic');
  const [hoverLabel, setHoverLabel] = useState<string | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const w = el.clientWidth || 900;
    const h = el.clientHeight || 620;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, w / Math.max(1, h), 0.1, 100);
    if (camMode === 'cinematic') camera.position.set(1.6, 1.35, 5.4);
    else if (camMode === 'apac') camera.position.set(-3.1, 1.0, 3.8);
    else camera.position.set(0.2, 5.2, 1.8);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    el.appendChild(renderer.domElement);

    const disposeEnv = attachStudioEnv(renderer, scene);
    const { composer, bloom } = createBloomPipeline(renderer, scene, camera, w, h, 0.78, 0.22);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.enableZoom = false;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.45;

    const group = new THREE.Group();
    scene.add(group);

    // Custom GLSL Molten-Magma Planet Shader Core
    const planetMat = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 } },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vPos;
        uniform float uTime;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          float pulse = sin(position.y * 4.0 + uTime * 1.4) * cos(position.x * 4.0 - uTime) * 0.03;
          vec3 displaced = position + normal * pulse;
          vPos = displaced;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vNormal;
        varying vec3 vPos;
        uniform float uTime;
        void main() {
          float fresnel = pow(1.0 - max(0.0, dot(vNormal, vec3(0.0, 0.0, 1.0))), 2.6);
          float bands = sin(vPos.y * 8.0 + uTime * 0.8) * 0.5 + 0.5;
          vec3 base = mix(vec3(0.06, 0.04, 0.03), vec3(0.22, 0.1, 0.04), bands);
          vec3 glow = mix(vec3(0.98, 0.45, 0.09), vec3(1.0, 0.78, 0.25), fresnel);
          gl_FragColor = vec4(mix(base, glow, fresnel * 1.25), 1.0);
        }
      `,
    });
    const core = new THREE.Mesh(new THREE.SphereGeometry(1.58, 72, 72), planetMat);
    group.add(core);

    // Transmissive PBR Crystal Shield Shell
    const shell = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.74, 2),
      new THREE.MeshPhysicalMaterial({
        color: 0xffedd5,
        metalness: 0.15,
        roughness: 0.08,
        transmission: 0.65,
        thickness: 0.4,
        iridescence: 0.85,
        wireframe: true,
        transparent: true,
        opacity: 0.25,
      })
    );
    group.add(shell);

    // Brushed Rose-Gold Gyroscopic Orbital Rings
    const ringMat = new THREE.MeshStandardMaterial({ color: 0xfb923c, metalness: 0.92, roughness: 0.16 });
    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.018, 16, 160), ringMat);
    ring1.rotation.set(Math.PI / 2.7, 0.25, 0);
    group.add(ring1);
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(2.65, 0.01, 16, 160), new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.9, roughness: 0.2 }));
    ring2.rotation.set(-Math.PI / 3.2, -0.35, 0.2);
    group.add(ring2);

    // Soft Glowing Star Dust Sprites (1,400 particles)
    const pCount = 1400;
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      const rad = 3.1 + Math.random() * 6.5;
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      pPos[i * 3] = rad * Math.sin(ph) * Math.cos(th);
      pPos[i * 3 + 1] = rad * Math.cos(ph);
      pPos[i * 3 + 2] = rad * Math.sin(ph) * Math.sin(th);
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const tex = createSoftParticleTexture('#fb923c');
    const dust = new THREE.Points(pGeo, new THREE.PointsMaterial({ size: 0.085, map: tex, transparent: true, opacity: 0.72, depthWrite: false, blending: THREE.AdditiveBlending }));
    scene.add(dust);

    // Region Ground Stations & Flowing Orbital Arcs
    const coords: Record<string, [number, number]> = {
      'ap-south-1': [13, 80],
      'ap-southeast-1': [1, 104],
      'eu-west-1': [53, -6],
      'us-east-1': [39, -77],
    };
    const toVec = (lat: number, lon: number, rad: number) => {
      const phi = (90 - lat) * (Math.PI / 180);
      const theta = (lon + 180) * (Math.PI / 180);
      return new THREE.Vector3(-(rad * Math.sin(phi) * Math.cos(theta)), rad * Math.cos(phi), rad * Math.sin(phi) * Math.sin(theta));
    };
    const colOf = (s: string) => (s === 'OFFLINE' ? 0xfb7185 : s === 'DEGRADED' ? 0xfbbf24 : 0x34d399);

    const pickables: THREE.Mesh[] = [];
    const nodeMap = new Map<THREE.Object3D, RegionNode>();
    const vecs: THREE.Vector3[] = [];

    regions.forEach((r) => {
      const [lat, lon] = coords[r.id] || [18, 45];
      const pos = toVec(lat, lon, 1.72);
      vecs.push(pos);
      const orb = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.11, 2),
        new THREE.MeshStandardMaterial({ color: colOf(r.status), emissive: colOf(r.status), emissiveIntensity: 1.8, metalness: 0.3, roughness: 0.1 })
      );
      orb.position.copy(pos);
      group.add(orb);
      pickables.push(orb);
      nodeMap.set(orb, r);
    });

    const tracers: { mesh: THREE.Mesh; curve: THREE.QuadraticBezierCurve3; off: number }[] = [];
    for (let i = 0; i < vecs.length; i++) {
      const a = vecs[i];
      const b = vecs[(i + 1) % Math.max(1, vecs.length)];
      if (!a || !b || a.equals(b)) continue;
      const mid = a.clone().add(b).multiplyScalar(0.5).normalize().multiplyScalar(2.55);
      const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
      group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(48)), new THREE.LineBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.48 })));
      const tMesh = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 12), new THREE.MeshBasicMaterial({ color: 0xffffff }));
      group.add(tMesh);
      tracers.push({ mesh: tMesh, curve, off: i * 0.25 });
    }

    const ray = new THREE.Raycaster();
    const ptr = new THREE.Vector2();
    const onMove = (e: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      ptr.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      ptr.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      ray.setFromCamera(ptr, camera);
      const hits = ray.intersectObjects(pickables);
      if (hits.length) {
        const reg = nodeMap.get(hits[0].object);
        setHoverLabel(reg ? `${reg.id} • ${reg.status} • ${reg.base_latency_ms}ms` : null);
        renderer.domElement.style.cursor = 'pointer';
      } else {
        setHoverLabel(null);
        renderer.domElement.style.cursor = 'grab';
      }
    };
    const onClick = () => {
      ray.setFromCamera(ptr, camera);
      const hits = ray.intersectObjects(pickables);
      if (hits.length && onSelectRegion) {
        const reg = nodeMap.get(hits[0].object);
        if (reg) onSelectRegion(reg);
      }
    };
    renderer.domElement.addEventListener('mousemove', onMove);
    renderer.domElement.addEventListener('click', onClick);

    const onResize = () => {
      if (!el) return;
      const nw = el.clientWidth || 900;
      const nh = el.clientHeight || 620;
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
      planetMat.uniforms.uTime.value = sec;
      shell.rotation.y = -sec * 0.08;
      ring2.rotation.z = sec * 0.14;
      dust.rotation.y = sec * 0.02;
      tracers.forEach((tr) => tr.mesh.position.copy(tr.curve.getPoint((sec * 0.28 + tr.off) % 1)));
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
  }, [regions, camMode]);

  return (
    <div className="relative w-full h-full">
      <div ref={ref} className="w-full h-full" />
      <div className="absolute top-6 right-6 z-20 flex gap-2">
        {(['cinematic', 'apac', 'zenith'] as const).map((m) => (
          <button
            key={m}
            onClick={() => setCamMode(m)}
            className="px-3.5 py-1.5 rounded-full text-[11px] font-mono font-semibold uppercase backdrop-blur-xl transition-all"
            style={{
              background: camMode === m ? 'var(--accent)' : 'rgba(20,17,15,0.65)',
              color: camMode === m ? '#120902' : 'var(--ink)',
              border: '1px solid var(--border)',
            }}
          >
            {m}
          </button>
        ))}
      </div>
      {hoverLabel && (
        <div className="absolute bottom-24 left-1/2 -translate-x-1/2 z-20 px-4 py-1.5 rounded-full text-xs font-mono backdrop-blur-xl" style={{ background: 'rgba(18,14,12,0.85)', border: '1px solid var(--accent)', color: 'var(--accent-2)' }}>
          {hoverLabel} — Click to toggle region status
        </div>
      )}
    </div>
  );
}
