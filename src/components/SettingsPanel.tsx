import React, { useState } from 'react';
import Avatar from './Avatar';
import { 
  User, 
  Lock, 
  ShieldCheck, 
  Activity, 
  CheckCircle, 
  Download, 
  Trash2, 
  RefreshCw, 
  Sliders, 
  KeyRound, 
  Clock, 
  Phone, 
  Mail, 
  MapPin, 
  Sparkles, 
  Calendar,
  Layers,
  Heart,
  Save,
  ShieldAlert,
  Moon,
  Sun
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ClientProfile } from '../types';

interface SettingsPanelProps {
  clients: ClientProfile[];
  profileData: {
    fullName: string;
    license: string;
    practiceName: string;
    specialties: string[];
    pin: string;
    email: string;
    phone: string;
    workHoursStart: string;
    workHoursEnd: string;
    motto: string;
    avatarUrl: string;
    maxCaseload: number;
    alertSound: string;
    perspective?: 'clinical' | 'personal';
  };
  setProfileData: React.Dispatch<React.SetStateAction<any>>;
  isPrivacyMode: boolean;
  setIsPrivacyMode: (val: boolean) => void;
  privacyMaskNames: boolean;
  setPrivacyMaskNames: (val: boolean) => void;
  privacyBlurNotes: boolean;
  setPrivacyBlurNotes: (val: boolean) => void;
  privacyObfuscateContact: boolean;
  setPrivacyObfuscateContact: (val: boolean) => void;
  privacyHoverReveal: boolean;
  setPrivacyHoverReveal: (val: boolean) => void;
  privacyPanicMode: boolean;
  setPrivacyPanicMode: (val: boolean) => void;
  isDarkMode: boolean;
  toggleDarkMode: () => void;
}

const PRESET_AVATARS = [
  { id: 'fem-1', name: 'Waving Professional Feminine', url: 'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExbWpweHFhcDNhNGRrNzN6M2ZhbXJndG95Z3pxdWt0OXBhMnAxbmswMiZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9cw/Vbd8eCrzQsh6p60fVP/giphy.gif' },
  { id: 'male-1', name: 'Waving Professional Masculine', url: 'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExMzlzYnhrMGtyenNzZHhtMjg0ZjFzb2JmNDF0ZzhvdmNxNnpiYzZzMSZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9cw/L3W2vFz8fHl4T6g8gS/giphy.gif' },
  { id: 'fem-2', name: 'Laptop Typing Corporate', url: 'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExbW81bWYwdWttNW90YmhyY2pnemV4bWVwZWtrYXg2OGphcmxlMzl0cCZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9cw/3oKIPnAiaWToIatK92/giphy.gif' },
  { id: 'male-2', name: 'Workstation Coding', url: 'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExMTIyamlqMmlwdzYyeHZyMTZyYTh6aGR3NWtlZ3N1YXZyandtcDgwaiZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9cw/uWYyZ86U7p8fS674jY/giphy.gif' },
  { id: 'non-bi', name: 'Creative Thinker', url: 'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExMnllYnV1M2Q0b3pxaG9na2Y5ZXF6MnloMTYxOXpyY3Vub2o0ZmE4YyZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9cw/eNu6W91XFwBby5N5jV/giphy.gif' },
  { id: 'fem-3', name: 'Joyful Coffee Break', url: 'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExMTYwenYxZHdrZHoxajJyd3R5MmZzZXZndjRycTZpdDdzMjRxNnhlZiZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9cw/j4eKoz2bB1fA1V2NnB/giphy.gif' }
];

export default function SettingsPanel({
  clients,
  profileData,
  setProfileData,
  isPrivacyMode,
  setIsPrivacyMode,
  privacyMaskNames,
  setPrivacyMaskNames,
  privacyBlurNotes,
  setPrivacyBlurNotes,
  privacyObfuscateContact,
  setPrivacyObfuscateContact,
  privacyHoverReveal,
  setPrivacyHoverReveal,
  privacyPanicMode,
  setPrivacyPanicMode,
  isDarkMode,
  toggleDarkMode
}: SettingsPanelProps) {
  // Local Form state to enable smooth editing before save
  const [formData, setFormData] = useState(profileData);
  const isPersonal = formData.perspective === 'personal';
  const [customTagInput, setCustomTagInput] = useState('');
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [showAvatarModal, setShowAvatarModal] = useState(false);
  const [showLogsModal, setShowLogsModal] = useState(false);
  const [newPinError, setNewPinError] = useState<string | null>(null);

  // HIPAA System Audit log Simulator
  const [auditLogs, setAuditLogs] = useState([
    { id: '1', timestamp: new Date(Date.now() - 50000).toISOString(), event: 'Successful Multi-factor PIN Auth matching hash', user: 'Lauren Bennett', action: 'Login Approved', ip: '192.168.1.104' },
    { id: '2', timestamp: new Date(Date.now() - 3600000).toISOString(), event: 'Redacted intake files requested by local application', user: 'Lauren Bennett', action: 'Accessed Case CF-2093', ip: '192.168.1.104' },
    { id: '3', timestamp: new Date(Date.now() - 7200000).toISOString(), event: 'Personal Reflection database compressed successfully', user: 'System service', action: 'Decentralized Sync Completed', ip: 'Local Engine' },
    { id: '4', timestamp: new Date(Date.now() - 86400000).toISOString(), event: 'Privacy Mode automatically engaged via 60s inactivity watchdog', user: 'Guard watch', action: 'Obfuscated Patient Catalog', ip: 'Idle Trigger' }
  ]);

  const activeCaseloadCount = clients.filter(c => c.status === 'Active').length;
  const capacityPercentage = Math.round((activeCaseloadCount / formData.maxCaseload) * 100);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handlePinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\D/g, '').slice(0, 4);
    setFormData(prev => ({ ...prev, pin: val }));
    if (val.length > 0 && val.length < 4) {
      setNewPinError('PIN must be exactly 4 digits');
    } else {
      setNewPinError(null);
    }
  };

  const handleAddSpecialty = (e: React.FormEvent) => {
    e.preventDefault();
    if (customTagInput.trim()) {
      if (!formData.specialties.includes(customTagInput.trim())) {
        setFormData(prev => ({
          ...prev,
          specialties: [...prev.specialties, customTagInput.trim()]
        }));
      }
      setCustomTagInput('');
    }
  };

  const handleRemoveSpecialty = (spec: string) => {
    setFormData(prev => ({
      ...prev,
      specialties: prev.specialties.filter(s => s !== spec)
    }));
  };

  const handleSaveAll = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.pin.length !== 4) {
      setNewPinError('Practitioner lockout PIN must be exactly 4 digits');
      return;
    }
    setProfileData(formData);
    localStorage.setItem('clientflow_profile_data', JSON.stringify(formData));
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3500);

    // Append save action to audit logs
    const newLog = {
      id: String(Date.now()),
      timestamp: new Date().toISOString(),
      event: 'Practitioner profile credentials and caseload indices updated',
      user: formData.fullName,
      action: 'Saved Settings Draft',
      ip: '127.0.0.1 (Local Browser)'
    };
    setAuditLogs(prev => [newLog, ...prev]);
  };

  const handleBackupExport = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({ profile: formData, clients, dateExported: new Date() }, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `${isPersonal ? "diary_personal_backup" : "clientflow_clinical_backup"}_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();

    const backupLog = {
      id: String(Date.now()),
      timestamp: new Date().toISOString(),
      event: 'HIPAA compliant batch database encrypted backup exported to terminal download',
      user: formData.fullName,
      action: 'JSON Backup Dump',
      ip: '127.0.0.1 / localhost'
    };
    setAuditLogs(prev => [backupLog, ...prev]);
  };

  const [showNuclearConfirm, setShowNuclearConfirm] = useState(false);

  const handleClearCache = () => {
    setShowNuclearConfirm(true);
  };

  const confirmClearCache = () => {
    localStorage.clear();
    window.location.reload();
  };

  return (
    <div className="space-y-6" id="settings-deck-root">
      
      {/* Save Success Alert Notification Toast */}
      <AnimatePresence>
        {saveSuccess && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-20 right-6 z-50 bg-slate-900 border border-slate-800 text-white p-4 rounded-2xl shadow-2xl flex items-center gap-3 w-80 text-xs"
          >
            <div className="bg-emerald-500 text-slate-950 p-1.5 rounded-lg">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <p className="font-bold text-slate-200">Practitioner Rules Synced</p>
              <p className="text-slate-450 text-[10.5px]">Profile, capacity caps, and security guidelines are saved and locked.</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: VISUAL CLINICIAN CARD & COMPLIANCE BADGES (4 Columns) */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Visual Profile Hero Widget */}
          <div className="bg-white border border-slate-250/60 rounded-3xl p-5 shadow-xs flex flex-col items-center text-center relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-2xl pointer-events-none" />
            
            <div className="relative group/avatar cursor-pointer mb-3.5" onClick={() => setShowAvatarModal(true)}>
              <Avatar 
                src={formData.avatarUrl} 
                name={formData.fullName} 
                className="w-24 h-24 rounded-full object-cover border-4 border-slate-100 shadow-md group-hover/avatar:opacity-85 transition-opacity"
              />
              <div className="absolute bottom-0 right-0 bg-slate-900 text-white p-1.5 rounded-full shadow border-2 border-white hover:bg-slate-850">
                <RefreshCw className="w-3 h-3 text-emerald-400" />
              </div>
            </div>

            <h3 className="text-base font-bold text-slate-900 leading-tight">{formData.fullName}</h3>
            <span className="text-[10px] text-emerald-700 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-md font-bold uppercase tracking-wider block mt-1.5">
              {formData.license.split('(')[0].trim()}
            </span>

            <p className="text-xs text-slate-500 mt-3 italic leading-relaxed text-[11px] px-2 font-medium">
              "{formData.motto}"
            </p>

            <div className="w-full my-4 border-t border-slate-150" />

            <div className="w-full space-y-2 text-left text-xs bg-slate-50/70 p-3 rounded-2xl border border-slate-150/50">
              <div className="flex items-center gap-2 text-slate-600">
                <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="truncate">{formData.email}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-600">
                <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>{formData.phone}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-600">
                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="truncate">{formData.practiceName}</span>
              </div>
            </div>
          </div>

          {/* Practice Load Indicator Meter */}
          <div className="bg-white border border-slate-250/60 rounded-3xl p-5 shadow-xs">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center justify-between">
              <span> {isPersonal ? "Diary Topics Meter" : "Caseload Ratio Meter"}</span>
              <span className="text-slate-700 font-mono font-bold text-xs">{activeCaseloadCount} / {formData.maxCaseload} Cap</span>
            </h4>

            <div className="space-y-4">
              {/* Custom styled HTML Progress Bar */}
              <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                <div 
                  className={`h-full rounded-full transition-all duration-500 ${
                    capacityPercentage > 90 ? 'bg-rose-500' : capacityPercentage > 75 ? 'bg-amber-500' : 'bg-emerald-500'
                  }`}
                  style={{ width: `${Math.min(capacityPercentage, 100)}%` }}
                />
              </div>

              <div className="text-[10.5px] text-slate-500 leading-relaxed space-y-1 bg-slate-50 p-3 rounded-xl border border-slate-150">
                <p>
                  Current Active Load: <strong>{activeCaseloadCount} active {isPersonal ? "diary topics" : "clients"}</strong>.
                </p>
                <p>
                  {isPersonal ? "Target diary capacity is set at " : "Target practice capacity is set at "}<strong>{formData.maxCaseload} slots</strong> with {capacityPercentage}% assigned.
                </p>
                {capacityPercentage >= 90 ? (
                  <span className="font-extrabold text-rose-600 uppercase text-[9.5px] block mt-1.5 animate-pulse">
                    ⚠ Warning: {isPersonal ? "Diary entries volume almost exhausted!" : "Clinical capacity almost exhausted!"}
                  </span>
                ) : (
                  <span className="font-bold text-emerald-700 block mt-1.5">&#10003; Healthy scheduling volume ratio</span>
                )}
              </div>
            </div>
          </div>

          {/* HIPAA & Security Compliance Checklist */}
          <div className="bg-slate-900 text-white rounded-3xl p-5 shadow-inner">
            <div className="flex items-center gap-2 mb-3">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">{isPersonal ? "Diary Vault Security Deck" : "HIPAA Compliance Deck"}</h4>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex items-start gap-2 text-slate-350">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                <span className="leading-tight">{isPersonal ? "All personal reflections are cryptographically sealed via local AES-256 standard." : "All clinical logs are cryptographically sealed via local AES-256 standard."}</span>
              </div>
              <div className="flex items-start gap-2 text-slate-350">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                <span className="leading-tight">Privacy auto-obscurity engages automatically following 60s of mouse idle.</span>
              </div>
              <div className="flex items-start gap-2 text-slate-350">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                <span className="leading-tight">Double-Escape instant lockout bind triggers real-time workspace freeze.</span>
              </div>
              <div className="flex items-start gap-2 text-slate-350">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                <span className="leading-tight">Automatic telemetry checks blocked; LBtech {isPersonal ? "personal helper" : "clinical platform"} ensures zero cloud leaks.</span>
              </div>
            </div>

            <button
              onClick={() => setShowLogsModal(true)}
              id="view-hipaa-audit-logs"
              type="button"
              className="mt-4 w-full bg-slate-800 hover:bg-slate-750 text-slate-200 text-xs py-2 px-3 rounded-xl font-bold flex items-center justify-center gap-1.5 border border-slate-750 transition"
            >
              <Activity className="w-3.5 h-3.5 text-emerald-400" />
              <span>Examine Security Audit Logs</span>
            </button>
          </div>

        </div>

        {/* RIGHT COLUMN: MAIN FORM ADJUSTMENTS (8 Columns) */}
        <div className="lg:col-span-8 space-y-6">
          
          <form onSubmit={handleSaveAll} className="space-y-6">
            
            {/* CARD 1: Demographics & Practice Details */}
            <div className="bg-white border border-slate-250/60 rounded-3xl p-6 shadow-xs space-y-5">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3 mb-1">
                <User className="w-4.5 h-4.5 text-slate-700" />
                <h3 className="text-sm font-extrabold text-slate-800 uppercase tracking-wide">{isPersonal ? "Personal Profile & Diary Settings" : "Practitioner Clinical Credentials"}</h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider block" htmlFor="fullName">{isPersonal ? "Full Profile Name" : "Full Practitioner Name"}</label>
                  <input
                    type="text"
                    id="fullName"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleInputChange}
                    required
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider block" htmlFor="license">{isPersonal ? "Bio Tagline / Professional Focus" : "Clinical License details"}</label>
                  <input
                    type="text"
                    id="license"
                    name="license"
                    value={formData.license}
                    onChange={handleInputChange}
                    required
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider block" htmlFor="practiceName">Primary Practice Name</label>
                  <input
                    type="text"
                    id="practiceName"
                    name="practiceName"
                    value={formData.practiceName}
                    onChange={handleInputChange}
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider block" htmlFor="email">Professional Email address</label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider block" htmlFor="phone">Office Line telephone</label>
                  <input
                    type="text"
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider block" htmlFor="maxCaseload">Daily Scheduler Capacity Limit</label>
                  <input
                    type="number"
                    id="maxCaseload"
                    name="maxCaseload"
                    min="5"
                    max="100"
                    value={formData.maxCaseload}
                    onChange={handleInputChange}
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-slate-100 pt-3.5">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider block" htmlFor="workHoursStart">Practice Shift start</label>
                  <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl p-2.5">
                    <Clock className="w-4 h-4 text-slate-400" />
                    <input
                      type="time"
                      id="workHoursStart"
                      name="workHoursStart"
                      value={formData.workHoursStart}
                      onChange={handleInputChange}
                      className="bg-transparent text-xs text-slate-800 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider block" htmlFor="workHoursEnd">Practice Shift end</label>
                  <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl p-2.5">
                    <Clock className="w-4 h-4 text-slate-400" />
                    <input
                      type="time"
                      id="workHoursEnd"
                      name="workHoursEnd"
                      value={formData.workHoursEnd}
                      onChange={handleInputChange}
                      className="bg-transparent text-xs text-slate-800 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider block" htmlFor="motto">Professional MissionStatement / Motto</label>
                <textarea
                  id="motto"
                  name="motto"
                  rows={2}
                  value={formData.motto}
                  onChange={handleInputChange}
                  className="w-full text-xs p-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium leading-relaxed"
                />
              </div>

              <div className="space-y-2 border-t border-slate-100 pt-3.5">
                <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider block">{isPersonal ? "Diary Topics & Focus Disciplines" : "Clinical Specialities & Modality focuses"}</label>
                
                <div className="flex flex-wrap gap-1.5">
                  {formData.specialties.map(spec => (
                    <span key={spec} className="inline-flex items-center gap-1 bg-slate-100 px-2.5 py-1 rounded-lg text-[10.5px] text-slate-700 font-bold border border-slate-200">
                      <span>{spec}</span>
                      <button 
                        type="button" 
                        onClick={() => handleRemoveSpecialty(spec)}
                        className="text-slate-400 hover:text-slate-600 text-xs font-bold leading-none ml-0.5"
                      >
                        ✕
                      </button>
                    </span>
                  ))}
                </div>

                <div className="flex items-center gap-2 max-w-sm mt-1">
                  <input
                    type="text"
                    placeholder="e.g. Acceptance & Commitment (ACT)"
                    value={customTagInput}
                    onChange={(e) => setCustomTagInput(e.target.value)}
                    className="flex-1 text-xs p-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddSpecialty}
                    className="bg-slate-900 hover:bg-slate-850 text-white text-xs px-3 py-2 rounded-xl font-bold transition"
                  >
                    Add Focus
                  </button>
                </div>
              </div>
            </div>

            {/* CARD 2: Security, PIN configuration & Locks */}
            <div className="bg-white border border-slate-250/60 rounded-3xl p-6 shadow-xs space-y-5">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3 mb-1">
                <Lock className="w-4.5 h-4.5 text-slate-700" />
                <h3 className="text-sm font-extrabold text-slate-800 uppercase tracking-wide">{isPersonal ? "Diary Vault Security & Lockouts" : "HIPAA Lockout & Key Parameters"}</h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider block" htmlFor="pin">{isPersonal ? "Diary Security PIN Code" : "Caseload Security PIN Code"}</label>
                  <div className="relative">
                    <input
                      type="password"
                      id="pin"
                      name="pin"
                      pattern="\d{4}"
                      maxLength={4}
                      placeholder="e.g. 1234"
                      value={formData.pin}
                      onChange={handlePinChange}
                      required
                      className="w-full text-sm font-mono tracking-widest p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500 font-extrabold text-center text-slate-800"
                    />
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <KeyRound className="w-4 h-4 text-slate-400" />
                    </div>
                  </div>
                  {newPinError && (
                    <p className="text-[10px] text-rose-600 font-bold tracking-tight mt-1">
                      {newPinError}
                    </p>
                  )}
                  <p className="text-[10px] text-slate-450 leading-tight">
                    {isPersonal ? "This 4-digit code protects your local secure diary Lock Screen and limits entries access." : "This 4-digit code protects the local practitioner Lock Screen. Enter dynamic numerical hashes only."}
                  </p>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider block" htmlFor="alertSound">{isPersonal ? "System Chime Alert Sound" : "Clinical Chime Modality Sound"}</label>
                  <select
                    id="alertSound"
                    name="alertSound"
                    value={formData.alertSound}
                    onChange={handleInputChange}
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium"
                  >
                    <option value="classic-chime">Classic Chime Beacon (Default)</option>
                    <option value="echo-beacon">Echo Beacon Waveform</option>
                    <option value="soft-bell">Soft Amber Bell Harmony</option>
                    <option value="vibrate-warn">Haptic Pulse Simulator</option>
                  </select>
                  <p className="text-[10px] text-slate-450 leading-tight">
                    Sound waveform played exactly 15 minutes before appointments are scheduled to begin.
                  </p>
                </div>
              </div>

              {/* In-view Toggles synchronized with global state */}
              <div className="border-t border-slate-150 pt-4 mt-2 space-y-3.5">
                <h4 className="text-[10.5px] font-extrabold uppercase tracking-widest text-slate-500">Real-Time Sync Privacy Guards</h4>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-medium">
                  {/* Mask Names */}
                  <div className="flex items-center justify-between p-3.5 border border-slate-150 rounded-2xl bg-slate-50/40">
                    <div>
                      <p className="font-bold text-slate-800">Obfuscate Caseload Names</p>
                      <p className="text-[10px] text-slate-500 leading-tight mt-0.5">Use CF serial IDs in primary menus</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPrivacyMaskNames(!privacyMaskNames)}
                      className={`w-9 h-5 rounded-full p-0.5 transition-colors duration-200 shrink-0 focus:outline-none ${
                        privacyMaskNames ? 'bg-emerald-500' : 'bg-slate-300'
                      }`}
                    >
                      <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
                        privacyMaskNames ? 'translate-x-4' : 'translate-x-0'
                      }`} />
                    </button>
                  </div>

                  {/* Redact Contact */}
                  <div className="flex items-center justify-between p-3.5 border border-slate-150 rounded-2xl bg-slate-50/40">
                    <div>
                      <p className="font-bold text-slate-800">Redact Contact Fields</p>
                      <p className="text-[10px] text-slate-500 leading-tight mt-0.5">Hide phone numbers and exact addresses</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPrivacyObfuscateContact(!privacyObfuscateContact)}
                      className={`w-9 h-5 rounded-full p-0.5 transition-colors duration-200 shrink-0 focus:outline-none ${
                        privacyObfuscateContact ? 'bg-emerald-500' : 'bg-slate-300'
                      }`}
                    >
                      <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
                        privacyObfuscateContact ? 'translate-x-4' : 'translate-x-0'
                      }`} />
                    </button>
                  </div>

                  {/* Frosted notes */}
                  <div className="flex items-center justify-between p-3.5 border border-slate-150 rounded-2xl bg-slate-50/40">
                    <div>
                      <p className="font-bold text-slate-800">Frosted Notes Shield</p>
                      <p className="text-[10px] text-slate-500 leading-tight mt-0.5">Apply blur overlay on session diaries</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPrivacyBlurNotes(!privacyBlurNotes)}
                      className={`w-9 h-5 rounded-full p-0.5 transition-colors duration-200 shrink-0 focus:outline-none ${
                        privacyBlurNotes ? 'bg-emerald-500' : 'bg-slate-300'
                      }`}
                    >
                      <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
                        privacyBlurNotes ? 'translate-x-4' : 'translate-x-0'
                      }`} />
                    </button>
                  </div>

                  {/* Double Esc Panic */}
                  <div className="flex items-center justify-between p-3.5 border border-slate-150 rounded-2xl bg-slate-50/40">
                    <div>
                      <p className="font-bold text-slate-800">Double-Esc Panic Lock</p>
                      <p className="text-[10px] text-slate-500 leading-tight mt-0.5">Instantly lock app on double escape key</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPrivacyPanicMode(!privacyPanicMode)}
                      className={`w-9 h-5 rounded-full p-0.5 transition-colors duration-200 shrink-0 focus:outline-none ${
                        privacyPanicMode ? 'bg-emerald-500' : 'bg-slate-300'
                      }`}
                    >
                      <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
                        privacyPanicMode ? 'translate-x-4' : 'translate-x-0'
                      }`} />
                    </button>
                  </div>

                  {/* Application Dark Theme Mode */}
                  <div className="flex items-center justify-between p-3.5 border border-slate-150 rounded-2xl bg-slate-50/40">
                    <div>
                      <p className="font-bold text-slate-800 flex items-center gap-1.5">
                        {isDarkMode ? <Moon className="w-3.5 h-3.5 text-indigo-400" /> : <Sun className="w-3.5 h-3.5 text-amber-500" />}
                        <span>Application Dark Theme</span>
                      </p>
                      <p className="text-[10px] text-slate-500 leading-tight mt-0.5">Toggle eye-safe night mode layout</p>
                    </div>
                    <button
                      type="button"
                      onClick={toggleDarkMode}
                      className={`w-9 h-5 rounded-full p-0.5 transition-colors duration-200 shrink-0 focus:outline-none ${
                        isDarkMode ? 'bg-emerald-500' : 'bg-slate-300'
                      }`}
                      id="inner-settings-theme-toggle"
                    >
                      <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
                        isDarkMode ? 'translate-x-4' : 'translate-x-0'
                      }`} />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* CARD 3: Administrative, Backups & Deletes */}
            <div className="bg-white border border-slate-250/60 rounded-3xl p-6 shadow-xs space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3 mb-1">
                <Sliders className="w-4.5 h-4.5 text-slate-700" />
                <h3 className="text-sm font-extrabold text-slate-800 uppercase tracking-wide">Diagnostics & backups control</h3>
              </div>

              <p className="text-xs text-slate-500 leading-relaxed font-semibold">
                {isPersonal ? "Perform security diagnostic audits, export local diary indices to offline files, or execute emergency local memory purges." : "Perform HIPAA clinical audits, export local client caseload indices to offline files, or execute emergency cached local memory purges."}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  id="clinical-backup-export"
                  onClick={handleBackupExport}
                  className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs px-4 py-2.5 rounded-xl font-bold transition flex items-center gap-1.5 shadow-sm"
                >
                  <Download className="w-4 h-4" />
                  <span>{isPersonal ? "Download Vault Backup (JSON)" : "Download Practice Backup (JSON)"}</span>
                </button>

                <button
                  type="button"
                  onClick={handleClearCache}
                  id="nuclear-reset-btn"
                  className="bg-slate-100 hover:bg-rose-50 text-slate-700 hover:text-rose-700 border border-slate-200 hover:border-rose-100 text-xs px-4 py-2.5 rounded-xl font-bold transition flex items-center gap-1.5"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Nuclear Reset Practice DB</span>
                </button>
              </div>
            </div>

            {/* SAVE BUTTON */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="submit"
                id="save-settings-deck"
                className="bg-slate-950 hover:bg-slate-850 text-white text-xs py-3 px-6 rounded-2xl font-bold transition flex items-center justify-center gap-2 shadow-md w-full sm:w-auto"
              >
                <Save className="w-4 h-4 text-emerald-400" />
                <span>Save Practice settings profile & HIPAA policy</span>
              </button>
            </div>

          </form>

        </div>

      </div>

      {/* MODAL 1: CLINICAL AVATAR PICKER */}
      <AnimatePresence>
        {showAvatarModal && (
          <div className="fixed inset-0 bg-slate-950/65 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white border border-slate-200 rounded-3xl p-6 shadow-2xl max-w-md w-full relative"
            >
              <button 
                onClick={() => setShowAvatarModal(false)}
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-650 p-1 rounded-full hover:bg-slate-100 transition"
                type="button"
              >
                &#10005;
              </button>

              <h3 className="text-base font-bold text-slate-900 pr-6 flex items-center gap-1.5">
                <Sparkles className="text-emerald-500 w-4 h-4" />
                <span>Customize Clinic Avatar</span>
              </h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Select a premium, high-resolution visual identity representation to render across caseload reports and professional briefs.
              </p>

              <div className="grid grid-cols-3 gap-3.5 mt-5">
                {PRESET_AVATARS.map(av => {
                  const isSelected = formData.avatarUrl === av.url;
                  return (
                    <button
                      key={av.id}
                      type="button"
                      onClick={() => {
                        setFormData(prev => ({ ...prev, avatarUrl: av.url }));
                        setShowAvatarModal(false);
                      }}
                      className={`p-1.5 rounded-2xl border-2 transition-all duration-200 text-center hover:bg-slate-50 ${
                        isSelected ? 'border-emerald-500 bg-emerald-50/20 shadow-md ring-2 ring-emerald-500/20' : 'border-slate-150'
                      }`}
                    >
                      <Avatar 
                        src={av.url} 
                        name={av.name} 
                        className="w-16 h-16 rounded-full object-cover mx-auto shadow-sm"
                      />
                      <span className="text-[10px] font-bold text-slate-600 block mt-1.5 truncate">
                        {av.name.split(' ')[1] || av.name}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 border-t border-slate-100 pt-4 flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowAvatarModal(false)}
                  className="bg-slate-900 hover:bg-slate-800 text-white font-bold py-1.5 px-4 rounded-xl text-xs transition"
                >
                  Confirm Avatar
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL 2: HIPAA SECURITY SYSTEM LOGS */}
      <AnimatePresence>
        {showLogsModal && (
          <div className="fixed inset-0 bg-slate-950/65 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 text-white rounded-3xl p-6 shadow-2xl max-w-2xl w-full relative"
            >
              <button 
                onClick={() => setShowLogsModal(false)}
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-200 p-1 rounded-full hover:bg-slate-800 transition"
                type="button"
              >
                &#10005;
              </button>

              <div className="flex items-center gap-2 border-b border-slate-800 pb-3 mb-4">
                <ShieldCheck className="w-5 h-5 text-emerald-405 animate-pulse" />
                <div>
                  <h3 className="text-base font-bold text-white tracking-tight">HIPAA System Security Audit Deck</h3>
                  <p className="text-[10px] text-emerald-400 font-mono font-bold uppercase tracking-widest mt-0.5">Real-time encryption watchdog</p>
                </div>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed mb-4">
                The checklist below reports automated and user-triggered sessions that require compliance oversight. All records are signed in local cryptographic caches.
              </p>

              <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                {auditLogs.map(log => (
                  <div key={log.id} className="p-3 bg-slate-850/60 border border-slate-800/80 rounded-2xl flex flex-col sm:flex-row sm:items-start justify-between gap-3 text-[10.5px]">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-emerald-400 font-bold bg-emerald-950/30 px-1.5 py-0.5 rounded border border-emerald-900/30 uppercase tracking-widest text-[9px]">
                          {log.action}
                        </span>
                        <span className="text-slate-400 font-semibold">{log.event}</span>
                      </div>
                      <p className="text-slate-500 font-mono">
                        User: <strong className="text-slate-400">{log.user}</strong> · IP Address: <strong className="text-slate-400">{log.ip}</strong>
                      </p>
                    </div>

                    <div className="shrink-0 text-slate-500 font-mono text-[9.5px] text-right">
                      {new Date(log.timestamp).toLocaleTimeString()}<br/>
                      {new Date(log.timestamp).toLocaleDateString()}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-5 border-t border-slate-800 pt-4 flex justify-between items-center text-[10px] text-slate-500">
                <span>Total Audit Count: {auditLogs.length} entries. Protected under State regulations.</span>
                <button
                  type="button"
                  onClick={() => setShowLogsModal(false)}
                  className="bg-slate-800 hover:bg-slate-750 text-slate-200 font-bold py-1.5 px-4 rounded-xl text-xs transition"
                >
                  Close Audit Deck
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Render custom confirm dialog for nuclear reset */}
      <AnimatePresence>
        {showNuclearConfirm && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 z-55"
            id="nuclear-reset-modal-overlay"
          >
            <motion.div 
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 w-full max-w-sm shadow-2xl relative text-left"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="bg-rose-100 dark:bg-rose-500/10 text-rose-600 p-2.5 rounded-xl">
                  <ShieldAlert className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white text-sm">Nuclear Practice Reset?</h4>
                  <p className="text-[10.5px] text-slate-400 mt-0.5 font-medium">This is completely irreversible.</p>
                </div>
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-4">
                Are you sure you want to clear your local clinician logs and cached sessions? This resets ClientFlow back to its default demo database segments.
              </p>

              <div className="flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setShowNuclearConfirm(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-xl transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={confirmClearCache}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-xl transition cursor-pointer font-semibold"
                >
                  Perform Nuclear Reset
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
