
import React, { useMemo, useState, useEffect } from 'react';
import { Employee, Task } from '../types';
import { analyzeOrganization } from '../services/geminiService';

interface OrgPulseProps {
  employees: Employee[];
  tasks: Task[];
  isAdmin: boolean;
}

const DEPARTMENTS = ['Engineering', 'Sales', 'HR', 'Product', 'Marketing'];

const OrgPulse: React.FC<OrgPulseProps> = ({ employees, tasks, isAdmin }) => {
  const [hoveredNode, setHoveredNode] = useState<{ type: 'dept' | 'twin', id: string } | null>(null);
  const [aiRecommendation, setAiRecommendation] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Position hubs in a circle
  const hubs = useMemo(() => {
    const center = { x: 500, y: 500 };
    const radius = 320;
    return DEPARTMENTS.map((dept, i) => {
      const angle = (i / DEPARTMENTS.length) * Math.PI * 2;
      const deptEmps = employees.filter(e => e.department === dept);
      const avgWorkload = deptEmps.reduce((acc, curr) => acc + curr.workload, 0) / Math.max(1, deptEmps.length);
      const avgPerf = deptEmps.reduce((acc, curr) => acc + curr.performance, 0) / Math.max(1, deptEmps.length);
      
      return {
        id: dept,
        name: dept,
        x: center.x + Math.cos(angle) * radius,
        y: center.y + Math.sin(angle) * radius,
        employees: deptEmps,
        avgWorkload,
        avgPerf,
        status: avgWorkload > 110 ? 'critical' : avgWorkload < 70 ? 'underutilized' : 'optimal'
      };
    });
  }, [employees]);

  const getAIRecommendation = async () => {
    setIsAnalyzing(true);
    const prompt = "Based on the current organizational structure and workload distribution, provide 3 immediate structural changes or task reassignments to optimize productivity and reduce burnout risk. Focus on specific departments or individuals.";
    const result = await analyzeOrganization(employees, tasks, prompt);
    setAiRecommendation(result);
    setIsAnalyzing(false);
  };

  const getStatusColor = (workload: number, performance: number) => {
    if (workload > 110) return '#f43f5e'; // Rose - High Risk
    if (performance > 95) return '#fbbf24'; // Amber - High Productivity
    if (workload < 75) return '#10b981'; // Emerald - Minimal Risk/Available
    return '#3b82f6'; // Blue - Standard
  };

  return (
    <div className="w-full h-full relative overflow-hidden bg-slate-950 select-none animate-in fade-in duration-700">
      {/* Legend & HUD */}
      <div className="absolute top-6 left-6 z-20 flex flex-col gap-4 pointer-events-none">
        <div className="glass p-5 rounded-3xl border-l-4 border-blue-500 w-72 pointer-events-auto">
          <h3 className="text-lg font-bold mb-1">Org Flow Analysis</h3>
          <p className="text-[10px] text-slate-500 uppercase font-bold tracking-tighter mb-4">Neural Process Mapping</p>
          
          <div className="space-y-3">
            <LegendItem color="bg-rose-500" label="High Risk / Burnout" />
            <LegendItem color="bg-amber-400" label="High Productivity Node" />
            <LegendItem color="bg-emerald-500" label="Minimal Risk / Capacity" />
            <LegendItem color="bg-blue-500" label="Active Workstream" />
          </div>

          <button 
            onClick={getAIRecommendation}
            disabled={isAnalyzing || !isAdmin}
            className={`mt-6 w-full py-3 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all border flex items-center justify-center gap-2 ${
              !isAdmin 
              ? 'bg-slate-800 text-slate-500 border-white/10 cursor-default' 
              : 'bg-blue-600/20 hover:bg-blue-600 text-blue-400 hover:text-white border-blue-500/30'
            }`}
          >
            {isAnalyzing ? (
              <i className="fa-solid fa-spinner animate-spin"></i>
            ) : !isAdmin ? (
              <i className="fa-solid fa-lock text-[8px]"></i>
            ) : (
              <i className="fa-solid fa-wand-magic-sparkles"></i>
            )}
            {isAdmin ? 'Get AI Optimization' : 'Admin Access Only'}
          </button>
        </div>

        {aiRecommendation && (
          <div className="glass p-5 rounded-3xl border-l-4 border-emerald-500 w-80 animate-in slide-in-from-left-4 pointer-events-auto max-h-[40vh] overflow-y-auto custom-scrollbar">
            <div className="flex justify-between items-center mb-3">
               <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-widest">AI Recommendations</h4>
               <button onClick={() => setAiRecommendation(null)} className="text-slate-500 hover:text-white"><i className="fa-solid fa-xmark"></i></button>
            </div>
            <div className="text-[11px] text-slate-300 space-y-2 leading-relaxed whitespace-pre-wrap">
              {aiRecommendation}
            </div>
          </div>
        )}
      </div>

      {/* Hover Info Panel */}
      {hoveredNode && (
        <div className="absolute top-6 right-6 z-20 glass p-5 rounded-3xl border-l-4 border-blue-400 w-64 animate-in slide-in-from-right-4 duration-300">
           <h4 className="font-bold text-blue-400 uppercase tracking-widest text-xs mb-3">
             {hoveredNode.type === 'dept' ? `${hoveredNode.id} Hub` : 'Twin Detail'}
           </h4>
           {hoveredNode.type === 'dept' ? (
             <div className="space-y-3">
                <StatRow label="Avg Workload" value={`${Math.round(hubs.find(h => h.id === hoveredNode.id)?.avgWorkload || 0)}%`} />
                <StatRow label="Performance" value={`${Math.round(hubs.find(h => h.id === hoveredNode.id)?.avgPerf || 0)}%`} />
                <StatRow label="Throughput" value="14.2 t/h" />
             </div>
           ) : (
             <div className="space-y-3">
                <div className="flex items-center gap-3 mb-2">
                  <img src={employees.find(e => e.id === hoveredNode.id)?.avatar} className="w-10 h-10 rounded-xl border border-white/10" alt="" />
                  <div>
                    <p className="text-sm font-bold">{employees.find(e => e.id === hoveredNode.id)?.name}</p>
                    <p className="text-[10px] text-slate-500 uppercase">{employees.find(e => e.id === hoveredNode.id)?.role}</p>
                  </div>
                </div>
                <StatRow label="Workload" value={`${Math.round(employees.find(e => e.id === hoveredNode.id)?.workload || 0)}%`} />
                <StatRow label="Perf Score" value={`${Math.round(employees.find(e => e.id === hoveredNode.id)?.performance || 0)}%`} />
             </div>
           )}
        </div>
      )}

      <svg viewBox="0 0 1000 1000" className="w-full h-full drop-shadow-2xl">
        <defs>
          <filter id="glow-pulse">
            <feGaussianBlur stdDeviation="4" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Global Connection Grid */}
        <circle cx="500" cy="500" r="450" fill="none" stroke="#ffffff" strokeWidth="0.5" strokeDasharray="1 10" opacity="0.1" />

        {/* Neural Inter-departmental Paths */}
        {hubs.map((hub, i) => {
          const nextHub = hubs[(i + 1) % hubs.length];
          const crossHub = hubs[(i + 2) % hubs.length];
          return (
            <g key={`paths-${hub.id}`}>
              <path 
                d={`M ${hub.x} ${hub.y} Q 500 500 ${nextHub.x} ${nextHub.y}`} 
                fill="none" stroke="#3b82f6" strokeWidth="1" strokeDasharray="5 5" opacity="0.2"
              />
              <path 
                d={`M ${hub.x} ${hub.y} Q 500 500 ${crossHub.x} ${crossHub.y}`} 
                fill="none" stroke="#3b82f6" strokeWidth="1" strokeDasharray="5 5" opacity="0.1"
              />
              
              {/* Task Process Particles */}
              <circle r="3" fill="#3b82f6" opacity="0.8">
                <animateMotion 
                  dur={`${4 + Math.random() * 6}s`} 
                  repeatCount="indefinite" 
                  path={`M ${hub.x} ${hub.y} Q 500 500 ${nextHub.x} ${nextHub.y}`} 
                />
              </circle>
              {hub.status === 'critical' && (
                <circle r="4" fill="#f43f5e" filter="url(#glow-pulse)">
                  <animateMotion 
                    dur="2s" 
                    repeatCount="indefinite" 
                    path={`M ${hub.x} ${hub.y} Q 500 500 ${nextHub.x} ${nextHub.y}`} 
                  />
                </circle>
              )}
            </g>
          );
        })}

        {/* Core Platform Engine */}
        <g className="filter drop-shadow-[0_0_15px_rgba(59,130,246,0.3)]">
          <circle cx="500" cy="500" r="80" fill="#0f172a" stroke="#3b82f6" strokeWidth="1" opacity="0.4" />
          <circle cx="500" cy="500" r="60" fill="none" stroke="#3b82f6" strokeWidth="2" strokeDasharray="10 5" className="animate-[spin_40s_linear_infinite]" />
          <rect x="485" y="485" width="30" height="30" fill="#3b82f6" className="animate-pulse" rx="4" />
          <text x="500" y="540" textAnchor="middle" fill="#3b82f6" className="text-[10px] font-black uppercase tracking-[0.3em]">AI Core</text>
        </g>

        {/* Hubs & Satellites */}
        {hubs.map((hub) => {
          const hubColor = getStatusColor(hub.avgWorkload, hub.avgPerf);
          const isCritical = hub.avgWorkload > 110;

          return (
            <g 
              key={hub.id} 
              onMouseEnter={() => setHoveredNode({ type: 'dept', id: hub.id })}
              onMouseLeave={() => setHoveredNode(null)}
              className="cursor-pointer group"
            >
              {/* Hub Visualization */}
              <circle cx={hub.x} cy={hub.y} r="70" fill={hubColor} opacity="0.05" className={isCritical ? 'animate-pulse' : ''} />
              <circle cx={hub.x} cy={hub.y} r="50" fill="#1e293b" stroke={hubColor} strokeWidth="3" className="transition-all duration-300" />
              <text x={hub.x} y={hub.y - 10} textAnchor="middle" fill="white" className="text-[14px] font-black uppercase tracking-tighter">{hub.name}</text>
              <text x={hub.x} y={hub.y + 15} textAnchor="middle" fill={hubColor} className="text-[10px] font-bold">{Math.round(hub.avgWorkload)}% LOAD</text>

              {/* Individual Twins Orbiting */}
              {hub.employees.map((emp, j) => {
                const angle = (j / hub.employees.length) * Math.PI * 2 + (Date.now() / 8000);
                const r = 95;
                const ex = hub.x + Math.cos(angle) * r;
                const ey = hub.y + Math.sin(angle) * r;
                const empColor = getStatusColor(emp.workload, emp.performance);
                const isOverloaded = emp.workload > 110;

                return (
                  <g 
                    key={emp.id}
                    onMouseEnter={(e) => { e.stopPropagation(); setHoveredNode({ type: 'twin', id: emp.id }); }}
                  >
                    <line x1={hub.x} y1={hub.y} x2={ex} y2={ey} stroke={empColor} strokeWidth="0.5" opacity="0.3" />
                    <circle cx={ex} cy={ey} r="8" fill="#0f172a" stroke={empColor} strokeWidth="2" className={isOverloaded ? 'animate-pulse' : ''} />
                    {isOverloaded && (
                       <circle cx={ex} cy={ey} r="12" fill="none" stroke="#f43f5e" strokeWidth="1" opacity="0.5">
                         <animate attributeName="r" from="8" to="18" dur="1.5s" repeatCount="indefinite" />
                         <animate attributeName="opacity" from="0.5" to="0" dur="1.5s" repeatCount="indefinite" />
                       </circle>
                    )}
                  </g>
                );
              })}
            </g>
          );
        })}
      </svg>
    </div>
  );
};

const LegendItem = ({ color, label }: { color: string, label: string }) => (
  <div className="flex items-center gap-3">
    <div className={`w-3 h-3 rounded-full ${color} shadow-[0_0_8px_rgba(0,0,0,0.3)]`}></div>
    <span className="text-[10px] font-medium text-slate-400 uppercase tracking-wide">{label}</span>
  </div>
);

const StatRow = ({ label, value }: { label: string, value: string }) => (
  <div className="flex justify-between items-center border-b border-white/5 pb-2">
    <span className="text-[10px] text-slate-500 font-bold uppercase">{label}</span>
    <span className="text-sm font-bold text-white">{value}</span>
  </div>
);

export default OrgPulse;
