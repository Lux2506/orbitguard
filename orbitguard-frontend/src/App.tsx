import React, { useState, useEffect } from 'react';
import { api } from './lib/api';
import { useWebSocket } from './hooks/useWebSocket';
import type { TrackedObject, ConjunctionEvent, ManeuverPlan } from './types';
import { EarthScene } from './components/EarthScene';
import { OrbitTrack } from './components/OrbitTrack';
import { SatelliteMarker } from './components/SatelliteMarker';
import { ConjunctionLine } from './components/ConjunctionLine';
import { ManeuverVisualization } from './components/ManeuverVisualization';
import { StatusBar } from './components/StatusBar';
import { RiskDashboard } from './components/RiskDashboard';
import { RiskTimeline } from './components/RiskTimeline';
import { ManeuverPanel } from './components/ManeuverPanel';
import * as THREE from 'three';

// Fallback Mock Data
const MOCK_PROTECTED: TrackedObject = {
  id: 1, noradCatId: 25544, objectName: 'ISS (ZARYA)', objectType: 'PAYLOAD', isProtected: true,
  epoch: new Date().toISOString(), meanMotion: 15.49, eccentricity: 0.0006, inclination: 51.64,
  raOfAscNode: 120.5, argOfPericenter: 130.2, meanAnomaly: 280.1, bstar: 0, semimajorAxis: 6790,
  period: 92.9, apoapsis: 420, periapsis: 412, rcsSize: 'LARGE', countryCode: 'ISS'
};

const MOCK_DEBRIS: TrackedObject = {
  id: 2, noradCatId: 99999, objectName: 'COSMOS DEBRIS', objectType: 'DEBRIS', isProtected: false,
  epoch: new Date().toISOString(), meanMotion: 15.5, eccentricity: 0.01, inclination: 52.0,
  raOfAscNode: 120.0, argOfPericenter: 130.0, meanAnomaly: 280.0, bstar: 0, semimajorAxis: 6795,
  period: 93.0, apoapsis: 430, periapsis: 410, rcsSize: 'SMALL', countryCode: 'CIS'
};

const MOCK_CONJUNCTION: ConjunctionEvent = {
  id: 101, protectedObjectId: 1, debrisObjectId: 2, protectedObjectName: 'ISS (ZARYA)', debrisObjectName: 'COSMOS DEBRIS',
  tca: new Date(Date.now() + 3600000 * 5).toISOString(), missDistance: 0.45, relativeVelocity: 14.2,
  collisionProbability: 1.2e-3, riskLevel: 'CRITICAL', status: 'ACTIVE', createdAt: new Date().toISOString()
};

function App() {
  const [objects, setObjects] = useState<TrackedObject[]>([]);
  const [conjunctions, setConjunctions] = useState<ConjunctionEvent[]>([]);
  const [maneuvers, setManeuvers] = useState<Record<number, ManeuverPlan>>({});
  
  const [selectedConjunctionId, setSelectedConjunctionId] = useState<number | null>(null);
  const [isDemoMode, setIsDemoMode] = useState(false);
  
  const { data: wsConjunction, connected: wsConnected } = useWebSocket();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const objs = await api.getObjects();
        const conjs = await api.getConjunctions();
        setObjects(objs);
        setConjunctions(conjs);
        setIsDemoMode(false);
      } catch (err) {
        console.warn('Backend not reachable, falling back to Demo Mode');
        setIsDemoMode(true);
        setObjects([MOCK_PROTECTED, MOCK_DEBRIS]);
        setConjunctions([MOCK_CONJUNCTION]);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    if (wsConjunction) {
      setConjunctions(prev => {
        const idx = prev.findIndex(c => c.id === wsConjunction.id);
        if (idx >= 0) {
          const updated = [...prev];
          updated[idx] = wsConjunction;
          return updated;
        }
        return [wsConjunction, ...prev];
      });
    }
  }, [wsConjunction]);

  const handleScreenNow = async () => {
    if (isDemoMode) return;
    try {
      const newConjs = await api.screenConjunctions();
      setConjunctions(newConjs);
    } catch (err) {
      console.error('Failed to screen conjunctions', err);
    }
  };

  const handlePlanManeuver = async (id: number) => {
    if (isDemoMode) {
      const mockManeuver: ManeuverPlan = {
        id: Date.now(), conjunctionEventId: id, burnType: 'ALONG_TRACK', deltaV: 1.5,
        burnTime: new Date(Date.now() + 3600000).toISOString(), leadTimeHours: 4,
        preManeuverMiss: 0.45, postManeuverMiss: 15.2, fuelCostKg: 5.4, status: 'PLANNED', createdAt: new Date().toISOString()
      };
      setManeuvers(prev => ({ ...prev, [id]: mockManeuver }));
      return;
    }
    
    try {
      const plan = await api.planManeuver(id);
      setManeuvers(prev => ({ ...prev, [id]: plan }));
    } catch (err) {
      console.error('Failed to plan maneuver', err);
    }
  };

  const handleApproveManeuver = async (maneuverId: number) => {
    if (isDemoMode) {
      setManeuvers(prev => {
        const updated = { ...prev };
        const entry = Object.entries(updated).find(([_, m]) => m.id === maneuverId);
        if (entry) {
          updated[parseInt(entry[0])] = { ...entry[1], status: 'APPROVED' };
        }
        return updated;
      });
      return;
    }

    try {
      const approved = await api.approveManeuver(maneuverId);
      setManeuvers(prev => {
        const updated = { ...prev };
        const entry = Object.entries(updated).find(([_, m]) => m.id === maneuverId);
        if (entry) {
          updated[parseInt(entry[0])] = approved;
        }
        return updated;
      });
    } catch (err) {
      console.error('Failed to approve maneuver', err);
    }
  };

  const selectedConjunction = conjunctions.find(c => c.id === selectedConjunctionId) || null;
  const activeManeuver = selectedConjunction ? maneuvers[selectedConjunction.id] || null : null;
  const protectedObj = objects.find(o => o.isProtected);
  const activeDebris = selectedConjunction ? objects.find(o => o.id === selectedConjunction.debrisObjectId) : null;

  return (
    <div className="w-screen h-screen flex flex-col bg-void text-text font-sans overflow-hidden">
      <StatusBar 
        connected={wsConnected} 
        objectCount={objects.length} 
        conjunctionCount={conjunctions.filter(c => c.status === 'ACTIVE').length} 
        protectedName={protectedObj?.objectName || ''}
        isDemoMode={isDemoMode}
      />
      
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden relative">
        {/* Left Panel: 3D Scene */}
        <div className="w-full lg:w-3/5 h-1/2 lg:h-full relative">
          <EarthScene>
            {objects.map(obj => (
              <React.Fragment key={obj.id}>
                <OrbitTrack 
                  object={obj} 
                  isConjunctionTarget={selectedConjunction?.debrisObjectId === obj.id} 
                />
                <SatelliteMarker 
                  object={obj} 
                  isConjunctionTarget={selectedConjunction?.debrisObjectId === obj.id} 
                />
                
                {activeManeuver && obj.isProtected && (
                  <ManeuverVisualization object={obj} maneuver={activeManeuver} />
                )}
              </React.Fragment>
            ))}
            
            {selectedConjunction && protectedObj && activeDebris && (
              // Fake positions for demonstration, in a real app these would be the positions at TCA
              <ConjunctionLine 
                conjunction={selectedConjunction} 
                protectedPos={new THREE.Vector3(2.1, 0, 0)} 
                debrisPos={new THREE.Vector3(2.1, 0.1, 0.1)} 
              />
            )}
          </EarthScene>
          
          {/* Overlay gradient for smooth transition */}
          <div className="absolute top-0 right-0 w-8 h-full bg-gradient-to-l from-abyss to-transparent pointer-events-none hidden lg:block" />
        </div>

        {/* Right Panel: Dashboards */}
        <div className="w-full lg:w-2/5 h-1/2 lg:h-full bg-abyss flex flex-col p-4 gap-4 overflow-y-auto border-l border-slate-dark/50 shadow-[-10px_0_30px_rgba(0,0,0,0.5)] z-10">
          <RiskDashboard 
            conjunctions={conjunctions} 
            selectedId={selectedConjunctionId}
            onSelect={setSelectedConjunctionId}
            onScreenNow={handleScreenNow}
          />
          
          <RiskTimeline conjunctions={conjunctions} />
          
          <ManeuverPanel 
            conjunction={selectedConjunction} 
            maneuver={activeManeuver}
            onPlan={handlePlanManeuver}
            onApprove={handleApproveManeuver}
          />
        </div>
      </div>
    </div>
  );
}

export default App;
