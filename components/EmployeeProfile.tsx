
import React from 'react';
import { Employee, Task } from '../types';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';

interface EmployeeProfileProps {
  employee: Employee;
  tasks: Task[];
}

const EmployeeProfile: React.FC<EmployeeProfileProps> = ({ employee, tasks }) => {
  const performanceHistory = [
    { name: 'Jan', val: 78 },
    { name: 'Feb', val: 82 },
    { name: 'Mar', val: 85 },
    { name: 'Apr', val: 89 },
    { name: 'May', val: employee.performance },
  ];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="glass rounded-[40px] p-8 flex flex-col md:flex-row gap-8 items-start relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/10 blur-[80px] rounded-full -mr-20 -mt-20"></div>
        
        <div className="relative">
          <img 
            src={employee.avatar} 
            className="w-48 h-48 rounded-[48px] object-cover border-4 border-white/10 shadow-2xl" 
            alt={employee.name} 
          />
          <div className={`absolute bottom-4 right-4 w-8 h-8 rounded-full border-4 border-slate-900 ${employee.workload > 100 ? 'bg-rose-500' : 'bg-emerald-500'}`}></div>
        </div>

        <div className="flex-1 space-y-4">
          <div>
            <h2 className="text-4xl font-bold">{employee.name}</h2>
            <p className="text-blue-400 font-semibold uppercase tracking-widest mt-1">{employee.role} • {employee.department}</p>
          </div>

          <p className="text-slate-400 max-w-2xl text-sm leading-relaxed">
            Specialized in high-impact organizational workflows. Current digital twin status indicates high reliability with 
            {employee.workload > 100 ? ' emerging burnout risks' : ' optimal throughput levels'}. 
            {employee.name} consistently performs in the top {100 - employee.performance}% of their department.
          </p>

          <div className="flex flex-wrap gap-4 pt-4">
            <StatBadge label="Burnout Risk" value={employee.workload > 100 ? 'High' : 'Low'} color={employee.workload > 100 ? 'text-rose-400' : 'text-emerald-400'} />
            <StatBadge label="Throughput" value="Normal" color="text-blue-400" />
            <StatBadge label="Loyalty Index" value="98%" color="text-amber-400" />
            <StatBadge label="Skill Set" value="Advanced" color="text-purple-400" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="glass rounded-3xl p-6 h-[400px]">
          <h3 className="text-lg font-bold mb-6">Performance Trajectory</h3>
          <ResponsiveContainer width="100%" height="80%">
            <AreaChart data={performanceHistory}>
              <defs>
                <linearGradient id="colorVal" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="name" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" domain={[0, 100]} />
              <Tooltip contentStyle={{ background: '#1e293b', border: 'none', borderRadius: '12px' }} />
              <Area type="monotone" dataKey="val" stroke="#3b82f6" fillOpacity={1} fill="url(#colorVal)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="glass rounded-3xl p-6">
          <h3 className="text-lg font-bold mb-6">Active Workstreams ({tasks.length})</h3>
          <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
            {tasks.map(task => (
              <div key={task.id} className="p-4 rounded-2xl bg-white/5 border border-white/5 flex justify-between items-center group hover:border-white/10 transition-all">
                <div>
                  <p className="font-bold text-sm text-slate-200">{task.title}</p>
                  <p className="text-[10px] text-slate-500 uppercase font-mono mt-1">Due: {task.dueDate}</p>
                </div>
                <span className={`px-2 py-0.5 rounded text-[9px] font-bold border ${
                  task.priority === 'Critical' ? 'bg-rose-500/10 text-rose-500 border-rose-500/20' : 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                }`}>
                  {task.priority}
                </span>
              </div>
            ))}
            {tasks.length === 0 && (
              <div className="flex flex-col items-center justify-center h-40 text-slate-600">
                <i className="fa-solid fa-folder-open text-3xl mb-2"></i>
                <p className="text-sm font-medium">No active tasks assigned</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const StatBadge = ({ label, value, color }: any) => (
  <div className="px-4 py-2 rounded-2xl bg-white/5 border border-white/10">
    <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">{label}</p>
    <p className={`text-sm font-bold mt-0.5 ${color}`}>{value}</p>
  </div>
);

export default EmployeeProfile;
