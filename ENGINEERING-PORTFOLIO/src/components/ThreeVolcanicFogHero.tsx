import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

function createAtmosphericFogSprite(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,0.72)');
    g.addColorStop(0.38, 'rgba(255,107,43,0.28)');
    g.addColorStop(0.72, 'rgba(244,63,94,0.08)');
    g.addColorStop(1, 'rgba(22,22,26,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
  }
  return new THREE.CanvasTexture(c);
}

/**
 * Immersive Scroll-Driven 3D Architectural Obsidian Corridor (Zero globes, zero spheres, zero circles).
 * Scroll progress drives camera flight along a 130m deep Z-space architectural gallery of
 * smoked-glass monolith pillars, glowing coral-orange edge-trims, suspended rectangular glass slabs,
 * and dual floor/ceiling perspective grids.
 */
export function ThreeSpatialCorridor({
  asciiMode,
  scrollProgressRef,
}: {
  asciiMode: boolean;
  scrollProgressRef: React.MutableRefObject<number>;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const asciiRef = useRef<HTMLPreElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const w = el.clientWidth || window.innerWidth;
    const h = el.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x16161a, 0.036);

    const camera = new THREE.PerspectiveCamera(46, w / Math.max(1, h), 0.1, 140);
    camera.position.set(0, 0.4, 8);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    el.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    // Architectural studio lighting
    scene.add(new THREE.AmbientLight(0xffffff, 0.45));
    const emberLight = new THREE.PointLight(0xff6b2b, 3.2, 42);
    emberLight.position.set(4, 2.5, 4);
    scene.add(emberLight);
    const roseLight = new THREE.PointLight(0xf43f5e, 2.4, 42);
    roseLight.position.set(-4, -1.5, 2);
    scene.add(roseLight);

    const disposables: { dispose: () => void }[] = [envTex, pmrem];

    // Materials (strictly rectangular architectural smoked-glass & laser edge trims)
    const obsidianMat = new THREE.MeshPhysicalMaterial({
      color: 0x1b1b22,
      metalness: 0.78,
      roughness: 0.22,
      clearcoat: 0.9,
      clearcoatRoughness: 0.15,
    });
    const smokedGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0x24242d,
      metalness: 0.45,
      roughness: 0.12,
      transparent: true,
      opacity: 0.56,
      clearcoat: 1.0,
    });
    const orangeEdgeMat = new THREE.LineBasicMaterial({ color: 0xff6b2b, transparent: true, opacity: 0.42 });
    const roseEdgeMat = new THREE.LineBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.34 });
    const faintEdgeMat = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.1 });
    disposables.push(obsidianMat, smokedGlassMat, orangeEdgeMat, roseEdgeMat, faintEdgeMat);

    // 1. Deep Corridor Monolith Pillars & Angled Architectural Portals (z: 2 down to -126)
    const corridorGroup = new THREE.Group();
    scene.add(corridorGroup);

    const slabGeo = new THREE.BoxGeometry(1.15, 7.2, 2.2);
    const slabEdges = new THREE.EdgesGeometry(slabGeo);
    const beamGeo = new THREE.BoxGeometry(13.5, 0.16, 0.45);
    const beamEdges = new THREE.EdgesGeometry(beamGeo);
    const floatPlaneGeo = new THREE.BoxGeometry(2.6, 1.45, 0.06);
    const floatPlaneEdges = new THREE.EdgesGeometry(floatPlaneGeo);
    disposables.push(slabGeo, slabEdges, beamGeo, beamEdges, floatPlaneGeo, floatPlaneEdges);

    const floatingPanels: { mesh: THREE.Group; baseY: number; phase: number; speed: number; tiltSign: number }[] = [];

    for (let i = 0; i < 20; i++) {
      const z = 1 - i * 6.4;
      const spreadX = 6.1 + Math.sin(i * 0.55) * 0.95;

      // Left & Right Obsidian Monolith Columns
      [-1, 1].forEach((side) => {
        const col = new THREE.Group();
        col.position.set(side * spreadX, Math.sin(i * 0.4 + side) * 0.35, z);
        col.rotation.y = side * -0.14;

        const mesh = new THREE.Mesh(slabGeo, obsidianMat);
        const wire = new THREE.LineSegments(slabEdges, i % 2 === 0 ? orangeEdgeMat : roseEdgeMat);
        col.add(mesh, wire);
        corridorGroup.add(col);
      });

      // Overhead Architectural Linear Span Beams (every 2nd bay)
      if (i % 2 === 0) {
        const header = new THREE.Group();
        header.position.set(0, 3.65, z);
        const bar = new THREE.Mesh(beamGeo, obsidianMat);
        const barWire = new THREE.LineSegments(beamEdges, faintEdgeMat);
        header.add(bar, barWire);
        corridorGroup.add(header);
      }

      // Floating Angled Glass Architecture Slabs in Peripheral Depth
      const panelGroup = new THREE.Group();
      const px = (i % 2 === 0 ? 1 : -1) * (3.75 + (i % 3) * 0.55);
      const py = ((i % 3) - 1) * 1.15;
      panelGroup.position.set(px, py, z - 2.4);
      panelGroup.rotation.y = i % 2 === 0 ? -0.48 : 0.48;
      panelGroup.rotation.z = (i % 2 === 0 ? 1 : -1) * 0.06;

      const glass = new THREE.Mesh(floatPlaneGeo, smokedGlassMat);
      const glassWire = new THREE.LineSegments(floatPlaneEdges, i % 2 === 0 ? orangeEdgeMat : roseEdgeMat);
      panelGroup.add(glass, glassWire);
      corridorGroup.add(panelGroup);

      floatingPanels.push({
        mesh: panelGroup,
        baseY: py,
        phase: i * 0.85,
        speed: 0.45 + (i % 4) * 0.12,
        tiltSign: i % 2 === 0 ? 1 : -1,
      });
    }

    // 2. Dual Perspective Corridor Grids (Floor + Ceiling depth vanishing lines)
    const makeGrid = (yPos: number, mainHex: number, subHex: number, opacity: number) => {
      const g = new THREE.GridHelper(180, 90, mainHex, subHex);
      g.position.set(0, yPos, -56);
      (g.material as THREE.Material).transparent = true;
      (g.material as THREE.Material).opacity = opacity;
      scene.add(g);
      return g;
    };
    const floorGrid = makeGrid(-3.45, 0x7c3522, 0x24242c, 0.44);
    const ceilGrid = makeGrid(4.15, 0x5c2334, 0x202028, 0.24);
    void floorGrid;
    void ceilGrid;

    // 3. Linear Longitudinal Perspective Rails along the floor & upper corners
    const railXs = [-4.6, 4.6];
    railXs.forEach((rx, idx) => {
      const pts = [new THREE.Vector3(rx, -3.42, 12), new THREE.Vector3(rx, -3.42, -135)];
      const rGeo = new THREE.BufferGeometry().setFromPoints(pts);
      const rMat = new THREE.LineBasicMaterial({ color: idx === 0 ? 0xff6b2b : 0xf43f5e, transparent: true, opacity: 0.45 });
      disposables.push(rGeo, rMat);
      scene.add(new THREE.Line(rGeo, rMat));

      const topPts = [new THREE.Vector3(rx * 1.15, 3.65, 12), new THREE.Vector3(rx * 1.15, 3.65, -135)];
      const trGeo = new THREE.BufferGeometry().setFromPoints(topPts);
      const trMat = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.12 });
      disposables.push(trGeo, trMat);
      scene.add(new THREE.Line(trGeo, trMat));
    });

    // 4. Deep Z-Space Atmospheric Mist & Linear Data Dust
    const pCount = 700;
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      // Keep dust outside direct center beam on entry so hero typography stays razor sharp
      const sideSign = Math.random() > 0.5 ? 1 : -1;
      pPos[i * 3] = sideSign * (1.8 + Math.random() * 8.5);
      pPos[i * 3 + 1] = (Math.random() - 0.45) * 7.2;
      pPos[i * 3 + 2] = 10 - Math.random() * 140;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const fogTex = createAtmosphericFogSprite();
    const mistMat = new THREE.PointsMaterial({
      size: 0.16,
      map: fogTex,
      transparent: true,
      opacity: 0.46,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    disposables.push(pGeo, fogTex, mistMat);
    const mistPoints = new THREE.Points(pGeo, mistMat);
    scene.add(mistPoints);

    let mx = 0;
    let my = 0;
    const onPointer = (e: MouseEvent) => {
      mx = (e.clientX / window.innerWidth - 0.5) * 1.1;
      my = (e.clientY / window.innerHeight - 0.5) * 0.65;
    };
    window.addEventListener('mousemove', onPointer);

    const onResize = () => {
      if (!el) return;
      const nw = el.clientWidth || window.innerWidth;
      const nh = el.clientHeight || window.innerHeight;
      camera.aspect = nw / Math.max(1, nh);
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    onResize();
    window.addEventListener('resize', onResize);

    // Smooth camera state for scroll velocity warp
    let smoothZ = 8;
    let smoothProgress = 0;
    const glyphs = ' .:-=+*#%@';
    let raf = 0;

    const tick = (t: number) => {
      raf = requestAnimationFrame(tick);
      const sec = t * 0.001;
      const targetProgress = Math.max(0, Math.min(1, scrollProgressRef.current));
      smoothProgress += (targetProgress - smoothProgress) * 0.07;

      const targetZ = 8 - smoothProgress * 106;
      const velocityZ = targetZ - smoothZ;
      smoothZ += velocityZ * 0.085;

      // Subtle architectural flight path (banking + lateral sweep per chapter)
      const curveX = Math.sin(smoothProgress * Math.PI * 2.2) * 1.05 + mx * 0.72;
      const curveY = 0.42 + Math.cos(smoothProgress * Math.PI * 1.8) * 0.28 - my * 0.45;

      camera.position.x += (curveX - camera.position.x) * 0.06;
      camera.position.y += (curveY - camera.position.y) * 0.06;
      camera.position.z = smoothZ;

      // Scroll-velocity FOV warp (subtle Dora-style speed sensation)
      const targetFov = 46 + Math.min(9, Math.abs(velocityZ) * 1.1);
      camera.fov += (targetFov - camera.fov) * 0.08;
      camera.updateProjectionMatrix();

      camera.lookAt(camera.position.x * 0.35 + mx * 0.65, camera.position.y * 0.4 - my * 0.3, smoothZ - 14);
      camera.rotation.z += (-mx * 0.025 - velocityZ * 0.0015 - camera.rotation.z) * 0.06;

      // Lights follow camera cleanly through corridor
      emberLight.position.set(camera.position.x + 4.2, 2.4, smoothZ - 6);
      roseLight.position.set(camera.position.x - 4.2, -1.6, smoothZ - 11);

      // Animate floating architectural glass panels
      for (let i = 0; i < floatingPanels.length; i++) {
        const fp = floatingPanels[i];
        fp.mesh.position.y = fp.baseY + Math.sin(sec * fp.speed + fp.phase) * 0.16;
        fp.mesh.rotation.x = Math.cos(sec * fp.speed * 0.7 + fp.phase) * 0.04 * fp.tiltSign;
      }

      mistPoints.position.y = Math.sin(sec * 0.35) * 0.18;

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
            // Rectangular architectural corridor tunnel perspective lines in ASCII
            const corridorBand = Math.abs(Math.abs(nx) - 0.55 - Math.abs(ny) * 0.25);
            const scan = Math.abs(Math.sin(corridorBand * 9 - sec * 2.4 - smoothProgress * 10));
            row += glyphs[Math.min(glyphs.length - 1, Math.floor(scan * glyphs.length))];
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
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === el) el.removeChild(renderer.domElement);
    };
  }, [asciiMode, scrollProgressRef]);

  return (
    <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
      <div
        ref={containerRef}
        className={`w-full h-full transition-opacity duration-500 ${asciiMode ? 'opacity-20' : 'opacity-100'}`}
      />
      {asciiMode && (
        <pre
          ref={asciiRef}
          className="absolute inset-0 flex items-center justify-center font-mono text-[10px] leading-[11px] text-[#ff6b2b]/65 select-none overflow-hidden"
        />
      )}
    </div>
  );
}

/** Backwards-compatible alias */
export const ThreeVolcanicFogHero = ThreeSpatialCorridor;
