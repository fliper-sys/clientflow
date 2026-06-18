import React, { useState, useEffect } from 'react';
import { 
  BookOpen, 
  Plus, 
  Search, 
  Calendar, 
  Clock, 
  Award, 
  Bookmark, 
  CheckSquare, 
  Square, 
  User, 
  Heart, 
  Trash2, 
  Edit3, 
  Check, 
  Briefcase, 
  ChevronRight, 
  Sparkles, 
  AlertCircle,
  HelpCircle,
  Eye
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { PersonalDocSession } from '../types';

interface PersonalDocsPanelProps {
  isPrivacyMode: boolean;
  privacyBlurNotes?: boolean;
  privacyHoverReveal?: boolean;
}

const DEFAULT_PERSONAL_LOGS: PersonalDocSession[] = [
  {
    id: 'p-1',
    date: '2026-06-12',
    title: 'Clinical Supervision Session with Dr. Evelyn Carter',
    category: 'Supervision Notes',
    durationMinutes: 50,
    moodLevel: 'Energized',
    notes: 'Reviewed current boundary management techniques for client CF-2093. Evelyn recommended focusing on pacing strategies rather than rushed solution frameworks. Also discussed managing internal somatic response patterns during difficult bereavement discussions. Explored structured imagery rehearsal for Sleep-Hygiene guidance.',
    actionItems: [
      'Incorporate 3-minute somatic reset at session opening',
      'Acquire printable grief waves imagery worksheets'
    ]
  },
  {
    id: 'p-2',
    date: '2026-06-10',
    title: 'Webinar: Cognitive Behavioral Interventions for Insomnia',
    category: 'Continuing Education',
    durationMinutes: 90,
    moodLevel: 'Balanced',
    notes: 'Completed 1.5 CE credits on CBT-I guidelines. Main takeaways revolved around strict sleep-restriction techniques and breaking negative association loops with bed environments. We also studied the clinical efficacy of combining actigraphy with journal tracking.',
    actionItems: [
      'Update intake sleep baseline questions with circadian sleep anchors',
      'Share digital curfew template with new referrals'
    ]
  },
  {
    id: 'p-3',
    date: '2026-06-08',
    title: 'Mid-Year Self-Care & Burnout Assessment Check-in',
    category: 'Self-Care & Burnout',
    durationMinutes: 30,
    moodLevel: 'Fatigued',
    notes: 'Felt noticeable mental fatigue during late-afternoon casework. Recognized the subtle symptoms of boundary creep (answering direct medical emails outside clinic hours). Committed to setting strict notifications disable timers from 7:00 PM onwards.',
    actionItems: [
      'Set automated evening Do-Not-Disturbed schedule on phone',
      'Introduce a strict 15-minute screen-free gap between sessions'
    ]
  }
];

export default function PersonalDocsPanel({ 
  isPrivacyMode,
  privacyBlurNotes = true,
  privacyHoverReveal = true
}: PersonalDocsPanelProps) {
  const [isNotesRevealed, setIsNotesRevealed] = useState<boolean>(false);
  // Persistence state
  const [logs, setLogs] = useState<PersonalDocSession[]>(() => {
    const saved = localStorage.getItem('clientflow_personal_logs');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return DEFAULT_PERSONAL_LOGS;
      }
    }
    return DEFAULT_PERSONAL_LOGS;
  });

  // UI state
  const [selectedLogId, setSelectedLogId] = useState<string | null>('p-1');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [isEditing, setIsEditing] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  // Form states (Create/Edit)
  const [formTitle, setFormTitle] = useState('');
  const [formCategory, setFormCategory] = useState<PersonalDocSession['category']>('Clinical Reflection');
  const [formDate, setFormDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [formDuration, setFormDuration] = useState(50);
  const [formMood, setFormMood] = useState<PersonalDocSession['moodLevel']>('Balanced');
  const [formNotes, setFormNotes] = useState('');
  const [formActionInput, setFormActionInput] = useState('');
  const [formActionItems, setFormActionItems] = useState<string[]>([]);

  // Selected Log Reference
  const selectedLog = logs.find(log => log.id === selectedLogId) || logs[0] || null;

  useEffect(() => {
    setIsNotesRevealed(false);
  }, [selectedLogId]);

  // Persist logs changes to storage
  useEffect(() => {
    localStorage.setItem('clientflow_personal_logs', JSON.stringify(logs));
  }, [logs]);

  // Handle toggling sub-checklist items in-place (interactiveness!)
  const handleToggleActionItem = (logId: string, itemIdx: number) => {
    setLogs(prevLogs => prevLogs.map(log => {
      if (log.id === logId) {
        const updatedItems = [...log.actionItems];
        const item = updatedItems[itemIdx];
        if (item.startsWith('[✓] ')) {
          updatedItems[itemIdx] = item.replace('[✓] ', '');
        } else {
          updatedItems[itemIdx] = `[✓] ${item}`;
        }
        return { ...log, actionItems: updatedItems };
      }
      return log;
    }));
  };

  // Filter & Search Logic
  const filteredLogs = logs.filter(log => {
    const matchesCategory = selectedCategory === 'All' || log.category === selectedCategory;
    const searchLower = searchQuery.toLowerCase();
    const matchesSearch = log.title.toLowerCase().includes(searchLower) || 
                          log.notes.toLowerCase().includes(searchLower) ||
                          log.category.toLowerCase().includes(searchLower);
    return matchesCategory && matchesSearch;
  });

  // Form helper: add action item to temporary list
  const handleAddFormActionItem = () => {
    if (formActionInput.trim()) {
      setFormActionItems([...formActionItems, formActionInput.trim()]);
      setFormActionInput('');
    }
  };

  // Form helper: remove action item from temporary list
  const handleRemoveFormActionItem = (index: number) => {
    setFormActionItems(formActionItems.filter((_, idx) => idx !== index));
  };

  // Initiate Create mode
  const handleStartCreate = () => {
    setFormTitle('');
    setFormCategory('Clinical Reflection');
    setFormDate(new Date().toISOString().split('T')[0]);
    setFormDuration(45);
    setFormMood('Balanced');
    setFormNotes('');
    setFormActionInput('');
    setFormActionItems([]);
    setIsCreating(true);
    setIsEditing(false);
  };

  // Initiate Edit mode
  const handleStartEdit = () => {
    if (!selectedLog) return;
    setFormTitle(selectedLog.title);
    setFormCategory(selectedLog.category);
    setFormDate(selectedLog.date);
    setFormDuration(selectedLog.durationMinutes);
    setFormMood(selectedLog.moodLevel);
    setFormNotes(selectedLog.notes);
    setFormActionInput('');
    // Clean completed prefixes to edit cleanly
    setFormActionItems(selectedLog.actionItems.map(item => item.replace('[✓] ', '')));
    setIsEditing(true);
    setIsCreating(false);
  };

  // Save changes (Create or Edit)
  const handleSaveLogForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) return;

    if (isCreating) {
      const newLog: PersonalDocSession = {
        id: `p-${Date.now()}`,
        title: formTitle.trim(),
        category: formCategory,
        date: formDate,
        durationMinutes: Number(formDuration) || 45,
        moodLevel: formMood,
        notes: formNotes.trim(),
        actionItems: formActionItems
      };
      setLogs([newLog, ...logs]);
      setSelectedLogId(newLog.id);
      setIsCreating(false);
    } else if (isEditing && selectedLog) {
      setLogs(prevLogs => prevLogs.map(log => {
        if (log.id === selectedLog.id) {
          return {
            ...log,
            title: formTitle.trim(),
            category: formCategory,
            date: formDate,
            durationMinutes: Number(formDuration) || 45,
            moodLevel: formMood,
            notes: formNotes.trim(),
            actionItems: formActionItems
          };
        }
        return log;
      }));
      setIsEditing(false);
    }
  };

  // Delete Log
  const [deleteLogId, setDeleteLogId] = useState<string | null>(null);

  const handleDeleteLog = (id: string) => {
    setDeleteLogId(id);
  };

  const confirmDeleteLog = () => {
    if (deleteLogId) {
      const remaining = logs.filter(log => log.id !== deleteLogId);
      setLogs(remaining);
      if (remaining.length > 0) {
        setSelectedLogId(remaining[0].id);
      } else {
        setSelectedLogId(null);
      }
      setDeleteLogId(null);
    }
  };

  // Category visual themes mapping
  const getCategoryStyles = (category: string) => {
    switch(category) {
      case 'Clinical Reflection':
        return { bg: 'bg-emerald-50 text-emerald-800 border-emerald-100', dot: 'bg-emerald-500' };
      case 'Supervision Notes':
        return { bg: 'bg-indigo-50 text-indigo-800 border-indigo-100', dot: 'bg-indigo-500' };
      case 'Continuing Education':
        return { bg: 'bg-violet-50 text-violet-800 border-violet-100', dot: 'bg-violet-500' };
      case 'Administrative':
        return { bg: 'bg-slate-100 text-slate-800 border-slate-200', dot: 'bg-slate-500' };
      case 'Self-Care & Burnout':
        return { bg: 'bg-rose-50 text-rose-800 border-rose-100', dot: 'bg-rose-500' };
      default:
        return { bg: 'bg-slate-50 text-slate-700 border-slate-200', dot: 'bg-slate-400' };
    }
  };

  const getMoodEmojiAndLabel = (mood: PersonalDocSession['moodLevel']) => {
    switch (mood) {
      case 'Energized': return { icon: '⚡', label: 'Energized & Focused', color: 'text-indigo-650' };
      case 'Balanced': return { icon: '🧘', label: 'Balanced & Present', color: 'text-emerald-600' };
      case 'Fatigued': return { icon: '☕', label: 'Fatigued / Sleepy', color: 'text-amber-650' };
      case 'Exhausted': return { icon: '🔋', label: 'Somatic Demands / Low Charge', color: 'text-rose-650' };
    }
  };

  const CATEGORIES = ['All', 'Clinical Reflection', 'Supervision Notes', 'Continuing Education', 'Administrative', 'Self-Care & Burnout'];

  return (
    <div id="practitioner-personal-docs" className="bg-slate-50 border border-slate-200 rounded-3xl p-6 shadow-xs space-y-6 animate-fadeIn">
      
      {/* SECTION BANNER ADVERT HEADER */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <span className="text-[10px] font-mono font-bold text-emerald-650 bg-emerald-50 border border-emerald-100 rounded-md px-2.5 py-0.5 inline-block uppercase tracking-wider">
            Self-Supervision & Reflective Journal
          </span>
          <h2 className="text-lg font-extrabold text-slate-900 tracking-tight mt-1 flex items-center gap-2">
            <BookOpen className="text-emerald-500 w-5 h-5" />
            <span>Practitioner Space & Personal Documentation</span>
          </h2>
          <p className="text-[11.5px] text-slate-500 max-w-2xl mt-0.5">
            Document self-care, continuing education (CE), supervisor notes, or personal diary files. Keep your private practice reflections aligned and encrypted.
          </p>
        </div>

        <button
          onClick={handleStartCreate}
          className="bg-slate-900 hover:bg-slate-800 text-white rounded-xl px-4 py-2 text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-sm shrink-0 self-start md:self-center"
        >
          <Plus className="w-4 h-4" />
          <span>New Reflection Block</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* LEFT COLUMN: FILTERS, SEARCH AND LOGS LIST */}
        <div className="lg:col-span-5 space-y-4">
          
          {/* Search bar */}
          <div className="relative">
            <Search className="absolute left-3.5 top-2.5 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search reflections, seminar topics..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-xl pl-10 pr-4 py-2 text-xs font-medium text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          {/* Quick Filters Pill bar */}
          <div className="flex flex-wrap gap-1.5 overflow-x-auto pb-1 max-h-24">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1 rounded-full text-[10.5px] font-bold transition border tracking-tight whitespace-nowrap ${
                  selectedCategory === cat
                    ? 'bg-emerald-500 border-emerald-400 text-slate-950 font-extrabold'
                    : 'bg-white hover:bg-slate-100 border-slate-200 text-slate-600'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* List display */}
          <div className="space-y-2.5 max-h-[460px] overflow-y-auto pr-1">
            {filteredLogs.length === 0 ? (
              <div className="bg-white border border-slate-150 rounded-2xl p-8 text-center text-slate-400">
                <AlertCircle className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                <p className="text-xs font-semibold">No logs matched filters</p>
                <p className="text-[10px] text-slate-450 mt-1">Try resetting the category filter or searching different clinical topics.</p>
              </div>
            ) : (
              filteredLogs.map((log) => {
                const styles = getCategoryStyles(log.category);
                const isSelected = selectedLogId === log.id && !isCreating;
                const completedCount = log.actionItems.filter(item => item.startsWith('[✓] ')).length;

                return (
                  <div
                    key={log.id}
                    onClick={() => {
                      setSelectedLogId(log.id);
                      setIsCreating(false);
                      setIsEditing(false);
                    }}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer text-left ${
                      isSelected 
                        ? 'bg-white border-slate-800 ring-1 ring-slate-850 shadow-sm' 
                        : 'bg-white border-slate-200 hover:border-slate-350 hover:bg-slate-50/50'
                    }`}
                  >
                    <div className="flex justify-between items-start gap-2">
                      <span className={`px-2 py-0.5 rounded font-extrabold text-[9px] uppercase tracking-wider border ${styles.bg}`}>
                        {log.category}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400 font-bold flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-slate-350" />
                        {log.date}
                      </span>
                    </div>

                    <h4 className="text-xs font-bold text-slate-850 tracking-tight mt-2.5 line-clamp-2">
                      {isPrivacyMode ? "Redacted Personal Log Segment" : log.title}
                    </h4>

                    {/* Excerpt */}
                    <p className="text-[11px] text-slate-500 leading-relaxed mt-2 line-clamp-2">
                      {log.notes}
                    </p>

                    {/* Action checklist counter badge */}
                    <div className="flex items-center justify-between border-t border-slate-100 pt-2.5 mt-3 text-[10px] text-slate-400">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-slate-300" />
                        <span>{log.durationMinutes} mins reflective</span>
                      </span>
                      
                      {log.actionItems.length > 0 && (
                        <span className="bg-slate-50/80 border border-slate-150 rounded px-1.5 py-0.5 text-slate-600 font-bold">
                          💼 Takeaways: {completedCount}/{log.actionItems.length}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

        </div>

        {/* RIGHT COLUMN: PREVIEW FORM OR LOG DETAILS INSPECTION */}
        <div className="lg:col-span-7">
          <AnimatePresence mode="wait">
            
            {/* VIEW 1: CREATION AND EDIT FORM PANELS */}
            {(isCreating || isEditing) ? (
              <motion.form
                key="doc-form-editor"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                onSubmit={handleSaveLogForm}
                className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4 text-xs font-semibold text-slate-700 text-left"
              >
                <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                  <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                    <Edit3 className="w-4 h-4 text-emerald-500" />
                    <span>{isCreating ? "Record New Private Documentation Session" : "Edit Private Reflection Block"}</span>
                  </h3>
                  
                  <button
                    type="button"
                    onClick={() => {
                      setIsCreating(false);
                      setIsEditing(false);
                    }}
                    className="text-slate-400 hover:text-slate-600 font-bold"
                  >
                    Cancel
                  </button>
                </div>

                {/* Form Group 1 */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1">
                    <label className="text-slate-500 uppercase tracking-wider text-[9px] font-bold">Entry Title or Theme:</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Countertransference on Case CF-2093"
                      value={formTitle}
                      onChange={(e) => setFormTitle(e.target.value)}
                      className="border border-slate-200 rounded-lg px-2.5 py-2 focus:outline-none focus:ring-1 focus:ring-emerald-500 text-xs"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-slate-500 uppercase tracking-wider text-[9px] font-bold">Category Class:</label>
                    <select
                      value={formCategory}
                      onChange={(e) => setFormCategory(e.target.value as any)}
                      className="border border-slate-200 rounded-lg px-2.5 py-2 bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500 text-xs cursor-pointer"
                    >
                      <option value="Clinical Reflection">Clinical Reflection</option>
                      <option value="Supervision Notes">Supervision Notes</option>
                      <option value="Continuing Education">Continuing Education</option>
                      <option value="Administrative">Administrative</option>
                      <option value="Self-Care & Burnout">Self-Care & Burnout</option>
                    </select>
                  </div>
                </div>

                {/* Date and Duration */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="flex flex-col gap-1">
                    <label className="text-slate-500 uppercase tracking-wider text-[9px] font-bold">Log Date:</label>
                    <input
                      type="date"
                      required
                      value={formDate}
                      onChange={(e) => setFormDate(e.target.value)}
                      className="border border-slate-200 rounded-lg px-2.5 py-2 focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-slate-500 uppercase tracking-wider text-[9px] font-bold">Minutes Spent (Mins):</label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={formDuration}
                      onChange={(e) => setFormDuration(Number(e.target.value))}
                      className="border border-slate-200 rounded-lg px-2.5 py-2 focus:outline-none"
                    />
                  </div>

                  {/* Mood Selector check-ins */}
                  <div className="flex flex-col gap-1">
                    <label className="text-slate-500 uppercase tracking-wider text-[9px] font-bold">Reflective Energy State:</label>
                    <select
                      value={formMood}
                      onChange={(e) => setFormMood(e.target.value as any)}
                      className="border border-slate-200 rounded-lg px-2.5 py-2 bg-white focus:outline-none cursor-pointer"
                    >
                      <option value="Balanced">🧘 Balanced & Present</option>
                      <option value="Energized">⚡ Energized & Vigorous</option>
                      <option value="Fatigued">☕ Fatigued / Stretched</option>
                      <option value="Exhausted">🔋 Exhausted / low Charge</option>
                    </select>
                  </div>
                </div>

                {/* Main Narrative note input */}
                <div className="flex flex-col gap-1">
                  <label className="text-slate-500 uppercase tracking-wider text-[9px] font-bold">Reflection Documentation Notes:</label>
                  <textarea
                    rows={6}
                    required
                    placeholder="Enter exhaustive professional insights, session countertransference, questions for the supervisor, or personal feelings..."
                    value={formNotes}
                    onChange={(e) => setFormNotes(e.target.value)}
                    className="border border-slate-200 rounded-lg p-3 text-xs leading-relaxed focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>

                {/* Action Takeways items list sub-form */}
                <div className="space-y-2.5 bg-slate-50/50 p-3.5 rounded-xl border border-slate-200">
                  <span className="text-slate-500 uppercase tracking-wider text-[9px] font-bold block">
                    Action Items / Professional Takeaways Checklist:
                  </span>

                  {formActionItems.length > 0 && (
                    <ul className="space-y-1.5 text-xs">
                      {formActionItems.map((item, index) => (
                        <li key={index} className="flex justify-between items-center bg-white border border-slate-150 px-2.5 py-1 rounded-md">
                          <span className="text-slate-700 font-medium">{item}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveFormActionItem(index)}
                            className="text-rose-500 hover:text-rose-600 bg-rose-50 hover:bg-rose-100/50 p-1 rounded font-extrabold"
                          >
                            Remove
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Add specific takeaway task (e.g. Review EMDR logs in Week 4)"
                      value={formActionInput}
                      onChange={(e) => setFormActionInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddFormActionItem();
                        }
                      }}
                      className="flex-1 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleAddFormActionItem}
                      className="bg-slate-700 hover:bg-slate-800 text-white rounded-lg px-3 py-1.5 font-bold text-xs"
                    >
                      Add List
                    </button>
                  </div>
                </div>

                {/* Submit bar */}
                <div className="flex justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setIsCreating(false);
                      setIsEditing(false);
                    }}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-xl text-xs font-bold transition"
                  >
                    Cancel
                  </button>
                  
                  <button
                    type="submit"
                    className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-5 py-2 rounded-xl text-xs transition flex items-center gap-1 shadow-sm"
                  >
                    <Check className="w-4 h-4" />
                    <span>{isCreating ? "Record Entry" : "Save Reflections"}</span>
                  </button>
                </div>
              </motion.form>
            ) : (
              
              /* VIEW 2: FULL DETAILS INSPECTION PREVIEW WRAPPER */
              <motion.div
                key="doc-log-previewer"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col justify-between min-h-[440px] text-left"
              >
                {!selectedLog ? (
                  <div className="flex flex-col items-center justify-center text-center py-20 text-slate-400 my-auto">
                    <HelpCircle className="w-10 h-10 text-slate-300 mb-2" />
                    <p className="text-xs font-bold text-slate-600">No Journal Log Selected</p>
                    <p className="text-[10px] text-slate-450 mt-1 max-w-xs">
                      Please select an entry on the left column or click 'New Reflection Block' to start recording a personal study session.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    
                    {/* Top status bar detailing */}
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b pb-4 gap-2 border-slate-100">
                      <div>
                        {/* Meta badge line */}
                        <div className="flex items-center gap-3 text-[10px]">
                          <span className={`px-2.5 py-0.5 rounded-full font-extrabold uppercase tracking-wide border ${getCategoryStyles(selectedLog.category).bg}`}>
                            {selectedLog.category}
                          </span>
                          <span className="text-slate-400 font-mono font-bold flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5" />
                            <span>Date: {selectedLog.date}</span>
                          </span>
                          <span className="text-slate-400 font-mono font-bold flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" />
                            <span>{selectedLog.durationMinutes} mins reflective</span>
                          </span>
                        </div>

                        <h3 className="text-base font-extrabold text-slate-900 tracking-tight mt-3">
                          {isPrivacyMode ? "Redacted Personal Log Segment" : selectedLog.title}
                        </h3>
                      </div>

                      {/* Action buttons */}
                      <div className="flex items-center gap-1.5 justify-end shrink-0 pt-2 md:pt-0">
                        <button
                          onClick={handleStartEdit}
                          className="bg-slate-50 hover:bg-slate-200 text-slate-600 border border-slate-200 rounded-lg p-2 transition"
                          title="Edit documentation entry"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => handleDeleteLog(selectedLog.id)}
                          className="bg-rose-50 hover:bg-rose-100/50 text-rose-600 border border-rose-200 rounded-lg p-2 transition"
                          title="Delete entry from private list"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Mid metrics: reflective mood */}
                    <div className="p-3 bg-slate-50 border border-slate-150 rounded-xl flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-500 uppercase tracking-wider text-[9px]">Registered Self-Care Rating:</span>
                      
                      {(() => {
                        const mInfo = getMoodEmojiAndLabel(selectedLog.moodLevel);
                        return (
                          <div className={`font-bold flex items-center gap-1 ${mInfo.color}`}>
                            <span className="text-base">{mInfo.icon}</span>
                            <span>{mInfo.label}</span>
                          </div>
                        );
                      })()}
                    </div>

                    {/* Main Narrative notes */}
                    <div className="space-y-2">
                      <span className="text-slate-400 font-bold uppercase tracking-wider text-[9.5px] block">
                        Supervision Notes & Clinical Journal Content:
                      </span>
                      <div 
                        className="relative rounded-xl overflow-hidden group/privacy-note"
                        onMouseEnter={() => {
                          if (isPrivacyMode && privacyBlurNotes && privacyHoverReveal) {
                            setIsNotesRevealed(true);
                          }
                        }}
                        onMouseLeave={() => {
                          if (isPrivacyMode && privacyBlurNotes) {
                            setIsNotesRevealed(false);
                          }
                        }}
                        onClick={() => {
                          if (isPrivacyMode && privacyBlurNotes) {
                            setIsNotesRevealed(!isNotesRevealed);
                          }
                        }}
                      >
                        <p 
                          className="text-slate-700 text-xs font-semibold leading-relaxed whitespace-pre-wrap font-sans bg-emerald-50/15 border border-emerald-100 p-4 rounded-xl transition-all duration-300"
                          style={{
                            filter: (isPrivacyMode && privacyBlurNotes && !isNotesRevealed) ? 'blur(10px)' : 'none',
                            userSelect: (isPrivacyMode && privacyBlurNotes && !isNotesRevealed) ? 'none' : 'text'
                          }}
                        >
                          {selectedLog.notes}
                        </p>
                        {isPrivacyMode && privacyBlurNotes && !isNotesRevealed && (
                          <div className="absolute inset-0 bg-slate-50/30 backdrop-blur-[1px] flex flex-col items-center justify-center p-4 text-center cursor-pointer select-none">
                            <div className="bg-slate-900/90 hover:bg-slate-900 text-white px-3 py-2 rounded-xl flex items-center gap-1.5 shadow-md text-[10px] font-bold uppercase tracking-wider transition-all duration-200 ring-4 ring-white/50">
                              <Eye className="w-3.5 h-3.5 text-emerald-400" />
                              <span>{privacyHoverReveal ? 'Hover or Click to Reveal Private Log' : 'Click to Reveal Private Log'}</span>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* checklist Action Items Section */}
                    {selectedLog.actionItems.length > 0 && (
                      <div className="space-y-3 pt-2">
                        <div className="flex justify-between items-center">
                          <span className="text-slate-400 font-bold uppercase tracking-wider text-[9.5px] block">
                            Takeaways / Personal Action Checklist ({selectedLog.actionItems.filter(i => i.startsWith('[✓] ')).length}/{selectedLog.actionItems.length}):
                          </span>
                          <span className="text-[10px] text-emerald-600 font-bold">Click box to cross item out</span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                          {selectedLog.actionItems.map((item, idx) => {
                            const isCompleted = item.startsWith('[✓] ');
                            const cleanText = item.replace('[✓] ', '');
                            
                            return (
                              <div
                                key={idx}
                                onClick={() => handleToggleActionItem(selectedLog.id, idx)}
                                className={`p-3 rounded-xl border flex items-center gap-2.5 cursor-pointer select-none transition ${
                                  isCompleted 
                                    ? 'bg-slate-50/50 border-slate-150 text-slate-450 text-slate-400' 
                                    : 'bg-white border-slate-200 text-slate-700 hover:border-slate-350 hover:bg-slate-50/30'
                                }`}
                              >
                                {isCompleted ? (
                                  <CheckSquare className="w-4 h-4 text-emerald-500 shrink-0" />
                                ) : (
                                  <Square className="w-4 h-4 text-slate-300 shrink-0" />
                                )}

                                <p className={`text-xs font-bold leading-normal ${isCompleted ? 'line-through text-slate-400' : 'text-slate-755'}`}>
                                  {cleanText}
                                </p>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Quick E2E info footer */}
                    <div className="flex justify-between items-center text-[10px] text-slate-400 font-semibold border-t border-slate-100 pt-4">
                      <span>Reflective Journal ID: <strong className="font-mono">{selectedLog.id}</strong></span>
                      <span className="text-indigo-600 flex items-center gap-1">
                        <Sparkles className="w-3 h-3" />
                        <span>Practice reflections are private and non-disclosed to clients</span>
                      </span>
                    </div>

                  </div>
                )}
              </motion.div>
            )}

          </AnimatePresence>
        </div>

      </div>

      {/* Custom dialog modal to bypass browser confirm modal limitations of sandboxed iframe environment */}
      <AnimatePresence>
        {deleteLogId && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 z-55"
            id="docs-delete-modal-overlay"
          >
            <motion.div 
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 w-full max-w-sm shadow-2xl relative"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="bg-rose-100 dark:bg-rose-500/10 text-rose-600 p-2.5 rounded-xl">
                  <Trash2 className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white text-sm">Delete Documentation?</h4>
                  <p className="text-[10.5px] text-slate-400 mt-0.5 font-medium">This clinical journal entry will be permanently deleted.</p>
                </div>
              </div>

              <div className="bg-slate-50 dark:bg-slate-900/50 p-3 rounded-xl border border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400 font-mono mb-4 leading-relaxed line-clamp-3">
                "{logs.find(l => l.id === deleteLogId)?.title}"
              </div>

              <div className="flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setDeleteLogId(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-xl transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={confirmDeleteLog}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-xl transition cursor-pointer"
                >
                  Permanently Delete
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
