import React, { useState } from 'react';
import { 
  ShieldCheck, 
  User, 
  Building, 
  Mail, 
  Phone, 
  Clock, 
  Sparkles, 
  Check, 
  ArrowRight, 
  ArrowLeft, 
  ShieldAlert, 
  AlertCircle,
  Tag, 
  Plus, 
  X,
  Database,
  Grid,
  Lock,
  Moon,
  Sun,
  Heart,
  BookOpen
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Avatar from './Avatar';

const PRESET_AVATARS = [
  { name: 'Waving Professional Feminine', url: 'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExbWpweHFhcDNhNGRrNzN6M2ZhbXJndG95Z3pxdWt0OXBhMnAxbmswMiZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9cw/Vbd8eCrzQsh6p60fVP/giphy.gif' },
  { name: 'Waving Professional Masculine', url: 'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExMzlzYnhrMGtyenNzZHhtMjg0ZjFzb2JmNDF0ZzhvdmNxNnpiYzZzMSZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9cw/L3W2vFz8fHl4T6g8gS/giphy.gif' },
  { name: 'Laptop Typing Corporate', url: 'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExbW81bWYwdWttNW90YmhyY2pnemV4bWVwZWtrYXg2OGphcmxlMzl0cCZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9cw/3oKIPnAiaWToIatK92/giphy.gif' },
  { name: 'Workstation Coding', url: 'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExMTIyamlqMmlwdzYyeHZyMTZyYTh6aGR3NWtlZ3N1YXZyandtcDgwaiZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9cw/uWYyZ86U7p8fS674jY/giphy.gif' },
  { name: 'Creative Thinker', url: 'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExMnllYnV1M2Q0b3pxaG9na2Y5ZXF6MnloMTYxOXpyY3Vub2o0ZmE4YyZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9cw/eNu6W91XFwBby5N5jV/giphy.gif' },
  { name: 'Joyful Coffee Break', url: 'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExMTYwenYxZHdrZHoxajJyd3R5MmZzZXZndjRycTZpdDdzMjRxNnhlZiZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9cw/j4eKoz2bB1fA1V2NnB/giphy.gif' }
];

interface OnboardingProps {
  onComplete: (
    profile: {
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
      perspective: 'clinical' | 'personal';
    },
    mode: 'sandbox' | 'clean'
  ) => void;
  isDarkMode: boolean;
  toggleDarkMode: () => void;
}

export default function PractitionerOnboarding({ onComplete, isDarkMode, toggleDarkMode }: OnboardingProps) {
  const [step, setStep] = useState<number>(1);
  const [perspective, setPerspective] = useState<'clinical' | 'personal'>('clinical');
  const [fullName, setFullName] = useState('');
  const [license, setLicense] = useState('Licensed Clinical Social Worker (LCSW #82039)');
  const [practiceName, setPracticeName] = useState('');
  const [motto, setMotto] = useState('Dedicated to helping clients restore emotional alignment and resilience through a structured, clinical care pathway.');
  const [avatarUrl, setAvatarUrl] = useState(PRESET_AVATARS[1].url);
  
  // Step 2 Specs
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [specialties, setSpecialties] = useState<string[]>(['Cognitive Behavioral (CBT)', 'Mindfulness-Based Stress Reduction']);
  const [customSpecTerm, setCustomSpecTerm] = useState('');
  const [maxCaseload, setMaxCaseload] = useState(25);
  const [workHoursStart, setWorkHoursStart] = useState('09:00');
  const [workHoursEnd, setWorkHoursEnd] = useState('17:00');

  // Step 3 Device Protection
  const [pin, setPin] = useState('');
  const [pinConfirm, setPinConfirm] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  // Step 4 Mode Choices
  const [setupMode, setSetupMode] = useState<'sandbox' | 'clean'>('sandbox');

  const addSpecialtyTag = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = customSpecTerm.trim();
    if (clean && !specialties.includes(clean)) {
      setSpecialties(prev => [...prev, clean]);
    }
    setCustomSpecTerm('');
  };

  const removeSpecialtyTag = (term: string) => {
    setSpecialties(prev => prev.filter(s => s !== term));
  };

  const handleNext = () => {
    setValidationError(null);
    if (step === 1) {
      if (!fullName.trim()) {
        setValidationError(perspective === 'clinical' ? 'Please specify your complete Practitioner Name.' : 'Please enter your Full Name.');
        return;
      }
      if (!practiceName.trim()) {
        setValidationError(perspective === 'clinical' ? 'Please input your Primary Clinic or Practice Name.' : 'Please enter your Workspace or Assistant name.');
        return;
      }
      setStep(2);
    } else if (step === 2) {
      if (!email.trim() || !email.includes('@')) {
        setValidationError('Please enter a valid Professional Email Address.');
        return;
      }
      setStep(3);
    } else if (step === 3) {
      if (pin.length !== 4 || pinConfirm.length !== 4) {
        setPinError('Security PIN must be exactly 4 digits.');
        return;
      }
      if (pin !== pinConfirm) {
        setPinError('Passcodes do not match. Please verify.');
        return;
      }
      setPinError(null);
      setStep(4);
    }
  };

  const handleBack = () => {
    setValidationError(null);
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleSubmit = () => {
    const profile = {
      fullName,
      license,
      practiceName,
      specialties,
      pin,
      email,
      phone: phone || '+1 (555) 019-2831',
      workHoursStart,
      workHoursEnd,
      motto,
      avatarUrl,
      maxCaseload,
      alertSound: 'classic-chime',
      perspective
    };
    onComplete(profile, setupMode);
  };

  // Autocomplete standard template setups for testing
  const handleLoadDemoCredentials = () => {
    setPerspective('clinical');
    setFullName('Dr. Lauren Bennett, PsyD');
    setLicense('Licensed Clinical Psychologist (PsyD #48291)');
    setPracticeName('Bennett Psychological Services & Associates');
    setMotto('Dedicated to providing evidence-based, compassionate care. Helping clients build resilience, align goals, and navigate life\'s complexities in a secure therapeutic space.');
    setAvatarUrl(PRESET_AVATARS[0].url);
    setEmail('dr.lauren@clientflow.com');
    setPhone('+1 (555) 345-4829');
    setSpecialties(['Trauma-Informed EMDR', 'Cognitive Behavioral (CBT)', 'Mindfulness-Based Stress Reduction']);
    setPin('1234');
    setPinConfirm('1234');
  };

  const handleLoadPersonalDemo = () => {
    setPerspective('personal');
    setFullName('Alex Rivera');
    setLicense('Lead Product Designer & Life Archivist');
    setPracticeName('Rivera Studio Vault');
    setMotto('Cultivating clarity, organizing daily sprint lectures, journaling notes, and keeping tab of goal velocity across creative projects to prevent burnout.');
    setAvatarUrl(PRESET_AVATARS[5].url);
    setEmail('alex.rivera@studio.design');
    setPhone('+1 (555) 902-1138');
    setSpecialties(['Design Sprints', 'Personal Journaling', 'Goal Architecting', 'Reflective Diary']);
    setPin('1234');
    setPinConfirm('1234');
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0b0f19] text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors duration-200" id="onboarding-container">
      
      {/* Upper Brand Info / Mode Selector */}
      <nav className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0e1322] flex items-center justify-between shadow-xs shrink-0">
        <div className="flex items-center gap-3">
          <div className="bg-slate-900 dark:bg-emerald-500/15 rounded-xl p-2 flex items-center justify-center">
            <span className="font-mono font-extrabold text-sm text-emerald-400">CF</span>
          </div>
          <div>
            <h1 className="text-base font-bold text-slate-900 dark:text-white leading-none">ClientFlow Practice</h1>
            <span className="text-[9px] uppercase tracking-wider text-slate-400 dark:text-emerald-400 font-bold block mt-0.5">Secure Clinic Setup Wizard</span>
          </div>
        </div>

        <button
          onClick={toggleDarkMode}
          className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition"
          title="Toggle Dark Mode"
          id="btn-onboarding-theme"
        >
          {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-500" />}
        </button>
      </nav>

      {/* Main interactive panel */}
      <div className="flex-1 overflow-y-auto px-4 py-8 flex items-center justify-center">
        <div className="w-full max-w-xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-[#1e293b] rounded-3xl [box-shadow:0_20px_50px_rgba(15,23,42,0.06)] dark:[box-shadow:none] overflow-hidden flex flex-col" id="onboarding-wizard-frame">
          
          {/* Timeline steps header indicator */}
          <div className="px-6 pt-6 pb-2 border-b border-slate-150 dark:border-[#1e293b]/70 flex items-center justify-between bg-slate-50/50 dark:bg-slate-950/20">
            <div className="flex items-center gap-2">
              <span className="text-xs uppercase tracking-widest font-mono font-bold text-emerald-500">Step {step} of 4</span>
              <span className="h-1.5 w-1.5 rounded-full bg-slate-300 dark:bg-slate-600 block"></span>
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {step === 1 && 'Credentials & Brand'}
                {step === 2 && 'Practice Management'}
                {step === 3 && 'Access Protection'}
                {step === 4 && 'Durable Workspace'}
              </span>
            </div>
            {step === 1 && (
              <div className="flex gap-1.5 flex-wrap">
                <button 
                  type="button"
                  onClick={handleLoadDemoCredentials}
                  className="text-[9.5px] bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 px-2.5 py-1.5 rounded-lg font-bold transition uppercase tracking-tight cursor-pointer"
                  title="Saves clinical practice testing setups instantly"
                >
                  🏥 Coach/Therapist Demo
                </button>
                <button 
                  type="button"
                  onClick={handleLoadPersonalDemo}
                  className="text-[9.5px] bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-450 px-2.5 py-1.5 rounded-lg font-bold transition uppercase tracking-tight cursor-pointer"
                  title="Saves personal assistant and planner testing setups instantly"
                >
                  ✍️ Personal & Diary Demo
                </button>
              </div>
            )}
          </div>

          {/* Combined progress bars */}
          <div className="h-1 w-full bg-slate-100 dark:bg-slate-800 flex">
            {[1, 2, 3, 4].map((i) => (
              <div 
                key={i} 
                className={`h-full flex-1 transition-all duration-300 ${
                  i <= step ? 'bg-emerald-500' : 'bg-transparent'
                }`}
              />
            ))}
          </div>

          <div className="p-6 md:p-8 flex-1">
            {validationError && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-4 text-xs font-bold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/10 p-3 rounded-xl border border-rose-100 dark:border-rose-500/20 flex items-center gap-2"
                id="onboard-validation-badge"
              >
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
                <span>{validationError}</span>
              </motion.div>
            )}

            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div
                  key="step-1"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.15 }}
                  className="space-y-4 text-left"
                >
                  <div>
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                       <Sparkles className="text-emerald-500 w-5 h-5" />
                       <span>Choose Your Space Setup</span>
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      Select whether to configure ClientFlow as a clinical practice companion or a personal daily assistant and private diary.
                    </p>
                  </div>

                  {/* Gorgeous Perspective Toggle Selector */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setPerspective('clinical');
                        setMotto('Dedicated to helping clients restore emotional alignment and resilience through a structured, clinical care pathway.');
                        setLicense('Licensed Clinical Social Worker (LCSW #82039)');
                      }}
                      className={`text-left p-3.5 rounded-2xl border transition-all cursor-pointer ${
                        perspective === 'clinical'
                          ? 'border-emerald-500 bg-emerald-500/5 dark:bg-emerald-500/10 shadow-sm'
                          : 'border-slate-250 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 hover:bg-slate-100/50'
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-1.5">
                        <Building className={`w-4 h-4 ${perspective === 'clinical' ? 'text-emerald-500' : 'text-slate-400'}`} />
                        <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Clinical Caseload</span>
                      </div>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-relaxed">
                        For therapists, counselors, and advisors managing active clients, sleep hygiene, and clinical caseload brief records.
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setPerspective('personal');
                        setMotto('Cultivating clarity, organizing daily sprint lectures, journaling notes, and keeping tab of goal velocity to prevent burnout.');
                        setLicense('Lead Product Designer & Life Archivist');
                      }}
                      className={`text-left p-3.5 rounded-2xl border transition-all cursor-pointer ${
                        perspective === 'personal'
                          ? 'border-amber-500 bg-amber-500/5 dark:bg-amber-500/10 shadow-sm'
                          : 'border-slate-250 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 hover:bg-slate-100/50'
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-1.5">
                        <Heart className={`w-4 h-4 ${perspective === 'personal' ? 'text-amber-500' : 'text-slate-400'}`} />
                        <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Personal & Diary</span>
                      </div>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-relaxed">
                        For individuals keeping private daily diaries, organizing project design sprint lectures, and tracking goal velocity.
                      </p>
                    </button>
                  </div>

                  <div className="space-y-3.5 pt-1">
                    <div className="space-y-1">
                      <label className="text-[10.5px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider block">
                        {perspective === 'clinical' ? 'Full Practitioner Name' : 'Your Full Name / Alias'}
                      </label>
                      <input 
                        type="text" 
                        placeholder={perspective === 'clinical' ? "e.g. Dr. Arthur Pendelton, PhD" : "e.g. Alex Rivera"}
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full p-2.5 text-xs bg-slate-50 dark:bg-[#0b0f19] border border-slate-200 dark:border-[#334155] rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10.5px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider block">
                          {perspective === 'clinical' ? 'Clinical License details' : 'Current Role / Passion Title'}
                        </label>
                        <input 
                          type="text" 
                          value={license}
                          onChange={(e) => setLicense(e.target.value)}
                          className="w-full p-2.5 text-xs bg-slate-50 dark:bg-[#0b0f19] border border-slate-200 dark:border-[#334155] rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10.5px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider block">
                          {perspective === 'clinical' ? 'Primary Practice Name' : 'Workspace or Vault brand'}
                        </label>
                        <input 
                          type="text" 
                          placeholder={perspective === 'clinical' ? "e.g. Pendelton Psychological Services" : "e.g. Rivera Studio Vault"}
                          value={practiceName}
                          onChange={(e) => setPracticeName(e.target.value)}
                          className="w-full p-2.5 text-xs bg-slate-50 dark:bg-[#0b0f19] border border-slate-200 dark:border-[#334155] rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10.5px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider block font-medium">
                        {perspective === 'clinical' ? 'Practice Motto / Mission Statement' : 'Personal Daily Mantra / Philosophy'}
                      </label>
                      <textarea 
                        rows={2}
                        value={motto}
                        onChange={(e) => setMotto(e.target.value)}
                        className="w-full p-2.5 text-xs bg-slate-50 dark:bg-[#0b0f19] border border-slate-200 dark:border-[#334155] rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium leading-relaxed"
                      />
                    </div>

                    {/* Starting Avatar Select Grid */}
                    <div className="space-y-2 pt-1.5">
                      <label className="text-[10.5px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider block">Select Starting Practitioner Log Avatar</label>
                      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                        {PRESET_AVATARS.map((avatar, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setAvatarUrl(avatar.url)}
                            className={`relative rounded-full aspect-square overflow-hidden border-2 transition ${
                              avatarUrl === avatar.url 
                                ? 'border-emerald-500 scale-105 shadow-md shadow-emerald-500/10' 
                                : 'border-slate-200 dark:border-[#1e293b] opacity-75 hover:opacity-100 hover:scale-102'
                            }`}
                          >
                            <Avatar src={avatar.url} name={avatar.name} className="w-full h-full object-cover" />
                            {avatarUrl === avatar.url && (
                              <div className="absolute inset-0 bg-slate-900/40 flex items-center justify-center">
                                <Check className="w-3.5 h-3.5 text-emerald-300 stroke-[3px]" />
                              </div>
                            )}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div
                  key="step-2"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.15 }}
                  className="space-y-4"
                >
                  <div>
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <Building className="text-emerald-500 w-5 h-5" />
                      <span>{perspective === 'personal' ? "Personal Balance & Flow Settings" : "Operational Management Controls"}</span>
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      {perspective === 'personal' ? "Manage your daily workspace preferences, active focus tags, and peak working hours." : "Detail your clinical schedule limits and modalities. Keep emails and shift times synchronized."}
                    </p>
                  </div>

                  <div className="space-y-3.5 pt-2">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10.5px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider block">
                          {perspective === 'personal' ? "Primary Email Link" : "Professional Email"}
                        </label>
                        <div className="flex items-center gap-2 bg-slate-50 dark:bg-[#0b0f19] border border-slate-200 dark:border-[#334155] rounded-xl px-2.5 py-1.5 focus-within:ring-1 focus-within:ring-emerald-500">
                          <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                          <input 
                            type="email" 
                            placeholder={perspective === 'personal' ? "xyz@designstudio.com" : "practitioner@clinic.com"}
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="bg-transparent text-xs w-full focus:outline-none font-medium"
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10.5px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider block">
                          {perspective === 'personal' ? "Contact Phone Link" : "Office Line Phone"}
                        </label>
                        <div className="flex items-center gap-2 bg-slate-50 dark:bg-[#0b0f19] border border-slate-200 dark:border-[#334155] rounded-xl px-2.5 py-1.5 focus-within:ring-1 focus-within:ring-emerald-500">
                          <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                          <input 
                            type="text" 
                            placeholder="+1 (555) 012-3492"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            className="bg-transparent text-xs w-full focus:outline-none font-medium"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                      <div className="space-y-1">
                        <label className="text-[10.5px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider block">
                          {perspective === 'personal' ? "Max Goal Limit" : "Capacity Limits"}
                        </label>
                        <input 
                          type="number" 
                          min={5}
                          max={100}
                          value={maxCaseload}
                          onChange={(e) => setMaxCaseload(parseInt(e.target.value) || 20)}
                          className="w-full p-2.5 text-xs bg-slate-50 dark:bg-[#0b0f19] border border-slate-200 dark:border-[#334155] rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500 font-bold font-mono text-center"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10.5px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider block">
                          {perspective === 'personal' ? "Log Hour Start" : "Shift Start"}
                        </label>
                        <input 
                          type="time" 
                          value={workHoursStart}
                          onChange={(e) => setWorkHoursStart(e.target.value)}
                          className="w-full p-2.5 text-xs bg-slate-50 dark:bg-[#0b0f19] border border-slate-200 dark:border-[#334155] rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium text-center"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10.5px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider block">
                          {perspective === 'personal' ? "Log Hour End" : "Shift End"}
                        </label>
                        <input 
                          type="time" 
                          value={workHoursEnd}
                          onChange={(e) => setWorkHoursEnd(e.target.value)}
                          className="w-full p-2.5 text-xs bg-slate-50 dark:bg-[#0b0f19] border border-slate-200 dark:border-[#334155] rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium text-center"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5 pt-1">
                      <label className="text-[10.5px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider block">
                        {perspective === 'personal' ? "Life Focus Tags & Passion Domains" : "Clinical Specialty Areas (Tags)"}
                      </label>
                      <form onSubmit={addSpecialtyTag} className="flex gap-2">
                        <input 
                          type="text" 
                          placeholder={perspective === 'personal' ? "e.g. Design Sprint, Running, Reading" : "e.g. Psychodynamic Grief Counseling"}
                          value={customSpecTerm}
                          onChange={(e) => setCustomSpecTerm(e.target.value)}
                          className="w-full p-2.5 text-xs bg-slate-50 dark:bg-[#0b0f19] border border-slate-200 dark:border-[#334155] rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium"
                        />
                        <button 
                          type="submit" 
                          className="px-3.5 bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 hover:dark:bg-slate-700 text-white dark:text-slate-200 rounded-xl flex items-center justify-center transition"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </form>
                      
                      <div className="flex flex-wrap gap-1.5 pt-1.5">
                        {specialties.map((spec, sIdx) => (
                          <span 
                            key={sIdx} 
                            className="bg-slate-100 dark:bg-[#1a2333] border border-slate-200 dark:border-[#334155] text-slate-700 dark:text-slate-300 px-2 py-1 rounded-lg text-[10.5px] flex items-center gap-1 font-semibold"
                          >
                            <span>{spec}</span>
                            <button type="button" onClick={() => removeSpecialtyTag(spec)} className="text-slate-400 hover:text-rose-500">
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div
                  key="step-3"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.15 }}
                  className="space-y-4"
                >
                  <div className="text-center">
                    <div className="relative mx-auto w-12 h-12 bg-emerald-500/10 rounded-2xl flex items-center justify-center mb-3">
                      <Lock className="text-emerald-500 w-6 h-6" />
                    </div>
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white">Define Secure Lock Passcode</h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto leading-normal">
                      Establish your 4-digit lockout PIN. This replaces any standard default security and immediately locks your dashboard following sessions.
                    </p>
                  </div>

                  <div className="space-y-3 max-w-xs mx-auto pt-4">
                    <div className="space-y-1 text-center">
                      <label className="text-[10.5px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider block">Create 4-Digit PIN</label>
                      <input 
                        type="password" 
                        maxLength={4}
                        placeholder="••••"
                        value={pin}
                        onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                        className="w-32 py-2 text-center text-xl tracking-[1.5em] font-extrabold bg-slate-50 dark:bg-[#0b0f19] border border-slate-200 dark:border-[#334155] rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500 font-mono inline-block pl-[1.5em]"
                      />
                    </div>

                    <div className="space-y-1 text-center pt-1.5">
                      <label className="text-[10.5px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider block">Confirm PIN Passcode</label>
                      <input 
                        type="password" 
                        maxLength={4}
                        placeholder="••••"
                        value={pinConfirm}
                        onChange={(e) => setPinConfirm(e.target.value.replace(/\D/g, '').slice(0, 4))}
                        className="w-32 py-2 text-center text-xl tracking-[1.5em] font-extrabold bg-slate-50 dark:bg-[#0b0f19] border border-slate-200 dark:border-[#334155] rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500 font-mono inline-block pl-[1.5em]"
                      />
                    </div>

                    {pinError && (
                      <div className="text-xs font-bold text-rose-500 bg-rose-500/10 p-2.5 rounded-lg border border-rose-500/25 flex items-center gap-1.5 text-center justify-center">
                        <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                        <span>{pinError}</span>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              {step === 4 && (
                <motion.div
                  key="step-4"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.15 }}
                  className="space-y-4"
                >
                  <div>
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <Database className="text-emerald-400 w-5 h-5 shrink-0 animate-pulse" />
                      <span>Configure Practice Workspace</span>
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      Choose how we should set up your active clinical folders.
                    </p>
                  </div>

                  <div className="space-y-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setSetupMode('sandbox')}
                      className={`w-full text-left p-4 rounded-2xl border transition flex items-start gap-3.5 ${
                        setupMode === 'sandbox'
                          ? 'border-emerald-500 bg-emerald-500/5 dark:bg-emerald-500/10'
                          : 'border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-900/40 hover:bg-slate-50 dark:hover:bg-slate-900'
                      }`}
                    >
                      <div className={`p-2 rounded-xl mt-0.5 ${
                        setupMode === 'sandbox' ? 'bg-emerald-500 text-slate-950' : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                      }`}>
                        <Sparkles className="w-4 h-4" />
                      </div>
                      <div className="flex-1">
                        <p className="text-xs font-extrabold text-slate-900 dark:text-white uppercase tracking-wide">
                          Preloaded Sandbox Playground (Recommended)
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed mt-0.5">
                          Loads 4 mock clinical patients, appointment charts, pre-transcribed counseling summaries, and sleep quality timelines before entering the system. Perfect for evaluation.
                        </p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSetupMode('clean')}
                      className={`w-full text-left p-4 rounded-2xl border transition flex items-start gap-3.5 ${
                        setupMode === 'clean'
                          ? 'border-indigo-500 bg-indigo-500/5 dark:bg-indigo-500/10'
                          : 'border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-900/40 hover:bg-slate-50 dark:hover:bg-slate-900'
                      }`}
                    >
                      <div className={`p-2 rounded-xl mt-0.5 ${
                        setupMode === 'clean' ? 'bg-indigo-500 text-white' : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                      }`}>
                        <Grid className="w-4 h-4" />
                      </div>
                      <div className="flex-1">
                        <p className="text-xs font-extrabold text-slate-900 dark:text-white uppercase tracking-wide">
                          Clean Empty Clinic Slate
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed mt-0.5">
                          Launch fresh with no demo records or sample files. Perfect for practitioners seeking to register their real-life clinical data and private appointments.
                        </p>
                      </div>
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Wizard Footer Controls */}
          <div className="px-6 py-4 bg-slate-50 dark:bg-[#0b0f19]/40 border-t border-slate-150 dark:border-[#1e293b] flex items-center justify-between">
            {step > 1 ? (
              <button
                type="button"
                onClick={handleBack}
                className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 font-bold transition uppercase tracking-wider"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
            ) : (
              <div />
            )}

            {step < 4 ? (
              <button
                type="button"
                onClick={handleNext}
                className="flex items-center gap-1.5 bg-slate-900 dark:bg-emerald-500 text-white dark:text-slate-950 px-4 py-2 rounded-xl text-xs font-bold transition hover:bg-slate-800 dark:hover:bg-emerald-400 uppercase tracking-wider shadow-sm shrink-0"
              >
                <span>Continue</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 py-2.5 px-5 rounded-2xl text-xs font-bold text-slate-950 transition uppercase tracking-wider shadow-md shadow-emerald-500/10 shrink-0"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Initialize Platform</span>
              </button>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
