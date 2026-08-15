import React, { useMemo } from 'react';
import { Line } from '@react-three/drei';
import type { TrackedObject } from '../types';
import * as THREE from 'three';

interface OrbitTrackProps {
  object: TrackedObject;
  isConjunctionTarget?: boolean;
}

export const OrbitTrack: React.FC<OrbitTrackProps> = ({ object, isConjunctionTarget }) => {
  const points = useMemo(() => {
    // Math to compute orbit path based on Keplerian elements
    // In our scene, Earth radius is 2
    const earthRadiusScene = 2;
    const a = (object.semimajorAxis / 6371.0) * earthRadiusScene;
    const e = object.eccentricity;
    const i = object.inclination * (Math.PI / 180);
    const raan = object.raOfAscNode * (Math.PI / 180);
    const argP = object.argOfPericenter * (Math.PI / 180);

    const pts = [];
    const segments = 128;
    for (let j = 0; j <= segments; j++) {
      const theta = (j / segments) * Math.PI * 2;
      
      // Radius at true anomaly theta
      const r = (a * (1 - e * e)) / (1 + e * Math.cos(theta));
      
      // Position in perifocal plane
      const px = r * Math.cos(theta);
      const py = r * Math.sin(theta);
      const pz = 0;

      // Rotate to ECI
      const vec = new THREE.Vector3(px, py, pz);
      
      // 1. Rotate by Arg of Pericenter (Z axis)
      vec.applyAxisAngle(new THREE.Vector3(0, 0, 1), argP);
      // 2. Rotate by Inclination (X axis)
      vec.applyAxisAngle(new THREE.Vector3(1, 0, 0), i);
      // 3. Rotate by RAAN (Z axis)
      vec.applyAxisAngle(new THREE.Vector3(0, 0, 1), raan);
      
      // In three.js, Y is typically up, Z is towards viewer, X is right.
      // ECI mapping to Three.js: Z -> Y, X -> X, Y -> -Z
      pts.push(new THREE.Vector3(vec.x, vec.z, -vec.y));
    }
    return pts;
  }, [object]);

  let color = '#94a3b8'; // gray for distant debris
  let opacity = 0.4;
  let lineWidth = 1.0;

  if (object.isProtected) {
    color = '#22d3ee'; // cyan
    opacity = 0.8;
    lineWidth = 1.5;
  } else if (isConjunctionTarget) {
    color = '#f97316'; // orange
    opacity = 0.8;
    lineWidth = 1.2;
  }

  return (
    <Line
      points={points}
      color={color}
      lineWidth={lineWidth}
      transparent
      opacity={opacity}
    />
  );
};
