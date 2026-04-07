
import React, { useState, useEffect, useRef } from 'react';
import { Employee } from '../types';
import { runSimulation } from '../services/geminiService';
import { saveEmployee, deleteEmployee } from '../services/dbService';

interface SimulationToolProps {
  employees: Employee[];
  userRole?: string;
}

type SimulationAction = 'hiring' | 'reduction' | 'reassign' | 'balance';

interface AnalysisMetric {
  label: string;
  value: string;
  delta: string;
  positive: boolean;
  icon: string;
}

const AnimatedCounter: React.FC<{ target: number; suffix?: string; duration?: number }> = ({ target, suffix = '', duration = 1200 }) => {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let start = 0;
    const step = target / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= target) { setCount(target); clearInterval(timer); }
      else setCount(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [target, duration]);
  return <span>{count}{suffix}</span>;
};

const RiskMeter: React.FC<{ risk: number }> = ({ risk }) => {
  const color = risk < 30 ? '#10b981' : risk < 60 ? '#f59e0b' : '#ef4444';
  const label = risk < 30 ? 'Low Risk' : risk < 60 ? 'Moderate' : 'High Risk';
  return (
    <div className="space-y-2">
      <div className="flex justify-between text-xs font-bold">
        <span className="text-slate-400">Risk Index</span>
        <span style={{ color }}>{label}</span>
      </div>
      <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-1000 ease-out"
          style={{ width: `${risk}%`, background: `linear-gradient(90deg, #10b981, ${color})` }}
        />
      </div>
      <div className="flex justify-between text-[9px] text-slate-600 font-bold uppercase">
        <span>Safe</span><span>Critical</span>
      </div>
    </div>
  );
};

const SimulationTool: React.FC<SimulationToolProps> = ({ employees, userRole }) => {
  const isAdmin = userRole === 'Admin';
  const [actionType, setActionType] = useState<SimulationAction>('hiring');
  const [targetCount, setTargetCount] = useState(1);
  const [department, setDepartment] = useState('Engineering');
  const [affectedDepts, setAffectedDepts] = useState<string[]>(['Engineering']);
  const [targetWorkloads, setTargetWorkloads] = useState<Record<string, number>>({
    Engineering: 80, Sales: 80, HR: 80, Product: 80, Marketing: 80
  });
  const [simulationResult, setSimulationResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [deploying, setDeploying] = useState(false);
  const [deployed, setDeployed] = useState(false);
  const [analysisMetrics, setAnalysisMetrics] = useState<AnalysisMetric[]>([]);
  const [riskScore, setRiskScore] = useState(0);
  const [showAnalysis, setShowAnalysis] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [currentPhase, setCurrentPhase] = useState('');
  const resultRef = useRef<HTMLDivElement>(null);

  const departments = ['Engineering', 'Sales', 'HR', 'Product', 'Marketing'];

  const deptColors: Record<string, string> = {
    Engineering: '#3b82f6', Sales: '#10b981', HR: '#a855f7', Product: '#f59e0b', Marketing: '#ec4899'
  };

  const toggleDept = (dept: string) => {
    if (!isAdmin) return;
    setAffectedDepts(prev =>
      prev.includes(dept) ? prev.filter(d => d !== dept) : [...prev, dept]
    );
  };

  const handleTargetChange = (dept: string, value: number) => {
    setTargetWorkloads(prev => ({ ...prev, [dept]: value }));
  };

  const generateMetrics = (action: SimulationAction, count: number, dept: string): AnalysisMetric[] => {
    switch (action) {
      case 'hiring':
        return [
          { label: 'Workload Reduction', value: `${Math.round(18 + count * 4)}%`, delta: `−${Math.round(18 + count * 4)}%`, positive: true, icon: 'fa-arrow-down' },
          { label: 'Throughput Gain', value: `${Math.round(12 + count * 6)}%`, delta: `+${Math.round(12 + count * 6)}%`, positive: true, icon: 'fa-chart-line' },
          { label: 'Onboarding Time', value: `${count * 3} wks`, delta: `${count * 3} wks`, positive: false, icon: 'fa-clock' },
          { label: 'Monthly Cost Δ', value: `+$${(count * 8500).toLocaleString()}`, delta: 'Budget Impact', positive: false, icon: 'fa-dollar-sign' },
        ];
      case 'reduction':
        return [
          { label: 'Cost Savings', value: `$${(count * 9200).toLocaleString()}/mo`, delta: `+$${(count * 9200).toLocaleString()}`, positive: true, icon: 'fa-piggy-bank' },
          { label: 'Workload Spike', value: `+${Math.round(20 + count * 8)}%`, delta: `+${Math.round(20 + count * 8)}%`, positive: false, icon: 'fa-fire' },
          { label: 'Burnout Risk', value: `${Math.min(95, 45 + count * 12)}%`, delta: 'Elevated', positive: false, icon: 'fa-heart-crack' },
          { label: 'Efficiency Net', value: count <= 2 ? '+7%' : '−3%', delta: count <= 2 ? 'Positive' : 'Negative', positive: count <= 2, icon: 'fa-gauge' },
        ];
      case 'reassign':
        return [
          { label: 'Bottlenecks Cleared', value: `${Math.round(affectedDepts.length * 2.5)}`, delta: 'Identified', positive: true, icon: 'fa-circle-check' },
          { label: 'Load Variance Δ', value: '−24%', delta: 'Balanced', positive: true, icon: 'fa-scale-balanced' },
          { label: 'Task Completion', value: '+18%', delta: 'Projected', positive: true, icon: 'fa-list-check' },
          { label: 'Override Conflicts', value: `${affectedDepts.length}`, delta: 'Needs Review', positive: false, icon: 'fa-triangle-exclamation' },
        ];
      case 'balance':
        return [
          { label: 'Avg Workload After', value: `${Math.round(affectedDepts.reduce((s, d) => s + targetWorkloads[d], 0) / Math.max(1, affectedDepts.length))}%`, delta: 'Target', positive: true, icon: 'fa-bullseye' },
          { label: 'Stress Index Drop', value: '−31%', delta: 'Projected', positive: true, icon: 'fa-heart-pulse' },
          { label: 'Depts Rebalanced', value: `${affectedDepts.length}`, delta: 'Units', positive: true, icon: 'fa-sitemap' },
          { label: 'Velocity Gain', value: '+14%', delta: 'Estimated', positive: true, icon: 'fa-rocket' },
        ];
    }
  };

  const getRiskForAction = (action: SimulationAction, count: number): number => {
    switch (action) {
      case 'hiring': return Math.min(40, 15 + count * 4);
      case 'reduction': return Math.min(90, 40 + count * 12);
      case 'reassign': return 35;
      case 'balance': return 20;
    }
  };

  const handleSimulate = async () => {
    if (!isAdmin) return;
    setLoading(true);
    setShowAnalysis(false);
    setSimulationResult(null);
    setAnalysisProgress(0);

    const phases = [
      'Scanning org graph...',
      'Mapping workload vectors...',
      'Running capacity model...',
      'Predicting friction points...',
      'Computing ROI delta...',
      'Finalizing forecast...',
    ];

    let phaseIdx = 0;
    setCurrentPhase(phases[0]);
    const progressTimer = setInterval(() => {
      setAnalysisProgress(prev => {
        const next = prev + Math.random() * 18 + 8;
        if (next >= 95) { clearInterval(progressTimer); return 95; }
        phaseIdx = Math.min(phases.length - 1, Math.floor((next / 100) * phases.length));
        setCurrentPhase(phases[phaseIdx]);
        return next;
      });
    }, 300);

    let prompt = '';
    switch (actionType) {
      case 'hiring':
        prompt = `Simulation: Hire ${targetCount} new FTEs for the ${department} department. Analyze impact on workload, task distribution, and team throughput.`;
        break;
      case 'reduction':
        prompt = `Simulation: Reduce staff by ${targetCount} positions in ${department}. Predict burnout risk, task consolidation needs, and efficiency impact.`;
        break;
      case 'reassign':
        prompt = `Simulation: Cross-department task reassignment across [${affectedDepts.join(', ')}]. Identify bottlenecks and optimal redistribution paths.`;
        break;
      case 'balance':
        const targets = affectedDepts.map(d => `${d}: ${targetWorkloads[d]}%`).join(', ');
        prompt = `Simulation: Automated workload balancing across [${affectedDepts.join(', ')}] with targets: ${targets}. Analyze redistribution plan and predicted outcomes.`;
        break;
    }

    const result = await runSimulation(employees, prompt);

    clearInterval(progressTimer);
    setAnalysisProgress(100);
    setCurrentPhase('Analysis complete.');

    await new Promise(r => setTimeout(r, 400));

    setSimulationResult(result);
    setAnalysisMetrics(generateMetrics(actionType, targetCount, department));
    setRiskScore(getRiskForAction(actionType, targetCount));
    setLoading(false);
    setShowAnalysis(true);

    setTimeout(() => resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
  };

  const handleCommit = async () => {
    setDeploying(true);
    await new Promise(r => setTimeout(r, 2500));
    try {
      if (actionType === 'hiring') {
        for (let i = 0; i < targetCount; i++) {
          const id = Math.random().toString(36).substr(2, 9);
          const newEmp: Employee = {
            id, name: `AI Twin #${id.toUpperCase()}`,
            role: `Neural ${department} Specialist`, department: department as any,
            performance: 92, workload: 0, tasksCount: 0,
            avatar: `https://i.pravatar.cc/150?u=${id}`
          };
          await saveEmployee(newEmp);
        }
      } else if (actionType === 'reduction') {
        const deptEmps = employees.filter(e => e.department === department);
        const toRemove = deptEmps.slice(0, Math.min(targetCount, deptEmps.length));
        for (const emp of toRemove) await deleteEmployee(emp.id);
      }
    } catch (err) { console.error(err); }
    setDeploying(false);
    setDeployed(true);
    setTimeout(() => {
      setDeployed(false); setSimulationResult(null); setShowAnalysis(false);
      window.location.reload();
    }, 2000);
  };

  const resetSim = () => { setSimulationResult(null); setShowAnalysis(false); setAnalysisProgress(0); };

  const formatResultLines = (text: string) => {
    return text.split('\n').filter(l => l.trim()).map((line, i) => {
      const isBullet = line.trim().startsWith('-') || line.trim().startsWith('*') || line.trim().startsWith('•');
      const isHeader = line.trim().startsWith('#') || (line.length < 60 && line.trim().endsWith(':') && !isBullet);
      const clean = line.replace(/^#+\s*/, '').replace(/^[-*•]\s*/, '').trim();
      if (!clean) return null;
      if (isHeader) return (
        <div key={i} className="pt-4 pb-1">
          <h4 className="text-sm font-black text-white uppercase tracking-widest flex items-center gap-2">
            <span className="w-4 h-px bg-emerald-500 inline-block" />
            {clean.replace(/:$/, '')}
          </h4>
        </div>
      );
      if (isBullet) return (
        <div key={i} className="flex gap-3 items-start py-1.5 px-3 rounded-lg hover:bg-white/5 transition-colors">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-2 flex-shrink-0" />
          <p className="text-slate-300 text-sm leading-relaxed">{clean}</p>
        </div>
      );
      return <p key={i} className="text-slate-400 text-sm leading-relaxed py-1">{clean}</p>;
    });
  };

  return (
    <div className="space-y-8 animate-in slide-in-from-top-4 duration-500 max-w-6xl mx-auto pb-20">

      {/* Header */}
      <div className="glass rounded-3xl p-8 border-l-4 border-l-blue-500 bg-blue-500/5 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4" />
        <div className="flex items-start justify-between relative">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-8 h-8 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center">
                <i className="fa-solid fa-flask text-blue-400 text-xs" />
              </div>
              <h2 className="text-2xl font-bold">Strategy Simulation Sandbox</h2>
            </div>
            <p className="text-slate-400 text-sm">Model structural shifts and operational optimizations before rollout. AI predicts friction points, ROI, and burnout risk.</p>
            {!isAdmin && <p className="mt-4 text-xs font-bold text-rose-400/70 border border-rose-500/20 bg-rose-500/5 px-3 py-2 rounded-lg inline-block uppercase tracking-widest">Read Only Mode — Analysis Disabled</p>}
          </div>
          <div className="hidden md:flex items-center gap-6 text-center">
            <div><p className="text-2xl font-bold text-blue-400">98.4%</p><p className="text-[9px] text-slate-600 font-bold uppercase tracking-widest">Confidence</p></div>
            <div className="w-px h-8 bg-white/10" />
            <div><p className="text-2xl font-bold text-emerald-400">&lt;2s</p><p className="text-[9px] text-slate-600 font-bold uppercase tracking-widest">Latency</p></div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* Controls */}
        <div className="lg:col-span-1 space-y-6">
          <div className="glass rounded-3xl p-6 bg-slate-800/20 shadow-xl border border-white/5">
            <h3 className="font-bold mb-6 flex items-center gap-2 text-blue-400">
              <i className="fa-solid fa-sliders" /> Control Parameters
            </h3>
            <div className="space-y-6">

              {/* Action Type */}
              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase block mb-3 tracking-widest">Simulation Type</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'hiring', label: 'Hiring', icon: 'fa-user-plus' },
                    { id: 'reduction', label: 'Reduction', icon: 'fa-user-minus' },
                    { id: 'reassign', label: 'Reassign', icon: 'fa-arrows-split-up-and-left' },
                    { id: 'balance', label: 'Balance', icon: 'fa-scale-balanced' }
                  ].map(act => (
                    <button
                      key={act.id}
                      disabled={!isAdmin}
                      onClick={() => setActionType(act.id as SimulationAction)}
                      className={`flex flex-col items-center justify-center p-3 rounded-2xl border transition-all ${
                        actionType === act.id
                          ? 'bg-blue-600/20 border-blue-500 text-blue-400 shadow-inner'
                          : 'bg-white/5 border-white/10 text-slate-500 hover:text-slate-300'
                      } ${!isAdmin ? 'cursor-default grayscale opacity-50' : 'hover:scale-[1.02]'}`}
                    >
                      <i className={`fa-solid ${act.icon} mb-2`} />
                      <span className="text-[10px] font-bold uppercase">{act.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Department selector */}
              {(actionType === 'hiring' || actionType === 'reduction') && (
                <div className="animate-in fade-in duration-300">
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-3 tracking-widest">Target Department</label>
                  <select
                    disabled={!isAdmin}
                    value={department}
                    onChange={e => setDepartment(e.target.value)}
                    className={`w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-blue-500 transition-all text-sm ${!isAdmin ? 'opacity-50 grayscale' : ''}`}
                  >
                    {departments.map(d => <option key={d} value={d} className="bg-slate-900">{d}</option>)}
                  </select>
                  <div className="mt-2 flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full" style={{ background: deptColors[department] }} />
                    <span className="text-[10px] text-slate-500">{employees.filter(e => e.department === department).length} current members</span>
                  </div>
                </div>
              )}

              {/* Dept toggle for reassign/balance */}
              {(actionType === 'balance' || actionType === 'reassign') && (
                <div className="animate-in fade-in duration-300 space-y-4">
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase block mb-3 tracking-widest">Simulation Scope</label>
                    <div className="space-y-2">
                      {departments.map(d => (
                        <button
                          key={d}
                          disabled={!isAdmin}
                          onClick={() => toggleDept(d)}
                          className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold border transition-all ${
                            affectedDepts.includes(d)
                              ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400'
                              : 'bg-white/5 border-white/10 text-slate-500'
                          } ${!isAdmin ? 'cursor-default opacity-50 grayscale' : 'hover:scale-[1.01]'}`}
                        >
                          <div className="flex items-center gap-2">
                            <div className="w-1.5 h-1.5 rounded-full" style={{ background: deptColors[d] }} />
                            {d}
                          </div>
                          {affectedDepts.includes(d) && <i className="fa-solid fa-check" />}
                        </button>
                      ))}
                    </div>
                  </div>
                  {actionType === 'balance' && affectedDepts.length > 0 && (
                    <div className="pt-4 border-t border-white/10 animate-in slide-in-from-top-2">
                      <label className="text-[10px] font-bold text-blue-400 uppercase block mb-4 tracking-widest">Target Workloads (%)</label>
                      <div className="space-y-4">
                        {affectedDepts.map(d => (
                          <div key={d} className="space-y-1.5">
                            <div className="flex justify-between items-center text-[11px] font-bold">
                              <span className="text-slate-300">{d}</span>
                              <span className="text-emerald-400">{targetWorkloads[d]}%</span>
                            </div>
                            <input
                              type="range" min="0" max="150" step="5"
                              disabled={!isAdmin}
                              value={targetWorkloads[d]}
                              onChange={e => handleTargetChange(d, parseInt(e.target.value))}
                              className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* FTE counter */}
              {(actionType === 'hiring' || actionType === 'reduction') && (
                <div className="animate-in fade-in duration-300">
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-3 tracking-widest">Scale Delta (FTE)</label>
                  <div className="flex items-center gap-4">
                    <button
                      disabled={!isAdmin}
                      onClick={() => setTargetCount(prev => Math.max(1, prev - 1))}
                      className={`w-10 h-10 rounded-xl glass-hover border border-white/10 flex items-center justify-center transition-all ${!isAdmin ? 'opacity-30 cursor-default' : ''}`}
                    >
                      <i className="fa-solid fa-minus text-xs" />
                    </button>
                    <div className={`flex-1 text-center font-bold text-2xl ${!isAdmin ? 'text-slate-600' : ''}`}>{targetCount}</div>
                    <button
                      disabled={!isAdmin}
                      onClick={() => setTargetCount(prev => Math.min(10, prev + 1))}
                      className={`w-10 h-10 rounded-xl glass-hover border border-white/10 flex items-center justify-center transition-all ${!isAdmin ? 'opacity-30 cursor-default' : ''}`}
                    >
                      <i className="fa-solid fa-plus text-xs" />
                    </button>
                  </div>
                </div>
              )}

              {/* Compute button */}
              <button
                onClick={handleSimulate}
                disabled={loading || !isAdmin || ((actionType === 'balance' || actionType === 'reassign') && affectedDepts.length === 0)}
                className={`w-full py-4 rounded-2xl font-bold transition-all flex items-center justify-center gap-3 active:scale-[0.98] shadow-lg ${
                  !isAdmin
                    ? 'bg-slate-800 text-slate-500 border border-white/5 cursor-default'
                    : 'bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white shadow-blue-900/40'
                }`}
              >
                {loading ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span className="text-sm">Computing...</span>
                  </div>
                ) : (
                  <>
                    <i className={`fa-solid ${showAnalysis ? 'fa-rotate-right' : 'fa-bolt'}`} />
                    {isAdmin ? (showAnalysis ? 'Re-Compute' : 'Compute Scenario') : 'Access Restricted'}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Right panel */}
        <div className="lg:col-span-2 space-y-6" ref={resultRef}>

          {/* Loading progress */}
          {loading && (
            <div className="glass rounded-3xl p-8 border border-blue-500/20 bg-blue-500/5 animate-in fade-in">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-3 h-3 rounded-full bg-blue-400 animate-pulse" />
                <h3 className="font-bold text-blue-400 text-sm uppercase tracking-widest">AI Analysis Running</h3>
              </div>
              <div className="space-y-4">
                <div className="flex justify-between text-xs font-bold text-slate-400 mb-1">
                  <span>{currentPhase}</span>
                  <span>{Math.round(analysisProgress)}%</span>
                </div>
                <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-blue-600 to-emerald-500 rounded-full transition-all duration-300"
                    style={{ width: `${analysisProgress}%` }}
                  />
                </div>
                <div className="grid grid-cols-3 gap-3 mt-6">
                  {['Org Graph', 'Load Model', 'ROI Engine'].map((label, i) => (
                    <div key={i} className={`rounded-xl p-3 border text-center transition-all duration-500 ${analysisProgress > (i + 1) * 30 ? 'border-emerald-500/40 bg-emerald-500/10' : 'border-white/5 bg-white/5'}`}>
                      <i className={`fa-solid ${i === 0 ? 'fa-diagram-project' : i === 1 ? 'fa-microchip' : 'fa-chart-line'} text-sm mb-2 block ${analysisProgress > (i + 1) * 30 ? 'text-emerald-400' : 'text-slate-600'}`} />
                      <p className="text-[10px] font-bold uppercase text-slate-500">{label}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Analysis result */}
          {showAnalysis && simulationResult && !loading && (
            <>
              {/* Metrics row */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 animate-in slide-in-from-bottom-4 duration-500">
                {analysisMetrics.map((m, i) => (
                  <div
                    key={i}
                    className="glass rounded-2xl p-4 border border-white/5 hover:border-white/10 transition-all"
                    style={{ animationDelay: `${i * 80}ms` }}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${m.positive ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>
                        <i className={`fa-solid ${m.icon} text-xs`} />
                      </div>
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${m.positive ? 'text-emerald-400 bg-emerald-500/10' : 'text-rose-400 bg-rose-500/10'}`}>
                        {m.positive ? '▲' : '▼'}
                      </span>
                    </div>
                    <p className="text-lg font-black text-white leading-none">{m.value}</p>
                    <p className="text-[10px] text-slate-500 font-bold uppercase mt-1 tracking-widest">{m.label}</p>
                  </div>
                ))}
              </div>

              {/* Risk meter + dept impact */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in duration-500">
                <div className="glass rounded-2xl p-5 border border-white/5">
                  <h4 className="text-xs font-black uppercase text-slate-400 tracking-widest mb-4">Risk Assessment</h4>
                  <RiskMeter risk={riskScore} />
                  <div className="mt-4 pt-4 border-t border-white/5">
                    <p className="text-[10px] text-slate-600 leading-relaxed">
                      {riskScore < 30
                        ? 'This scenario presents minimal organizational risk. Safe to proceed with standard review.'
                        : riskScore < 60
                          ? 'Moderate risk detected. Recommend phased rollout with change management support.'
                          : 'High-risk scenario. Requires executive sign-off and mitigation strategy before deployment.'}
                    </p>
                  </div>
                </div>

                <div className="glass rounded-2xl p-5 border border-white/5">
                  <h4 className="text-xs font-black uppercase text-slate-400 tracking-widest mb-4">Dept Impact Forecast</h4>
                  <div className="space-y-3">
                    {(actionType === 'hiring' || actionType === 'reduction' ? [department] : affectedDepts.slice(0, 4)).map(d => {
                      const empCount = employees.filter(e => e.department === d).length;
                      const avgLoad = Math.round(employees.filter(e => e.department === d).reduce((s, e) => s + e.workload, 0) / Math.max(1, empCount));
                      const projLoad = actionType === 'hiring' ? Math.max(60, avgLoad - targetCount * 8) : actionType === 'reduction' ? Math.min(140, avgLoad + targetCount * 10) : targetWorkloads[d] || avgLoad;
                      return (
                        <div key={d} className="space-y-1">
                          <div className="flex justify-between text-[11px] font-bold">
                            <span className="text-slate-300">{d}</span>
                            <span className="text-slate-500">{avgLoad}% → <span style={{ color: projLoad > avgLoad ? '#f87171' : '#34d399' }}>{projLoad}%</span></span>
                          </div>
                          <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden flex">
                            <div className="h-full rounded-full transition-all duration-700" style={{ width: `${Math.min(100, avgLoad)}%`, background: deptColors[d], opacity: 0.4 }} />
                          </div>
                          <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden -mt-1.5">
                            <div className="h-full rounded-full transition-all duration-1000 ease-out" style={{ width: `${Math.min(100, projLoad)}%`, background: deptColors[d] }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* AI narrative */}
              <div className="glass rounded-3xl p-8 border-t-4 border-t-emerald-500 animate-in slide-in-from-bottom-6 duration-500 bg-emerald-500/5 shadow-2xl">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="text-lg font-bold flex items-center gap-2">
                      <i className="fa-solid fa-microchip text-emerald-400" /> AI Strategy Forecast
                    </h3>
                    <p className="text-[10px] text-emerald-400 font-bold tracking-widest mt-0.5 uppercase">Twin Simulation Complete · {new Date().toLocaleTimeString()}</p>
                  </div>
                  <button onClick={resetSim} className="p-2 hover:bg-white/10 rounded-xl transition-colors" title="Reset">
                    <i className="fa-solid fa-rotate-right text-slate-500 hover:text-white" />
                  </button>
                </div>

                <div className="space-y-1 max-h-72 overflow-y-auto custom-scrollbar pr-2">
                  {formatResultLines(simulationResult)}
                </div>

                {/* Commit banner */}
                <div className="mt-8 p-5 rounded-2xl border border-white/5 bg-white/5 flex items-center justify-between shadow-inner relative overflow-hidden">
                  {deploying && (
                    <div className="absolute inset-0 bg-emerald-600/20 backdrop-blur-sm flex items-center justify-center z-10 animate-in fade-in">
                      <div className="flex flex-col items-center">
                        <div className="w-8 h-8 border-4 border-white/30 border-t-white rounded-full animate-spin mb-2" />
                        <span className="text-[10px] font-black uppercase tracking-widest">Deploying Neurals...</span>
                      </div>
                    </div>
                  )}
                  {deployed && (
                    <div className="absolute inset-0 bg-emerald-600 flex items-center justify-center z-20 animate-in zoom-in-110">
                      <div className="flex items-center gap-3">
                        <i className="fa-solid fa-circle-check text-2xl" />
                        <span className="text-sm font-black uppercase tracking-widest">Strategy Live In Production</span>
                      </div>
                    </div>
                  )}
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400">
                      <i className="fa-solid fa-check-double" />
                    </div>
                    <div>
                      <span className="text-xs text-slate-300 font-bold block">Commit this strategy to production?</span>
                      <span className="text-[10px] text-slate-500">{actionType === 'hiring' ? `Add ${targetCount} FTE(s) to ${department}` : actionType === 'reduction' ? `Remove ${targetCount} from ${department}` : `Rebalance ${affectedDepts.length} dept(s)`}</span>
                    </div>
                  </div>
                  {isAdmin ? (
                    <button
                      onClick={handleCommit}
                      disabled={deploying || deployed}
                      className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black rounded-xl transition-all active:scale-95 shadow-xl shadow-emerald-900/40"
                    >
                      Commit To Production
                    </button>
                  ) : (
                    <span className="text-[10px] font-bold text-slate-500 uppercase px-3 py-1 bg-white/5 rounded-lg border border-white/5">Admin Required</span>
                  )}
                </div>
              </div>
            </>
          )}

          {/* Idle state */}
          {!loading && !showAnalysis && (
            <div className="glass rounded-3xl p-8 flex flex-col items-center justify-center text-center min-h-[500px] border-2 border-dashed border-white/5 bg-slate-800/20 shadow-inner animate-in fade-in">
              <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center mb-6 text-4xl text-slate-700 relative shadow-inner">
                <i className="fa-solid fa-brain" />
                {isAdmin && <div className="absolute inset-0 rounded-full bg-blue-500/5 animate-ping" />}
              </div>
              <h3 className="text-xl font-bold mb-3">Twin Simulation Engine</h3>
              <p className="text-slate-500 max-w-sm text-sm">
                Configure your scenario parameters and click <strong className="text-blue-400">Compute Scenario</strong> to model the impact on workload, burnout risk, cost, and throughput.
              </p>
              <div className="mt-8 grid grid-cols-3 gap-6">
                {[
                  { icon: 'fa-chart-bar', label: 'Workload Model', color: 'text-blue-400' },
                  { icon: 'fa-shield-halved', label: 'Risk Engine', color: 'text-amber-400' },
                  { icon: 'fa-coins', label: 'ROI Analysis', color: 'text-emerald-400' },
                ].map((item, i) => (
                  <div key={i} className="text-center">
                    <i className={`fa-solid ${item.icon} text-2xl mb-2 block ${!isAdmin ? 'text-slate-700' : item.color}`} />
                    <p className="text-[10px] text-slate-600 font-bold uppercase tracking-widest">{item.label}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SimulationTool;
