import React, { useMemo } from 'react';
import { Line } from '@react-three/drei';
import * as THREE from 'three';
import type { TrackedObject, ManeuverPlan } from '../types';

interface ManeuverVisualizationProps {
  object: TrackedObject;
  maneuver: ManeuverPlan;
}

export const ManeuverVisualization: React.FC<ManeuverVisualizationProps> = ({ object, maneuver }) => {
  const points = useMemo(() => {
    // Generate new orbit path with slightly modified semi-major axis to simulate maneuver
    const earthRadiusScene = 2;
    // Simulate radial/along track burn by tweaking eccentricity/semi-major axis slightly
    const dvFactor = maneuver.deltaV > 0 ? 1.05 : 0.95; 
    const a = (object.semimajorAxis * dvFactor / 6371.0) * earthRadiusScene;
    const e = object.eccentricity * 1.1; // exaggerate slightly for visual effect
    const i = object.inclination * (Math.PI / 180);
    const raan = object.raOfAscNode * (Math.PI / 180);
    const argP = object.argOfPericenter * (Math.PI / 180);

    const pts = [];
    const segments = 128;
    for (let j = 0; j <= segments; j++) {
      const theta = (j / segments) * Math.PI * 2;
      const r = (a * (1 - e * e)) / (1 + e * Math.cos(theta));
      
      const px = r * Math.cos(theta);
      const py = r * Math.sin(theta);
      const pz = 0;

      const vec = new THREE.Vector3(px, py, pz);
      
      vec.applyAxisAngle(new THREE.Vector3(0, 0, 1), argP);
      vec.applyAxisAngle(new THREE.Vector3(1, 0, 0), i);
      vec.applyAxisAngle(new THREE.Vector3(0, 0, 1), raan);
      
      pts.push(new THREE.Vector3(vec.x, vec.z, -vec.y));
    }
    return pts;
  }, [object, maneuver]);

  return (
    <Line
      points={points}
      color="#22c55e"
      lineWidth={1.5}
      dashed
      dashScale={20}
      dashSize={1}
      dashOffset={0}
      transparent
      opacity={0.8}
    />
  );
};
