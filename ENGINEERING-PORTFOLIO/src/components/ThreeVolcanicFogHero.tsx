import { useEffect, useRef } from 'react';
import * as THREE from 'three';

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

/**
 * Custom GLSL Sculptural Dark-Obsidian Silk Wave Shader:
 * Organic domain-warped fBm gradient waves with grazing vermilion/bone rim highlights
 * reacting continuously to cursor inertia and scroll travel. Zero cubes, grids, globes, or circles.
 */
const FRAGMENT_SHADER = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime;
  uniform vec2 uMouse;
  uniform float uScroll;
  uniform vec2 uResolution;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = rot * p * 1.95;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 st = vUv;
    float aspect = uResolution.x / max(1.0, uResolution.y);
    vec2 p = (st - 0.5) * vec2(aspect, 1.0);

    // Organic cursor push + smooth scroll flow
    vec2 mOffset = (uMouse - 0.5) * vec2(aspect, 1.0);
    float mDist = length(p - mOffset * 0.7);
    float mWarp = exp(-mDist * 2.2) * 0.25;

    float t = uTime * 0.14 + uScroll * 1.45;

    vec2 q = vec2(
      fbm(p * 1.45 + vec2(0.0, t * 0.45)),
      fbm(p * 1.45 + vec2(5.2, -t * 0.35))
    );

    vec2 r = vec2(
      fbm(p * 1.8 + 2.4 * q + vec2(1.7, 9.2) + mWarp),
      fbm(p * 1.8 + 2.4 * q + vec2(8.3, 2.8) - mWarp)
    );

    float f = fbm(p * 1.6 + 2.1 * r);

    // Sculpted surface normal approximation for silky rim lighting
    float eps = 0.012;
    float fx = fbm((p + vec2(eps, 0.0)) * 1.6 + 2.1 * r) - f;
    float fy = fbm((p + vec2(0.0, eps)) * 1.6 + 2.1 * r) - f;
    float ridge = clamp(length(vec2(fx, fy)) * 16.0, 0.0, 1.0);

    vec3 obsidian = vec3(0.043, 0.043, 0.051);
    vec3 graphite = vec3(0.105, 0.102, 0.114);
    vec3 ember = vec3(1.0, 0.30, 0.0);
    vec3 warmIvory = vec3(0.95, 0.93, 0.89);

    vec3 col = mix(obsidian, graphite, smoothstep(0.22, 0.82, f));

    // Subtle grazing warm highlight along silk ridges + soft cursor proximity glow
    float accentMask = smoothstep(0.45, 0.92, ridge) * (0.28 + 0.45 * exp(-mDist * 1.8));
    col += ember * accentMask * 0.36;
    col += warmIvory * pow(ridge, 3.0) * 0.045;

    // Editorial dark vignette keeping edges deep
    float vig = smoothstep(1.25, 0.35, length(p * vec2(0.82, 1.0)));
    col *= mix(0.62, 1.0, vig);

    gl_FragColor = vec4(col, 1.0);
  }
`;

export function SilkObsidianShader({
  scrollProgressRef,
}: {
  scrollProgressRef: React.MutableRefObject<number>;
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const w = el.clientWidth || window.innerWidth;
    const h = el.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(w, h);
    el.appendChild(renderer.domElement);

    const uniforms = {
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uScroll: { value: 0 },
      uResolution: { value: new THREE.Vector2(w, h) },
    };

    const geo = new THREE.PlaneGeometry(2, 2);
    const mat = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms,
      depthWrite: false,
      depthTest: false,
    });
    scene.add(new THREE.Mesh(geo, mat));

    let targetMx = 0.5;
    let targetMy = 0.5;
    const onMove = (e: MouseEvent) => {
      targetMx = e.clientX / Math.max(1, window.innerWidth);
      targetMy = 1.0 - e.clientY / Math.max(1, window.innerHeight);
    };
    window.addEventListener('mousemove', onMove, { passive: true });

    const onResize = () => {
      if (!el) return;
      const nw = el.clientWidth || window.innerWidth;
      const nh = el.clientHeight || window.innerHeight;
      renderer.setSize(nw, nh);
      uniforms.uResolution.value.set(nw, nh);
    };
    window.addEventListener('resize', onResize);

    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      uniforms.uTime.value = (now - start) * 0.001;
      uniforms.uMouse.value.x += (targetMx - uniforms.uMouse.value.x) * 0.045;
      uniforms.uMouse.value.y += (targetMy - uniforms.uMouse.value.y) * 0.045;
      uniforms.uScroll.value += (scrollProgressRef.current - uniforms.uScroll.value) * 0.06;
      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('resize', onResize);
      geo.dispose();
      mat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === el) el.removeChild(renderer.domElement);
    };
  }, [scrollProgressRef]);

  return <div ref={containerRef} className="fixed inset-0 z-0 pointer-events-none" />;
}
