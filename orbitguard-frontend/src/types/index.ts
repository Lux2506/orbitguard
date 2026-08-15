export interface TrackedObject {
  id: number;
  noradCatId: number;
  objectName: string;
  objectType: 'PAYLOAD' | 'DEBRIS' | 'ROCKET_BODY';
  isProtected: boolean;
  epoch: string;
  meanMotion: number;
  eccentricity: number;
  inclination: number;
  raOfAscNode: number;
  argOfPericenter: number;
  meanAnomaly: number;
  bstar: number;
  semimajorAxis: number;
  period: number;
  apoapsis: number;
  periapsis: number;
  rcsSize: string;
  countryCode: string;
}

export interface ConjunctionEvent {
  id: number;
  protectedObjectId: number;
  debrisObjectId: number;
  protectedObjectName: string;
  debrisObjectName: string;
  tca: string;
  missDistance: number;
  relativeVelocity: number;
  collisionProbability: number;
  riskLevel: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  status: 'ACTIVE' | 'MITIGATED' | 'EXPIRED';
  createdAt: string;
}

export interface ManeuverPlan {
  id: number;
  conjunctionEventId: number;
  burnType: 'ALONG_TRACK' | 'RADIAL';
  deltaV: number;
  burnTime: string;
  leadTimeHours: number;
  preManeuverMiss: number;
  postManeuverMiss: number;
  fuelCostKg: number;
  status: 'PLANNED' | 'APPROVED' | 'EXECUTED';
  createdAt: string;
}

export interface TrajectoryPoint {
  x: number;
  y: number;
  z: number;
}
