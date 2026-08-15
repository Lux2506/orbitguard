import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import type { TrackedObject } from '../types';

interface SatelliteMarkerProps {
  object: TrackedObject;
  isConjunctionTarget?: boolean;
}

export const SatelliteMarker: React.FC<SatelliteMarkerProps> = ({ object, isConjunctionTarget }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  
  // Math constants
  const earthRadiusScene = 2;
  const a = (object.semimajorAxis / 6371.0) * earthRadiusScene;
  const e = object.eccentricity;
  const i = object.inclination * (Math.PI / 180);
  const raan = object.raOfAscNode * (Math.PI / 180);
  const argP = object.argOfPericenter * (Math.PI / 180);
  
  // Base mean anomaly from API + random offset for demo purposes
  const meanAnomaly0 = object.meanAnomaly * (Math.PI / 180);
  // Mean motion (revs/day) converted to radians/sec
  const n = (object.meanMotion * 2 * Math.PI) / 86400; 

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    
    // Elapsed time * time scale
    const t = clock.getElapsedTime() * 1000; 
    
    // Mean anomaly at t
    const M = meanAnomaly0 + n * t;
    
    // Solve Kepler's equation M = E - e*sin(E) for E (Eccentric Anomaly)
    let E = M;
    for (let iter = 0; iter < 5; iter++) {
      E = M + e * Math.sin(E);
    }
    
    // True anomaly (theta)
    const trueAnomaly = 2 * Math.atan2(
      Math.sqrt(1 + e) * Math.sin(E / 2),
      Math.sqrt(1 - e) * Math.cos(E / 2)
    );
    
    // Radius
    const r = (a * (1 - e * e)) / (1 + e * Math.cos(trueAnomaly));
    
    // Perifocal coords
    const px = r * Math.cos(trueAnomaly);
    const py = r * Math.sin(trueAnomaly);
    const pz = 0;

    const vec = new THREE.Vector3(px, py, pz);
    
    vec.applyAxisAngle(new THREE.Vector3(0, 0, 1), argP);
    vec.applyAxisAngle(new THREE.Vector3(1, 0, 0), i);
    vec.applyAxisAngle(new THREE.Vector3(0, 0, 1), raan);
    
    meshRef.current.position.set(vec.x, vec.z, -vec.y);
  });

  const isProtected = object.isProtected;
  const color = isProtected ? '#22d3ee' : isConjunctionTarget ? '#f97316' : '#ef4444';
  const radius = isProtected ? 0.06 : 0.04;

  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[radius, 16, 16]} />
      <meshBasicMaterial color={color} />
      {isProtected && (
        <pointLight color={color} intensity={1} distance={5} />
      )}
      {(isProtected || isConjunctionTarget) && (
        <Html center distanceFactor={15}>
          <div className={`px-2 py-1 text-xs font-mono rounded bg-abyss/80 border whitespace-nowrap ${isProtected ? 'text-cyan border-cyan/50' : 'text-orange-warn border-orange-warn/50'}`}>
            {object.objectName}
          </div>
        </Html>
      )}
    </mesh>
  );
};
