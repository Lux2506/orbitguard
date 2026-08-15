import React from 'react';
import { Line, Html } from '@react-three/drei';
import * as THREE from 'three';
import type { ConjunctionEvent } from '../types';

interface ConjunctionLineProps {
  conjunction: ConjunctionEvent;
  protectedPos: THREE.Vector3;
  debrisPos: THREE.Vector3;
}

export const ConjunctionLine: React.FC<ConjunctionLineProps> = ({ conjunction, protectedPos, debrisPos }) => {
  // Using midpoint for label
  const midPoint = new THREE.Vector3().addVectors(protectedPos, debrisPos).multiplyScalar(0.5);

  return (
    <group>
      <Line
        points={[protectedPos, debrisPos]}
        color="#ef4444"
        lineWidth={2}
        dashed
        dashScale={50}
        dashSize={0.5}
        dashOffset={0}
      />
      
      <mesh position={midPoint}>
        <sphereGeometry args={[0.08, 16, 16]} />
        <meshBasicMaterial color="#ef4444" transparent opacity={0.6} />
      </mesh>

      <Html position={midPoint} center distanceFactor={15}>
        <div className="px-2 py-1 text-xs font-mono text-red-alert bg-red-alert/10 border border-red-alert/30 rounded whitespace-nowrap">
          {conjunction.missDistance.toFixed(3)} km
        </div>
      </Html>
    </group>
  );
};
