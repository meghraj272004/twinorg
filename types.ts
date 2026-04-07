
// ─── Core Auth Entities ──────────────────────────────────
export interface Employee {
  id: string;
  name: string;
  role: string;
  department: 'Engineering' | 'Sales' | 'HR' | 'Product' | 'Marketing';
  workload: number;       // 0-150
  tasksCount: number;
  performance: number;   // 0-100
  avatar: string;
  email?: string;
  phone?: string;
  location?: string;
  joinedAt?: string;
  skills?: string[];
  managerId?: string;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  status: 'Pending' | 'In Progress' | 'Completed';
  assigneeId: string;
  dueDate: string;
  createdAt?: string;
  completedAt?: string;
  tags?: string[];
  estimatedHours?: number;
}

export interface User {
  email: string;
  name: string;
  role: 'Admin' | 'Employee';
  title: string;
  department?: string;
  phone?: string;
  avatarUrl?: string;
  lastLogin?: string;
  uid?: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

// ─── Digital Twin ────────────────────────────────────────
export interface DigitalTwin {
  id: string;                    // matches employee id
  employeeId: string;
  snapshot: {
    timestamp: string;
    workload: number;
    performance: number;
    tasksCount: number;
    burnoutRisk: number;         // 0-100 computed
    predictedWorkload7d: number; // predicted workload in 7 days
    predictedPerformance7d: number;
    efficiencyScore: number;     // 0-100
  }[];
  currentState: {
    burnoutRisk: number;
    predictedWorkload7d: number;
    predictedPerformance7d: number;
    efficiencyScore: number;
    lastUpdated: string;
  };
  aiInsights: string[];         // last AI recommendations for this twin
  updatedAt: string;
}

// ─── User Activity Log ───────────────────────────────────
export type ActivityEventType =
  | 'LOGIN' | 'LOGOUT'
  | 'TASK_CREATED' | 'TASK_UPDATED' | 'TASK_COMPLETED'
  | 'EMPLOYEE_ADDED' | 'EMPLOYEE_UPDATED' | 'EMPLOYEE_DELETED'
  | 'SIMULATION_RUN' | 'STRATEGY_SAVED'
  | 'INVITE_SENT' | 'INVITE_ACCEPTED'
  | 'AI_QUERY' | 'REPORT_EXPORTED'
  | 'SETTINGS_CHANGED';

export interface ActivityLog {
  id: string;
  userId: string;
  userName: string;
  userRole: 'Admin' | 'Employee';
  event: ActivityEventType;
  description: string;
  metadata?: Record<string, any>;
  timestamp: string;
}

// ─── Workflow ────────────────────────────────────────────
export interface WorkflowStep {
  id: string;
  title: string;
  description?: string;
  assigneeId: string;
  status: 'Not Started' | 'In Progress' | 'Blocked' | 'Done';
  order: number;
  dueDate?: string;
}

export interface Workflow {
  id: string;
  name: string;
  description?: string;
  department: string;
  ownerId: string;
  steps: WorkflowStep[];
  status: 'Active' | 'Paused' | 'Completed' | 'Draft';
  createdAt: string;
  updatedAt: string;
  tags?: string[];
}

// ─── Strategy ────────────────────────────────────────────
export interface Strategy {
  id: string;
  title: string;
  simulationType: 'hiring' | 'reduction' | 'reassign' | 'balance';
  params: Record<string, any>;
  aiAnalysis: string;
  metrics: {
    label: string;
    value: string;
    positive: boolean;
  }[];
  riskScore: number;
  status: 'Draft' | 'Under Review' | 'Approved' | 'Deployed' | 'Rejected';
  createdBy: string;
  createdAt: string;
  deployedAt?: string;
  notes?: string;
}

// ─── Admin Profile ───────────────────────────────────────
export interface AdminProfile {
  uid: string;
  email: string;
  name: string;
  title: string;
  phone?: string;
  department: string;
  permissions: {
    canManageUsers: boolean;
    canRunSimulations: boolean;
    canExportData: boolean;
    canDeleteEmployees: boolean;
    canViewActivityLogs: boolean;
  };
  notificationPrefs: {
    emailAlerts: boolean;
    burnoutAlerts: boolean;
    taskOverdueAlerts: boolean;
    weeklyDigest: boolean;
  };
  lastLogin: string;
  createdAt: string;
}
