import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';

function createEmberTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.28, 'rgba(255,115,29,0.95)');
    g.addColorStop(0.65, 'rgba(239,35,35,0.28)');
    g.addColorStop(1, 'rgba(239,35,35,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
  }
  return new THREE.CanvasTexture(c);
}

/**
 * ThreeUI-inspired Full-Stage Light-Black Fog + Orange-Red Animated Plasma Lines & Sculptural Core.
 */
export function ThreeVolcanicFogHero({ asciiMode }: { asciiMode: boolean }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const asciiRef = useRef<HTMLPreElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const w = el.clientWidth || window.innerWidth;
    const h = el.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x111114, 0.085);

    const camera = new THREE.PerspectiveCamera(44, w / Math.max(1, h), 0.1, 100);
    camera.position.set(0.4, 1.35, 6.4);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    el.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    const bloom = new UnrealBloomPass(new THREE.Vector2(w, h), 0.85, 0.55, 0.22);
    composer.addPass(bloom);

    scene.add(new THREE.AmbientLight(0xffbfa3, 0.5));
    const orangeLight = new THREE.PointLight(0xff6a1a, 3.2, 18);
    orangeLight.position.set(3.5, 2.5, 3.5);
    scene.add(orangeLight);
    const redLight = new THREE.PointLight(0xff1e2d, 2.8, 18);
    redLight.position.set(-3.5, -1.5, 2.5);
    scene.add(redLight);

    const heroGroup = new THREE.Group();
    heroGroup.position.set(1.65, 0.05, 0);
    scene.add(heroGroup);

    // Sculptural Dark-Chrome TorusKnot Core with Iridescent Sheen
    const knot = new THREE.Mesh(
      new THREE.TorusKnotGeometry(1.12, 0.26, 200, 28),
      new THREE.MeshPhysicalMaterial({
        color: 0x1e1b22,
        emissive: 0x6b1408,
        emissiveIntensity: 0.45,
        metalness: 0.92,
        roughness: 0.14,
        iridescence: 0.9,
        clearcoat: 1.0,
      })
    );
    heroGroup.add(knot);

    // Inner Glowing Orange-Red Shader Lattice Sphere
    const innerCage = new THREE.LineSegments(
      new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(1.85, 2)),
      new THREE.LineBasicMaterial({ color: 0xff451a, transparent: true, opacity: 0.22 })
    );
    heroGroup.add(innerCage);

    // Multiple Orange + Red Mixed Animated Flowing Tube Lines ("Animated Lines & Places")
    const curvesData = [
      { pts: [[-5.5, -1.2, -1.5], [-2.5, 0.8, 0.8], [0.5, -0.9, 1.4], [3.6, 1.3, -0.4], [6.2, -0.4, 0.9]], color: 0xff6a1a },
      { pts: [[-5.8, 1.4, -0.6], [-2.1, -0.7, 1.2], [1.1, 1.1, -0.8], [3.9, -1.1, 1.1], [6.4, 0.9, -1.2]], color: 0xff2424 },
      { pts: [[-4.8, -0.2, 1.6], [-1.4, 1.5, -1.1], [2.0, -0.5, 1.6], [4.9, 0.4, -0.9]], color: 0xff8c24 },
    ];

    const travelingPlaces: { mesh: THREE.Mesh; curve: THREE.CatmullRomCurve3; speed: number; offset: number }[] = [];
    curvesData.forEach((cData, cIdx) => {
      const vecs = cData.pts.map((p) => new THREE.Vector3(p[0], p[1], p[2]));
      const curve = new THREE.CatmullRomCurve3(vecs);
      const tubeGeo = new THREE.TubeGeometry(curve, 120, 0.018, 8, false);
      const tubeMat = new THREE.MeshBasicMaterial({ color: cData.color, transparent: true, opacity: 0.68 });
      scene.add(new THREE.Mesh(tubeGeo, tubeMat));

      // Place Node Beacons along each animated curve
      vecs.forEach((v, vIdx) => {
        if (vIdx > 0 && vIdx < vecs.length - 1) {
          const pin = new THREE.Mesh(
            new THREE.OctahedronGeometry(0.085, 0),
            new THREE.MeshStandardMaterial({ color: cData.color, emissive: cData.color, emissiveIntensity: 2.2 })
          );
          pin.position.copy(v);
          scene.add(pin);
        }
      });

      // Traveling plasma pulse orbs
      for (let k = 0; k < 2; k++) {
        const orb = new THREE.Mesh(
          new THREE.SphereGeometry(0.065, 14, 14),
          new THREE.MeshBasicMaterial({ color: 0xffffff })
        );
        scene.add(orb);
        travelingPlaces.push({ mesh: orb, curve, speed: 0.14 + cIdx * 0.03, offset: k * 0.5 + cIdx * 0.2 });
      }
    });

    // Undulating Foggy Terrain Wave Plane beneath the scene
    const waveGeo = new THREE.PlaneGeometry(18, 12, 56, 36);
    waveGeo.rotateX(-Math.PI / 2);
    const waveMesh = new THREE.Mesh(
      waveGeo,
      new THREE.MeshBasicMaterial({ color: 0xff451a, wireframe: true, transparent: true, opacity: 0.12 })
    );
    waveMesh.position.y = -2.35;
    scene.add(waveMesh);

    // Volumetric Orange-Red Ember Particle Mist (1,200 particles)
    const pCount = 1200;
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 15;
      pPos[i * 3 + 1] = (Math.random() - 0.5) * 8;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 9;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const emberTex = createEmberTexture();
    const embers = new THREE.Points(
      pGeo,
      new THREE.PointsMaterial({ size: 0.095, map: emberTex, transparent: true, opacity: 0.72, depthWrite: false, blending: THREE.AdditiveBlending })
    );
    scene.add(embers);

    let mx = 0;
    let my = 0;
    const onPointer = (e: MouseEvent) => {
      mx = (e.clientX / window.innerWidth - 0.5) * 1.1;
      my = (e.clientY / window.innerHeight - 0.5) * 0.7;
    };
    window.addEventListener('mousemove', onPointer);

    const onResize = () => {
      if (!el) return;
      const nw = el.clientWidth || window.innerWidth;
      const nh = el.clientHeight || window.innerHeight;
      camera.aspect = nw / Math.max(1, nh);
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
      composer.setSize(nw, nh);
      bloom.resolution.set(nw, nh);
    };
    window.addEventListener('resize', onResize);

    const glyphs = ' .:-=+*#%@';
    let raf = 0;
    const tick = (t: number) => {
      raf = requestAnimationFrame(tick);
      const sec = t * 0.001;
      knot.rotation.y = sec * 0.25 + mx * 0.45;
      knot.rotation.x = sec * 0.18 + my * 0.35;
      innerCage.rotation.y = -sec * 0.14;
      embers.rotation.y = sec * 0.03;

      // Animate terrain wave vertices
      const wPos = waveGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < wPos.count; i++) {
        const vx = wPos.getX(i);
        const vz = wPos.getZ(i);
        wPos.setY(i, Math.sin(vx * 0.7 + sec) * 0.22 + Math.cos(vz * 0.8 - sec * 0.8) * 0.22);
      }
      wPos.needsUpdate = true;

      travelingPlaces.forEach((tp) => {
        tp.mesh.position.copy(tp.curve.getPoint((sec * tp.speed + tp.offset) % 1));
      });

      camera.position.x += (mx * 0.65 - camera.position.x) * 0.04;
      camera.position.y += (1.3 - my * 0.45 - camera.position.y) * 0.04;
      camera.lookAt(0.4, 0, 0);

      composer.render();

      if (asciiMode && asciiRef.current) {
        const cols = 92;
        const rows = 30;
        const lines: string[] = [];
        for (let y = 0; y < rows; y++) {
          let row = '';
          for (let x = 0; x < cols; x++) {
            const nx = (x / cols) * 2 - 1;
            const ny = (y / rows) * 2 - 1;
            const d = Math.hypot(nx - 0.25, ny);
            const v = Math.abs(Math.sin(d * 8 - sec * 2.2) * Math.cos(nx * 4 + sec));
            row += glyphs[Math.min(glyphs.length - 1, Math.floor(v * glyphs.length))];
          }
          lines.push(row);
        }
        asciiRef.current.textContent = lines.join('\n');
      }
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('mousemove', onPointer);
      emberTex.dispose();
      envTex.dispose();
      pmrem.dispose();
      composer.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === el) el.removeChild(renderer.domElement);
    };
  }, [asciiMode]);

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      <div ref={containerRef} className={`w-full h-full transition-opacity duration-500 ${asciiMode ? 'opacity-20' : 'opacity-100'}`} />
      {asciiMode && (
        <pre
          ref={asciiRef}
          className="absolute inset-0 flex items-center justify-center font-mono text-[10px] leading-[11px] text-[#ff5e1a]/75 select-none overflow-hidden"
        />
      )}
    </div>
  );
}
