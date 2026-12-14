import { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Interactive Three.js 3D Neural Lattice + Optional Live ASCII Shader Overlay
 */
export function ThreeAsciiHero({ asciiMode }: { asciiMode: boolean }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const asciiRef = useRef<HTMLPreElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(55, container.clientWidth / Math.max(1, container.clientHeight), 0.1, 100);
    camera.position.z = 5.2;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    // Wireframe Icosahedron Core
    const geo = new THREE.IcosahedronGeometry(1.75, 2);
    const wire = new THREE.WireframeGeometry(geo);
    const lineMat = new THREE.LineBasicMaterial({ color: 0xc8ff32, transparent: true, opacity: 0.28 });
    const mesh = new THREE.LineSegments(wire, lineMat);
    scene.add(mesh);

    // Inner Cyan Core
    const innerGeo = new THREE.OctahedronGeometry(0.92, 1);
    const innerWire = new THREE.WireframeGeometry(innerGeo);
    const innerMat = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.45 });
    const innerMesh = new THREE.LineSegments(innerWire, innerMat);
    scene.add(innerMesh);

    // Particle Field
    const count = 240;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 11;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 7;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 6;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pMat = new THREE.PointsMaterial({ color: 0xc8ff32, size: 0.045, transparent: true, opacity: 0.65 });
    const points = new THREE.Points(pGeo, pMat);
    scene.add(points);

    let mouseX = 0;
    let mouseY = 0;
    const onPointer = (e: MouseEvent) => {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 0.8;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 0.8;
    };
    window.addEventListener('mousemove', onPointer);

    const onResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / Math.max(1, container.clientHeight);
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', onResize);

    const glyphs = ' .:-=+*#%@';
    let raf = 0;
    const animate = (t: number) => {
      raf = requestAnimationFrame(animate);
      const sec = t * 0.0006;
      mesh.rotation.y = sec + mouseX * 0.6;
      mesh.rotation.x = sec * 0.5 + mouseY * 0.5;
      innerMesh.rotation.y = -sec * 1.4;
      innerMesh.rotation.z = sec * 0.8;
      points.rotation.y = sec * 0.15;
      renderer.render(scene, camera);

      if (asciiMode && asciiRef.current) {
        const cols = 64;
        const rows = 20;
        let out = '';
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const nx = (c / cols) * 2 - 1;
            const ny = (r / rows) * 2 - 1;
            const wave = Math.sin(nx * 4 + sec * 3 + mouseX * 2) * Math.cos(ny * 3 - sec * 2 + mouseY * 2);
            const idx = Math.min(glyphs.length - 1, Math.max(0, Math.floor(((wave + 1) * 0.5) * glyphs.length)));
            out += glyphs[idx];
          }
          out += '\n';
        }
        asciiRef.current.textContent = out;
      }
    };
    raf = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('mousemove', onPointer);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [asciiMode]);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <div ref={containerRef} className={`w-full h-full transition-opacity duration-500 ${asciiMode ? 'opacity-25' : 'opacity-90'}`} />
      {asciiMode && (
        <pre
          ref={asciiRef}
          className="absolute inset-0 flex items-center justify-center font-mono text-[11px] leading-[1.05] text-[#c8ff32]/35 select-none"
        />
      )}
    </div>
  );
}
