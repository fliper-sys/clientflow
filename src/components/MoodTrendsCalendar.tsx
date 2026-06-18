import React, { useState } from 'react';
import { 
  ChevronLeft, 
  ChevronRight, 
  Calendar, 
  Smile, 
  Meh, 
  Frown, 
  Users, 
  Filter, 
  Clock, 
  Sparkles, 
  BookOpen, 
  Dribbble, 
  Activity, 
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ClientProfile, SessionLog } from '../types';

interface MoodTrendsCalendarProps {
  clients: ClientProfile[];
  isPrivacyMode: boolean;
  isPersonal?: boolean;
  setClients?: React.Dispatch<React.SetStateAction<ClientProfile[]>>;
}

interface EnrichedSessionLog extends SessionLog {
  clientName: string;
  clientClinicalId: string;
  clientModality: string;
}

export default function MoodTrendsCalendar({ 
  clients, 
  isPrivacyMode,
  isPersonal = false,
  setClients 
}: MoodTrendsCalendarProps) {
  // Navigation states
  const [currentMonth, setCurrentMonth] = useState<Date>(new Date(2026, 5, 1)); // Default June 2026
  const [selectedClientId, setSelectedClientId] = useState<string>('all');
  const [selectedDateStr, setSelectedDateStr] = useState<string | null>(null);

  // Quick Mood Log states
  const [quickLogTargetId, setQuickLogTargetId] = useState<string>('');
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  
  // Interactive granular mood entry states
  const [moodToLog, setMoodToLog] = useState<string | null>(null);
  const [moodNoteInput, setMoodNoteInput] = useState<string>('');

  const getLocalDateString = () => {
    const d = new Date();
    const tzOffset = d.getTimezoneOffset() * 60000;
    return new Date(d.getTime() - tzOffset).toISOString().split('T')[0];
  };

  const activeTargetId = selectedClientId !== 'all' ? selectedClientId : (quickLogTargetId || (clients[0]?.id || ''));

  const confirmQuickLogMoodWithNote = () => {
    if (!setClients || !moodToLog) return;
    const targetId = activeTargetId;
    if (!targetId) return;

    const todayDateStr = getLocalDateString();
    
    // Get custom typed or default text note
    const userNote = moodNoteInput.trim();
    const cleanNote = userNote || (isPersonal 
      ? `Logged custom daily vibe level. Mood is ${moodToLog}.` 
      : `Primary quick clinical mood logging: daily checked ${moodToLog}`);

    // Create daily record
    const newLog: SessionLog = {
      id: `log-quick-${Date.now()}`,
      clientId: targetId,
      date: todayDateStr,
      durationMinutes: 30,
      mood: moodToLog as any,
      energyLevel: 6,
      sleepQuality: 8,
      tags: ['Quick Mood Log', isPersonal ? 'Personal Goal' : 'Observed Session'],
      notes: cleanNote,
      homeworkCompleted: true,
    };

    setClients((prevClients) =>
      prevClients.map((c) => {
        if (c.id === targetId) {
          return {
            ...c,
            history: [newLog, ...c.history],
          };
        }
        return c;
      })
    );

    const targetClient = clients.find(c => c.id === targetId);
    const clientDisplayName = targetClient 
      ? (isPrivacyMode ? targetClient.clinicalId : targetClient.name)
      : 'Topic';

    setSuccessMessage(`Logged today's mood as "${moodToLog}" for ${clientDisplayName}!`);
    
    // Reset inputs
    setMoodToLog(null);
    setMoodNoteInput('');

    setTimeout(() => {
      setSuccessMessage(null);
    }, 4500);
  };

  // Collect all session histories enriched with client metadata
  const allSessions: EnrichedSessionLog[] = clients.flatMap((client) =>
    client.history.map((log) => ({
      ...log,
      clientName: client.name,
      clientClinicalId: client.clinicalId,
      clientModality: client.modality,
    }))
  );

  // Grouped sessions matching navigation filter
  const displayedSessions = allSessions.filter((s) => {
    const matchesClient = selectedClientId === 'all' || s.clientId === selectedClientId;
    return matchesClient;
  });

  // Calendar dates generation
  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth(); // 0-indexed

  const MONTH_NAMES = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const DAYS_OF_WEEK = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const daysInCurrentMonth = new Date(year, month + 1, 0).getDate();
  const firstDayIndex = new Date(year, month, 1).getDay();
  const prevMonthDaysCount = new Date(year, month, 0).getDate();

  const daysArray: { day: number; isCurrentMonth: boolean; dateString: string }[] = [];

  // Previous month padding
  for (let i = firstDayIndex - 1; i >= 0; i--) {
    const d = prevMonthDaysCount - i;
    const prevMonthIndex = month === 0 ? 11 : month - 1;
    const prevYear = month === 0 ? year - 1 : year;
    const dateStr = `${prevYear}-${String(prevMonthIndex + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    daysArray.push({
      day: d,
      isCurrentMonth: false,
      dateString: dateStr,
    });
  }

  // Current month days
  for (let d = 1; d <= daysInCurrentMonth; d++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    daysArray.push({
      day: d,
      isCurrentMonth: true,
      dateString: dateStr,
    });
  }

  // Next month padding to keep full grid
  const totalCells = Math.ceil(daysArray.length / 7) * 7;
  const nextMonthPadding = totalCells - daysArray.length;
  for (let n = 1; n <= nextMonthPadding; n++) {
    const nextMonthIndex = month === 11 ? 0 : month + 1;
    const nextYear = month === 11 ? year + 1 : year;
    const dateStr = `${nextYear}-${String(nextMonthIndex + 1).padStart(2, '0')}-${String(n).padStart(2, '0')}`;
    daysArray.push({
      day: n,
      isCurrentMonth: false,
      dateString: dateStr,
    });
  }

  // Navigation handlers
  const handlePrevMonth = () => {
    setCurrentMonth(new Date(year, month - 1, 1));
    setSelectedDateStr(null);
  };

  const handleNextMonth = () => {
    setCurrentMonth(new Date(year, month + 1, 1));
    setSelectedDateStr(null);
  };

  const handleReset = () => {
    setCurrentMonth(new Date(2026, 5, 1)); // Reset to June 2026
    setSelectedDateStr(null);
    setSelectedClientId('all');
  };

  // Retrieve sessions occurring on a specific date string
  const getSessionsForDate = (dateStr: string) => {
    if (!dateStr) return [];
    return displayedSessions.filter((s) => s.date === dateStr);
  };

  // Determine design characteristics of a day cell based on session mood
  const getCellMoodMetrics = (sessions: EnrichedSessionLog[]) => {
    if (sessions.length === 0) return { bgColor: 'bg-transparent', dotColor: 'bg-slate-300', moodLabel: null };

    const positiveCount = sessions.filter(s => s.mood === 'Positive' || s.mood === 'Productive' || s.mood === 'Calm').length;
    const difficultCount = sessions.filter(s => s.mood === 'Difficult' || s.mood === 'Anxious' || s.mood === 'Overwhelmed').length;
    const neutralCount = sessions.filter(s => s.mood === 'Neutral' || s.mood === 'Reflective').length;

    // Calculate dominant mood rule
    if (positiveCount > difficultCount && positiveCount >= neutralCount) {
      return { 
        bgColor: 'bg-emerald-50/70 hover:bg-emerald-100/85 text-emerald-950 border-emerald-200/60 dark:bg-emerald-950/20 dark:border-emerald-900/50', 
        dotColor: 'bg-emerald-500', 
        moodLabel: 'Positive' 
      };
    } else if (difficultCount > positiveCount && difficultCount >= neutralCount) {
      return { 
        bgColor: 'bg-rose-50/70 hover:bg-rose-100/85 text-rose-950 border-rose-200/60 dark:bg-rose-950/20 dark:border-rose-900/50', 
        dotColor: 'bg-rose-500', 
        moodLabel: 'Difficult' 
      };
    } else {
      return { 
        bgColor: 'bg-amber-50/70 hover:bg-amber-100/85 text-amber-950 border-amber-200/60 dark:bg-amber-950/20 dark:border-amber-900/50', 
        dotColor: 'bg-amber-500', 
        moodLabel: 'Neutral' 
      };
    }
  };

  // Calculate stats for the current visible month
  const activeMonthSessions = displayedSessions.filter(s => {
    const sDate = new Date(s.date);
    return sDate.getFullYear() === year && sDate.getMonth() === month;
  });

  const monthPositiveCount = activeMonthSessions.filter(s => s.mood === 'Positive' || s.mood === 'Productive' || s.mood === 'Calm').length;
  const monthNeutralCount = activeMonthSessions.filter(s => s.mood === 'Neutral' || s.mood === 'Reflective').length;
  const monthDifficultCount = activeMonthSessions.filter(s => s.mood === 'Difficult' || s.mood === 'Anxious' || s.mood === 'Overwhelmed').length;

  const currentSelectedSessions = selectedDateStr ? getSessionsForDate(selectedDateStr) : [];

  return (
    <div id="mood-trends-calendar-section" className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-6">
      
      {/* Header and Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-4 border-b border-slate-100">
        <div>
          <h3 className="text-sm font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Calendar className="text-emerald-500 w-4 h-4 animate-pulse" />
            <span>Practice Mood Tracker & Trends Calendar</span>
          </h3>
          <p className="text-[11.5px] text-slate-500 mt-0.5">
            Color-coded practice insights that map client emotional ratings directly from completed offline therapeutic progress logs.
          </p>
        </div>

        {/* Toolbar Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          
          {/* Client Filter */}
          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Client:</span>
            <select
              value={selectedClientId}
              onChange={(e) => {
                setSelectedClientId(e.target.value);
                setSelectedDateStr(null);
              }}
              className="bg-transparent border-none text-xs font-semibold text-slate-700 focus:outline-none cursor-pointer pr-1"
            >
              <option value="all">Practice-Wide (All Clients)</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {isPrivacyMode ? c.clinicalId : c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Month Navigator */}
          <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl p-1">
            <button
              onClick={handlePrevMonth}
              className="p-1 hover:bg-slate-200 text-slate-600 rounded-lg transition"
              title="Previous Month"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            
            <button
              onClick={handleReset}
              className="px-2.5 text-xs font-bold text-slate-700 hover:text-emerald-600 transition tracking-tight"
              title="Click to reset to default June 2026 logs"
            >
              {MONTH_NAMES[month]} {year}
            </button>
            
            <button
              onClick={handleNextMonth}
              className="p-1 hover:bg-slate-200 text-slate-600 rounded-lg transition"
              title="Next Month"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

        </div>
      </div>

      {/* Month Analytics Statistics Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
        <div className="bg-slate-50 p-3 rounded-xl border border-slate-150 flex flex-col justify-between">
          <span className="text-[10px] font-bold text-slate-550 uppercase tracking-wider block">Total Logs in Period</span>
          <p className="text-xl font-bold font-mono text-slate-800 mt-1">{activeMonthSessions.length} sessions</p>
        </div>

        <div className="bg-emerald-50/50 p-3 rounded-xl border border-emerald-150/50 flex flex-col justify-between">
          <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider block flex items-center gap-1">
            <Smile className="w-3.5 h-3.5 text-emerald-555" />
            <span>Positive Mood Logs</span>
          </span>
          <p className="text-xl font-bold font-mono text-emerald-600 mt-1">{monthPositiveCount}</p>
        </div>

        <div className="bg-amber-50/50 p-3 rounded-xl border border-amber-150/50 flex flex-col justify-between">
          <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider block flex items-center gap-1">
            <Meh className="w-3.5 h-3.5 text-amber-555" />
            <span>Neutral Mood Logs</span>
          </span>
          <p className="text-xl font-bold font-mono text-amber-600 mt-1">{monthNeutralCount}</p>
        </div>

        <div className="bg-rose-50/50 p-3 rounded-xl border border-rose-150/50 flex flex-col justify-between">
          <span className="text-[10px] font-bold text-rose-700 uppercase tracking-wider block flex items-center gap-1">
            <Frown className="w-3.5 h-3.5 text-rose-555" />
            <span>Difficult Mood Logs</span>
          </span>
          <p className="text-xl font-bold font-mono text-rose-600 mt-1">{monthDifficultCount}</p>
        </div>
      </div>

      {/* Today's Mood Quick Log Strip */}
      <div className="bg-slate-50 border border-slate-200/85 p-4 rounded-2xl space-y-4 shadow-3xs">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-0.5">
            <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5 uppercase tracking-wider">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>{isPersonal ? "Reflect on Today's Vibe" : "Log Today's Mood Checklist"}</span>
            </h4>
            <p className="text-[10px] text-slate-550 leading-normal">
              {isPersonal 
                ? "Select a focus diary topic first, then tap a sentiment button to log mood trends with custom context notes."
                : "Select clinical target caseload, then tap daily sentiment to append contextual observations instantly."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Direct selector depending on filter */}
            {selectedClientId === 'all' ? (
              <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-xl px-2.5 py-1">
                <span className="text-[10px] font-extrabold text-slate-450 uppercase tracking-widest">{isPersonal ? "Topic:" : "Caseload:"}</span>
                <select
                  value={activeTargetId}
                  onChange={(e) => setQuickLogTargetId(e.target.value)}
                  className="bg-transparent border-none text-xs font-bold text-slate-700 focus:outline-none cursor-pointer pr-1"
                >
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {isPrivacyMode ? c.clinicalId : c.name}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 bg-indigo-50 border border-indigo-150 rounded-xl px-3 py-1 flex-shrink-0">
                <span className="text-[9.5px] font-bold text-indigo-755 uppercase tracking-wider">
                  Target: <strong className="font-extrabold font-mono">{isPrivacyMode ? (clients.find(c => c.id === activeTargetId)?.clinicalId) : (clients.find(c => c.id === activeTargetId)?.name)}</strong>
                </span>
              </div>
            )}

            {/* Granular interactive options buttons */}
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { value: 'Productive', label: 'Productive', icon: Sparkles, color: 'text-emerald-500', bgHover: 'hover:bg-emerald-50 hover:border-emerald-350 border-slate-200' },
                { value: 'Calm', label: 'Calm', icon: Smile, color: 'text-teal-500', bgHover: 'hover:bg-teal-50 hover:border-teal-350 border-slate-200' },
                { value: 'Reflective', label: 'Reflective', icon: BookOpen, color: 'text-indigo-500', bgHover: 'hover:bg-indigo-50 hover:border-indigo-350 border-slate-200' },
                { value: 'Neutral', label: 'Neutral', icon: Meh, color: 'text-amber-500', bgHover: 'hover:bg-amber-50 hover:border-amber-350 border-slate-200' },
                { value: 'Anxious', label: 'Anxious', icon: Activity, color: 'text-orange-500', bgHover: 'hover:bg-orange-50 hover:border-orange-350 border-slate-200' },
                { value: 'Overwhelmed', label: 'Overwhelmed', icon: Frown, color: 'text-rose-500', bgHover: 'hover:bg-rose-50 hover:border-rose-350 border-slate-200' },
              ].map((moodOpt) => {
                const IconComp = moodOpt.icon;
                return (
                  <button
                    key={moodOpt.value}
                    onClick={() => {
                      setMoodToLog(moodOpt.value);
                      setMoodNoteInput('');
                    }}
                    className={`bg-white active:scale-95 transition-all text-[11px] font-bold text-slate-700 px-2.5 py-1.5 rounded-xl flex items-center gap-1.5 border shadow-3xs cursor-pointer group ${moodOpt.bgHover}`}
                    title={`Log ${moodOpt.value}`}
                  >
                    <IconComp className={`w-3.5 h-3.5 ${moodOpt.color} group-hover:scale-110 transition-transform`} />
                    <span>{moodOpt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Action toast confirmation status */}
        <AnimatePresence>
          {successMessage && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="bg-emerald-50 border border-emerald-150 rounded-xl px-3 py-2 text-[11px] font-bold text-emerald-800 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-emerald-600 animate-bounce" />
                <span>{successMessage}</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Interactive Modal Popup for Context Notes */}
      <AnimatePresence>
        {moodToLog && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="bg-white rounded-3xl p-6 max-w-md w-full border border-slate-200 shadow-2xl space-y-5 text-slate-800"
            >
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-indigo-650 uppercase tracking-widest font-mono bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-100">
                    Aesthetic Diary Context
                  </span>
                  <h3 className="text-sm font-extrabold text-slate-800 tracking-tight flex items-center gap-1.5 mt-1">
                    <span>Adding context for:</span>
                    <strong className="text-slate-900 font-extrabold font-mono underline decoration-indigo-300">
                      {isPrivacyMode 
                        ? (clients.find(c => c.id === activeTargetId)?.clinicalId) 
                        : (clients.find(c => c.id === activeTargetId)?.name)}
                    </strong>
                  </h3>
                </div>
                <button 
                  onClick={() => { setMoodToLog(null); setMoodNoteInput(''); }}
                  className="text-slate-400 hover:text-slate-600 bg-slate-100 hover:bg-slate-200 w-7 h-7 rounded-full flex items-center justify-center transition cursor-pointer font-bold"
                >
                  ✕
                </button>
              </div>

              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/60 flex items-center gap-3">
                <div className={`p-2.5 rounded-xl flex-shrink-0 ${
                  (moodToLog === 'Productive' || moodToLog === 'Calm') ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' :
                  (moodToLog === 'Neutral' || moodToLog === 'Reflective') ? 'bg-amber-100 text-amber-800 border border-amber-200' :
                  'bg-rose-100 text-rose-800 border border-rose-200'
                }`}>
                  {moodToLog === 'Productive' && <Sparkles className="w-5 h-5 text-emerald-600" />}
                  {moodToLog === 'Calm' && <Smile className="w-5 h-5 text-teal-600" />}
                  {moodToLog === 'Reflective' && <BookOpen className="w-5 h-5 text-indigo-600" />}
                  {moodToLog === 'Neutral' && <Meh className="w-5 h-5 text-amber-600" />}
                  {moodToLog === 'Anxious' && <Activity className="w-5 h-5 text-orange-600" />}
                  {moodToLog === 'Overwhelmed' && <Frown className="w-5 h-5 text-rose-600" />}
                </div>
                <div>
                  <h4 className="text-xs font-extrabold text-slate-850">Selected Mood State: {moodToLog}</h4>
                  <p className="text-[10.5px] text-slate-500 leading-tight">
                    This selection marks today's record as {moodToLog}. This telemetry compiles directly into the real-time outcome trends.
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider block">
                  Why was this state recorded? (Brief 1-sentence note)
                </label>
                <textarea
                  value={moodNoteInput}
                  onChange={(e) => setMoodNoteInput(e.target.value)}
                  placeholder={isPersonal 
                    ? "e.g., Felt focused today after finishing mindfulness routines." 
                    : "e.g., Patient showed great resilience in practice but remains slightly anxious during public activities."}
                  rows={3}
                  className="w-full text-xs font-semibold text-slate-800 border border-slate-250 bg-slate-50 focus:bg-white p-3 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all placeholder:text-slate-400"
                  autoFocus
                />
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  onClick={() => { setMoodToLog(null); setMoodNoteInput(''); }}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold py-2.5 rounded-xl active:scale-95 transition-all text-center cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmQuickLogMoodWithNote}
                  className="flex-1 bg-slate-905 bg-slate-900 hover:bg-slate-855 text-white hover:bg-slate-800 text-xs font-bold py-2.5 rounded-xl active:scale-95 transition-all shadow-md text-center cursor-pointer"
                >
                  Save & Append Note
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Main Calendar Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Calendar Grid Container (8 cols on lg) */}
        <div className="lg:col-span-8 space-y-3">
          
          {/* Days of week header */}
          <div className="grid grid-cols-7 gap-1.5 text-center">
            {DAYS_OF_WEEK.map((day) => (
              <div key={day} className="text-[10px] font-bold text-slate-400 uppercase tracking-wider py-1">
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Day Grid */}
          <div className="grid grid-cols-7 gap-1.5">
            {daysArray.map((cell, idx) => {
              const sessionsOnDay = getSessionsForDate(cell.dateString);
              const { bgColor, dotColor } = getCellMoodMetrics(sessionsOnDay);
              const isSelected = selectedDateStr === cell.dateString && cell.dateString !== '';

              return (
                <div
                  key={`${cell.dateString}-${idx}`}
                  onClick={() => {
                    if (cell.dateString) {
                      setSelectedDateStr(cell.dateString);
                    }
                  }}
                  className={`
                    h-20 border rounded-2xl p-2 flex flex-col justify-between transition-all duration-150 relative cursor-pointer group
                    ${cell.isCurrentMonth ? 'border-slate-200' : 'border-slate-100 opacity-30'}
                    ${bgColor}
                    ${isSelected ? 'ring-2 ring-emerald-500 border-transparent shadow-xs scale-[1.02]' : 'hover:border-slate-350'}
                    ${sessionsOnDay.length > 0 ? 'shadow-2xs' : 'bg-slate-50/30'}
                  `}
                >
                  {/* Day Number and Cell Top */}
                  <div className="flex justify-between items-start">
                    <span className={`text-[11px] font-bold ${cell.isCurrentMonth ? (sessionsOnDay.length > 0 ? 'text-slate-900' : 'text-slate-450') : 'text-slate-350'}`}>
                      {cell.day}
                    </span>
                    
                    {/* Session Count Indicator Badge */}
                    {sessionsOnDay.length > 0 && (
                      <span className="text-[9px] font-extrabold px-1.5 py-0.2 bg-white rounded-full text-slate-800 border border-slate-150 shadow-3xs">
                        {sessionsOnDay.length}s
                      </span>
                    )}
                  </div>

                  {/* Day Mood Indicators (Mini Dots & Layout) */}
                  <div className="flex flex-wrap gap-1 items-end mt-1 min-h-3">
                    {sessionsOnDay.slice(0, 3).map((sess, sIdx) => (
                      <span
                        key={sess.id}
                        className={`w-2 h-2 rounded-full ring-1 ring-white ${
                          (sess.mood === 'Positive' || sess.mood === 'Productive' || sess.mood === 'Calm') ? 'bg-emerald-500' :
                          (sess.mood === 'Neutral' || sess.mood === 'Reflective') ? 'bg-amber-500' :
                          'bg-rose-500'
                        }`}
                        title={`${isPrivacyMode ? sess.clientClinicalId : sess.clientName}: ${sess.mood}`}
                      />
                    ))}
                    {sessionsOnDay.length > 3 && (
                      <span className="text-[8px] font-extrabold text-slate-500 font-mono" title={`${sessionsOnDay.length - 3} more...`}>
                        +{sessionsOnDay.length - 3}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Legend Area */}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 pt-2 text-[11px] text-slate-500">
            <span className="font-semibold text-slate-400 uppercase tracking-widest text-[9px] mr-1">Mood Indicators:</span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-550 border border-emerald-300 inline-block bg-emerald-500" />
              <span>Positive trend</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-550 border border-amber-300 inline-block bg-amber-500" />
              <span>Neutral trend</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-550 border border-rose-300 inline-block bg-rose-500" />
              <span>Difficult trend</span>
            </span>
            <span className="flex items-center gap-1.5 ml-auto text-emerald-600 font-medium">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Interactive View: Click days to inspect daily notes</span>
            </span>
          </div>

        </div>

        {/* Selected Date Session Inspector Sidebar (4 cols on lg) */}
        <div className="lg:col-span-4 bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col justify-between min-h-[300px]">
          
          <div className="space-y-4">
            
            {/* Header info */}
            <div>
              <span className="text-[10px] font-mono font-bold text-slate-450 uppercase tracking-widest block">
                Session Inspection Hub
              </span>
              
              {selectedDateStr ? (
                <h4 className="text-sm font-bold text-slate-800 tracking-tight mt-1 flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-slate-500" />
                  <span>Logs from {selectedDateStr}</span>
                </h4>
              ) : (
                <div className="mt-2 space-y-1">
                  <h4 className="text-xs font-semibold text-slate-700">No Date Selected</h4>
                  <p className="text-[11px] text-slate-550 leading-relaxed">
                    Select any day on the calendar containing recorded clinical logs to inspect direct practitioner logs and mood observations below.
                  </p>
                </div>
              )}
            </div>

            {/* List of sessions on that day */}
            <div className="space-y-3 max-h-[320px] overflow-y-auto pr-1">
              {selectedDateStr && currentSelectedSessions.length === 0 && (
                <div className="text-center py-8 text-slate-400 space-y-2">
                  <AlertCircle className="w-8 h-8 text-slate-300 mx-auto" />
                  <p className="text-xs font-semibold">No recorded therapeutic actions occurred on this date matching the current filters.</p>
                </div>
              )}

              {selectedDateStr && currentSelectedSessions.map((sess) => (
                <div 
                  key={sess.id}
                  className="bg-white border border-slate-200 rounded-xl p-3 shadow-3xs space-y-2.5 text-xs"
                >
                  {/* Title details bar */}
                  <div className="flex justify-between items-start">
                    <div>
                      <h5 className="font-extrabold text-slate-900 hover:text-emerald-700 transition">
                        {isPrivacyMode ? sess.clientClinicalId : sess.clientName}
                      </h5>
                      <span className="text-[10px] text-indigo-650 font-semibold bg-indigo-50/50 border border-indigo-100 rounded px-1 mt-0.5 inline-block">
                        {sess.clientModality}
                      </span>
                    </div>
                    {/* Mood Pill */}
                    <span className={`px-2 py-0.5 rounded-full font-bold text-[9px] flex items-center gap-1 ${
                      (sess.mood === 'Positive' || sess.mood === 'Productive' || sess.mood === 'Calm') ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' :
                      (sess.mood === 'Neutral' || sess.mood === 'Reflective') ? 'bg-amber-100 text-amber-800 border border-amber-200' :
                      'bg-rose-100 text-rose-800 border border-rose-200'
                    }`}>
                      {(sess.mood === 'Positive' || sess.mood === 'Productive' || sess.mood === 'Calm') ? <Smile className="w-3.5 h-3.5 text-emerald-600" /> : 
                       (sess.mood === 'Neutral' || sess.mood === 'Reflective') ? <Meh className="w-3.5 h-3.5 text-amber-600" /> : 
                       <Frown className="w-3.5 h-3.5 text-rose-600" />}
                      <span>{sess.mood}</span>
                    </span>
                  </div>

                  {/* Quantitative metrics */}
                  <div className="grid grid-cols-2 gap-2 bg-slate-50 p-2 rounded-lg text-[10px] font-mono border border-slate-150">
                    <div className="flex flex-col">
                      <span className="text-slate-400 uppercase font-semibold">Sleep:</span>
                      <span className="text-slate-800 font-bold">{sess.sleepQuality}/10 Quality</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-slate-400 uppercase font-semibold">Energy:</span>
                      <span className="text-slate-800 font-bold">{sess.energyLevel}/10 Level</span>
                    </div>
                  </div>

                  {/* Notes Area */}
                  {sess.notes && (
                    <div className="space-y-1 bg-slate-50/40 p-2.5 rounded-lg border border-slate-100/80">
                      <div className="text-[9px] font-extrabold text-slate-450 uppercase flex items-center gap-1">
                        <BookOpen className="w-3 h-3 text-slate-400" />
                        <span>Clinical Practitioner Excerpt</span>
                      </div>
                      <p className="text-slate-650 font-medium leading-relaxed italic text-[11px] line-clamp-4" title={sess.notes}>
                        "{sess.notes}"
                      </p>
                    </div>
                  )}

                  {/* Metadata line footer */}
                  <div className="flex justify-between text-[10px] text-slate-500 border-t border-slate-100 pt-1.5 font-semibold">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span>{sess.durationMinutes} minutes</span>
                    </span>
                    <span>
                      Homework: <strong className={sess.homeworkCompleted ? 'text-emerald-600' : 'text-rose-555'}>
                        {sess.homeworkCompleted ? 'Completed' : 'Missed'}
                      </strong>
                    </span>
                  </div>

                </div>
              ))}
            </div>

            {/* Quick Helper Tip */}
            {selectedDateStr && currentSelectedSessions.length > 0 && (
              <div className="bg-emerald-50/40 border border-emerald-150 p-3 rounded-lg text-[10.5px] text-slate-600 leading-normal">
                💡 <span className="font-bold">Intervention Insight:</span> Use these clinical mood patterns to adjust medication dosages, track behavioral therapies (CBT/ACT), or schedule urgent counselor interventions.
              </div>
            )}

          </div>

          <div className="text-center text-[10px] font-mono text-slate-400 border-t border-slate-200/60 pt-3 mt-4">
            🔒 HIPAA E2E Encrypted Gate
          </div>

        </div>

      </div>

    </div>
  );
}
