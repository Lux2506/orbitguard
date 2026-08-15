import React from 'react';
import type { ConjunctionEvent, ManeuverPlan } from '../types';

interface ManeuverPanelProps {
  conjunction: ConjunctionEvent | null;
  maneuver: ManeuverPlan | null;
  onPlan: (conjunctionId: number) => void;
  onApprove: (maneuverId: number) => void;
}

export const ManeuverPanel: React.FC<ManeuverPanelProps> = ({ conjunction, maneuver, onPlan, onApprove }) => {
  if (!conjunction) {
    return (
      <div className="bg-abyss/80 backdrop-blur-xl border border-slate-dark/50 rounded-xl p-6 flex flex-col items-center justify-center h-[25vh] text-slate-light">
        <p className="text-sm">Select a conjunction from the dashboard to view details and plan maneuvers.</p>
      </div>
    );
  }

  return (
    <div className="bg-abyss/80 backdrop-blur-xl border border-cyan/30 rounded-xl p-5 flex flex-col h-auto min-h-[25vh] shadow-[0_0_15px_rgba(34,211,238,0.1)]">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-lg font-semibold text-text">Target: {conjunction.debrisObjectName}</h3>
          <p className="text-sm font-mono text-text-dim mt-1">TCA: {new Date(conjunction.tca).toLocaleString()}</p>
        </div>
        <div className="text-right">
          <div className="text-xs text-slate-light uppercase">Initial Miss Dist</div>
          <div className="font-mono text-red-alert font-bold">{conjunction.missDistance.toFixed(3)} km</div>
        </div>
      </div>

      {!maneuver ? (
        <div className="mt-auto flex justify-end">
          <button 
            onClick={() => onPlan(conjunction.id)}
            className="px-6 py-2 bg-cyan-glow hover:bg-cyan-bright text-void font-semibold rounded shadow-[0_0_10px_rgba(34,211,238,0.5)] transition-all duration-300"
          >
            Plan Avoidance Maneuver
          </button>
        </div>
      ) : (
        <div className="mt-2 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-dark/30 p-3 rounded border border-slate-dark">
              <div className="text-xs text-slate-light mb-1 uppercase">Burn Type</div>
              <div className="font-mono text-sm text-cyan">{maneuver.burnType}</div>
            </div>
            <div className="bg-slate-dark/30 p-3 rounded border border-slate-dark">
              <div className="text-xs text-slate-light mb-1 uppercase">Delta-V</div>
              <div className="font-mono text-sm text-magenta">{maneuver.deltaV.toFixed(2)} m/s</div>
            </div>
            <div className="bg-slate-dark/30 p-3 rounded border border-slate-dark">
              <div className="text-xs text-slate-light mb-1 uppercase">Fuel Cost</div>
              <div className="font-mono text-sm text-yellow-caution">{maneuver.fuelCostKg.toFixed(2)} kg</div>
            </div>
            <div className="bg-slate-dark/30 p-3 rounded border border-green-safe/30">
              <div className="text-xs text-slate-light mb-1 uppercase">Post-Maneuver Miss</div>
              <div className="font-mono text-sm text-green-safe font-bold">{maneuver.postManeuverMiss.toFixed(3)} km</div>
            </div>
          </div>
          
          <div className="flex items-center justify-between mt-4">
            <div className="flex items-center space-x-2">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-cyan-glow"></span>
              </span>
              <span className="text-sm text-slate-light">{maneuver.status}</span>
            </div>
            
            <button 
              onClick={() => onApprove(maneuver.id)}
              disabled={maneuver.status !== 'PLANNED'}
              className={`px-6 py-2 font-semibold rounded transition-all duration-300 ${
                maneuver.status === 'PLANNED' 
                  ? 'bg-green-safe hover:bg-green-500 text-void shadow-[0_0_10px_rgba(34,197,94,0.5)]' 
                  : 'bg-slate-dark text-slate-light cursor-not-allowed'
              }`}
            >
              {maneuver.status === 'APPROVED' ? 'APPROVED' : maneuver.status === 'EXECUTED' ? 'EXECUTED' : 'AUTHORIZE BURN'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
