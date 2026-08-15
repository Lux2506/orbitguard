import React from 'react';
import type { ConjunctionEvent } from '../types';

interface RiskDashboardProps {
  conjunctions: ConjunctionEvent[];
  selectedId: number | null;
  onSelect: (id: number) => void;
  onScreenNow: () => void;
}

export const RiskDashboard: React.FC<RiskDashboardProps> = ({ conjunctions, selectedId, onSelect, onScreenNow }) => {
  const getRiskColor = (risk: string) => {
    switch(risk) {
      case 'CRITICAL': return 'bg-red-alert/20 text-red-alert border-red-alert/50';
      case 'HIGH': return 'bg-orange-warn/20 text-orange-warn border-orange-warn/50';
      case 'MEDIUM': return 'bg-yellow-caution/20 text-yellow-caution border-yellow-caution/50';
      case 'LOW': return 'bg-green-safe/20 text-green-safe border-green-safe/50';
      default: return 'bg-slate-mid text-slate-light border-slate-dark';
    }
  };

  const getRiskPulse = (risk: string) => {
    return risk === 'CRITICAL' ? 'animate-pulse' : '';
  };

  return (
    <div className="bg-abyss/80 backdrop-blur-xl border border-slate-dark/50 rounded-xl overflow-hidden flex flex-col h-[40vh]">
      <div className="p-4 border-b border-slate-dark/50 flex justify-between items-center bg-slate-dark/20">
        <h2 className="text-lg font-semibold text-cyan-bright tracking-wide">COLLISION RISK DASHBOARD</h2>
        <button 
          onClick={onScreenNow}
          className="px-3 py-1 bg-cyan/10 hover:bg-cyan/20 border border-cyan/30 text-cyan-bright rounded text-sm transition-all duration-300"
        >
          Screen Now
        </button>
      </div>
      
      <div className="overflow-auto scrollbar-thin scrollbar-thumb-slate-dark">
        <table className="w-full text-left border-collapse">
          <thead className="bg-slate-dark/40 sticky top-0 backdrop-blur-md z-10">
            <tr>
              <th className="p-3 text-xs font-semibold text-slate-light uppercase tracking-wider">Debris</th>
              <th className="p-3 text-xs font-semibold text-slate-light uppercase tracking-wider">TCA</th>
              <th className="p-3 text-xs font-semibold text-slate-light uppercase tracking-wider">Miss Dist</th>
              <th className="p-3 text-xs font-semibold text-slate-light uppercase tracking-wider">Pc</th>
              <th className="p-3 text-xs font-semibold text-slate-light uppercase tracking-wider">Risk</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-dark/30">
            {conjunctions.sort((a, b) => b.collisionProbability - a.collisionProbability).map(c => (
              <tr 
                key={c.id} 
                onClick={() => onSelect(c.id)}
                className={`cursor-pointer hover:bg-slate-dark/40 transition-colors ${selectedId === c.id ? 'bg-cyan/10 border-l-2 border-l-cyan' : 'border-l-2 border-l-transparent'}`}
              >
                <td className="p-3 text-sm font-medium text-text">{c.debrisObjectName}</td>
                <td className="p-3 text-sm font-mono text-text-dim">
                  {new Date(c.tca).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </td>
                <td className="p-3 text-sm font-mono text-text-dim">{c.missDistance.toFixed(3)} km</td>
                <td className="p-3 text-sm font-mono text-text-dim">{c.collisionProbability.toExponential(2)}</td>
                <td className="p-3">
                  <span className={`px-2 py-0.5 rounded text-xs font-bold border ${getRiskColor(c.riskLevel)} ${getRiskPulse(c.riskLevel)}`}>
                    {c.riskLevel}
                  </span>
                </td>
              </tr>
            ))}
            {conjunctions.length === 0 && (
              <tr>
                <td colSpan={5} className="p-8 text-center text-slate-light">
                  No active conjunctions found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
