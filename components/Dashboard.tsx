
import React from 'react';
import { Employee, Task } from '../types';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, AreaChart, Area 
} from 'recharts';

interface DashboardProps {
  employees: Employee[];
  tasks: Task[];
}

const Dashboard: React.FC<DashboardProps> = ({ employees, tasks }) => {
  const avgWorkload = Math.round(employees.reduce((acc, curr) => acc + curr.workload, 0) / employees.length);
  const criticalTasks = tasks.filter(t => t.priority === 'Critical').length;
  const overloadedCount = employees.filter(e => e.workload > 100).length;
  const completedTasks = tasks.filter(t => t.status === 'Completed').length;

  const deptData = ['Engineering', 'Sales', 'HR', 'Product', 'Marketing'].map(dept => ({
    name: dept,
    workload: Math.round(employees.filter(e => e.department === dept).reduce((acc, curr) => acc + curr.workload, 0) / Math.max(1, employees.filter(e => e.department === dept).length))
  }));

  const pieData = [
    { name: 'Overloaded', value: overloadedCount, color: '#ef4444' },
    { name: 'Optimal', value: employees.length - overloadedCount, color: '#10b981' },
  ];

  const trendData = [
    { name: 'Mon', load: 85 }, { name: 'Tue', load: 92 }, { name: 'Wed', load: 105 },
    { name: 'Thu', load: 98 }, { name: 'Fri', load: 88 }, { name: 'Sat', load: 60 }, { name: 'Sun', load: 55 }
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KPICard title="Avg Workload" value={`${avgWorkload}%`} icon="fa-gauge-high" color="text-blue-400" trend="+2%" />
        <KPICard title="Overloaded" value={overloadedCount} icon="fa-triangle-exclamation" color="text-rose-400" trend="Critical" />
        <KPICard title="Active Tasks" value={tasks.length - completedTasks} icon="fa-list-check" color="text-emerald-400" trend="On Track" />
        <KPICard title="Performance" value="94.2%" icon="fa-bolt" color="text-amber-400" trend="+0.5%" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="glass rounded-3xl p-6 h-[400px]">
          <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
            <i className="fa-solid fa-chart-simple text-blue-500"></i>
            Dept Workload Distribution
          </h3>
          <ResponsiveContainer width="100%" height="80%">
            <BarChart data={deptData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
              <YAxis stroke="#94a3b8" fontSize={12} />
              <Tooltip 
                contentStyle={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                cursor={{ fill: 'rgba(255,255,255,0.05)' }}
              />
              <Bar dataKey="workload" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="glass rounded-3xl p-6 h-[400px]">
          <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
            <i className="fa-solid fa-wave-square text-emerald-500"></i>
            Weekly Load Trends
          </h3>
          <ResponsiveContainer width="100%" height="80%">
            <AreaChart data={trendData}>
              <defs>
                <linearGradient id="colorLoad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
              <YAxis stroke="#94a3b8" fontSize={12} />
              <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }} />
              <Area type="monotone" dataKey="load" stroke="#10b981" fillOpacity={1} fill="url(#colorLoad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 glass rounded-3xl p-6">
          <h3 className="text-lg font-semibold mb-6">Top Overloaded Twins</h3>
          <div className="space-y-4">
            {employees.filter(e => e.workload > 100).map(emp => (
              <div key={emp.id} className="flex items-center justify-between p-4 rounded-2xl glass-hover bg-white/5 transition-all">
                <div className="flex items-center gap-4">
                  <img src={emp.avatar} className="w-10 h-10 rounded-full border border-rose-500/50" alt="" />
                  <div>
                    <p className="font-medium text-slate-100">{emp.name}</p>
                    <p className="text-xs text-slate-400">{emp.role}</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-32 h-2 bg-slate-700 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-rose-500" 
                        style={{ width: `${Math.min(100, (emp.workload / 150) * 100)}%` }}
                      ></div>
                    </div>
                    <span className="text-sm font-bold text-rose-400">{Math.round(emp.workload)}%</span>
                  </div>
                  <p className="text-[10px] text-rose-400/70 font-bold uppercase tracking-widest">CRITICAL RISK</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="glass rounded-3xl p-6 flex flex-col items-center justify-center text-center">
          <h3 className="text-lg font-semibold mb-6">Capacity Health</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={pieData}
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-4 flex gap-6">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-rose-500"></div>
              <span className="text-sm text-slate-400">Overloaded</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
              <span className="text-sm text-slate-400">Optimal</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const KPICard = ({ title, value, icon, color, trend }: any) => (
  <div className="glass rounded-3xl p-6 glass-hover transition-all">
    <div className="flex justify-between items-start mb-4">
      <div className={`w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center text-xl ${color}`}>
        <i className={`fa-solid ${icon}`}></i>
      </div>
      <span className={`text-[10px] font-bold px-2 py-1 rounded-lg bg-white/5 ${trend.includes('+') ? 'text-emerald-400' : 'text-rose-400'}`}>
        {trend}
      </span>
    </div>
    <p className="text-slate-400 text-sm font-medium">{title}</p>
    <h4 className="text-2xl font-bold text-white mt-1">{value}</h4>
  </div>
);

export default Dashboard;
