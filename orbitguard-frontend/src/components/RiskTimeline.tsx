import React from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import type { ConjunctionEvent } from '../types';

interface RiskTimelineProps {
  conjunctions: ConjunctionEvent[];
}

export const RiskTimeline: React.FC<RiskTimelineProps> = ({ conjunctions }) => {
  // Generate mock timeline data based on current conjunctions for visualization
  const data = Array.from({ length: 24 }).map((_, i) => {
    const point: any = { hour: `+${i}h` };
    conjunctions.forEach(c => {
      // Create a bell curve around TCA
      const tcaDate = new Date(c.tca);
      const hoursToTca = (tcaDate.getTime() - Date.now()) / (1000 * 60 * 60);
      
      const distance = Math.abs(i - hoursToTca);
      const intensity = Math.max(0, 1 - distance / 4);
      
      if (intensity > 0) {
        point[c.debrisObjectName] = c.collisionProbability * intensity;
      } else {
        point[c.debrisObjectName] = 1e-8; // base line
      }
    });
    return point;
  });

  return (
    <div className="bg-abyss/80 backdrop-blur-xl border border-slate-dark/50 rounded-xl p-4 flex flex-col h-[25vh]">
      <h3 className="text-sm font-semibold text-slate-light mb-4 uppercase tracking-wide">Probability Timeline (Next 24h)</h3>
      <div className="flex-1 w-full h-full min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="colorRisk" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="colorWarn" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f97316" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <XAxis dataKey="hour" stroke="#475569" fontSize={12} tickLine={false} axisLine={false} />
            <YAxis 
              scale="log" 
              domain={['auto', 'auto']} 
              stroke="#475569" 
              fontSize={12} 
              tickFormatter={(v) => v.toExponential(0)}
              tickLine={false} 
              axisLine={false}
              width={60}
            />
            <Tooltip 
              contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc', borderRadius: '0.5rem' }}
              itemStyle={{ fontFamily: 'JetBrains Mono, monospace' }}
              formatter={(value: number) => value.toExponential(2)}
            />
            <ReferenceLine y={1e-4} stroke="#ef4444" strokeDasharray="3 3" label={{ position: 'insideTopLeft', value: 'CRITICAL', fill: '#ef4444', fontSize: 10 }} />
            
            {conjunctions.map((c, idx) => (
              <Area 
                key={c.id}
                type="monotone" 
                dataKey={c.debrisObjectName} 
                stroke={c.riskLevel === 'CRITICAL' ? '#ef4444' : '#f97316'} 
                fillOpacity={1} 
                fill={`url(#${c.riskLevel === 'CRITICAL' ? 'colorRisk' : 'colorWarn'})`} 
              />
            ))}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
