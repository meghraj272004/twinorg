
import React, { useState, useMemo } from 'react';
import { Task, Employee } from '../types';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

interface TaskListProps {
  tasks: Task[];
  employees: Employee[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
  onAddTask: (task: Task) => void;
  userRole?: string;
}

type SortConfig = {
  key: 'priority' | 'dueDate';
  direction: 'asc' | 'desc';
} | null;

const TaskList: React.FC<TaskListProps> = ({ tasks, employees, setTasks, onAddTask, userRole }) => {
  const isAdmin = userRole === 'Admin';
  const [sortConfig, setSortConfig] = useState<SortConfig>({ key: 'priority', direction: 'desc' });
  const [animatingTaskId, setAnimatingTaskId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  
  // Form State
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    priority: 'Medium' as const,
    assigneeId: '',
    dueDate: new Date().toISOString().split('T')[0]
  });

  const priorityMap = { 'Critical': 4, 'High': 3, 'Medium': 2, 'Low': 1 };

  const sortedTasks = useMemo(() => {
    let sortable = [...tasks];
    if (sortConfig) {
      sortable.sort((a, b) => {
        if (sortConfig.key === 'priority') {
          const valA = priorityMap[a.priority];
          const valB = priorityMap[b.priority];
          return sortConfig.direction === 'asc' ? valA - valB : valB - valA;
        } else if (sortConfig.key === 'dueDate') {
          const valA = new Date(a.dueDate).getTime();
          const valB = new Date(b.dueDate).getTime();
          return sortConfig.direction === 'asc' ? valA - valB : valB - valA;
        }
        return 0;
      });
    }
    return sortable;
  }, [tasks, sortConfig]);

  const requestSort = (key: 'priority' | 'dueDate') => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const toggleStatus = (id: string) => {
    if (!isAdmin) return;
    setTasks(prev => prev.map(t => {
      if (t.id === id) {
        const nextStatus = t.status === 'Completed' ? 'Pending' : 'Completed';
        if (nextStatus === 'Completed') {
          setAnimatingTaskId(id);
          setTimeout(() => setAnimatingTaskId(null), 1000);
        }
        return { ...t, status: nextStatus };
      }
      return t;
    }));
  };

  const downloadPDF = () => {
    setIsExporting(true);
    const doc = new jsPDF();
    const timestamp = new Date().toLocaleString();

    doc.setFontSize(22);
    doc.setTextColor(40, 44, 52);
    doc.text('TwinOrg Organizational Workstreams', 14, 20);
    
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Generated on: ${timestamp}`, 14, 28);
    doc.text(`Total Tasks: ${tasks.length} | Admins: 1`, 14, 33);

    const completed = tasks.filter(t => t.status === 'Completed').length;
    const pending = tasks.length - completed;
    const critical = tasks.filter(t => t.priority === 'Critical').length;

    doc.setFontSize(12);
    doc.setTextColor(0);
    doc.text('Executive Summary', 14, 45);
    doc.setFontSize(10);
    doc.text(`- Completed: ${completed}`, 14, 52);
    doc.text(`- Pending/In Progress: ${pending}`, 14, 57);
    doc.text(`- Critical Priority Issues: ${critical}`, 14, 62);

    const tableData = sortedTasks.map(t => [
      t.title,
      t.priority,
      t.status,
      employees.find(e => e.id === t.assigneeId)?.name || 'Unassigned',
      t.dueDate
    ]);

    autoTable(doc, {
      startY: 70,
      head: [['Workstream Title', 'Priority', 'Status', 'Assigned Twin', 'Due Date']],
      body: tableData,
      headStyles: { fillStyle: 'f', fillColor: [59, 130, 246] },
      alternateRowStyles: { fillColor: [245, 247, 250] },
      styles: { fontSize: 9 },
    });

    doc.save(`TwinOrg_Workstreams_${new Date().toISOString().split('T')[0]}.pdf`);
    setIsExporting(false);
  };

  const handleSaveTask = () => {
    if (!newTask.title || !newTask.assigneeId || !isAdmin) return;
    const task: Task = {
      id: Date.now().toString(),
      title: newTask.title,
      description: newTask.description,
      priority: newTask.priority,
      status: 'Pending',
      assigneeId: newTask.assigneeId,
      dueDate: newTask.dueDate
    };
    onAddTask(task);
    setIsModalOpen(false);
    setNewTask({ title: '', description: '', priority: 'Medium', assigneeId: '', dueDate: new Date().toISOString().split('T')[0] });
  };

  const topSuggestions = useMemo(() => {
    return [...employees]
      .sort((a, b) => a.workload - b.workload)
      .slice(0, 3);
  }, [employees]);

  const getPriorityColor = (p: string) => {
    switch(p) {
      case 'Critical': return 'bg-rose-500/10 text-rose-500 border-rose-500/20';
      case 'High': return 'bg-orange-500/10 text-orange-500 border-orange-500/20';
      case 'Medium': return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
      default: return 'bg-slate-500/10 text-slate-500 border-slate-500/20';
    }
  };

  const getStatusColor = (s: string) => {
    switch(s) {
      case 'Completed': return 'text-emerald-400';
      case 'In Progress': return 'text-blue-400';
      default: return 'text-slate-400';
    }
  };

  return (
    <div className="relative">
      <div className="glass rounded-3xl overflow-hidden animate-in fade-in zoom-in-95 duration-500 border border-white/5">
        <div className="p-6 border-b border-white/10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-800/20">
          <div>
            <h3 className="text-lg font-bold">Organizational Workstreams</h3>
            <p className="text-xs text-slate-500 mt-1">Manage and redistribute tasks across twins</p>
          </div>
          <div className="flex flex-wrap gap-3 w-full md:w-auto">
            <input 
              type="text" 
              placeholder="Search tasks..." 
              className="px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-sm focus:outline-none focus:border-blue-500 transition-all flex-1 md:w-64"
            />
            {isAdmin && (
              <>
                <button 
                  onClick={downloadPDF}
                  disabled={isExporting}
                  className="px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-xl text-sm font-bold flex items-center gap-2 transition-all shadow-lg active:scale-95 disabled:opacity-50"
                >
                  {isExporting ? <i className="fa-solid fa-spinner animate-spin"></i> : <i className="fa-solid fa-file-pdf"></i>}
                  {isExporting ? 'Generating...' : 'Export PDF'}
                </button>
                <button 
                  onClick={() => setIsModalOpen(true)}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-xl text-sm font-bold flex items-center gap-2 transition-all shadow-lg shadow-blue-900/40 active:scale-95"
                >
                  <i className="fa-solid fa-plus"></i> New Task
                </button>
              </>
            )}
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-white/5 text-slate-400 text-[10px] font-bold uppercase tracking-widest border-b border-white/5">
                <th className="px-6 py-4">Task Details</th>
                <th 
                  className="px-6 py-4 cursor-pointer hover:text-white transition-colors"
                  onClick={() => requestSort('priority')}
                >
                  Priority {sortConfig?.key === 'priority' ? (sortConfig.direction === 'asc' ? '▲' : '▼') : ''}
                </th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Assignee</th>
                <th 
                  className="px-6 py-4 cursor-pointer hover:text-white transition-colors"
                  onClick={() => requestSort('dueDate')}
                >
                  Due Date {sortConfig?.key === 'dueDate' ? (sortConfig.direction === 'asc' ? '▲' : '▼') : ''}
                </th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {sortedTasks.map(task => {
                const assignee = employees.find(e => e.id === task.assigneeId);
                const isAnimating = animatingTaskId === task.id;
                
                return (
                  <tr 
                    key={task.id} 
                    className={`hover:bg-white/[0.02] transition-all group duration-300 ${isAnimating ? 'bg-emerald-500/10' : ''}`}
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <button 
                          onClick={() => toggleStatus(task.id)}
                          disabled={!isAdmin}
                          className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all ${
                            task.status === 'Completed' 
                            ? 'bg-emerald-500 border-emerald-500 text-slate-900' 
                            : 'border-white/20'
                          } ${isAdmin ? 'hover:border-emerald-500' : 'cursor-default opacity-50'}`}
                        >
                          {task.status === 'Completed' && <i className="fa-solid fa-check text-[10px]"></i>}
                        </button>
                        <div>
                          <p className={`font-semibold transition-all ${task.status === 'Completed' ? 'text-slate-500 line-through' : 'text-slate-200 group-hover:text-blue-400'}`}>
                            {task.title}
                          </p>
                          <p className="text-[10px] text-slate-600 font-mono tracking-tighter uppercase">TWIN-STREAM-0{task.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-0.5 rounded text-[9px] font-bold border ${getPriorityColor(task.priority)}`}>
                        {task.priority}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className={`w-1.5 h-1.5 rounded-full ${getStatusColor(task.status).replace('text', 'bg')}`}></div>
                        <span className={`text-[11px] font-bold ${getStatusColor(task.status)}`}>{task.status}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <img src={assignee?.avatar || `https://ui-avatars.com/api/?name=${task.assigneeId}&background=random`} className="w-6 h-6 rounded-full border border-white/10" alt="" />
                        <span className="text-xs text-slate-400 font-medium">{assignee?.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-400 font-mono">
                      {task.dueDate}
                    </td>
                    <td className="px-6 py-4 text-right">
                      {isAdmin && (
                        <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                           <button className="w-8 h-8 rounded-lg glass-hover text-slate-500 hover:text-blue-400 transition-all flex items-center justify-center">
                             <i className="fa-solid fa-pen-to-square text-xs"></i>
                           </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && isAdmin && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-[100] flex items-center justify-center p-6 animate-in fade-in duration-200">
          <div className="glass w-full max-w-2xl rounded-[48px] p-8 md:p-12 border border-white/20 shadow-2xl animate-in zoom-in-95 duration-200 overflow-hidden relative bg-slate-900/90">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-emerald-500"></div>
            
            <div className="flex justify-between items-center mb-8">
              <div>
                <h2 className="text-3xl font-black">Launch Workstream</h2>
                <p className="text-slate-400 text-sm mt-1">Assign operational objectives to neural twins</p>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="p-3 hover:bg-white/10 rounded-full text-slate-400 hover:text-white transition-all">
                <i className="fa-solid fa-xmark text-xl"></i>
              </button>
            </div>

            <div className="space-y-6">
              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-2 px-1">Objective Title</label>
                <input 
                  type="text" 
                  autoFocus
                  value={newTask.title}
                  onChange={(e) => setNewTask({...newTask, title: e.target.value})}
                  placeholder="E.g., Q1 Performance Review Infrastructure"
                  className="w-full px-6 py-4 bg-white/5 border border-white/10 rounded-2xl focus:outline-none focus:border-blue-500 transition-all text-white text-lg font-bold placeholder:text-slate-600"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-2 px-1">Deep Context / Description</label>
                <textarea 
                  rows={3}
                  value={newTask.description}
                  onChange={(e) => setNewTask({...newTask, description: e.target.value})}
                  placeholder="Detail the expected outcomes and neural benchmarks..."
                  className="w-full px-6 py-4 bg-white/5 border border-white/10 rounded-2xl focus:outline-none focus:border-blue-500 transition-all text-white text-sm resize-none placeholder:text-slate-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-2 px-1">Priority Index</label>
                  <select 
                    value={newTask.priority}
                    onChange={(e) => setNewTask({...newTask, priority: e.target.value as any})}
                    className={`w-full px-6 py-4 bg-white/5 border border-white/10 rounded-2xl focus:outline-none transition-all font-bold ${
                      newTask.priority === 'Critical' ? 'text-rose-400 border-rose-500/30' : 'text-white'
                    }`}
                  >
                    <option value="Low" className="bg-slate-900">Low Priority</option>
                    <option value="Medium" className="bg-slate-900">Medium Priority</option>
                    <option value="High" className="bg-slate-900">High Priority</option>
                    <option value="Critical" className="bg-slate-900">Critical Priority</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-2 px-1">Delivery Deadline</label>
                  <input 
                    type="date" 
                    value={newTask.dueDate}
                    onChange={(e) => setNewTask({...newTask, dueDate: e.target.value})}
                    className="w-full px-6 py-4 bg-white/5 border border-white/10 rounded-2xl focus:outline-none focus:border-blue-500 transition-all text-white text-sm"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-2 px-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Available Neural Twin</label>
                  <span className="text-[10px] text-emerald-400 font-black uppercase tracking-widest flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                    AI Optimized Capacity
                  </span>
                </div>
                
                <div className="flex flex-wrap gap-2 mb-4">
                  {topSuggestions.map(emp => (
                    <button
                      key={emp.id}
                      onClick={() => setNewTask(prev => ({ ...prev, assigneeId: emp.id }))}
                      className={`flex items-center gap-3 px-4 py-2 rounded-2xl border text-[11px] font-bold transition-all ${
                        newTask.assigneeId === emp.id 
                        ? 'bg-blue-600/20 border-blue-500 text-blue-400' 
                        : 'bg-white/5 border-white/10 text-slate-400 hover:border-white/30 hover:bg-white/10'
                      }`}
                    >
                      <img src={emp.avatar} className="w-5 h-5 rounded-full" alt="" />
                      <span>{emp.name.split(' ')[0]}</span>
                      <span className={`px-2 py-0.5 rounded-md ${emp.workload > 100 ? 'bg-rose-500/10 text-rose-500' : 'bg-emerald-500/10 text-emerald-400'}`}>
                        {Math.round(emp.workload)}%
                      </span>
                    </button>
                  ))}
                </div>

                <select 
                  value={newTask.assigneeId}
                  onChange={(e) => setNewTask({...newTask, assigneeId: e.target.value})}
                  className="w-full px-6 py-4 bg-white/5 border border-white/10 rounded-2xl focus:outline-none focus:border-blue-500 transition-all text-white text-sm"
                >
                  <option value="" className="bg-slate-900">Select an unassigned twin...</option>
                  {employees.map(emp => (
                    <option key={emp.id} value={emp.id} className="bg-slate-900">
                      {emp.name} — {emp.department} [Current Load: {Math.round(emp.workload)}%]
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-6">
                <button 
                  onClick={handleSaveTask}
                  className="w-full py-6 bg-blue-600 hover:bg-blue-500 text-white rounded-[32px] font-black text-xl transition-all shadow-2xl shadow-blue-900/60 active:scale-[0.98] uppercase tracking-widest"
                >
                  Deploy Workstream
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TaskList;
