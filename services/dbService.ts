
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  updateProfile,
  GoogleAuthProvider,
  GithubAuthProvider,
  signInWithPopup
} from "firebase/auth";
import { 
  collection, 
  getDocs, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  query, 
  where,
  setDoc,
  getDoc
} from "firebase/firestore";
import { auth, db } from "./firebaseConfig";
import { Employee, Task, User, ActivityLog, Workflow, DigitalTwin, Strategy, AdminProfile } from "../types";

// Auth Providers
const googleProvider = new GoogleAuthProvider();
const githubProvider = new GithubAuthProvider();

// Helper: Check if Firebase is actually configured properly
const isFirebaseLive = () => {
    try {
        return auth && auth.app.options.apiKey !== "YOUR_API_KEY";
    } catch {
        return false;
    }
};

// --- AUTHENTICATION ---

export const signUp = async (email: string, pass: string, name: string, role: 'Admin' | 'Employee', title: string) => {
  const user: User = { email, name, role, title, uid: "dummy-" + Date.now() };
  
  if (isFirebaseLive()) {
      await setDoc(doc(db, "users", user.uid!), user);
  } else {
      localStorage.setItem('twinorg_user', JSON.stringify(user));
  }
  return user;
};

export const logIn = async (email: string, pass: string) => {
    // For simplicity, bypass Firebase Auth requirement so you don't need to enable it in the console.
    // If you log in with 'admin', we give you admin features.
    const user: User = { 
       email, 
       name: email.split('@')[0], 
       role: email.includes('admin') ? 'Admin' : 'Employee', 
       title: 'Team Member',
       uid: "dummy-" + Date.now()
    };
    
    if (isFirebaseLive()) {
      // Just record they logged in.
      await setDoc(doc(db, "users", user.uid!), user);
    } else {
      localStorage.setItem('twinorg_user', JSON.stringify(user));
    }
    return user;
};

export const googleLogin = async () => {
    if (!isFirebaseLive()) {
        const mockUser: User = { email: "user@google.com", name: "Google User", role: "Admin", title: "Cloud Architect" };
        localStorage.setItem('twinorg_user', JSON.stringify(mockUser));
        return mockUser;
    }
    const res = await signInWithPopup(auth, googleProvider);
    const snap = await getDoc(doc(db, "users", res.user.uid));
    if (snap.exists()) return snap.data() as User;
    
    // Create new profile if first time
    const newUser: User = { email: res.user.email!, name: res.user.displayName!, role: 'Employee', title: 'New Member' };
    await setDoc(doc(db, "users", res.user.uid), newUser);
    return newUser;
};

export const githubLogin = async () => {
    if (!isFirebaseLive()) {
        const mockUser: User = { email: "dev@github.com", name: "Github Developer", role: "Admin", title: "Senior Engineer" };
        localStorage.setItem('twinorg_user', JSON.stringify(mockUser));
        return mockUser;
    }
    const res = await signInWithPopup(auth, githubProvider);
    const snap = await getDoc(doc(db, "users", res.user.uid));
    if (snap.exists()) return snap.data() as User;
    
    const newUser: User = { email: res.user.email!, name: res.user.displayName!, role: 'Employee', title: 'New Member' };
    await setDoc(doc(db, "users", res.user.uid), newUser);
    return newUser;
};

export const logOut = async () => {
    if (!isFirebaseLive()) {
        localStorage.removeItem('twinorg_user');
        return;
    }
    await signOut(auth);
};

// --- EMPLOYEES & WORKSTREAMS ---

export const getEmployees = async (): Promise<Employee[]> => {
    if (!isFirebaseLive()) {
        const storedRes = localStorage.getItem('twinorg_employees');
        return storedRes ? JSON.parse(storedRes) : [];
    }
    const snap = await getDocs(collection(db, "employees"));
    return snap.docs.map(d => ({ id: d.id, ...d.data() } as Employee));
};

export const saveEmployee = async (emp: Employee) => {
    if (!isFirebaseLive()) {
        const emps = await getEmployees();
        const updated = [...emps.filter(e => e.id !== emp.id), emp];
        localStorage.setItem('twinorg_employees', JSON.stringify(updated));
        return;
    }
    await setDoc(doc(db, "employees", emp.id), emp);
};

export const deleteEmployee = async (id: string) => {
    if (!isFirebaseLive()) {
        const emps = await getEmployees();
        const updated = emps.filter(e => e.id !== id);
        localStorage.setItem('twinorg_employees', JSON.stringify(updated));
        return;
    }
    await deleteDoc(doc(db, "employees", id));
};

export const getTasks = async (): Promise<Task[]> => {
    if (!isFirebaseLive()) {
        const storedRes = localStorage.getItem('twinorg_tasks');
        return storedRes ? JSON.parse(storedRes) : [];
    }
    const snap = await getDocs(collection(db, "tasks"));
    return snap.docs.map(d => ({ id: d.id, ...d.data() } as Task));
};

export const saveTask = async (task: Task) => {
    if (!isFirebaseLive()) {
        const tasks = await getTasks();
        const updated = [...tasks.filter(t => t.id !== task.id), task];
        localStorage.setItem('twinorg_tasks', JSON.stringify(updated));
        return;
    }
    await setDoc(doc(db, "tasks", task.id), task);
};

// --- ACTIVITY LOG (User Activity) ---

export const getActivityLogs = async (): Promise<ActivityLog[]> => {
    if (!isFirebaseLive()) {
        const storedRes = localStorage.getItem('twinorg_activity_logs');
        return storedRes ? JSON.parse(storedRes) : [];
    }
    const snap = await getDocs(collection(db, "activity_logs"));
    return snap.docs.map(d => ({ id: d.id, ...d.data() } as ActivityLog));
};

export const saveActivityLog = async (activity: ActivityLog) => {
    if (!isFirebaseLive()) {
        const activities = await getActivityLogs();
        const updated = [...activities.filter(a => a.id !== activity.id), activity];
        localStorage.setItem('twinorg_activity_logs', JSON.stringify(updated));
        return;
    }
    await setDoc(doc(db, "activity_logs", activity.id), activity);
};

// --- WORKFLOWS ---

export const getWorkflows = async (): Promise<Workflow[]> => {
    if (!isFirebaseLive()) {
        const storedRes = localStorage.getItem('twinorg_workflows');
        return storedRes ? JSON.parse(storedRes) : [];
    }
    const snap = await getDocs(collection(db, "workflows"));
    return snap.docs.map(d => ({ id: d.id, ...d.data() } as Workflow));
};

export const saveWorkflow = async (workflow: Workflow) => {
    if (!isFirebaseLive()) {
        const workflows = await getWorkflows();
        const updated = [...workflows.filter(w => w.id !== workflow.id), workflow];
        localStorage.setItem('twinorg_workflows', JSON.stringify(updated));
        return;
    }
    await setDoc(doc(db, "workflows", workflow.id), workflow);
};

// --- DIGITAL TWINS ---

export const getDigitalTwins = async (): Promise<DigitalTwin[]> => {
    if (!isFirebaseLive()) {
        const storedRes = localStorage.getItem('twinorg_digital_twins');
        return storedRes ? JSON.parse(storedRes) : [];
    }
    const snap = await getDocs(collection(db, "digital_twins"));
    return snap.docs.map(d => ({ id: d.id, ...d.data() } as DigitalTwin));
};

export const saveDigitalTwin = async (twin: DigitalTwin) => {
    if (!isFirebaseLive()) {
        const twins = await getDigitalTwins();
        const updated = [...twins.filter(t => t.id !== twin.id), twin];
        localStorage.setItem('twinorg_digital_twins', JSON.stringify(updated));
        return;
    }
    await setDoc(doc(db, "digital_twins", twin.id), twin);
};

// --- STRATEGY ---

export const getStrategies = async (): Promise<Strategy[]> => {
    if (!isFirebaseLive()) {
        const storedRes = localStorage.getItem('twinorg_strategies');
        return storedRes ? JSON.parse(storedRes) : [];
    }
    const snap = await getDocs(collection(db, "strategies"));
    return snap.docs.map(d => ({ id: d.id, ...d.data() } as Strategy));
};

export const saveStrategy = async (strategy: Strategy) => {
    if (!isFirebaseLive()) {
        const strategies = await getStrategies();
        const updated = [...strategies.filter(s => s.id !== strategy.id), strategy];
        localStorage.setItem('twinorg_strategies', JSON.stringify(updated));
        return;
    }
    await setDoc(doc(db, "strategies", strategy.id), strategy);
};

// --- ADMIN PROFILE ---

export const getAdminProfiles = async (): Promise<AdminProfile[]> => {
    if (!isFirebaseLive()) {
        const storedRes = localStorage.getItem('twinorg_admin_profiles');
        return storedRes ? JSON.parse(storedRes) : [];
    }
    const snap = await getDocs(collection(db, "admin_profiles"));
    return snap.docs.map(d => ({ ...d.data(), uid: d.id } as AdminProfile));
};

export const saveAdminProfile = async (profile: AdminProfile) => {
    if (!isFirebaseLive()) {
        const profiles = await getAdminProfiles();
        const updated = [...profiles.filter(p => p.uid !== profile.uid), profile];
        localStorage.setItem('twinorg_admin_profiles', JSON.stringify(updated));
        return;
    }
    await setDoc(doc(db, "admin_profiles", profile.uid), profile);
};

// --- INITIALIZATION ---

export const seedMockData = async (initialEmployees: Employee[], initialTasks: Task[]) => {
    if (!isFirebaseLive()) {
        if (!localStorage.getItem('twinorg_employees')) {
            localStorage.setItem('twinorg_employees', JSON.stringify(initialEmployees));
        }
        if (!localStorage.getItem('twinorg_tasks')) {
            localStorage.setItem('twinorg_tasks', JSON.stringify(initialTasks));
        }
        return;
    }

    // Seed into live Firebase if empty
    const emps = await getEmployees();
    if (emps.length === 0) {
        // Run sequentially to ensure it completes nicely or use Promise.all
        await Promise.all(initialEmployees.map(emp => setDoc(doc(db, "employees", emp.id), emp)));
    }

    const tasksres = await getTasks();
    if (tasksres.length === 0) {
        await Promise.all(initialTasks.map(t => setDoc(doc(db, "tasks", t.id), t)));
    }
};
