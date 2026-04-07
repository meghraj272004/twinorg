
import React, { useState } from 'react';
import { Employee } from '../types';

interface EmployeeGridProps {
  employees: Employee[];
  setEmployees: React.Dispatch<React.SetStateAction<Employee[]>>;
  onSelectEmployee?: (id: string) => void;
  onAddEmployee?: (emp: Employee) => void;
  userRole?: string;
}

const EmployeeGrid: React.FC<EmployeeGridProps> = ({ employees, setEmployees, onSelectEmployee, onAddEmployee, userRole }) => {
  const [filter, setFilter] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const isAdmin = userRole === 'Admin';
  
  // New Employee Form State
  const [formData, setFormData] = useState({
    name: '',
    role: '',
    department: 'Engineering' as Employee['department'],
    performance: 90,
    workload: 60,
    avatar: ''
  });

  const filtered = filter === 'All' ? employees : employees.filter(e => e.department === filter);

  const getAvatar = (emp: Partial<Employee>) => {
    if (emp.avatar) return emp.avatar;
    const deptColors: Record<string, string> = {
      Engineering: '3b82f6',
      Sales: '10b981',
      HR: 'ec4899',
      Product: 'f59e0b',
      Marketing: '8b5cf6'
    };
    const color = deptColors[emp.department || 'Engineering'] || '64748b';
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(emp.name || 'N A')}&background=${color}&color=fff&bold=true&size=200`;
  };

  const handleSaveEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.role || !onAddEmployee) return;

    const newEmp: Employee = {
      id: Date.now().toString(),
      name: formData.name,
      role: formData.role,
      department: formData.department,
      performance: formData.performance,
      workload: formData.workload,
      tasksCount: 0,
      avatar: formData.avatar || getAvatar(formData)
    };

    onAddEmployee(newEmp);
    setIsModalOpen(false);
    setFormData({
      name: '',
      role: '',
      department: 'Engineering',
      performance: 90,
      workload: 60,
      avatar: ''
    });
  };

  return (
    <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex gap-2 p-1 glass rounded-2xl overflow-hidden bg-slate-800/40">
          {['All', 'Engineering', 'Sales', 'HR', 'Product', 'Marketing'].map(dept => (
            <button
              key={dept}
              onClick={() => setFilter(dept)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                filter === dept ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/40' : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              {dept}
            </button>
          ))}
        </div>
        
        {isAdmin && (
          <button 
            onClick={() => setIsModalOpen(true)}
            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-sm font-bold flex items-center gap-2 transition-all shadow-lg shadow-blue-900/40 active:scale-[0.98]"
          >
            <i className="fa-solid fa-plus"></i> Add Digital Twin
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-6">
        {filtered.map(emp => (
          <div 
            key={emp.id} 
            onClick={() => onSelectEmployee?.(emp.id)}
            className="glass rounded-3xl p-6 glass-hover transition-all flex flex-col group relative overflow-hidden bg-slate-800/10 cursor-pointer border border-white/5"
          >
            {isAdmin && (
              <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
                 <button className="w-8 h-8 rounded-full glass flex items-center justify-center text-slate-300 hover:text-blue-400">
                   <i className="fa-solid fa-ellipsis-v"></i>
                 </button>
              </div>
            )}

            <div className="flex items-center gap-4 mb-6">
              <div className="relative">
                <img 
                  src={getAvatar(emp)} 
                  className="w-16 h-16 rounded-3xl object-cover border-2 border-white/10 shadow-lg" 
                  alt={emp.name} 
                />
                <div className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full border-4 border-slate-900 ${emp.workload > 100 ? 'bg-rose-500 animate-pulse' : 'bg-emerald-500'}`}></div>
              </div>
              <div>
                <h4 className="font-bold text-lg text-white group-hover:text-blue-400 transition-colors">{emp.name}</h4>
                <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">{emp.role}</p>
                <div className="mt-2 flex items-center gap-2">
                  <span className="inline-block px-2 py-0.5 rounded-md bg-blue-500/10 text-blue-400 text-[10px] font-bold">
                    {emp.department}
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-4 flex-1">
              <div>
                <div className="flex justify-between text-xs font-bold mb-1.5 uppercase tracking-wide">
                  <span className="text-slate-500">Live Workload</span>
                  <span className={emp.workload > 100 ? 'text-rose-400' : 'text-emerald-400'}>{Math.round(emp.workload)}%</span>
                </div>
                <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-1000 ${emp.workload > 100 ? 'bg-rose-500' : 'bg-blue-500'}`}
                    style={{ width: `${Math.min(100, (emp.workload / 150) * 100)}%` }}
                  ></div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-white/5 rounded-2xl border border-white/5">
                  <p className="text-[10px] text-slate-500 font-bold uppercase mb-1">Active Tasks</p>
                  <p className="text-lg font-bold text-slate-200">{emp.tasksCount}</p>
                </div>
                <div className="p-3 bg-white/5 rounded-2xl border border-white/5">
                  <p className="text-[10px] text-slate-500 font-bold uppercase mb-1">Performance</p>
                  <p className="text-lg font-bold text-slate-200">{emp.performance}%</p>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-white/5 flex gap-2">
              <button 
                onClick={(e) => { e.stopPropagation(); onSelectEmployee?.(emp.id); }}
                className="flex-1 py-2 text-xs font-bold bg-white/5 hover:bg-blue-600/20 hover:text-blue-400 rounded-xl transition-all border border-transparent hover:border-blue-500/20"
              >
                Deep View
              </button>
              {isAdmin && (
                <button 
                  onClick={(e) => e.stopPropagation()}
                  className="flex-1 py-2 text-xs font-bold bg-white/5 hover:bg-emerald-600/20 hover:text-emerald-400 rounded-xl transition-all border border-transparent hover:border-emerald-500/20"
                >
                  Balance
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && isAdmin && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-[100] flex items-center justify-center p-6 animate-in fade-in duration-300">
          <div className="glass w-full max-w-xl rounded-[48px] p-8 md:p-12 border border-white/20 shadow-2xl animate-in zoom-in-95 duration-300 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-blue-500 via-purple-500 to-emerald-500"></div>
            
            <div className="flex justify-between items-center mb-10">
              <div>
                <h2 className="text-3xl font-black text-white">Provision Digital Twin</h2>
                <p className="text-slate-400 text-sm mt-1">Deploy a new organizational node</p>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)} 
                className="p-3 hover:bg-white/10 rounded-full text-slate-400 hover:text-white transition-all"
              >
                <i className="fa-solid fa-xmark text-xl"></i>
              </button>
            </div>

            <form onSubmit={handleSaveEmployee} className="space-y-8">
              <div className="flex gap-8 items-start">
                <div className="flex flex-col items-center gap-4">
                  <div className="relative group">
                    <img 
                      src={formData.avatar || getAvatar(formData)} 
                      className="w-24 h-24 rounded-[32px] object-cover border-2 border-white/10 shadow-xl group-hover:scale-105 transition-transform" 
                      alt="preview" 
                    />
                    <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-xs text-white border-2 border-slate-900 shadow-lg cursor-pointer hover:bg-blue-500 transition-colors">
                      <i className="fa-solid fa-camera"></i>
                    </div>
                  </div>
                  <input 
                    type="text" 
                    placeholder="Custom Avatar URL" 
                    value={formData.avatar}
                    onChange={(e) => setFormData({...formData, avatar: e.target.value})}
                    className="w-32 px-2 py-1 bg-white/5 border border-white/10 rounded-lg text-[10px] focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div className="flex-1 space-y-6">
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-2 px-1">Full Identity Name</label>
                    <input 
                      type="text" 
                      required
                      placeholder="e.g. Katherine Johnson"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      className="w-full px-5 py-4 bg-white/5 border border-white/10 rounded-2xl focus:outline-none focus:border-blue-500 transition-all text-white"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-2 px-1">Organizational Role</label>
                    <input 
                      type="text" 
                      required
                      placeholder="e.g. Lead Software Architect"
                      value={formData.role}
                      onChange={(e) => setFormData({...formData, role: e.target.value})}
                      className="w-full px-5 py-4 bg-white/5 border border-white/10 rounded-2xl focus:outline-none focus:border-blue-500 transition-all text-white"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-2 px-1">Assigned Department</label>
                  <select 
                    value={formData.department}
                    onChange={(e) => setFormData({...formData, department: e.target.value as any})}
                    className="w-full px-5 py-4 bg-white/5 border border-white/10 rounded-2xl focus:outline-none focus:border-blue-500 transition-all text-white"
                  >
                    {['Engineering', 'Sales', 'HR', 'Product', 'Marketing'].map(d => (
                      <option key={d} value={d} className="bg-slate-900">{d}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-2 px-1">Initial Performance Target</label>
                  <div className="flex items-center gap-4">
                    <input 
                      type="range" 
                      min="0" max="100" 
                      value={formData.performance}
                      onChange={(e) => setFormData({...formData, performance: parseInt(e.target.value)})}
                      className="flex-1 h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                    />
                    <span className="text-lg font-bold text-blue-400 min-w-[3rem]">{formData.performance}%</span>
                  </div>
                </div>
              </div>

              <div className="pt-6">
                <button 
                  type="submit"
                  className="w-full py-5 bg-blue-600 hover:bg-blue-500 text-white rounded-3xl font-black text-lg transition-all shadow-2xl shadow-blue-900/40 active:scale-[0.98] uppercase tracking-widest"
                >
                  Deploy Node to Organization
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeeGrid;
