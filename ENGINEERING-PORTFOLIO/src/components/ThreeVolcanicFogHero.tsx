import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

function createSoftFogSprite(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,0.9)');
    g.addColorStop(0.35, 'rgba(255,140,80,0.45)');
    g.addColorStop(0.7, 'rgba(244,63,94,0.12)');
    g.addColorStop(1, 'rgba(22,22,26,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
  }
  return new THREE.CanvasTexture(c);
}

/**
 * Refined Architectural Light-Black + Mist Fog 3D Hero Backdrop:
 * Positioned cleanly on the right so hero typography on the left stays crisp and legible.
 * Features an obsidian-chrome geodesic neural sphere, fine orange-coral orbital tracks, and drifting volumetric fog particles.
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
    scene.fog = new THREE.FogExp2(0x16161a, 0.085);

    const camera = new THREE.PerspectiveCamera(40, w / Math.max(1, h), 0.1, 100);
    camera.position.set(0, 0.55, 7.2);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    el.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    scene.add(new THREE.AmbientLight(0xffffff, 0.55));
    const keyLight = new THREE.PointLight(0xff7847, 2.0, 20);
    keyLight.position.set(4.5, 3.0, 4.0);
    scene.add(keyLight);
    const rimLight = new THREE.PointLight(0xf43f5e, 1.5, 18);
    rimLight.position.set(-2.5, -2.0, 3.0);
    scene.add(rimLight);

    // Offset sculpture cleanly to the right side of the hero viewport
    const sculpture = new THREE.Group();
    sculpture.position.set(2.35, 0.05, 0);
    scene.add(sculpture);

    // Sleek Smoked-Glass Inner Sphere
    const innerCore = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.18, 2),
      new THREE.MeshPhysicalMaterial({
        color: 0x202028,
        metalness: 0.72,
        roughness: 0.18,
        clearcoat: 1.0,
        flatShading: true,
      })
    );
    sculpture.add(innerCore);

    // Fine Geometric Coral-Orange Network Wire Lattice
    const lattice = new THREE.LineSegments(
      new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(1.56, 2)),
      new THREE.LineBasicMaterial({ color: 0xff6b2b, transparent: true, opacity: 0.24 })
    );
    sculpture.add(lattice);

    // Fine Secondary Coral-Red Gyroscope Rings
    const ringMat1 = new THREE.MeshBasicMaterial({ color: 0xff6b2b, transparent: true, opacity: 0.35 });
    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.008, 10, 120), ringMat1);
    ring1.rotation.set(Math.PI / 2.5, 0.35, 0);
    sculpture.add(ring1);

    const ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(2.32, 0.006, 10, 120),
      new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.26 })
    );
    ring2.rotation.set(-Math.PI / 3.2, -0.4, 0.2);
    sculpture.add(ring2);

    // Subtle Precision Nodes on Lattice Vertices + Orbiting Signal Dots
    const dots: { mesh: THREE.Mesh; radius: number; tilt: number; speed: number; offset: number }[] = [];
    for (let i = 0; i < 6; i++) {
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(0.045, 12, 12),
        new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xff7b39 : 0xf43f5e })
      );
      sculpture.add(m);
      dots.push({
        mesh: m,
        radius: i % 2 === 0 ? 2.05 : 2.32,
        tilt: i % 2 === 0 ? 0.35 : -0.4,
        speed: 0.32 + i * 0.05,
        offset: i * 1.05,
      });
    }

    // Subtle Fog Floor Grid far below (light black mist depth cue)
    const grid = new THREE.GridHelper(24, 36, 0x3b2a28, 0x222229);
    grid.position.y = -2.45;
    (grid.material as THREE.Material).transparent = true;
    (grid.material as THREE.Material).opacity = 0.28;
    scene.add(grid);

    // Soft Drifting Volumetric Mist Sprites (no harsh noisy dots)
    const pCount = 420;
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 14;
      pPos[i * 3 + 1] = (Math.random() - 0.5) * 7;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 6;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const mistTex = createSoftFogSprite();
    const mist = new THREE.Points(
      pGeo,
      new THREE.PointsMaterial({ size: 0.14, map: mistTex, transparent: true, opacity: 0.42, depthWrite: false, blending: THREE.AdditiveBlending })
    );
    scene.add(mist);

    let mx = 0;
    let my = 0;
    const onPointer = (e: MouseEvent) => {
      mx = (e.clientX / window.innerWidth - 0.5) * 0.55;
      my = (e.clientY / window.innerHeight - 0.5) * 0.35;
    };
    window.addEventListener('mousemove', onPointer);

    const onResize = () => {
      if (!el) return;
      const nw = el.clientWidth || window.innerWidth;
      const nh = el.clientHeight || window.innerHeight;
      camera.aspect = nw / Math.max(1, nh);
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
      sculpture.position.x = nw < 900 ? 0 : 2.35;
    };
    onResize();
    window.addEventListener('resize', onResize);

    const glyphs = ' .:-=+*#%@';
    let raf = 0;
    const tick = (t: number) => {
      raf = requestAnimationFrame(tick);
      const sec = t * 0.00075;
      innerCore.rotation.y = sec * 0.32 + mx * 0.4;
      innerCore.rotation.x = sec * 0.2 + my * 0.3;
      lattice.rotation.y = -sec * 0.2;
      ring1.rotation.z = sec * 0.16;
      ring2.rotation.z = -sec * 0.12;
      mist.rotation.y = sec * 0.04;

      dots.forEach((d) => {
        const a = sec * d.speed + d.offset;
        d.mesh.position.set(
          Math.cos(a) * d.radius,
          Math.sin(a) * d.radius * Math.sin(d.tilt),
          Math.sin(a) * d.radius * Math.cos(d.tilt)
        );
      });

      camera.position.x += (mx * 0.4 - camera.position.x) * 0.04;
      camera.position.y += (0.55 - my * 0.25 - camera.position.y) * 0.04;
      camera.lookAt(0.2, 0, 0);

      renderer.render(scene, camera);

      if (asciiMode && asciiRef.current) {
        const cols = 92;
        const rows = 28;
        const lines: string[] = [];
        for (let y = 0; y < rows; y++) {
          let row = '';
          for (let x = 0; x < cols; x++) {
            const nx = (x / cols) * 2 - 1;
            const ny = (y / rows) * 2 - 1;
            const d = Math.hypot(nx - 0.3, ny);
            const v = Math.abs(Math.sin(d * 7 - sec * 2.2) * Math.cos(nx * 3.5 + sec));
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
      mistTex.dispose();
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === el) el.removeChild(renderer.domElement);
    };
  }, [asciiMode]);

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      <div ref={containerRef} className={`w-full h-full transition-opacity duration-500 ${asciiMode ? 'opacity-15' : 'opacity-100'}`} />
      {asciiMode && (
        <pre
          ref={asciiRef}
          className="absolute inset-0 flex items-center justify-center font-mono text-[10px] leading-[11px] text-[#ff6b2b]/65 select-none overflow-hidden"
        />
      )}
    </div>
  );
}
