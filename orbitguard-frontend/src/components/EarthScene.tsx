import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import * as THREE from 'three';

/**
 * Procedurally generates a stylized Earth texture using Canvas2D.
 * Creates ocean gradients, simplified continent shapes, and cloud wisps
 * without requiring external texture files.
 */
const createEarthTexture = (): THREE.CanvasTexture => {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  // Deep ocean gradient
  const oceanGrad = ctx.createLinearGradient(0, 0, 0, 1024);
  oceanGrad.addColorStop(0, '#0c1445');
  oceanGrad.addColorStop(0.15, '#0a1a4a');
  oceanGrad.addColorStop(0.5, '#0f2460');
  oceanGrad.addColorStop(0.85, '#0a1a4a');
  oceanGrad.addColorStop(1, '#0c1445');
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 0, 2048, 1024);

  // Add ocean depth variation
  ctx.globalAlpha = 0.3;
  for (let i = 0; i < 60; i++) {
    const x = Math.random() * 2048;
    const y = Math.random() * 1024;
    const r = Math.random() * 120 + 30;
    const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, '#162a6b');
    grad.addColorStop(1, 'transparent');
    ctx.fillStyle = grad;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  ctx.globalAlpha = 1.0;

  // Draw continents using path approximations (equirectangular projection)
  const drawContinent = (points: [number, number][], color: string) => {
    ctx.fillStyle = color;
    ctx.strokeStyle = '#1a3a2a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i++) {
      ctx.lineTo(points[i][0], points[i][1]);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  };

  const landColor = '#1a3830';
  const landColor2 = '#1e4538';
  const coastColor = '#1a4a3a';

  // North America (approximate equirectangular projection)
  drawContinent([
    [280, 220], [320, 180], [370, 170], [420, 180], [450, 220],
    [460, 260], [470, 300], [460, 340], [440, 360], [410, 370],
    [380, 350], [340, 350], [320, 370], [300, 360], [290, 340],
    [270, 300], [260, 260]
  ], landColor);

  // Central America
  drawContinent([
    [380, 350], [400, 370], [410, 400], [400, 420], [380, 430],
    [370, 410], [360, 380], [370, 360]
  ], landColor2);

  // South America
  drawContinent([
    [400, 430], [420, 420], [450, 440], [470, 480], [480, 540],
    [470, 600], [460, 660], [440, 720], [420, 740], [390, 730],
    [370, 690], [360, 640], [355, 580], [360, 520], [370, 470],
    [385, 440]
  ], landColor);

  // Europe
  drawContinent([
    [950, 200], [980, 180], [1020, 190], [1060, 200], [1080, 220],
    [1070, 260], [1050, 280], [1020, 290], [990, 280], [970, 260],
    [960, 240], [955, 220]
  ], landColor2);

  // Africa
  drawContinent([
    [960, 310], [990, 290], [1030, 300], [1060, 320], [1090, 360],
    [1100, 420], [1090, 480], [1080, 540], [1060, 590], [1040, 620],
    [1010, 640], [980, 630], [960, 600], [950, 550], [940, 490],
    [930, 430], [935, 370], [945, 330]
  ], landColor);

  // Asia (simplified)
  drawContinent([
    [1080, 190], [1150, 170], [1250, 160], [1350, 170], [1430, 200],
    [1500, 230], [1550, 270], [1580, 310], [1570, 350], [1540, 370],
    [1500, 380], [1450, 370], [1400, 360], [1350, 350], [1300, 340],
    [1250, 320], [1200, 300], [1150, 280], [1100, 260], [1080, 230]
  ], landColor);

  // India
  drawContinent([
    [1300, 340], [1330, 360], [1340, 400], [1330, 440], [1310, 470],
    [1280, 460], [1270, 420], [1270, 380], [1280, 350]
  ], landColor2);

  // Australia
  drawContinent([
    [1500, 540], [1550, 520], [1600, 530], [1640, 560], [1650, 600],
    [1640, 640], [1610, 660], [1560, 660], [1520, 640], [1500, 610],
    [1490, 570]
  ], landColor);

  // Antarctica hints
  ctx.fillStyle = '#2a4a5a';
  ctx.fillRect(0, 920, 2048, 104);

  // Greenland
  drawContinent([
    [520, 140], [560, 120], [590, 130], [600, 160], [590, 190],
    [560, 200], [530, 190], [520, 170]
  ], '#2a4a5a');

  // Add coastal shelf gradients for depth
  ctx.globalAlpha = 0.15;
  ctx.fillStyle = coastColor;
  ctx.filter = 'blur(8px)';
  // Re-draw continents slightly larger for coastal glow
  ctx.globalAlpha = 0.1;
  ctx.filter = 'none';

  // Add subtle grid lines (latitude/longitude feel)
  ctx.strokeStyle = 'rgba(100, 160, 200, 0.05)';
  ctx.lineWidth = 1;
  for (let y = 0; y < 1024; y += 64) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(2048, y); ctx.stroke();
  }
  for (let x = 0; x < 2048; x += 64) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 1024); ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
};

const createCloudTexture = (): THREE.CanvasTexture => {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, 1024, 512);
  
  // Cloud bands
  for (let i = 0; i < 50; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 512;
    const rx = Math.random() * 80 + 20;
    const ry = Math.random() * 20 + 5;
    ctx.fillStyle = `rgba(255, 255, 255, ${Math.random() * 0.2 + 0.05})`;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, Math.random() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
};

// Custom Fresnel atmosphere shader
const atmosphereVertexShader = `
  varying vec3 vNormal;
  varying vec3 vPosition;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    vPosition = (modelViewMatrix * vec4(position, 1.0)).xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const atmosphereFragmentShader = `
  varying vec3 vNormal;
  varying vec3 vPosition;
  uniform vec3 glowColor;
  void main() {
    float intensity = pow(0.7 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 3.0);
    intensity = clamp(intensity, 0.0, 1.0);
    gl_FragColor = vec4(glowColor, intensity * 0.6);
  }
`;

const Earth = () => {
  const earthRef = useRef<THREE.Mesh>(null);
  const cloudRef = useRef<THREE.Mesh>(null);
  const earthTexture = useMemo(() => createEarthTexture(), []);
  const cloudTexture = useMemo(() => createCloudTexture(), []);

  const atmosphereUniforms = useMemo(() => ({
    glowColor: { value: new THREE.Color('#38bdf8') },
  }), []);

  useFrame((_, delta) => {
    if (earthRef.current) {
      earthRef.current.rotation.y += delta * 0.02;
    }
    if (cloudRef.current) {
      cloudRef.current.rotation.y += delta * 0.03;
    }
  });

  return (
    <group>
      {/* Earth Surface */}
      <mesh ref={earthRef}>
        <sphereGeometry args={[2, 64, 64]} />
        <meshStandardMaterial 
          map={earthTexture} 
          roughness={0.85} 
          metalness={0.05}
        />
      </mesh>

      {/* Cloud Layer */}
      <mesh ref={cloudRef}>
        <sphereGeometry args={[2.008, 64, 64]} />
        <meshStandardMaterial 
          map={cloudTexture}
          transparent 
          opacity={0.35} 
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Inner Atmosphere Glow */}
      <mesh>
        <sphereGeometry args={[2.02, 64, 64]} />
        <shaderMaterial 
          transparent
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          uniforms={atmosphereUniforms}
          vertexShader={atmosphereVertexShader}
          fragmentShader={atmosphereFragmentShader}
        />
      </mesh>

      {/* Outer Atmosphere Halo */}
      <mesh>
        <sphereGeometry args={[2.08, 64, 64]} />
        <shaderMaterial 
          transparent
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          uniforms={{
            glowColor: { value: new THREE.Color('#06b6d4') },
          }}
          vertexShader={atmosphereVertexShader}
          fragmentShader={`
            varying vec3 vNormal;
            uniform vec3 glowColor;
            void main() {
              float intensity = pow(0.5 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 2.0);
              intensity = clamp(intensity, 0.0, 1.0);
              gl_FragColor = vec4(glowColor, intensity * 0.25);
            }
          `}
        />
      </mesh>
    </group>
  );
};

interface EarthSceneProps {
  children?: React.ReactNode;
}

export const EarthScene: React.FC<EarthSceneProps> = ({ children }) => {
  return (
    <Canvas 
      camera={{ position: [0, 5, 18], fov: 45 }} 
      className="w-full h-full"
      gl={{ antialias: true, alpha: false }}
    >
      <color attach="background" args={['#030712']} />
      <ambientLight intensity={0.08} />
      <directionalLight position={[10, 5, 8]} intensity={2.5} color="#ffffff" />
      <directionalLight position={[-5, -2, -4]} intensity={0.3} color="#1e40af" />
      <Stars radius={300} depth={100} count={8000} factor={4} saturation={0} fade speed={0.5} />
      
      <Earth />
      
      {children}
      
      <OrbitControls 
        enableDamping 
        dampingFactor={0.05} 
        minDistance={4} 
        maxDistance={50}
        rotateSpeed={0.5}
      />
    </Canvas>
  );
};
