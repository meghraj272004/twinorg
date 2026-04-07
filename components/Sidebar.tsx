
import React from 'react';

interface SidebarProps {
  currentView: string;
  onViewChange: (view: 'dashboard' | 'employees' | 'tasks' | 'simulation' | 'admin' | 'structure') => void;
  onLogout: () => void;
  isAdmin: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, onViewChange, onLogout, isAdmin }) => {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: 'fa-chart-pie' },
    { id: 'structure', label: 'Org Pulse', icon: 'fa-diagram-project' },
    { id: 'employees', label: 'Digital Twins', icon: 'fa-users-viewfinder' },
    { id: 'tasks', label: 'Workstreams', icon: 'fa-list-check' },
    { id: 'simulation', label: 'Strategy Sim', icon: 'fa-flask-vial' },
  ];

  return (
    <aside className="w-64 border-r border-white/10 glass flex flex-col hidden md:flex">
      <div className="p-8">
        <div className="flex items-center gap-3 mb-10">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-xl">
            T
          </div>
          <span className="text-xl font-bold tracking-tight">TwinOrg</span>
        </div>

        <nav className="space-y-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id as any)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                currentView === item.id 
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/40' 
                : 'text-slate-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              <i className={`fa-solid ${item.icon} w-5`}></i>
              <span className="font-medium text-sm">{item.label}</span>
            </button>
          ))}
        </nav>
      </div>

      <div className="mt-auto p-8 border-t border-white/10 space-y-4">
        <nav className="space-y-2">
          {isAdmin && (
            <button
              onClick={() => onViewChange('admin')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                currentView === 'admin' 
                ? 'bg-slate-700 text-white' 
                : 'text-slate-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              <i className="fa-solid fa-cog w-5"></i>
              <span className="font-medium text-sm">Admin Settings</span>
            </button>
          )}
        </nav>
        <button 
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-4 py-3 text-slate-400 hover:text-red-400 transition-colors"
        >
          <i className="fa-solid fa-right-from-bracket w-5"></i>
          <span className="text-sm font-medium">Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
