import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

interface ThreeBackgroundProps {
  interactive?: boolean;
  intensity?: 'full' | 'subtle';
  showShield?: boolean;
}

export const ThreeBackground: React.FC<ThreeBackgroundProps> = ({
  interactive = true,
  intensity = 'full',
  showShield = true,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [webGLSupported, setWebGLSupported] = useState<boolean>(true);

  useEffect(() => {
    // Check reduced motion preference
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      setWebGLSupported(false);
      return;
    }

    // Check WebGL support
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      if (!gl) {
        setWebGLSupported(false);
        return;
      }
    } catch (e) {
      setWebGLSupported(false);
      return;
    }

    const currentMount = mountRef.current;
    if (!currentMount) return;

    const width = currentMount.clientWidth || window.innerWidth;
    const height = currentMount.clientHeight || window.innerHeight;

    // Scene & Camera
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x080c14, 0.05);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0, intensity === 'full' ? 8.5 : 11);

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.setClearColor(0x080c14, 0);
    currentMount.appendChild(renderer.domElement);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0x0c2540, 1.8);
    scene.add(ambientLight);

    const cyanPointLight = new THREE.PointLight(0x00f0ff, 2.5, 25);
    cyanPointLight.position.set(0, 2, 4);
    scene.add(cyanPointLight);

    const blueDirLight = new THREE.DirectionalLight(0x3b82f6, 1.2);
    blueDirLight.position.set(5, 8, 5);
    scene.add(blueDirLight);

    // 1. Digital Security Shield 3D Geometry
    let shieldGroup: THREE.Group | null = null;
    let scanBeam: THREE.Mesh | null = null;

    if (showShield) {
      shieldGroup = new THREE.Group();

      // Create classic shield shape in 2D then extrude
      const shieldShape = new THREE.Shape();
      const w = 1.35;
      const h = 1.75;
      shieldShape.moveTo(0, h);
      shieldShape.quadraticCurveTo(w, h, w, h * 0.45);
      shieldShape.quadraticCurveTo(w * 0.85, -h * 0.5, 0, -h);
      shieldShape.quadraticCurveTo(-w * 0.85, -h * 0.5, -w, h * 0.45);
      shieldShape.quadraticCurveTo(-w, h, 0, h);

      const extrudeSettings = {
        depth: 0.18,
        bevelEnabled: true,
        bevelSegments: 4,
        steps: 1,
        bevelSize: 0.08,
        bevelThickness: 0.06,
      };

      const shieldGeom = new THREE.ExtrudeGeometry(shieldShape, extrudeSettings);
      shieldGeom.center();

      // Translucent Cyber Shield Material
      const shieldMat = new THREE.MeshStandardMaterial({
        color: 0x071526,
        metalness: 0.85,
        roughness: 0.25,
        transparent: true,
        opacity: intensity === 'full' ? 0.75 : 0.45,
        emissive: 0x003b5c,
        emissiveIntensity: 0.4,
      });

      const shieldMesh = new THREE.Mesh(shieldGeom, shieldMat);
      shieldGroup.add(shieldMesh);

      // Glowing Wireframe Edge Crest
      const edgesGeom = new THREE.EdgesGeometry(shieldGeom);
      const edgesMat = new THREE.LineBasicMaterial({
        color: 0x00f0ff,
        linewidth: 1.5,
        transparent: true,
        opacity: intensity === 'full' ? 0.9 : 0.5,
      });
      const edgeLines = new THREE.LineSegments(edgesGeom, edgesMat);
      shieldGroup.add(edgeLines);

      // Orbiting Holographic Rings
      const ringGeom = new THREE.TorusGeometry(2.35, 0.015, 12, 64);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0x00f0ff,
        transparent: true,
        opacity: 0.4,
        wireframe: true,
      });
      const ring1 = new THREE.Mesh(ringGeom, ringMat);
      ring1.rotation.x = Math.PI / 2.6;
      shieldGroup.add(ring1);

      const ringGeom2 = new THREE.TorusGeometry(2.7, 0.012, 12, 64);
      const ringMat2 = new THREE.MeshBasicMaterial({
        color: 0x8b5cf6,
        transparent: true,
        opacity: 0.35,
        wireframe: true,
      });
      const ring2 = new THREE.Mesh(ringGeom2, ringMat2);
      ring2.rotation.x = -Math.PI / 3;
      ring2.rotation.y = Math.PI / 4;
      shieldGroup.add(ring2);

      // Core Security Emblem (Central glowing diamond / node)
      const coreGeom = new THREE.OctahedronGeometry(0.35, 0);
      const coreMat = new THREE.MeshStandardMaterial({
        color: 0x00f0ff,
        emissive: 0x00f0ff,
        emissiveIntensity: 1.2,
        roughness: 0.1,
      });
      const coreMesh = new THREE.Mesh(coreGeom, coreMat);
      coreMesh.position.z = 0.22;
      shieldGroup.add(coreMesh);

      // Horizontal Scanning Beam Plane
      const scanGeom = new THREE.PlaneGeometry(3.6, 0.08);
      const scanMat = new THREE.MeshBasicMaterial({
        color: 0x00f0ff,
        transparent: true,
        opacity: 0.7,
        side: THREE.DoubleSide,
      });
      scanBeam = new THREE.Mesh(scanGeom, scanMat);
      scanBeam.position.z = 0.25;
      shieldGroup.add(scanBeam);

      shieldGroup.position.set(intensity === 'full' ? 2.8 : 0, 0.2, 0);
      scene.add(shieldGroup);
    }

    // 2. Floating Cyber Network Nodes & Interconnections
    const nodeCount = intensity === 'full' ? 36 : 20;
    const nodeGroup = new THREE.Group();
    const nodePositions: THREE.Vector3[] = [];
    const nodeVelocities: THREE.Vector3[] = [];

    const sphereGeom = new THREE.IcosahedronGeometry(0.065, 1);
    const nodeMat = new THREE.MeshBasicMaterial({
      color: 0x00f0ff,
      transparent: true,
      opacity: 0.85,
    });

    for (let i = 0; i < nodeCount; i++) {
      const pos = new THREE.Vector3(
        (Math.random() - 0.5) * 14,
        (Math.random() - 0.5) * 8,
        (Math.random() - 0.5) * 6 - 1
      );
      nodePositions.push(pos);
      nodeVelocities.push(
        new THREE.Vector3(
          (Math.random() - 0.5) * 0.005,
          (Math.random() - 0.5) * 0.005,
          (Math.random() - 0.5) * 0.003
        )
      );

      const sphere = new THREE.Mesh(sphereGeom, nodeMat);
      sphere.position.copy(pos);
      nodeGroup.add(sphere);
    }
    scene.add(nodeGroup);

    // Dynamic Connections Buffer Line
    const maxConnections = (nodeCount * (nodeCount - 1)) / 2;
    const linePositions = new Float32Array(maxConnections * 6);
    const lineGeom = new THREE.BufferGeometry();
    lineGeom.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));
    const lineMat = new THREE.LineBasicMaterial({
      color: 0x00f0ff,
      transparent: true,
      opacity: 0.2,
    });
    const connectionLines = new THREE.LineSegments(lineGeom, lineMat);
    scene.add(connectionLines);

    // 3. Floating Ambient Data Particles
    const particleCount = intensity === 'full' ? 220 : 100;
    const particleGeom = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(particleCount * 3);
    const particleSpeeds: number[] = [];

    for (let i = 0; i < particleCount; i++) {
      particlePositions[i * 3] = (Math.random() - 0.5) * 20;
      particlePositions[i * 3 + 1] = (Math.random() - 0.5) * 12;
      particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 10 - 2;
      particleSpeeds.push(0.003 + Math.random() * 0.006);
    }

    particleGeom.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0x00f0ff,
      size: 0.05,
      transparent: true,
      opacity: 0.45,
    });
    const particleSystem = new THREE.Points(particleGeom, particleMat);
    scene.add(particleSystem);

    // 4. Digital Cyber Grid Floor
    const grid = new THREE.GridHelper(30, 30, 0x00f0ff, 0x0f1e36);
    grid.position.y = -3.8;
    grid.material.transparent = true;
    grid.material.opacity = 0.25;
    scene.add(grid);

    // Mouse Parallax
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;

    const onMouseMove = (event: MouseEvent) => {
      if (!interactive) return;
      const mouseX = (event.clientX / window.innerWidth) * 2 - 1;
      const mouseY = -(event.clientY / window.innerHeight) * 2 + 1;
      targetX = mouseX * 0.6;
      targetY = mouseY * 0.35;
    };

    window.addEventListener('mousemove', onMouseMove);

    // Resize Handler
    const onResize = () => {
      if (!currentMount) return;
      const newW = currentMount.clientWidth || window.innerWidth;
      const newH = currentMount.clientHeight || window.innerHeight;
      camera.aspect = newW / newH;
      camera.updateProjectionMatrix();
      renderer.setSize(newW, newH);
    };

    window.addEventListener('resize', onResize);

    // Animation Loop
    let animationFrameId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      // Smooth camera parallax easing
      currentX += (targetX - currentX) * 0.04;
      currentY += (targetY - currentY) * 0.04;
      camera.position.x = currentX;
      camera.position.y = currentY;
      camera.lookAt(0, 0, 0);

      // Rotate & animate Shield
      if (shieldGroup) {
        shieldGroup.rotation.y = Math.sin(elapsed * 0.35) * 0.3 + 0.1;
        shieldGroup.rotation.x = Math.cos(elapsed * 0.25) * 0.12;
        shieldGroup.position.y = 0.2 + Math.sin(elapsed * 0.8) * 0.12;

        // Animate Scan Beam
        if (scanBeam) {
          scanBeam.position.y = Math.sin(elapsed * 2.2) * 1.5;
          (scanBeam.material as THREE.MeshBasicMaterial).opacity = 0.4 + Math.abs(Math.sin(elapsed * 2.2)) * 0.45;
        }
      }

      // Animate Network Nodes & Connections
      let vertexIndex = 0;
      const maxDist = 2.4;

      for (let i = 0; i < nodeCount; i++) {
        const pos = nodePositions[i];
        const vel = nodeVelocities[i];
        pos.add(vel);

        // Bounce within boundaries
        if (pos.x < -7 || pos.x > 7) vel.x *= -1;
        if (pos.y < -4 || pos.y > 4) vel.y *= -1;
        if (pos.z < -4 || pos.z > 2) vel.z *= -1;

        nodeGroup.children[i].position.copy(pos);

        // Draw connections
        for (let j = i + 1; j < nodeCount; j++) {
          const posB = nodePositions[j];
          const dist = pos.distanceTo(posB);
          if (dist < maxDist && vertexIndex + 6 <= linePositions.length) {
            linePositions[vertexIndex++] = pos.x;
            linePositions[vertexIndex++] = pos.y;
            linePositions[vertexIndex++] = pos.z;
            linePositions[vertexIndex++] = posB.x;
            linePositions[vertexIndex++] = posB.y;
            linePositions[vertexIndex++] = posB.z;
          }
        }
      }

      for (let i = vertexIndex; i < linePositions.length; i++) {
        linePositions[i] = 0;
      }
      lineGeom.attributes.position.needsUpdate = true;

      // Animate Particles
      const pPositions = particleGeom.attributes.position.array as Float32Array;
      for (let i = 0; i < particleCount; i++) {
        pPositions[i * 3 + 1] += particleSpeeds[i];
        if (pPositions[i * 3 + 1] > 6) {
          pPositions[i * 3 + 1] = -6;
        }
      }
      particleGeom.attributes.position.needsUpdate = true;

      // Rotate Grid
      grid.position.z = (elapsed * 0.4) % 1;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('resize', onResize);
      if (currentMount && renderer.domElement) {
        currentMount.removeChild(renderer.domElement);
      }
      renderer.dispose();
      lineGeom.dispose();
      particleGeom.dispose();
    };
  }, [interactive, intensity, showShield]);

  if (!webGLSupported) {
    return (
      <div className="absolute inset-0 overflow-hidden pointer-events-none cyber-grid-bg">
        <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl animate-pulse-slow" />
        <div className="absolute bottom-1/3 left-1/4 w-80 h-80 bg-blue-600/10 rounded-full blur-3xl" />
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className="absolute inset-0 overflow-hidden pointer-events-none z-0"
      style={{ opacity: intensity === 'full' ? 0.95 : 0.4 }}
    />
  );
};
