
import React, { useState } from 'react';
import { User } from '../types';
import { logIn, signUp, googleLogin, githubLogin } from '../services/dbService';
import loginBg from '../services/login-bg.jpg';
import InteractiveBackground from './InteractiveBackground';

interface LoginProps {
  onLogin: (user: User) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [title, setTitle] = useState('');
  const [role, setRole] = useState<'Admin' | 'Employee'>('Employee');
  
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    try {
      if (mode === 'login') {
        const user = await logIn(email, password);
        onLogin(user);
      } else {
        const user = await signUp(email, password, name, role, title);
        onLogin(user);
      }
    } catch (err: any) {
      setError(err.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSocialLogin = async (provider: 'google' | 'github') => {
    setIsLoading(true);
    setError('');
    try {
      const user = provider === 'google' ? await googleLogin() : await githubLogin();
      onLogin(user);
    } catch (err: any) {
      setError(`Social authentication cancelled or failed: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden bg-slate-950 text-white font-sans">
      <InteractiveBackground />
      {/* Background Neural Layers */}
      <div 
        className="absolute inset-0 z-0 bg-cover bg-center transition-opacity duration-1000 opacity-30 mix-blend-screen scale-110 blur-sm"
        style={{ backgroundImage: `url(${loginBg})` }}
      ></div>
      <div className="absolute inset-0 z-[1] bg-gradient-to-t from-slate-950 via-slate-950/90 to-blue-900/40"></div>
      
      {/* Technical Grid Overlay */}
      <div className="absolute inset-0 z-[1] opacity-[0.03] pointer-events-none" 
           style={{ backgroundImage: 'linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)', bgSize: '40px 40px' }}></div>

      <div className="glass w-full max-w-[440px] p-10 rounded-[56px] relative z-10 border border-white/10 shadow-[0_32px_120px_-15px_rgba(0,0,0,0.8)] backdrop-blur-3xl bg-white/[0.03] animate-in zoom-in-95 duration-700">
        
        {/* Header Section */}
        <div className="text-center mb-10">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-[22px] flex items-center justify-center text-white text-3xl font-black mx-auto mb-6 shadow-[0_15px_35px_-5px_rgba(59,130,246,0.5)] cursor-default transition-transform hover:rotate-3">
            T
          </div>
          <h2 className="text-3xl font-black text-white tracking-tight">Access Gateway</h2>
          <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.4em] mt-2">Neural Enterprise Sync</p>
        </div>

        {/* Social Authentication Providers */}
        <div className="grid grid-cols-1 gap-3 mb-8">
          <button 
            type="button"
            onClick={() => handleSocialLogin('google')}
            disabled={isLoading}
            className="flex items-center justify-center gap-3 w-full py-4 px-6 bg-white/5 border border-white/10 rounded-2xl font-bold text-sm hover:bg-white/10 transition-all active:scale-[0.98] group"
          >
            <img src="https://www.google.com/favicon.ico" className="w-4 h-4 grayscale group-hover:grayscale-0 transition-all" alt="Google" />
            Sign in with Google
          </button>
          
          <div className="grid grid-cols-2 gap-3">
            <button 
              type="button"
              onClick={() => handleSocialLogin('github')}
              disabled={isLoading}
              className="flex items-center justify-center gap-2 py-4 px-6 bg-white/5 border border-white/10 rounded-2xl font-bold text-xs hover:bg-white/10 transition-all active:scale-[0.98]"
            >
              <i className="fa-brands fa-github text-lg"></i> GitHub
            </button>
            <button 
              type="button"
              disabled={true}
              className="flex items-center justify-center gap-2 py-4 px-6 bg-white/5 border border-white/10 rounded-2xl font-bold text-xs opacity-40 cursor-not-allowed grayscale"
            >
              <i className="fa-brands fa-microsoft text-lg"></i> Azure
            </button>
          </div>
        </div>

        <div className="relative mb-8 flex items-center justify-center">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-white/5"></div></div>
            <span className="relative z-10 px-4 bg-transparent text-[9px] font-black text-slate-500 uppercase tracking-widest leading-none">Or bridge via Network Account</span>
        </div>

        {/* Traditional Auth Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'signup' && (
            <div className="space-y-4 animate-in slide-in-from-top-2 duration-300">
               <div className="flex gap-1 p-1 bg-white/5 rounded-xl border border-white/5">
                <button 
                  type="button"
                  onClick={() => setRole('Employee')}
                  className={`flex-1 py-2 text-[9px] uppercase font-black rounded-lg transition-all ${role === 'Employee' ? 'bg-slate-700 text-white' : 'text-slate-500'}`}
                >
                  Employee
                </button>
                <button 
                  type="button"
                  onClick={() => setRole('Admin')}
                  className={`flex-1 py-2 text-[9px] uppercase font-black rounded-lg transition-all ${role === 'Admin' ? 'bg-blue-600 text-white' : 'text-slate-500'}`}
                >
                  Admin
                </button>
              </div>
              <input 
                type="text" 
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-5 py-4 bg-white/5 border border-white/10 rounded-[20px] focus:outline-none focus:border-blue-500 transition-all text-sm"
                placeholder="Full Name"
                required
              />
              <input 
                type="text" 
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-5 py-4 bg-white/5 border border-white/10 rounded-[20px] focus:outline-none focus:border-blue-500 transition-all text-sm"
                placeholder="Professional Title"
                required
              />
            </div>
          )}

          <div className="space-y-4">
            <div className="relative group">
              <i className="fa-solid fa-envelope absolute left-5 top-1/2 -translate-y-1/2 text-slate-600 text-xs transition-colors group-focus-within:text-blue-500"></i>
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-12 pr-5 py-4 bg-white/5 border border-white/10 rounded-[20px] focus:outline-none focus:border-blue-500 transition-all text-sm"
                placeholder="Network Identifier (Email)"
                required
              />
            </div>
            <div className="relative group">
              <i className="fa-solid fa-lock absolute left-5 top-1/2 -translate-y-1/2 text-slate-600 text-xs transition-colors group-focus-within:text-blue-500"></i>
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-12 pr-5 py-4 bg-white/5 border border-white/10 rounded-[20px] focus:outline-none focus:border-blue-500 transition-all text-sm"
                placeholder="Security Key (Password)"
                required
              />
            </div>
          </div>

          {error && <p className="text-[10px] text-rose-400 font-bold bg-rose-500/10 p-4 rounded-xl border border-rose-500/20">{error}</p>}

          <button 
            type="submit"
            disabled={isLoading}
            className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-[24px] font-black text-sm transition-all shadow-xl active:scale-[0.98] mt-2 flex items-center justify-center gap-2 uppercase tracking-widest"
          >
            {isLoading ? <i className="fa-solid fa-circle-notch animate-spin"></i> : <i className="fa-solid fa-shield-halved text-xs opacity-50"></i>}
            {isLoading ? 'Processing' : (mode === 'login' ? 'Authorize Gateway' : 'Sync Interface')}
          </button>
        </form>

        <div className="mt-8 text-center">
          <button 
            type="button"
            onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}
            className="text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-blue-400 transition-colors"
          >
            {mode === 'login' ? 'New Node? Initiate Request' : 'Active Channel? Enter Bridge'}
          </button>
        </div>

      </div>
    </div>
  );
};

export default Login;
