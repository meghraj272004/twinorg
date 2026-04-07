
import React, { useState, useEffect } from 'react';
import { Employee, Task, User } from './types';
import Dashboard from './components/Dashboard';
import Login from './components/Login';
import Sidebar from './components/Sidebar';
import EmployeeGrid from './components/EmployeeGrid';
import TaskList from './components/TaskList';
import AIChat from './components/AIChat';
import SimulationTool from './components/SimulationTool';
import EmployeeProfile from './components/EmployeeProfile';
import AdminPanel from './components/AdminPanel';
import OrgPulse from './components/OrgPulse';
import InteractiveBackground from './components/InteractiveBackground';

import { 
  getEmployees, saveEmployee, 
  getTasks, saveTask, 
  logOut as firebaseLogOut, 
  seedMockData,
  saveActivityLog
} from './services/dbService';

const INITIAL_EMPLOYEES: Employee[] = [
  { id: '1', name: 'John Doe', role: 'Lead Engineer', department: 'Engineering', workload: 112, tasksCount: 14, performance: 92, avatar: 'https://picsum.photos/seed/1/200' },
  { id: '2', name: 'Sarah Miller', role: 'Sales Lead', department: 'Sales', workload: 98, tasksCount: 8, performance: 88, avatar: 'https://picsum.photos/seed/2/200' },
  { id: '3', name: 'Mike Ross', role: 'Senior Dev', department: 'Engineering', workload: 75, tasksCount: 10, performance: 95, avatar: 'https://picsum.photos/seed/3/200' },
  { id: '4', name: 'Rachel Zane', role: 'HR Manager', department: 'HR', workload: 65, tasksCount: 4, performance: 99, avatar: 'https://picsum.photos/seed/4/200' },
  { id: '5', name: 'Louis Litt', role: 'Product Owner', department: 'Product', workload: 125, tasksCount: 18, performance: 84, avatar: 'https://picsum.photos/seed/5/200' },
  { id: '6', name: 'Donna Paulsen', role: 'Marketing Exec', department: 'Marketing', workload: 88, tasksCount: 7, performance: 100, avatar: 'https://picsum.photos/seed/6/200' },
  { id: '7', name: 'Harvey Specter', role: 'Director', department: 'Engineering', workload: 105, tasksCount: 12, performance: 97, avatar: 'https://picsum.photos/seed/7/200' },
  { id: '8', name: 'Jessica Pearson', role: 'COO', department: 'HR', workload: 110, tasksCount: 6, performance: 96, avatar: 'https://picsum.photos/seed/8/200' },
  { id: '9', name: 'Katrina Bennett', role: 'DevOps', department: 'Engineering', workload: 92, tasksCount: 9, performance: 91, avatar: 'https://picsum.photos/seed/9/200' },
  { id: '10', name: 'Alex Williams', role: 'Sales Rep', department: 'Sales', workload: 118, tasksCount: 15, performance: 79, avatar: 'https://picsum.photos/seed/10/200' },
];

const INITIAL_TASKS: Task[] = Array.from({ length: 25 }, (_, i) => ({
  id: `${i + 1}`,
  title: `Critical Task #${100 + i}`,
  priority: i % 4 === 0 ? 'Critical' : i % 3 === 0 ? 'High' : 'Medium',
  status: i % 5 === 0 ? 'Completed' : i % 2 === 0 ? 'In Progress' : 'Pending',
  assigneeId: `${(i % 10) + 1}`,
  dueDate: `2024-12-${String(Math.floor(Math.random() * 28) + 1).padStart(2, '0')}`
}));

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [view, setView] = useState<'dashboard' | 'employees' | 'tasks' | 'simulation' | 'admin' | 'profile' | 'structure'>('dashboard');
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string | null>(null);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showInstallBanner, setShowInstallBanner] = useState(false);

  const isAdmin = user?.role === 'Admin';

  useEffect(() => {
    // Seed and Load initial data
    const initData = async () => {
        await seedMockData(INITIAL_EMPLOYEES, INITIAL_TASKS);
        const [empData, taskData] = await Promise.all([getEmployees(), getTasks()]);
        setEmployees(empData);
        setTasks(taskData);
        setIsLoading(false);
    };
    initData();

    const params = new URLSearchParams(window.location.search);
    const deepView = params.get('view');
    const deepId = params.get('id');

    if (deepView) {
      setView(deepView as any);
      if (deepId) setSelectedEmployeeId(deepId);
    }

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setTimeout(() => {
        if (window.innerWidth < 768) setShowInstallBanner(true);
      }, 5000);
    });

    if (!user) return;
    const interval = setInterval(() => {
      setEmployees(prev => {
          const updated = prev.map(emp => ({
            ...emp,
            workload: Math.min(150, Math.max(40, emp.workload + (Math.random() * 6 - 3)))
          }));
          // Sync with DB periodically (selective for demo)
          return updated;
      });
    }, 15000);
    return () => clearInterval(interval);
  }, [user]);

  const handleInstallApp = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') console.log('PWA Accepted');
    setDeferredPrompt(null);
    setShowInstallBanner(false);
  };

  const handleLogin = async (u: User) => {
    setUser(u);
    await saveActivityLog({
      id: Date.now().toString(),
      userId: u.email, // using email as id for now
      userName: u.name,
      userRole: u.role,
      event: 'LOGIN',
      description: `${u.name} logged into the system.`,
      timestamp: new Date().toISOString()
    });
  };

  const handleLogout = async () => {
    if (user) {
      await saveActivityLog({
        id: Date.now().toString(),
        userId: user.email,
        userName: user.name,
        userRole: user.role,
        event: 'LOGOUT',
        description: `${user.name} logged out.`,
        timestamp: new Date().toISOString()
      });
    }
    await firebaseLogOut();
    setUser(null);
    setView('dashboard');
  };

  const handleViewProfile = (id: string) => {
    setSelectedEmployeeId(id);
    setView('profile');
  };

  const handleAddTask = async (task: Task) => {
    if (!isAdmin || !user) return;
    const newTasks = [task, ...tasks];
    setTasks(newTasks);
    await saveTask(task);
    
    setEmployees(prev => {
        const updated = prev.map(emp => 
            emp.id === task.assigneeId ? { ...emp, tasksCount: emp.tasksCount + 1, workload: Math.min(150, emp.workload + 10) } : emp
        );
        const updatedEmp = updated.find(e => e.id === task.assigneeId);
        if (updatedEmp) saveEmployee(updatedEmp);
        return updated;
    });

    await saveActivityLog({
      id: Date.now().toString(),
      userId: user.email,
      userName: user.name,
      userRole: user.role,
      event: 'TASK_CREATED',
      description: `Task "${task.title}" created and assigned to employee ID: ${task.assigneeId}`,
      timestamp: new Date().toISOString()
    });
  };

  const handleAddEmployee = async (newEmp: Employee) => {
    if (!isAdmin || !user) return;
    setEmployees(prev => [...prev, newEmp]);
    await saveEmployee(newEmp);

    await saveActivityLog({
      id: Date.now().toString(),
      userId: user.email,
      userName: user.name,
      userRole: user.role,
      event: 'EMPLOYEE_ADDED',
      description: `Added new employee: ${newEmp.name} (${newEmp.role})`,
      timestamp: new Date().toISOString()
    });
  };

  if (isLoading) {
      return (
          <div className="min-h-screen bg-slate-950 flex items-center justify-center">
              <InteractiveBackground />
              <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
      );
  }

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="flex min-h-screen bg-slate-950 overflow-hidden text-slate-100">
      <InteractiveBackground />
      <Sidebar 
        currentView={view} 
        onViewChange={(v) => { 
          if (v === 'admin' && !isAdmin) return;
          setView(v as any); 
          setSelectedEmployeeId(null); 
        }} 
        onLogout={handleLogout}
        isAdmin={isAdmin}
      />
      
      <main className="flex-1 flex flex-col h-screen overflow-hidden relative border-l border-white/5">
        <header className="h-16 flex items-center justify-between px-8 border-b border-white/10 glass z-10">
          <div className="flex items-center gap-4">
             {view === 'profile' && (
               <button onClick={() => setView('employees')} className="p-2 hover:bg-white/10 rounded-full transition-all">
                 <i className="fa-solid fa-arrow-left"></i>
               </button>
             )}
             <h1 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent capitalize">
               {view === 'structure' ? 'Org Pulse' : view === 'profile' ? 'Twin Profile' : view === 'admin' ? 'Admin Control' : `${view} Center`}
               {!isAdmin && <span className="ml-3 text-[10px] bg-white/10 px-2 py-1 rounded border border-white/10 uppercase tracking-widest align-middle text-slate-400">Read Only</span>}
             </h1>
          </div>
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsChatOpen(!isChatOpen)}
              className="px-4 py-2 rounded-full glass-hover flex items-center gap-2 transition-all"
            >
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
              <span className="text-sm">AI Assistant</span>
            </button>
            <div className="flex items-center gap-3 border-l border-white/10 pl-4">
              <div className="text-right hidden md:block">
                <p className="text-sm font-medium">{user.name}</p>
                <p className="text-xs text-slate-400">{user.title}</p>
              </div>
              <button 
                onClick={() => isAdmin && setView('admin')} 
                className={`p-1 transition-transform ${isAdmin ? 'hover:scale-110' : 'cursor-default opacity-80'}`}
              >
                <img src={`https://ui-avatars.com/api/?name=${user.name}&background=3b82f6&color=fff`} className="w-8 h-8 rounded-full border border-white/20" alt="avatar" />
              </button>
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-hidden relative">
          {view === 'dashboard' && <div className="p-8 h-full overflow-y-auto custom-scrollbar"><Dashboard employees={employees} tasks={tasks} /></div>}
          {view === 'employees' && <div className="p-8 h-full overflow-y-auto custom-scrollbar"><EmployeeGrid employees={employees} setEmployees={setEmployees} onSelectEmployee={handleViewProfile} onAddEmployee={handleAddEmployee} userRole={user.role} /></div>}
          {view === 'tasks' && <div className="p-8 h-full overflow-y-auto custom-scrollbar"><TaskList tasks={tasks} employees={employees} setTasks={setTasks} onAddTask={handleAddTask} userRole={user.role} /></div>}
          {view === 'simulation' && <div className="p-8 h-full overflow-y-auto custom-scrollbar"><SimulationTool employees={employees} userRole={user.role} /></div>}
          {view === 'structure' && <OrgPulse employees={employees} tasks={tasks} isAdmin={isAdmin} />}
          {view === 'profile' && selectedEmployeeId && (
            <div className="p-8 h-full overflow-y-auto custom-scrollbar">
              <EmployeeProfile 
                employee={employees.find(e => e.id === selectedEmployeeId)!} 
                tasks={tasks.filter(t => t.assigneeId === selectedEmployeeId)} 
              />
            </div>
          )}
          {view === 'admin' && isAdmin && <div className="p-8 h-full overflow-y-auto custom-scrollbar"><AdminPanel currentUser={user} /></div>}
        </div>

        {isChatOpen && (
          <AIChat 
            employees={employees} 
            tasks={tasks} 
            onClose={() => setIsChatOpen(false)} 
          />
        )}

        {showInstallBanner && (
          <div className="fixed bottom-6 left-6 right-6 z-[200] md:hidden animate-in slide-in-from-bottom-10 duration-500">
            <div className="glass rounded-[32px] p-6 border border-white/20 shadow-2xl bg-slate-900 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white text-xl font-bold shadow-lg shadow-blue-900/40">
                  T
                </div>
                <div>
                  <h4 className="font-bold text-sm">Install TwinOrg</h4>
                  <p className="text-[10px] text-slate-400">Add to home screen</p>
                </div>
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={() => setShowInstallBanner(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-400 hover:text-white transition-colors"
                >
                  Dismiss
                </button>
                <button 
                  onClick={handleInstallApp}
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-500 rounded-xl text-xs font-bold transition-all active:scale-95 shadow-lg shadow-blue-900/20"
                >
                  Install
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
