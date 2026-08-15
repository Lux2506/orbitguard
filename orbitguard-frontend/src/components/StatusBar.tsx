import React from 'react';
import { Shield, Activity, Radio, AlertTriangle } from 'lucide-react';

interface StatusBarProps {
  connected: boolean;
  objectCount: number;
  conjunctionCount: number;
  protectedName: string;
  isDemoMode?: boolean;
}

export const StatusBar: React.FC<StatusBarProps> = ({ 
  connected, 
  objectCount, 
  conjunctionCount, 
  protectedName,
  isDemoMode
}) => {
  return (
    <div className="flex items-center justify-between bg-abyss/90 backdrop-blur-md border-b border-slate-dark px-6 py-3 shrink-0 z-20">
      <div className="flex items-center space-x-3">
        <Shield className="w-6 h-6 text-cyan-bright" />
        <h1 className="text-xl font-bold tracking-widest text-text">
          ORBIT<span className="text-cyan-bright">GUARD</span>
        </h1>
        {isDemoMode && (
          <span className="ml-4 px-2 py-0.5 bg-magenta/20 text-magenta border border-magenta/50 text-xs font-bold rounded">
            DEMO MODE
          </span>
        )}
      </div>

      <div className="flex items-center space-x-8">
        <div className="flex flex-col">
          <span className="text-[10px] text-slate-light uppercase tracking-wider">Protected Asset</span>
          <span className="text-sm font-mono font-medium text-cyan">{protectedName || 'UNKNOWN'}</span>
        </div>

        <div className="flex flex-col items-center">
          <span className="text-[10px] text-slate-light uppercase tracking-wider flex items-center">
            <Activity className="w-3 h-3 mr-1" /> Tracked
          </span>
          <span className="text-sm font-mono font-medium">{objectCount}</span>
        </div>

        <div className="flex flex-col items-center">
          <span className="text-[10px] text-slate-light uppercase tracking-wider flex items-center">
            <AlertTriangle className="w-3 h-3 mr-1 text-red-alert" /> Active Risks
          </span>
          <span className="text-sm font-mono font-medium text-red-alert">{conjunctionCount}</span>
        </div>

        <div className="flex items-center space-x-2 bg-slate-dark/30 px-3 py-1.5 rounded-full border border-slate-dark">
          <Radio className={`w-4 h-4 ${connected ? 'text-green-safe' : 'text-slate-light'}`} />
          <span className="text-xs font-medium text-slate-light">
            {connected ? 'UPLINK ESTABLISHED' : 'STANDBY'}
          </span>
          <div className={`w-2 h-2 rounded-full ${connected ? 'bg-green-safe animate-pulse' : 'bg-slate-light'}`} />
        </div>
      </div>
    </div>
  );
};
