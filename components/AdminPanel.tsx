
import React, { useState, useEffect } from 'react';
import { User } from '../types';
import {
  getEmailConfig, saveEmailConfig, clearEmailConfig,
  sendInviteEmail, EmailConfig, InvitePayload
} from '../services/emailService';

interface AdminPanelProps {
  currentUser: User;
}

interface TeamInvite {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  status: 'Pending' | 'Active' | 'Revoked';
  sentAt: string;
  avatar?: string;
}

const MOCK_TEAM: TeamInvite[] = [
  { id: '1', name: 'Sarah Miller',    email: 'sarah@company.com',   role: 'Sales Operations Lead',       department: 'Sales',       status: 'Active',  sentAt: '2024-11-10', avatar: 'https://picsum.photos/seed/sm/200' },
  { id: '2', name: 'Mike Ross',       email: 'mike@company.com',    role: 'Lead Strategy Admin',         department: 'Engineering', status: 'Pending', sentAt: '2024-11-18', avatar: 'https://picsum.photos/seed/mr/200' },
  { id: '3', name: 'Jessica Pearson', email: 'jessica@company.com', role: 'Global Infrastructure Owner', department: 'HR',          status: 'Active',  sentAt: '2024-10-22', avatar: 'https://picsum.photos/seed/jp/200' },
];

const ROLES = ['Operations Analyst','HR Director','Executive Partner','Org Developer','Engineering Lead','Sales Manager','Product Owner'];
const DEPARTMENTS = ['Engineering','Sales','HR','Product','Marketing'];

/* ─────────────────────────────── EmailJS Setup Wizard ─────────────────────────────── */
const EmailSetupWizard: React.FC<{ onSaved: () => void }> = ({ onSaved }) => {
  const existing = getEmailConfig();
  const [serviceId,  setServiceId]  = useState(existing?.serviceId  ?? '');
  const [templateId, setTemplateId] = useState(existing?.templateId ?? '');
  const [publicKey,  setPublicKey]  = useState(existing?.publicKey  ?? '');
  const [saved, setSaved] = useState(false);
  const [step, setStep] = useState(1);

  const handleSave = () => {
    if (!serviceId || !templateId || !publicKey) return;
    saveEmailConfig({ serviceId, templateId, publicKey });
    setSaved(true);
    setTimeout(() => { setSaved(false); onSaved(); }, 1500);
  };

  const steps = [
    {
      num: 1, title: 'Create EmailJS Account',
      desc: 'Sign up free at emailjs.com (200 emails/month free)',
      action: (
        <a href="https://www.emailjs.com/docs/sdk/installation/" target="_blank" rel="noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600/20 hover:bg-blue-600/40 border border-blue-500/30 rounded-xl text-blue-400 text-xs font-bold transition-all">
          <i className="fa-solid fa-arrow-up-right-from-square" /> Open EmailJS Docs
        </a>
      )
    },
    {
      num: 2, title: 'Add an Email Service',
      desc: 'Go to Email Services → Add Service (Gmail, Outlook, etc.) → copy Service ID',
    },
    {
      num: 3, title: 'Create Email Template',
      desc: 'Go to Email Templates → Create Template. Use these variables in your template:',
      vars: ['{{to_name}}','{{to_email}}','{{from_name}}','{{role}}','{{department}}','{{personal_message}}','{{invite_link}}'],
    },
    {
      num: 4, title: 'Paste Your Credentials Below',
      desc: 'Copy Service ID, Template ID, and Public Key from your EmailJS dashboard.',
    },
  ];

  return (
    <div className="p-8 rounded-3xl bg-gradient-to-br from-blue-500/8 to-purple-500/5 border border-blue-500/20 space-y-6 animate-in fade-in">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-10 h-10 rounded-2xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center">
          <i className="fa-solid fa-envelope-open-text text-blue-400" />
        </div>
        <div>
          <h4 className="font-bold text-white">Email Setup — One-Time Configuration</h4>
          <p className="text-[11px] text-slate-500">Connect EmailJS to send real invitation emails from the browser</p>
        </div>
      </div>

      {/* Steps */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {steps.map(s => (
          <div
            key={s.num}
            onClick={() => setStep(s.num)}
            className={`p-4 rounded-2xl border cursor-pointer transition-all ${step === s.num ? 'border-blue-500/50 bg-blue-500/10' : 'border-white/8 bg-white/3 hover:bg-white/5'}`}
          >
            <div className="flex items-center gap-3 mb-2">
              <div className={`w-7 h-7 rounded-full text-xs font-black flex items-center justify-center flex-shrink-0 ${step >= s.num ? 'bg-blue-600 text-white' : 'bg-slate-700 text-slate-400'}`}>{s.num}</div>
              <p className="text-sm font-bold text-white">{s.title}</p>
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed ml-10">{s.desc}</p>
            {s.vars && (
              <div className="mt-2 ml-10 flex flex-wrap gap-1">
                {s.vars.map(v => (
                  <code key={v} className="text-[9px] bg-slate-800 text-emerald-400 px-1.5 py-0.5 rounded font-mono">{v}</code>
                ))}
              </div>
            )}
            {s.action && <div className="ml-10 mt-2">{s.action}</div>}
          </div>
        ))}
      </div>

      {/* Credential inputs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
        {[
          { label: 'Service ID',   value: serviceId,  set: setServiceId,  ph: 'service_xxxxxxx', icon: 'fa-server' },
          { label: 'Template ID',  value: templateId, set: setTemplateId, ph: 'template_xxxxxxx', icon: 'fa-file-code' },
          { label: 'Public Key',   value: publicKey,  set: setPublicKey,  ph: 'xxxxxxxxxxxxxxxxxxx', icon: 'fa-key' },
        ].map(f => (
          <div key={f.label}>
            <label className="text-[10px] font-bold text-slate-500 uppercase block mb-2 tracking-widest">
              <i className={`fa-solid ${f.icon} mr-1.5`} />{f.label}
            </label>
            <input
              type="text"
              value={f.value}
              onChange={e => f.set(e.target.value)}
              placeholder={f.ph}
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:border-blue-500 outline-none transition-all text-sm font-mono placeholder-slate-700"
            />
          </div>
        ))}
      </div>

      {/* Template hint */}
      <div className="p-4 rounded-2xl bg-slate-800/50 border border-white/8">
        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Suggested Email Template Body</p>
        <pre className="text-[11px] text-slate-400 leading-relaxed whitespace-pre-wrap font-mono">
{`Hello {{to_name}},

{{from_name}} has invited you to join TwinOrg as a {{role}} in the {{department}} department.

Message: "{{personal_message}}"

Accept your invitation here:
{{invite_link}}

This link expires in 7 days.
— TwinOrg Platform`}
        </pre>
      </div>

      <div className="flex gap-3">
        <button
          onClick={handleSave}
          disabled={!serviceId || !templateId || !publicKey}
          className={`flex-1 py-3.5 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition-all ${
            serviceId && templateId && publicKey
              ? 'bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white shadow-xl shadow-blue-900/40 active:scale-[0.98]'
              : 'bg-slate-700 text-slate-500 cursor-not-allowed'
          }`}
        >
          {saved
            ? <><i className="fa-solid fa-circle-check text-emerald-400" /> Saved!</>
            : <><i className="fa-solid fa-floppy-disk" /> Save & Activate EmailJS</>
          }
        </button>
        {existing && (
          <button
            onClick={() => { clearEmailConfig(); onSaved(); }}
            className="px-5 py-3.5 rounded-2xl font-bold text-sm bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-400 transition-all"
          >
            <i className="fa-solid fa-trash mr-2" />Clear
          </button>
        )}
      </div>
    </div>
  );
};

/* ─────────────────────────────── Main Panel ─────────────────────────────── */
const AdminPanel: React.FC<AdminPanelProps> = ({ currentUser }) => {
  const [activeTab, setActiveTab] = useState<'general'|'account'|'security'|'users'>('general');
  const [showAddUser,   setShowAddUser]   = useState(false);
  const [showSetup,     setShowSetup]     = useState(false);
  const [emailConfigured, setEmailConfigured] = useState(!!getEmailConfig());

  const [team, setTeam] = useState<TeamInvite[]>(() => {
    const s = localStorage.getItem('twinorg_team_invites');
    return s ? JSON.parse(s) : MOCK_TEAM;
  });

  // Invite form
  const [inviteName, setInviteName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole,  setInviteRole]  = useState(ROLES[0]);
  const [inviteDept,  setInviteDept]  = useState(DEPARTMENTS[0]);
  const [inviteMsg,   setInviteMsg]   = useState('');
  const [sending,     setSending]     = useState(false);
  const [sendResult,  setSendResult]  = useState<{ ok: boolean; msg: string } | null>(null);

  const [searchQuery,  setSearchQuery]  = useState('');
  const [filterStatus, setFilterStatus] = useState<'All'|'Active'|'Pending'|'Revoked'>('All');

  useEffect(() => {
    localStorage.setItem('twinorg_team_invites', JSON.stringify(team));
  }, [team]);

  const filteredTeam = team.filter(m => {
    const q = searchQuery.toLowerCase();
    return (m.name.toLowerCase().includes(q) || m.email.toLowerCase().includes(q))
        && (filterStatus === 'All' || m.status === filterStatus);
  });

  const buildInviteLink = (email: string) => {
    const token = Math.random().toString(36).substr(2, 10).toUpperCase();
    return `${window.location.origin}?invite=${token}&email=${encodeURIComponent(email)}`;
  };

  const handleSendInvite = async () => {
    if (!inviteName.trim() || !inviteEmail.trim()) return;
    setSending(true);
    setSendResult(null);

    const payload: InvitePayload = {
      toName: inviteName,
      toEmail: inviteEmail,
      fromName: currentUser.name,
      fromEmail: currentUser.email,
      role: inviteRole,
      department: inviteDept,
      personalMessage: inviteMsg,
      inviteLink: buildInviteLink(inviteEmail),
    };

    const result = await sendInviteEmail(payload);

    if (result.ok) {
      const newInvite: TeamInvite = {
        id: Date.now().toString(),
        name: inviteName, email: inviteEmail,
        role: inviteRole, department: inviteDept,
        status: 'Pending',
        sentAt: new Date().toISOString().split('T')[0],
        avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(inviteName)}&background=3b82f6&color=fff`,
      };
      setTeam(prev => [newInvite, ...prev]);
      setInviteName(''); setInviteEmail(''); setInviteMsg('');
      setInviteRole(ROLES[0]); setInviteDept(DEPARTMENTS[0]);
      setSendResult({ ok: true, msg: `Invite sent to ${inviteEmail} successfully!` });
      setTimeout(() => { setSendResult(null); setShowAddUser(false); }, 3500);
    } else {
      setSendResult({ ok: false, msg: result.error ?? 'Unknown error.' });
    }
    setSending(false);
  };

  const handleResend = async (member: TeamInvite) => {
    const payload: InvitePayload = {
      toName: member.name, toEmail: member.email,
      fromName: currentUser.name, fromEmail: currentUser.email,
      role: member.role, department: member.department,
      personalMessage: 'This is a reminder for your pending invitation.',
      inviteLink: buildInviteLink(member.email),
    };
    const result = await sendInviteEmail(payload);
    if (result.ok) {
      setTeam(prev => prev.map(m => m.id === member.id
        ? { ...m, sentAt: new Date().toISOString().split('T')[0] } : m));
    } else {
      alert(`Resend failed: ${result.error}`);
    }
  };

  const handleRevoke   = (id: string) => setTeam(p => p.map(m => m.id === id ? { ...m, status: 'Revoked' } : m));
  const handleActivate = (id: string) => setTeam(p => p.map(m => m.id === id ? { ...m, status: 'Active'  } : m));
  const handleDelete   = (id: string) => setTeam(p => p.filter(m => m.id !== id));

  const pendingCount = team.filter(m => m.status === 'Pending').length;
  const activeCount  = team.filter(m => m.status === 'Active').length;

  const tabs = [
    { id: 'general',  label: 'System Settings', icon: 'fa-server' },
    { id: 'account',  label: 'My Account',      icon: 'fa-id-card' },
    { id: 'security', label: 'Security & Auth',  icon: 'fa-shield-halved' },
    { id: 'users',    label: 'Team Access',      icon: 'fa-users-gear' },
  ];

  return (
    <div className="flex flex-col lg:flex-row gap-8 h-full animate-in fade-in duration-500">
      {/* Sidebar */}
      <div className="w-full lg:w-64 space-y-2">
        {tabs.map(tab => (
          <button key={tab.id}
            onClick={() => { setActiveTab(tab.id as any); setShowAddUser(false); setShowSetup(false); }}
            className={`w-full flex items-center gap-3 px-4 py-4 rounded-2xl transition-all ${
              activeTab === tab.id
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/40'
                : 'text-slate-400 hover:bg-white/5 hover:text-white'
            }`}
          >
            <i className={`fa-solid ${tab.icon} w-5`} />
            <span className="font-semibold text-sm">{tab.label}</span>
            {tab.id === 'users' && pendingCount > 0 && (
              <span className="ml-auto w-5 h-5 rounded-full bg-amber-500 text-[10px] font-black flex items-center justify-center text-slate-900">
                {pendingCount}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 glass rounded-[40px] p-8 lg:p-10 overflow-y-auto custom-scrollbar bg-slate-800/20">

        {/* ── General ── */}
        {activeTab === 'general' && (
          <div className="space-y-8 max-w-3xl">
            <SectionHeader title="System Configuration" description="Manage global parameters for the TwinOrg platform and AI nodes." />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <Field label="System Name"        value="TwinOrg Enterprise v2.4" />
              <Field label="AI Model Region"    value="US-Central-1" />
              <Field label="Data Sync Frequency" value="15 seconds" />
              <ToggleField label="Maintenance Mode" active={false} />
            </div>
            <div className="pt-8 border-t border-white/10">
              <button className="px-6 py-3 bg-blue-600 hover:bg-blue-500 rounded-xl font-bold text-sm transition-all shadow-lg shadow-blue-900/40">
                Save Global Config
              </button>
            </div>
          </div>
        )}

        {/* ── Account ── */}
        {activeTab === 'account' && (
          <div className="space-y-8 max-w-3xl">
            <SectionHeader title="Account Management" description="Update your professional credentials and identity across the twin cloud." />
            <div className="flex items-center gap-8 p-6 rounded-3xl bg-white/5 border border-white/10 mb-8 shadow-inner">
              <div className="relative">
                <img src={`https://ui-avatars.com/api/?name=${currentUser.name}&background=3b82f6&color=fff&size=256`} className="w-24 h-24 rounded-full shadow-2xl border-4 border-slate-900" alt="" />
                <button className="absolute bottom-0 right-0 w-8 h-8 bg-blue-600 rounded-full border-4 border-slate-900 flex items-center justify-center text-xs text-white hover:scale-110 transition-transform">
                  <i className="fa-solid fa-camera" />
                </button>
              </div>
              <div>
                <h3 className="text-xl font-bold">{currentUser.name}</h3>
                <p className="text-slate-400 text-sm font-medium">{currentUser.role} • Organizational Admin</p>
                <div className="mt-2"><span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 uppercase tracking-tighter">Verified Identity</span></div>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <Field label="Full Name"         value={currentUser.name}  editable />
              <Field label="Professional Email" value={currentUser.email} editable />
              <Field label="Staff ID"           value="ADM-7742-XJ" />
              <Field label="Departmental Scope" value="Global Executive" />
            </div>
            <div className="pt-8 border-t border-white/10">
              <button className="text-sm font-bold text-rose-400 hover:text-rose-300 transition-colors">Request Account Deletion</button>
            </div>
          </div>
        )}

        {/* ── Security ── */}
        {activeTab === 'security' && (
          <div className="space-y-8 max-w-3xl">
            <SectionHeader title="Security Controls" description="Configure high-level authentication protocols and encrypted audit logs." />
            <div className="space-y-4">
              <ToggleField label="Multi-Factor Authentication (MFA)"  active={true}  description="Enforce secure login via TOTP or push notifications." />
              <ToggleField label="Hardware Key Access"               active={false} description="Only allow FIDO2/WebAuthn compliant hardware keys." />
              <ToggleField label="Real-time Audit Streaming"         active={true}  description="Broadcast all admin actions to the corporate audit node." />
              <ToggleField label="Sensitive Data Masking"            active={true}  description="Automatically obscure employee PII in simulation exports." />
            </div>
            <div className="pt-8 border-t border-white/10">
              <h4 className="text-[10px] font-bold mb-4 uppercase text-slate-500 tracking-widest">Active Device Sessions</h4>
              <div className="space-y-3">
                <SessionItem device="Chrome on MacOS 14.5"      location="San Francisco, US" status="Current" />
                <SessionItem device="TwinOrg Hub App (iOS)"     location="New York, US"      status="4h ago" />
                <SessionItem device="Firefox on Linux (RedHat)" location="Frankfurt, DE"     status="Oct 24" />
              </div>
              <button className="mt-6 text-xs font-bold text-blue-400 hover:underline">Terminate All Other Sessions</button>
            </div>
          </div>
        )}

        {/* ── Team Access ── */}
        {activeTab === 'users' && (
          <div className="space-y-6">

            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-white">Team Access Control</h2>
                <p className="text-slate-400 text-sm mt-1">Send real invitation emails and manage teammate access.</p>
              </div>
              <div className="flex gap-2 flex-wrap">
                {/* Email config badge */}
                <button
                  onClick={() => { setShowSetup(s => !s); setShowAddUser(false); }}
                  className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all border ${
                    emailConfigured
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20'
                      : 'bg-amber-500/10 border-amber-500/30 text-amber-400 hover:bg-amber-500/20 animate-pulse'
                  }`}
                >
                  <i className={`fa-solid ${emailConfigured ? 'fa-circle-check' : 'fa-triangle-exclamation'}`} />
                  {emailConfigured ? 'Email Connected' : 'Setup Email First'}
                </button>
                <button
                  onClick={() => { setShowAddUser(s => !s); setShowSetup(false); }}
                  className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all flex items-center gap-2 active:scale-95 ${
                    showAddUser
                      ? 'bg-slate-700 hover:bg-slate-600 text-white'
                      : 'bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white shadow-lg shadow-emerald-900/30'
                  }`}
                >
                  <i className={`fa-solid ${showAddUser ? 'fa-xmark' : 'fa-envelope-open-text'}`} />
                  {showAddUser ? 'Close' : 'Send Invite'}
                </button>
              </div>
            </div>

            {/* Setup wizard */}
            {showSetup && (
              <EmailSetupWizard onSaved={() => {
                setEmailConfigured(!!getEmailConfig());
                setShowSetup(false);
              }} />
            )}

            {/* Stat strip */}
            <div className="grid grid-cols-3 gap-4">
              {[
                { label: 'Total Members', value: team.filter(m => m.status !== 'Revoked').length, icon: 'fa-users',                 color: 'text-blue-400',  bg: 'bg-blue-500/10  border-blue-500/20'  },
                { label: 'Active',        value: activeCount,                                      icon: 'fa-circle-check',           color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20'},
                { label: 'Pending',       value: pendingCount,                                     icon: 'fa-envelope-circle-check',  color: 'text-amber-400', bg: 'bg-amber-500/10  border-amber-500/20' },
              ].map((s, i) => (
                <div key={i} className={`p-4 rounded-2xl border ${s.bg} flex items-center gap-4`}>
                  <div className={`w-10 h-10 rounded-xl ${s.bg} flex items-center justify-center`}>
                    <i className={`fa-solid ${s.icon} ${s.color}`} />
                  </div>
                  <div>
                    <p className={`text-2xl font-black ${s.color}`}>{s.value}</p>
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{s.label}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Invite form */}
            {showAddUser && (
              <div className="p-8 rounded-3xl bg-gradient-to-br from-blue-500/8 to-emerald-500/5 border border-blue-500/20 animate-in slide-in-from-top-4 duration-300 shadow-2xl space-y-5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center">
                    <i className="fa-solid fa-paper-plane text-blue-400" />
                  </div>
                  <div>
                    <h4 className="text-lg font-bold text-white">Invite a Team Member</h4>
                    <p className="text-[11px] text-slate-500">
                      {emailConfigured
                        ? 'Email will be sent directly via EmailJS — no mail client needed'
                        : '⚠️ Configure EmailJS above before sending'}
                    </p>
                  </div>
                </div>

                {/* Result banner */}
                {sendResult && (
                  <div className={`p-4 rounded-2xl border flex items-center gap-3 animate-in fade-in ${
                    sendResult.ok
                      ? 'bg-emerald-500/15 border-emerald-500/30'
                      : 'bg-rose-500/15 border-rose-500/30'
                  }`}>
                    <i className={`fa-solid ${sendResult.ok ? 'fa-circle-check text-emerald-400' : 'fa-circle-xmark text-rose-400'} text-xl`} />
                    <div>
                      <p className={`text-sm font-bold ${sendResult.ok ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {sendResult.ok ? 'Email Sent!' : 'Send Failed'}
                      </p>
                      <p className="text-[11px] text-slate-400">{sendResult.msg}</p>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase block mb-2 tracking-widest">Full Name *</label>
                    <input type="text" value={inviteName} onChange={e => setInviteName(e.target.value)}
                      placeholder="Jane Cooper"
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:border-blue-500 outline-none transition-all text-sm placeholder-slate-600" />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase block mb-2 tracking-widest">Email Address *</label>
                    <div className="relative">
                      <i className="fa-solid fa-at absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 text-sm" />
                      <input type="email" value={inviteEmail} onChange={e => setInviteEmail(e.target.value)}
                        placeholder="jane@company.com"
                        className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:border-blue-500 outline-none transition-all text-sm placeholder-slate-600" />
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase block mb-2 tracking-widest">Role</label>
                    <select value={inviteRole} onChange={e => setInviteRole(e.target.value)}
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:border-blue-500 outline-none text-sm">
                      {ROLES.map(r => <option key={r} value={r} className="bg-slate-900">{r}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase block mb-2 tracking-widest">Department</label>
                    <select value={inviteDept} onChange={e => setInviteDept(e.target.value)}
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:border-blue-500 outline-none text-sm">
                      {DEPARTMENTS.map(d => <option key={d} value={d} className="bg-slate-900">{d}</option>)}
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <label className="text-[10px] font-bold text-slate-500 uppercase block mb-2 tracking-widest">Personal Message (optional)</label>
                    <textarea value={inviteMsg} onChange={e => setInviteMsg(e.target.value)} rows={2}
                      placeholder="Add a personal note to your invite..."
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:border-blue-500 outline-none text-sm placeholder-slate-600 resize-none" />
                  </div>
                </div>

                {/* Preview chip */}
                {inviteEmail && inviteName && (
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-800/50 border border-white/8 animate-in fade-in">
                    <i className="fa-solid fa-envelope text-blue-400 text-sm" />
                    <p className="text-xs text-slate-400 flex-1 truncate">
                      Sending to <strong className="text-white">{inviteName}</strong> at <strong className="text-blue-400">{inviteEmail}</strong>
                    </p>
                    <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">Real Email</span>
                  </div>
                )}

                <div className="flex gap-3">
                  <button
                    onClick={handleSendInvite}
                    disabled={!inviteName || !inviteEmail || sending || !emailConfigured}
                    className={`flex-1 py-3.5 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition-all active:scale-[0.98] ${
                      inviteName && inviteEmail && !sending && emailConfigured
                        ? 'bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white shadow-xl shadow-blue-900/40'
                        : 'bg-slate-700 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    {sending
                      ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Sending...</>
                      : <><i className="fa-solid fa-envelope-circle-check" /> Send Invitation Email</>
                    }
                  </button>
                  <button onClick={() => setShowAddUser(false)}
                    className="px-6 py-3.5 rounded-2xl font-bold text-sm bg-white/5 hover:bg-white/10 transition-all text-slate-400 hover:text-white">
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {/* Search + filter */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <i className="fa-solid fa-magnifying-glass absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 text-sm" />
                <input value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Search by name or email..."
                  className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-2xl text-sm focus:outline-none focus:border-blue-500 transition-all placeholder-slate-600" />
              </div>
              <div className="flex gap-2 flex-wrap">
                {(['All','Active','Pending','Revoked'] as const).map(s => (
                  <button key={s} onClick={() => setFilterStatus(s)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                      filterStatus === s ? 'bg-blue-600 text-white' : 'bg-white/5 text-slate-400 hover:bg-white/10 border border-white/8'
                    }`}>
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Table */}
            <div className="glass rounded-3xl overflow-hidden border border-white/8 bg-slate-800/20 shadow-xl">
              <div className="hidden md:grid grid-cols-12 px-6 py-4 bg-white/4 border-b border-white/8 text-[10px] uppercase font-bold text-slate-500 tracking-widest">
                <div className="col-span-4">Member</div>
                <div className="col-span-3">Role & Dept</div>
                <div className="col-span-2">Status</div>
                <div className="col-span-2">Invited</div>
                <div className="col-span-1 text-right">Actions</div>
              </div>

              <div className="divide-y divide-white/5">
                {filteredTeam.length === 0 ? (
                  <div className="py-16 text-center">
                    <i className="fa-solid fa-users-slash text-3xl text-slate-700 mb-3 block" />
                    <p className="text-slate-600 text-sm font-bold">No members found</p>
                  </div>
                ) : filteredTeam.map(member => (
                  <div key={member.id} className="grid grid-cols-12 items-center px-6 py-4 hover:bg-white/[0.03] transition-colors group">
                    <div className="col-span-12 md:col-span-4 flex items-center gap-3 mb-2 md:mb-0">
                      <div className="relative flex-shrink-0">
                        <img src={member.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(member.name)}&background=3b82f6&color=fff`}
                          className="w-10 h-10 rounded-xl border border-white/10 object-cover" alt="" />
                        <div className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-slate-900 ${
                          member.status === 'Active' ? 'bg-emerald-400' : member.status === 'Pending' ? 'bg-amber-400' : 'bg-slate-600'
                        }`} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-200 group-hover:text-white transition-colors truncate">{member.name}</p>
                        <p className="text-[11px] text-slate-500 truncate">{member.email}</p>
                      </div>
                    </div>

                    <div className="col-span-12 md:col-span-3 mb-2 md:mb-0">
                      <p className="text-xs font-semibold text-slate-300 truncate">{member.role}</p>
                      <p className="text-[10px] text-slate-600 font-bold uppercase">{member.department}</p>
                    </div>

                    <div className="col-span-4 md:col-span-2">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                        member.status === 'Active'  ? 'text-emerald-400 bg-emerald-400/10 border border-emerald-400/20' :
                        member.status === 'Pending' ? 'text-amber-400  bg-amber-400/10  border border-amber-400/20'  :
                                                      'text-slate-500  bg-slate-400/5   border border-slate-500/20'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${
                          member.status === 'Active' ? 'bg-emerald-400 animate-pulse' :
                          member.status === 'Pending'? 'bg-amber-400' : 'bg-slate-600'
                        }`} />
                        {member.status}
                      </span>
                    </div>

                    <div className="col-span-4 md:col-span-2">
                      <p className="text-[11px] text-slate-500">{member.sentAt}</p>
                    </div>

                    <div className="col-span-4 md:col-span-1 flex justify-end gap-1">
                      {member.status === 'Pending' && (
                        <button onClick={() => handleResend(member)} title="Resend email"
                          className="w-8 h-8 rounded-lg hover:bg-blue-600/20 text-blue-400 hover:text-blue-300 transition-all flex items-center justify-center border border-transparent hover:border-blue-500/30">
                          <i className="fa-solid fa-paper-plane text-xs" />
                        </button>
                      )}
                      {member.status === 'Active' && (
                        <button onClick={() => handleRevoke(member.id)} title="Revoke access"
                          className="w-8 h-8 rounded-lg hover:bg-amber-500/20 text-amber-400 transition-all flex items-center justify-center border border-transparent hover:border-amber-500/30">
                          <i className="fa-solid fa-user-lock text-xs" />
                        </button>
                      )}
                      {member.status === 'Revoked' && (
                        <button onClick={() => handleActivate(member.id)} title="Restore access"
                          className="w-8 h-8 rounded-lg hover:bg-emerald-500/20 text-emerald-400 transition-all flex items-center justify-center border border-transparent hover:border-emerald-500/30">
                          <i className="fa-solid fa-user-check text-xs" />
                        </button>
                      )}
                      <button onClick={() => handleDelete(member.id)} title="Remove"
                        className="w-8 h-8 rounded-lg hover:bg-rose-600/20 text-rose-400 transition-all flex items-center justify-center border border-transparent hover:border-rose-500/30">
                        <i className="fa-solid fa-trash text-xs" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="px-6 py-3 border-t border-white/5 bg-white/2 flex items-center justify-between">
                <p className="text-[10px] text-slate-600 font-bold uppercase tracking-widest">{filteredTeam.length} member{filteredTeam.length !== 1 ? 's' : ''} shown</p>
                <p className="text-[10px] text-slate-700">Emails sent via EmailJS · Data in localStorage</p>
              </div>
            </div>

            {/* Info note */}
            <div className={`flex items-start gap-3 p-4 rounded-2xl border ${emailConfigured ? 'bg-emerald-500/5 border-emerald-500/15' : 'bg-amber-500/5 border-amber-500/20'}`}>
              <i className={`fa-solid ${emailConfigured ? 'fa-circle-check text-emerald-400' : 'fa-triangle-exclamation text-amber-400'} mt-0.5 flex-shrink-0`} />
              <p className="text-[11px] text-slate-500 leading-relaxed">
                {emailConfigured
                  ? <><strong className="text-slate-300">EmailJS is connected.</strong> Invitation emails are sent directly to the recipient's inbox. Pending invites can be resent anytime with the <i className="fa-solid fa-paper-plane text-blue-400 mx-0.5" /> button.</>
                  : <><strong className="text-amber-400">Email not configured.</strong> Click <strong className="text-slate-300">"Setup Email First"</strong> above to enter your EmailJS Service ID, Template ID and Public Key. Takes 2 minutes and is free at <a href="https://emailjs.com" target="_blank" rel="noreferrer" className="text-blue-400 hover:underline">emailjs.com</a>.</>
                }
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

/* ── Shared sub-components ── */
const SectionHeader = ({ title, description }: any) => (
  <div className="mb-6">
    <h2 className="text-2xl font-bold tracking-tight text-white">{title}</h2>
    <p className="text-slate-400 text-sm mt-1">{description}</p>
  </div>
);
const Field = ({ label, value, editable }: any) => (
  <div className="group">
    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-2 px-1 group-hover:text-blue-400 transition-colors">{label}</label>
    <div className="flex gap-2">
      <div className="flex-1 px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm text-slate-300 font-medium group-hover:bg-white/[0.08] transition-all">{value}</div>
      {editable && (
        <button className="p-3 bg-white/5 hover:bg-blue-600 border border-white/10 rounded-xl text-blue-400 hover:text-white transition-all active:scale-95">
          <i className="fa-solid fa-pen-to-square" />
        </button>
      )}
    </div>
  </div>
);
const ToggleField = ({ label, active, description }: any) => {
  const [on, setOn] = useState(active);
  return (
    <div onClick={() => setOn(!on)} className="flex items-center justify-between p-5 rounded-3xl bg-white/5 border border-white/5 hover:border-white/20 transition-all cursor-pointer group">
      <div>
        <p className="font-bold text-sm text-slate-200 group-hover:text-white transition-colors">{label}</p>
        {description && <p className="text-xs text-slate-500 mt-1 max-w-sm leading-snug">{description}</p>}
      </div>
      <div className={`w-14 h-7 rounded-full relative transition-all duration-300 ${on ? 'bg-blue-600' : 'bg-slate-700'}`}>
        <div className={`absolute top-1 w-5 h-5 rounded-full bg-white shadow-md transition-all duration-300 ${on ? 'right-1' : 'left-1'}`} />
      </div>
    </div>
  );
};
const SessionItem = ({ device, location, status }: any) => (
  <div className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/5 group hover:bg-white/[0.08] transition-all">
    <div className="flex items-center gap-4">
      <div className="w-12 h-12 rounded-2xl bg-slate-900 border border-white/5 flex items-center justify-center text-slate-400 group-hover:text-blue-400 transition-colors">
        <i className={`fa-solid ${device.includes('iOS') ? 'fa-mobile-screen' : 'fa-laptop-code'} text-lg`} />
      </div>
      <div>
        <p className="font-bold text-sm text-slate-200">{device}</p>
        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{location}</p>
      </div>
    </div>
    <span className={`text-[10px] font-bold uppercase ${status === 'Current' ? 'text-emerald-400' : 'text-slate-500'}`}>{status}</span>
  </div>
);

export default AdminPanel;
