/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Plus, 
  Search, 
  Calendar, 
  Users, 
  User,
  TrendingUp, 
  Lock, 
  Unlock, 
  Wifi, 
  WifiOff, 
  CloudCheck, 
  FileText, 
  LayoutDashboard, 
  Play, 
  Pause, 
  CheckCircle, 
  Settings, 
  Eye, 
  EyeOff, 
  Volume2, 
  Mic, 
  MicOff, 
  LogOut, 
  Filter,
  MapPin, 
  Sparkles, 
  BookOpen, 
  Download, 
  UserPlus, 
  X, 
  Clock, 
  Mail, 
  Phone, 
  ShieldAlert, 
  Flame, 
  UserCheck, 
  FileEdit, 
  PlusCircle,
  AlertTriangle,
  RotateCcw,
  Columns,
  ArrowRight,
  GitCompare,
  GripVertical,
  Target,
  Trophy,
  Moon,
  Sun,
} from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, BarChart, Bar, Cell, ReferenceArea } from 'recharts';
import { motion, AnimatePresence } from 'motion/react';

// Types & Initial Data
import { ClientProfile, SessionLog, CalendarEvent, AIBrief, MediaAttachment, GoalTrackerItem } from './types';
import { INITIAL_CLIENTS, INITIAL_CALENDAR } from './initialData';

// Subcomponents
import LockScreen from './components/LockScreen';
import AnnotatedMediaBoard from './components/AnnotatedMediaBoard';
import MoodTrendsCalendar from './components/MoodTrendsCalendar';
import PersonalDocsPanel from './components/PersonalDocsPanel';
import SettingsPanel from './components/SettingsPanel';
import PractitionerOnboarding from './components/PractitionerOnboarding';
import Avatar from './components/Avatar';

const ANIMATED_BITMOJIS = [
  "https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExMzlzYnhrMGtyenNzZHhtMjg0ZjFzb2JmNDF0ZzhvdmNxNnpiYzZzMSZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9cw/L3W2vFz8fHl4T6g8gS/giphy.gif", // Waving boy
  "https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExbWpweHFhcDNhNGRrNzN6M2ZhbXJndG95Z3pxdWt0OXBhMnAxbmswMiZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9cw/Vbd8eCrzQsh6p60fVP/giphy.gif", // Waving girl
  "https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExMXZudjRraTFsNXQyeWwwYWZnbTJub2Y2ZDJ1MzR5bXB3bDR0ZWZudSZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9cw/hW7gq5T8zK1eomf1eH/giphy.gif", // Blinking girl
  "https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExMTIyamlqMmlwdzYyeHZyMTZyYTh6aGR3NWtlZ3N1YXZyandtcDgwaiZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9cw/uWYyZ86U7p8fS674jY/giphy.gif", // Laptop coding boy
  "https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExMnllYnV1M2Q0b3pxaG9na2Y5ZXF6MnloMTYxOXpyY3Vub2o0ZmE4YyZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9cw/eNu6W91XFwBby5N5jV/giphy.gif", // Thinking girl
  "https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExNWVpODRkdnFlZnhtOXltdHYyd3BwbnZobzNuOWozaXZ3czN6NXpyZyZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9cw/X8u8oKk6lGCOpE7hY5/giphy.gif", // Heart eyes girl
  "https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExbTdwcGdyNHF1cnRwNjB0Nmlidm1xazg1YjA3NWZpeWlyc3MwcWFzeCZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9cw/gLpA6o2bK5jA0v2AAs/giphy.gif", // Thumbs up boy
  "https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExMTYwenYxZHdrZHoxajJyd3R5MmZzZXZndjRycTZpdDdzMjRxNnhlZiZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9cw/j4eKoz2bB1fA1V2NnB/giphy.gif", // Coffee mug boy
  "https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExbW81bWYwdWttNW90YmhyY2pnemV4bWVwZWtrYXg2OGphcmxlMzl0cCZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9cw/3oKIPnAiaWToIatK92/giphy.gif", // MacBook typing girl
  "https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExMzFmeXZzYWNscHBtMHh1NXpyNTU2amVvN3RxbHJpcXgyc2l0YnR0OSZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9cw/93dV3beSg7gT8N8atG/giphy.gif"  // Happy laughing girl
];

export default function App() {
  // Practitioner Accounts Registry (Multi-profile Support)
  const [practitioners, setPractitioners] = useState<any[]>(() => {
    const saved = localStorage.getItem('clientflow_practitioners');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    // Migrate legacy profileData if present
    const legacy = localStorage.getItem('clientflow_profile_data');
    if (legacy) {
      try {
        const parsed = JSON.parse(legacy);
        if (parsed && parsed.fullName) {
          const profileWithId = { ...parsed, id: parsed.id || 'legacy' };
          const list = [profileWithId];
          localStorage.setItem('clientflow_practitioners', JSON.stringify(list));
          localStorage.setItem('clientflow_current_practitioner_id', profileWithId.id);
          return list;
        }
      } catch (e) {}
    }
    return [];
  });

  const [currentPractitionerId, setCurrentPractitionerId] = useState<string | null>(() => {
    const activeId = localStorage.getItem('clientflow_current_practitioner_id');
    if (activeId) return activeId;
    const legacy = localStorage.getItem('clientflow_profile_data');
    if (legacy) return 'legacy';
    return null;
  });

  const [isOnboardingNew, setIsOnboardingNew] = useState<boolean>(false);

  // Authentication & Global State
  const [isLocked, setIsLocked] = useState<boolean>(true);
  const [isPrivacyMode, setIsPrivacyMode] = useState<boolean>(false);
  const [showPrivacyConfig, setShowPrivacyConfig] = useState<boolean>(false);
  const [trendDateRange, setTrendDateRange] = useState<'week' | 'month' | 'year' | 'all'>('all');
  const [chartSelectedTag, setChartSelectedTag] = useState<string>('all');
  const [overlayCompareOther, setOverlayCompareOther] = useState<boolean>(false);
  const [refAreaLeft, setRefAreaLeft] = useState<string | null>(null);
  const [refAreaRight, setRefAreaRight] = useState<string | null>(null);
  const [zoomRange, setZoomRange] = useState<{ left: string; right: string } | null>(null);

  // Theme & Immersive App Mode
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('clientflow_dark_mode');
    return saved === 'true';
  });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const toggleDarkMode = () => {
    setIsDarkMode(prev => {
      const next = !prev;
      localStorage.setItem('clientflow_dark_mode', String(next));
      return next;
    });
  };

  const [privacyMaskNames, setPrivacyMaskNames] = useState<boolean>(() => {
    const saved = localStorage.getItem('clientflow_privacy_mask_names');
    return saved !== null ? saved === 'true' : true;
  });
  const [privacyBlurNotes, setPrivacyBlurNotes] = useState<boolean>(() => {
    const saved = localStorage.getItem('clientflow_privacy_blur_notes');
    return saved !== null ? saved === 'true' : true;
  });
  const [privacyObfuscateContact, setPrivacyObfuscateContact] = useState<boolean>(() => {
    const saved = localStorage.getItem('clientflow_privacy_obfuscate_contact');
    return saved !== null ? saved === 'true' : true;
  });
  const [privacyHoverReveal, setPrivacyHoverReveal] = useState<boolean>(() => {
    const saved = localStorage.getItem('clientflow_privacy_hover_reveal');
    return saved !== null ? saved === 'true' : true;
  });
  const [privacyPanicMode, setPrivacyPanicMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('clientflow_privacy_panic_mode');
    return saved !== null ? saved === 'true' : true;
  });

  // Privacy Auto-Trigger State and Refs
  const autoTriggerTimerRef = useRef<any>(null);
  const isAutoEngagedRef = useRef<boolean>(false);

  useEffect(() => {
    const startAutoTriggerTimer = () => {
      // Clear existing active interval/timer
      if (autoTriggerTimerRef.current) {
        clearTimeout(autoTriggerTimerRef.current);
      }
      // Start 60-second inactivity countdown
      autoTriggerTimerRef.current = setTimeout(() => {
        setIsPrivacyMode(true);
        isAutoEngagedRef.current = true;
      }, 60000);
    };

    const clearAutoTriggerTimer = () => {
      if (autoTriggerTimerRef.current) {
        clearTimeout(autoTriggerTimerRef.current);
        autoTriggerTimerRef.current = null;
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        startAutoTriggerTimer();
      } else {
        clearAutoTriggerTimer();
      }
    };

    const handleBlur = () => {
      startAutoTriggerTimer();
    };

    const handleFocus = () => {
      clearAutoTriggerTimer();
    };

    const handleUserInteraction = () => {
      clearAutoTriggerTimer();
      if (isAutoEngagedRef.current) {
        setIsPrivacyMode(false);
        isAutoEngagedRef.current = false;
      }
    };

    // Setup tab/window monitoring
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleBlur);
    window.addEventListener('focus', handleFocus);

    // Setup input/interaction monitoring
    window.addEventListener('mousemove', handleUserInteraction);
    window.addEventListener('click', handleUserInteraction);
    window.addEventListener('keydown', handleUserInteraction);
    window.addEventListener('touchstart', handleUserInteraction);
    window.addEventListener('pointerdown', handleUserInteraction);
    window.addEventListener('scroll', handleUserInteraction);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleBlur);
      window.removeEventListener('focus', handleFocus);
      
      window.removeEventListener('mousemove', handleUserInteraction);
      window.removeEventListener('click', handleUserInteraction);
      window.removeEventListener('keydown', handleUserInteraction);
      window.removeEventListener('touchstart', handleUserInteraction);
      window.removeEventListener('pointerdown', handleUserInteraction);
      window.removeEventListener('scroll', handleUserInteraction);
      
      clearAutoTriggerTimer();
    };
  }, []);
  const [isOffline, setIsOffline] = useState<boolean>(false);
  const [offlineSyncQueue, setOfflineSyncQueue] = useState<number>(0);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  
  // App UI State
  const [currentView, setCurrentView] = useState<'dashboard' | 'calendar' | 'clients' | 'analytics' | 'personalDocs' | 'settings'>('dashboard');
  const [profileData, setProfileData] = useState(() => {
    const saved = localStorage.getItem('clientflow_profile_data');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // ignore
      }
    }
    return {
      fullName: 'Dr. Lauren Bennett, PsyD',
      license: 'Licensed Clinical Psychologist (PsyD #48291)',
      practiceName: 'Bennett Psychological Services & Associates',
      specialties: ['Trauma-Informed EMDR', 'Cognitive Behavioral (CBT)', 'Mindfulness-Based Stress Reduction'],
      pin: '1234',
      email: 'dr.lauren@clientflow.com',
      phone: '+1 (555) 345-4829',
      workHoursStart: '09:00',
      workHoursEnd: '17:00',
      motto: 'Dedicated to providing evidence-based, compassionate care. Helping clients build resilience, align goals, and navigate life\'s complexities in a secure therapeutic space.',
      avatarUrl: 'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExbWpweHFhcDNhNGRrNzN6M2ZhbXJndG95Z3pxdWt0OXBhMnAxbmswMiZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9cw/Vbd8eCrzQsh6p60fVP/giphy.gif',
      maxCaseload: 25,
      alertSound: 'classic-chime'
    };
  });

  const isPersonal = profileData?.perspective === 'personal';
  const patientTerm = isPersonal ? 'Topic' : 'Client';
  const patientsTerm = isPersonal ? 'Topics' : 'Clients';
  const caseloadTerm = isPersonal ? 'Personal Diary & Focus' : 'Client Caseload Master';
  const practiceTerm = isPersonal ? 'Growth Analytics' : 'Practice Insights';
  const scheduleTerm = isPersonal ? 'My Day Planner' : 'Schedule & Briefs';

  const [clients, setClients] = useState<ClientProfile[]>(() => {
    const saved = localStorage.getItem('clientflow_clients');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    const sandboxForce = localStorage.getItem('clientflow_sandbox_active');
    return sandboxForce === 'true' ? INITIAL_CLIENTS : [];
  });
  const [calendar, setCalendar] = useState<CalendarEvent[]>(() => {
    const saved = localStorage.getItem('clientflow_calendar');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    const sandboxForce = localStorage.getItem('clientflow_sandbox_active');
    return sandboxForce === 'true' ? INITIAL_CALENDAR : [];
  });

  // Load siloed practitioner workspace resources on choice switch
  useEffect(() => {
    if (currentPractitionerId) {
      const activePractitioner = practitioners.find(p => p.id === currentPractitionerId);
      if (activePractitioner) {
        setProfileData(activePractitioner);
        localStorage.setItem('clientflow_profile_data', JSON.stringify(activePractitioner));
        localStorage.setItem('clientflow_custom_pin', activePractitioner.pin);
      }

      const storedClients = localStorage.getItem(`clientflow_clients_${currentPractitionerId}`);
      if (storedClients) {
        try {
          setClients(JSON.parse(storedClients));
        } catch (e) {
          setClients([]);
        }
      } else {
        const sandboxForce = localStorage.getItem('clientflow_sandbox_active');
        if (sandboxForce === 'true') {
          setClients(INITIAL_CLIENTS);
        } else {
          setClients([]);
        }
      }

      const storedCalendar = localStorage.getItem(`clientflow_calendar_${currentPractitionerId}`);
      if (storedCalendar) {
        try {
          setCalendar(JSON.parse(storedCalendar));
        } catch (e) {
          setCalendar([]);
        }
      } else {
        const sandboxForce = localStorage.getItem('clientflow_sandbox_active');
        if (sandboxForce === 'true') {
          setCalendar(INITIAL_CALENDAR);
        } else {
          setCalendar([]);
        }
      }
    }
  }, [currentPractitionerId]);

  // Sync back to local storage on edits
  useEffect(() => {
    if (currentPractitionerId) {
      localStorage.setItem(`clientflow_clients_${currentPractitionerId}`, JSON.stringify(clients));
      localStorage.setItem('clientflow_clients', JSON.stringify(clients));
    }
  }, [clients, currentPractitionerId]);

  useEffect(() => {
    if (currentPractitionerId) {
      localStorage.setItem(`clientflow_calendar_${currentPractitionerId}`, JSON.stringify(calendar));
      localStorage.setItem('clientflow_calendar', JSON.stringify(calendar));
    }
  }, [calendar, currentPractitionerId]);

  useEffect(() => {
    if (currentPractitionerId && profileData) {
      localStorage.setItem('clientflow_profile_data', JSON.stringify(profileData));
      
      const index = practitioners.findIndex(p => p.id === currentPractitionerId);
      if (index !== -1) {
        const updated = [...practitioners];
        const mergedObj = { ...profileData, id: currentPractitionerId };
        if (JSON.stringify(updated[index]) !== JSON.stringify(mergedObj)) {
          updated[index] = mergedObj;
          setPractitioners(updated);
          localStorage.setItem('clientflow_practitioners', JSON.stringify(updated));
        }
      }
    }
  }, [profileData, currentPractitionerId]);

  const handleOnboardComplete = (profile: any, mode: 'sandbox' | 'clean') => {
    const newId = String(Date.now());
    const completeProfileObj = { ...profile, id: newId };
    
    // Save to lists
    const updatedPractitioners = [...practitioners, completeProfileObj];
    setPractitioners(updatedPractitioners);
    localStorage.setItem('clientflow_practitioners', JSON.stringify(updatedPractitioners));

    // Save active practitioner
    setCurrentPractitionerId(newId);
    localStorage.setItem('clientflow_current_practitioner_id', newId);

    // Save active profile_data for standard backward legacy compatibility inside lock screen and other components
    setProfileData(completeProfileObj);
    localStorage.setItem('clientflow_profile_data', JSON.stringify(completeProfileObj));

    // Configure Lock PIN inside LockScreen custom properties
    localStorage.setItem('clientflow_custom_pin', profile.pin);

    // Save environment sandbox mode select
    if (mode === 'sandbox') {
      localStorage.setItem('clientflow_sandbox_active', 'true');
      setClients(INITIAL_CLIENTS);
      localStorage.setItem(`clientflow_clients_${newId}`, JSON.stringify(INITIAL_CLIENTS));
      localStorage.setItem('clientflow_clients', JSON.stringify(INITIAL_CLIENTS));
      setCalendar(INITIAL_CALENDAR);
      localStorage.setItem(`clientflow_calendar_${newId}`, JSON.stringify(INITIAL_CALENDAR));
      localStorage.setItem('clientflow_calendar', JSON.stringify(INITIAL_CALENDAR));
    } else {
      localStorage.setItem('clientflow_sandbox_active', 'false');
      setClients([]);
      localStorage.setItem(`clientflow_clients_${newId}`, JSON.stringify([]));
      localStorage.setItem('clientflow_clients', JSON.stringify([]));
      setCalendar([]);
      localStorage.setItem(`clientflow_calendar_${newId}`, JSON.stringify([]));
      localStorage.setItem('clientflow_calendar', JSON.stringify([]));
    }

    // Set lock to screen
    setIsLocked(false);
  };

  const [showWipeSandboxConfirm, setShowWipeSandboxConfirm] = useState(false);

  const handleClearToRealData = () => {
    setShowWipeSandboxConfirm(true);
  };

  const confirmClearToRealData = () => {
    localStorage.setItem('clientflow_sandbox_active', 'false');
    localStorage.setItem('clientflow_clients', JSON.stringify([]));
    localStorage.setItem('clientflow_calendar', JSON.stringify([]));
    setClients([]);
    setCalendar([]);
    setSelectedClient(null);
    setLoggingSessionClient(null);
    setShowWipeSandboxConfirm(false);
  };

  const handleRestoreDemoData = () => {
    localStorage.setItem('clientflow_sandbox_active', 'true');
    localStorage.setItem('clientflow_clients', JSON.stringify(INITIAL_CLIENTS));
    localStorage.setItem('clientflow_calendar', JSON.stringify(INITIAL_CALENDAR));
    setClients(INITIAL_CLIENTS);
    setCalendar(INITIAL_CALENDAR);
    setSelectedClient(null);
    setLoggingSessionClient(null);
  };

  // Dedicated HIPAA-aligned notifications / Toast messages inside sandbox iframe
  const [activeToast, setActiveToast] = useState<{ title: string; description: string; type?: 'success' | 'info' | 'warning' } | null>(null);

  const triggerToast = (title: string, description: string, type: 'success' | 'info' | 'warning' = 'success') => {
    setActiveToast({ title, description, type });
    setTimeout(() => {
      setActiveToast(prev => {
        if (prev && prev.title === title && prev.description === description) {
          return null;
        }
        return prev;
      });
    }, 4500);
  };

  // Client Selection & Detail View States
  const [selectedClient, setSelectedClient] = useState<ClientProfile | null>(null);
  const [clientSearch, setClientSearch] = useState<string>('');
  const [clientTagFilter, setClientTagFilter] = useState<string>('All');
  const [consultationSearchQuery, setConsultationSearchQuery] = useState<string>('');
  const [compareSessionIdA, setCompareSessionIdA] = useState<string>('');
  const [compareSessionIdB, setCompareSessionIdB] = useState<string>('');
  
  // Drag and Drop Session States
  const [draggedSessionId, setDraggedSessionId] = useState<string | null>(null);
  const [dragOverSessionId, setDragOverSessionId] = useState<string | null>(null);

  useEffect(() => {
    setConsultationSearchQuery('');
    if (selectedClient && selectedClient.history && selectedClient.history.length >= 2) {
      // Sort history by date ascending (oldest first) so that we compare a previous session with a later one.
      const sortedHistory = [...selectedClient.history].sort((a, b) => a.date.localeCompare(b.date));
      // Pre-populate Section A with second to last, Section B with latest
      setCompareSessionIdA(sortedHistory[sortedHistory.length - 2].id);
      setCompareSessionIdB(sortedHistory[sortedHistory.length - 1].id);
    } else {
      setCompareSessionIdA('');
      setCompareSessionIdB('');
    }
  }, [selectedClient?.id]);
  
  // AI Prep Brief State
  const [activeAIPrepBrief, setActiveAIPrepBrief] = useState<AIBrief | null>(null);
  const [loadingBrief, setLoadingBrief] = useState<boolean>(false);
  const [briefError, setBriefError] = useState<string | null>(null);

  // Active Session Form Mode
  const [loggingSessionClient, setLoggingSessionClient] = useState<ClientProfile | null>(null);
  const [sessionForm, setSessionForm] = useState({
    date: new Date().toISOString().split('T')[0],
    durationMinutes: 50,
    mood: 'Neutral' as 'Positive' | 'Neutral' | 'Difficult',
    energyLevel: 5,
    sleepQuality: 6,
    tagsText: '',
    sessionGoals: '',
    notes: '',
    homeworkCompleted: true,
    mediaUrlOption: 'maps_mindmap'
  });
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [isRecordingPaused, setIsRecordingPaused] = useState<boolean>(false);
  const [recordingProgress, setRecordingProgress] = useState(0);
  const [recordingSeconds, setRecordingSeconds] = useState<number>(0);
  const [showResetConfirm, setShowResetConfirm] = useState<boolean>(false);
  const wasRecordingRef = useRef<boolean>(false);

  const formatMMSSTime = (totalSeconds: number): string => {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  };

  // Active Media Editor state
  const [activeMediaDetails, setActiveMediaDetails] = useState<{
    client: ClientProfile;
    media: MediaAttachment;
  } | null>(null);

  // New Client Form state
  const [isAddingClient, setIsAddingClient] = useState<boolean>(false);
  const [newClientForm, setNewClientForm] = useState({
    name: '',
    goals: '',
    modality: 'CBT' as 'CBT' | 'ACT' | 'Psychodynamic' | 'Integrative' | 'Humanistic' | 'Coaching',
    phone: '',
    email: '',
    tagsText: '',
    sleepBaseline: 7,
    dob: '',
    address: '',
    sessionRate: 150,
    billingMethod: 'Self-Pay' as 'Self-Pay' | 'Insurance' | 'Sliding Scale',
    preferredFrequency: 'Weekly' as 'Weekly' | 'Bi-weekly' | 'Monthly' | 'As Needed',
    preferredSessionDay: 'Monday',
    referredBy: '',
    intakeDiagnosisCode: '',
    emergencyContactName: '',
    emergencyContactPhone: '',
    emergencyContactRelation: '',
    clinicalNotesSummary: ''
  });

  // Client profile edit form states
  const [isEditingClient, setIsEditingClient] = useState<boolean>(false);
  const [editClientForm, setEditClientForm] = useState<any>(null);

  // Browser Notification Settings
  const [notificationPermission, setNotificationPermission] = useState<string>(
    typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'default'
  );
  const [notifiedEvents, setNotifiedEvents] = useState<string[]>(() => {
    const saved = localStorage.getItem('clientflow_notified_events');
    return saved ? JSON.parse(saved) : [];
  });

  const requestNotificationPermission = async () => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      try {
        const existingPermission = Notification.permission;
        const permission = await Notification.requestPermission();
        setNotificationPermission(permission);
        if (permission === 'granted' && existingPermission !== 'granted') {
          new Notification(isPersonal ? "DiaryFlow Alerts Enabled" : "ClientFlow Alerts Enabled", {
            body: isPersonal 
              ? "You will now receive desktop notifications 15 minutes prior to scheduled reflection blocks."
              : "You will now receive desktop notifications 15 minutes prior to scheduled therapy sessions.",
            icon: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=100&auto=format&fit=crop"
          });
        }
      } catch (e) {
        console.error("Failed requesting notification permissions", e);
      }
    }
  };

  // Trigger permission request during the app's initialization or from the Dashboard view
  useEffect(() => {
    if (currentView === 'dashboard') {
      requestNotificationPermission();
    }
  }, [currentView]);

  // Request on app's initial mount
  useEffect(() => {
    requestNotificationPermission();
  }, []);

  useEffect(() => {
    localStorage.setItem('clientflow_notified_events', JSON.stringify(notifiedEvents));
  }, [notifiedEvents]);

  // Monitors the calendar state to automatically trigger browser notifications 15 minutes before an appointment starts
  useEffect(() => {
    const checkScheduleForNotifications = () => {
      if (typeof window === 'undefined' || !('Notification' in window) || Notification.permission !== 'granted') return;
      
      const now = new Date();
      
      // Sweep upcoming calendar appointments
      calendar.forEach(ev => {
        if (notifiedEvents.includes(ev.id)) return;
        
        const matchedClip = clients.find(c => c.id === ev.clientId);
        if (!matchedClip) return;
        
        try {
          // Parse ev.date & ev.time "HH:MM"
          const eventDateTime = new Date(`${ev.date}T${ev.time}:00`);
          const diffMs = eventDateTime.getTime() - now.getTime();
          const diffMins = diffMs / (1000 * 60);
          
          // Trigger if session starts in approximately 15 minutes (allowing 14.0 to 15.5 mins window)
          if (diffMins > 0 && diffMins <= 15.5 && diffMins >= 14.0) {
            new Notification(`Upcoming Session: ${isPrivacyMode ? matchedClip.clinicalId : matchedClip.name}`, {
              body: `Your ${ev.modality} session starts in 15 minutes (${ev.time}). Prepare your session brief now!`,
              icon: matchedClip.avatar
            });
            setNotifiedEvents(prev => [...prev, ev.id]);
          }
        } catch (err) {
          console.error("Error evaluating appointment notification clock", err);
        }
      });
    };

    checkScheduleForNotifications();
    const intervalId = setInterval(checkScheduleForNotifications, 15000); // Check every 15s to be precise
    return () => clearInterval(intervalId);
  }, [calendar, clients, notifiedEvents, isPrivacyMode]);

  // New Schedule Event form state
  const [isScheduling, setIsScheduling] = useState<boolean>(false);
  const [showProgressTooltip, setShowProgressTooltip] = useState<boolean>(false);
  const [scheduleForm, setScheduleForm] = useState({
    clientId: '1',
    time: '10:00',
    date: new Date().toISOString().split('T')[0],
    durationMinutes: 50,
    modality: 'Video' as 'Video' | 'In-person' | 'Phone'
  });

  // PDF Export visual representation state
  const [isExportingPDF, setIsExportingPDF] = useState<boolean>(false);
  const [exportedPdfContent, setExportedPdfContent] = useState<string | null>(null);

  // Persist edits back to localStorage whenever state changes
  useEffect(() => {
    localStorage.setItem('clientflow_clients', JSON.stringify(clients));
  }, [clients]);

  useEffect(() => {
    localStorage.setItem('clientflow_calendar', JSON.stringify(calendar));
  }, [calendar]);

  useEffect(() => {
    localStorage.setItem('clientflow_privacy_mask_names', String(privacyMaskNames));
  }, [privacyMaskNames]);

  useEffect(() => {
    localStorage.setItem('clientflow_privacy_blur_notes', String(privacyBlurNotes));
  }, [privacyBlurNotes]);

  useEffect(() => {
    localStorage.setItem('clientflow_privacy_obfuscate_contact', String(privacyObfuscateContact));
  }, [privacyObfuscateContact]);

  useEffect(() => {
    localStorage.setItem('clientflow_privacy_hover_reveal', String(privacyHoverReveal));
  }, [privacyHoverReveal]);

  useEffect(() => {
    localStorage.setItem('clientflow_privacy_panic_mode', String(privacyPanicMode));
  }, [privacyPanicMode]);

  // Double-Escape Emergency Lockout keypress listener
  useEffect(() => {
    let lastEscPress = 0;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && privacyPanicMode) {
        const now = Date.now();
        if (now - lastEscPress < 550) { // Double clicked Esc within 550ms
          setIsLocked(true);
          localStorage.setItem('clientflow_panic_triggered', 'true');
        }
        lastEscPress = now;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [privacyPanicMode]);

  // Voice recording simulation effect supporting pauses
  useEffect(() => {
    let timer: any;
    let secondsTimer: any;

    if (isRecording) {
      wasRecordingRef.current = true;

      if (!isRecordingPaused) {
        // Increment progress bar every 400ms (+4% each step)
        timer = setInterval(() => {
          setRecordingProgress((prev) => {
            if (prev >= 100) {
              setIsRecording(false);
              return 105; // complete threshold
            }
            return prev + 4;
          });
        }, 400);

        // Increment actual timer seconds every 1000ms
        secondsTimer = setInterval(() => {
          setRecordingSeconds((prev) => prev + 1);
        }, 1000);
      }
    } else {
      if (wasRecordingRef.current) {
        wasRecordingRef.current = false;
        setIsRecordingPaused(false);

        // Insert dynamic clinical progression transcripts matching custom client goals
        let simulatedText = "The client described feeling highly motivated today. Sleep and vitality metrics have stabilized close to baseline. We discussed setting positive interpersonal markers and practiced active emotional regulation exercises.";
        if (loggingSessionClient) {
          const name = loggingSessionClient.name;
          const focusGoal = loggingSessionClient.goals ? `regarding "${loggingSessionClient.goals.split('.')[0]}"` : "regarding their primary clinical objectives";
          if (loggingSessionClient.modality === 'CBT') {
            simulatedText = `${name} reported moderate fatigue but sleep has shown positive gains today. We reviewed CBT worksheets, discussed setting proactive evening boundary blocks ${focusGoal}, and set goals for next week.`;
          } else if (loggingSessionClient.modality === 'Psychodynamic') {
            simulatedText = `${name} explored underlying emotional blocks and expressed somatic tension ${focusGoal}. The consultation focused on connecting current reactions with past attachment patterns and practicing safe affective release.`;
          } else {
            simulatedText = `${name} exhibited active clinical progression during today's ${loggingSessionClient.modality} session. We reviewed sleep hygiene schedules, discussed progress ${focusGoal}, and practiced somatic down-regulation exercises.`;
          }
        }
        setSessionForm(prevForm => ({
          ...prevForm,
          notes: prevForm.notes ? `${prevForm.notes}\n\n[Transcribed note]: ${simulatedText}` : `[Transcribed note]: ${simulatedText}`
        }));
      }
    }

    return () => {
      clearInterval(timer);
      clearInterval(secondsTimer);
    };
  }, [isRecording, isRecordingPaused, loggingSessionClient]);

  // Offline handler simulates immediate sync saving
  const toggleOfflineMode = () => {
    if (isOffline) {
      // transitioning to Online: play a mock sync
      setIsSyncing(true);
      setTimeout(() => {
        setIsSyncing(false);
        setOfflineSyncQueue(0);
      }, 1000);
    }
    setIsOffline(!isOffline);
  };

  // Get or backfill structured goals from client session history
  const getClientGoals = (client: ClientProfile): GoalTrackerItem[] => {
    if (client.goalTracker && client.goalTracker.length > 0) {
      return client.goalTracker;
    }
    const collected: GoalTrackerItem[] = [];
    if (client.history) {
      const sortedHistory = [...client.history].sort((a, b) => a.date.localeCompare(b.date));
      sortedHistory.forEach(sess => {
        if (sess.sessionGoals) {
          const goals = sess.sessionGoals.split(/[,\n;]+/).map(g => g.trim()).filter(Boolean);
          goals.forEach((g, idx) => {
            if (!collected.some(item => item.text.toLowerCase() === g.toLowerCase())) {
              collected.push({
                id: `goal-${sess.id || 'init'}-${idx}`,
                text: g,
                status: 'Pending',
                createdAt: sess.date,
                sourceSessionId: sess.id,
              });
            }
          });
        }
      });
    }
    return collected;
  };

  // Toggle active/completed status of goals
  const handleToggleGoalStatus = (clientId: string, goalId: string) => {
    const updatedClients = clients.map(c => {
      if (c.id === clientId) {
        const currentList = c.goalTracker && c.goalTracker.length > 0 ? c.goalTracker : getClientGoals(c);
        const updatedList = currentList.map(g => {
          if (g.id === goalId) {
            const newStatus = g.status === 'Pending' ? 'Achieved' : 'Pending';
            return { ...g, status: newStatus as 'Pending' | 'Achieved' };
          }
          return g;
        });
        return { ...c, goalTracker: updatedList };
      }
      return c;
    });
    
    setClients(updatedClients);
    
    const freshClient = updatedClients.find(c => c.id === clientId);
    if (freshClient) {
      setSelectedClient(freshClient);
    }
  };

  // Trigger Pre-Session AI Brief from Server
  const handleFetchAIBrief = async (client: ClientProfile) => {
    setLoadingBrief(true);
    setBriefError(null);
    setActiveAIPrepBrief(null);

    try {
      // Construct historical logs summarized context
      const lastLogs = client.history.slice(-3);
      
      const payload = {
        clientName: client.name,
        goals: client.goals,
        practiceModality: client.modality,
        history: lastLogs.map(log => ({
          date: log.date,
          mood: log.mood,
          energy: log.energyLevel,
          sleepQuality: log.sleepQuality,
          tags: log.tags,
          notes: log.notes,
          homeworkCompleted: log.homeworkCompleted
        }))
      };

      // Call Express server-side route
      const response = await fetch('/api/generate-brief', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error(`Upstream Server error: ${response.status}`);
      }

      const data = await response.json();
      setActiveAIPrepBrief(data);
    } catch (e: any) {
      console.error(e);
      setBriefError(e.message || "Failed to parse AI brief. Standard mock analysis rendered.");
    } finally {
      setLoadingBrief(false);
    }
  };

  // Save new session log
  const handleSaveSessionLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loggingSessionClient) return;

    // Build some high-quality presets of media if chosen
    let mediaAttachments: MediaAttachment[] = [];
    if (sessionForm.mediaUrlOption === 'maps_mindmap') {
      mediaAttachments.push({
        id: 'med-' + Date.now(),
        name: 'Boundaries Mindmap.jpg',
        url: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&auto=format&fit=crop&q=80',
        mimeType: 'image/jpeg',
        pins: [
          { id: 'pin-init-1', x: 40, y: 30, note: 'Primary trigger mapping', color: 'rose' }
        ]
      });
    } else if (sessionForm.mediaUrlOption === 'grief_wave') {
      mediaAttachments.push({
        id: 'med-' + Date.now(),
        name: 'Art Assessment Chart.jpg',
        url: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=600&auto=format&fit=crop&q=80',
        mimeType: 'image/jpeg',
        pins: [
          { id: 'pin-init-2', x: 60, y: 50, note: 'Somatic color association', color: 'blue' }
        ]
      });
    }

    const newLog: SessionLog = {
      id: 's-' + Date.now(),
      clientId: loggingSessionClient.id,
      date: sessionForm.date,
      durationMinutes: Number(sessionForm.durationMinutes),
      mood: sessionForm.mood,
      energyLevel: Number(sessionForm.energyLevel),
      sleepQuality: Number(sessionForm.sleepQuality),
      tags: sessionForm.tagsText.split(',').map(t => t.trim()).filter(Boolean),
      sessionGoals: sessionForm.sessionGoals,
      notes: sessionForm.notes,
      homeworkCompleted: sessionForm.homeworkCompleted,
      media: mediaAttachments.length > 0 ? mediaAttachments : undefined
    };

    // Update clients history state
    const updatedClients = clients.map(c => {
      if (c.id === loggingSessionClient.id) {
        // Calculate progress update incrementally
        const baseProgress = c.progressPercentage;
        const progressIncrement = sessionForm.homeworkCompleted ? 4 : 2;
        const finalProgress = Math.min(100, baseProgress + progressIncrement);
        
        // Auto parse new session goals and update goals list
        const existingTracker = c.goalTracker && c.goalTracker.length > 0 ? c.goalTracker : getClientGoals(c);
        const parsedNewGoals = sessionForm.sessionGoals 
          ? sessionForm.sessionGoals
              .split(/[,\n;]+/)
              .map(g => g.trim())
              .filter(Boolean)
              .map((g, idx) => ({
                id: `goal-${Date.now()}-${idx}`,
                text: g,
                status: 'Pending' as const,
                createdAt: sessionForm.date,
                sourceSessionId: newLog.id
              }))
          : [];
        
        const uniqueNewGoals = parsedNewGoals.filter(
          newG => !existingTracker.some(item => item.text.toLowerCase() === newG.text.toLowerCase())
        );

        return {
          ...c,
          progressPercentage: finalProgress,
          history: [newLog, ...c.history], // Prepend for latest first listing
          goalTracker: [...existingTracker, ...uniqueNewGoals]
        };
      }
      return c;
    });

    setClients(updatedClients);

    // If offline, queue sync event
    if (isOffline) {
      setOfflineSyncQueue(prev => prev + 1);
    }

    // Reset status
    setLoggingSessionClient(null);
    setSessionForm({
      date: new Date().toISOString().split('T')[0],
      durationMinutes: 50,
      mood: 'Neutral',
      energyLevel: 5,
      sleepQuality: 6,
      tagsText: '',
      sessionGoals: '',
      notes: '',
      homeworkCompleted: true,
      mediaUrlOption: 'none'
    });

    // Go to client profiles to see results
    const reSelected = updatedClients.find(c => c.id === loggingSessionClient.id);
    if (reSelected) {
      setSelectedClient(reSelected);
    }
    setCurrentView('clients');
  };

  // Add a new client
  const handleCreateClient = (e: React.FormEvent) => {
    e.preventDefault();
    const newId = String(clients.length + 1);
    const clipId = `CF-${Math.floor(1000 + Math.random() * 9000)}`;
    const freshClient: ClientProfile = {
      id: newId,
      name: newClientForm.name,
      clinicalId: clipId,
      avatar: ANIMATED_BITMOJIS[Math.floor(Math.random() * ANIMATED_BITMOJIS.length)],
      goals: newClientForm.goals,
      progressPercentage: 20, // initial
      tags: newClientForm.tagsText.split(',').map(s => s.trim()).filter(Boolean),
      modality: newClientForm.modality,
      status: 'Active',
      phone: newClientForm.phone || '+234 803 000 0000',
      email: newClientForm.email || 'anonymous@clientflow.com',
      sleepBaseline: Number(newClientForm.sleepBaseline),
      history: [],
      // New biographical & clinical intake fields
      dob: newClientForm.dob || undefined,
      address: newClientForm.address || undefined,
      sessionRate: newClientForm.sessionRate ? Number(newClientForm.sessionRate) : undefined,
      billingMethod: newClientForm.billingMethod,
      preferredFrequency: newClientForm.preferredFrequency,
      preferredSessionDay: newClientForm.preferredSessionDay || undefined,
      referredBy: newClientForm.referredBy || undefined,
      intakeDiagnosisCode: newClientForm.intakeDiagnosisCode || undefined,
      emergencyContactName: newClientForm.emergencyContactName || undefined,
      emergencyContactPhone: newClientForm.emergencyContactPhone || undefined,
      emergencyContactRelation: newClientForm.emergencyContactRelation || undefined,
      clinicalNotesSummary: newClientForm.clinicalNotesSummary || undefined,
    };

    setClients([...clients, freshClient]);
    setNewClientForm({
      name: '',
      goals: '',
      modality: 'CBT',
      phone: '',
      email: '',
      tagsText: '',
      sleepBaseline: 7,
      dob: '',
      address: '',
      sessionRate: 150,
      billingMethod: 'Self-Pay',
      preferredFrequency: 'Weekly',
      preferredSessionDay: 'Monday',
      referredBy: '',
      intakeDiagnosisCode: '',
      emergencyContactName: '',
      emergencyContactPhone: '',
      emergencyContactRelation: '',
      clinicalNotesSummary: ''
    });
    setIsAddingClient(false);
    
    if (isOffline) {
      setOfflineSyncQueue(p => p + 1);
    }
  };

  // Save changes to an existing client file profile
  const handleSaveClientEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editClientForm) return;

    const updatedClients = clients.map(c => {
      if (c.id === editClientForm.id) {
        return {
          ...c,
          name: editClientForm.name,
          goals: editClientForm.goals,
          modality: editClientForm.modality,
          status: editClientForm.status,
          phone: editClientForm.phone,
          email: editClientForm.email,
          sleepBaseline: Number(editClientForm.sleepBaseline),
          tags: typeof editClientForm.tagsText === 'string'
            ? editClientForm.tagsText.split(',').map((s: string) => s.trim()).filter(Boolean)
            : c.tags,
          dob: editClientForm.dob || undefined,
          address: editClientForm.address || undefined,
          sessionRate: editClientForm.sessionRate ? Number(editClientForm.sessionRate) : undefined,
          billingMethod: editClientForm.billingMethod,
          preferredFrequency: editClientForm.preferredFrequency,
          preferredSessionDay: editClientForm.preferredSessionDay || undefined,
          referredBy: editClientForm.referredBy || undefined,
          intakeDiagnosisCode: editClientForm.intakeDiagnosisCode || undefined,
          emergencyContactName: editClientForm.emergencyContactName || undefined,
          emergencyContactPhone: editClientForm.emergencyContactPhone || undefined,
          emergencyContactRelation: editClientForm.emergencyContactRelation || undefined,
          clinicalNotesSummary: editClientForm.clinicalNotesSummary || undefined,
        };
      }
      return c;
    });

    setClients(updatedClients);
    const updatedSelected = updatedClients.find(c => c.id === editClientForm.id) || null;
    setSelectedClient(updatedSelected);
    setIsEditingClient(false);
    setEditClientForm(null);

    if (isOffline) {
      setOfflineSyncQueue(p => p + 1);
    }
  };

  // Schedule a calendar event
  const handleScheduleEvent = (e: React.FormEvent) => {
    e.preventDefault();
    const targetCli = clients.find(c => c.id === scheduleForm.clientId);
    if (!targetCli) return;

    const newEv: CalendarEvent = {
      id: `cal-${Date.now()}`,
      clientId: scheduleForm.clientId,
      time: scheduleForm.time,
      date: scheduleForm.date,
      durationMinutes: Number(scheduleForm.durationMinutes),
      modality: scheduleForm.modality
    };

    setCalendar([...calendar, newEv]);
    setIsScheduling(false);

    if (isOffline) {
      setOfflineSyncQueue(p => p + 1);
    }
  };

  // Media pin updating callback
  const handleUpdateMediaAttachment = (updatedMedia: MediaAttachment) => {
    if (!activeMediaDetails) return;

    const updatedClients = clients.map(clk => {
      if (clk.id === activeMediaDetails.client.id) {
        return {
          ...clk,
          history: clk.history.map(hist => {
            if (hist.media) {
              return {
                ...hist,
                media: hist.media.map(m => m.id === updatedMedia.id ? updatedMedia : m)
              };
            }
            return hist;
          })
        };
      }
      return clk;
    });

    setClients(updatedClients);
    
    // sync visual states
    const revivedClient = updatedClients.find(c => c.id === activeMediaDetails.client.id);
    if (revivedClient) {
      setSelectedClient(revivedClient);
      setActiveMediaDetails({
        client: revivedClient,
        media: updatedMedia
      });
    }

    if (isOffline) {
      setOfflineSyncQueue(p => p + 1);
    }
  };

  // Mock analytical reports metrics calculation
  const getCaseloadSummary = () => {
    const total = clients.length;
    const active = clients.filter(c => c.status === 'Active').length;
    const avgProgress = Math.round(clients.reduce((acc, c) => acc + c.progressPercentage, 0) / (total || 1));
    return { total, active, avgProgress };
  };

  const getAllClientTags = () => {
    const tagSet = new Set<string>();
    clients.forEach(c => {
      if (c.tags) {
        c.tags.forEach(t => {
          if (t) tagSet.add(t);
        });
      }
    });
    return Array.from(tagSet).sort();
  };

  // Structured analytic trend data for recharts
  const getOverallAnalyticalTrends = () => {
    // Generate dates representing latest session updates
    let allSessions = clients.flatMap(c => c.history).sort((a, b) => a.date.localeCompare(b.date));
    
    // Filter by specific client tags if selected
    if (chartSelectedTag !== 'all') {
      allSessions = allSessions.filter(s => {
        const client = clients.find(c => c.id === s.clientId);
        return client && client.tags && client.tags.includes(chartSelectedTag);
      });
    }
    
    // Filter by trendDateRange ('week', 'month', 'year', 'all')
    const anchor = new Date("2026-06-17T00:00:00");
    
    const filterByDateRange = (sessionsList: any[]) => {
      return sessionsList.filter(s => {
        if (trendDateRange === 'all') return true;
        const sDate = new Date(`${s.date}T00:00:00`);
        const diffMs = anchor.getTime() - sDate.getTime();
        const diffDays = diffMs / (1000 * 60 * 60 * 24);
        
        if (trendDateRange === 'week') {
          return diffDays >= 0 && diffDays <= 7;
        }
        if (trendDateRange === 'month') {
          return diffDays >= 0 && diffDays <= 30;
        }
        if (trendDateRange === 'year') {
          return diffDays >= 0 && diffDays <= 365;
        }
        return true;
      });
    };

    allSessions = filterByDateRange(allSessions);

    // Group roughly by sequential indices for visualization
    const items = allSessions.map((s, idx) => {
      const client = clients.find(c => c.id === s.clientId);
      
      // Calculate sequence index of this session relative only to this specific client's timeline to determine phase
      const clientSeqHistory = client 
        ? [...client.history].sort((a, b) => a.date.localeCompare(b.date))
        : [];
      const clientSeqIdx = clientSeqHistory.findIndex(h => h.id === s.id) + 1;
      
      let phase = 'Assessment';
      if (clientSeqIdx >= 9) {
        phase = 'Maintenance & Recovery';
      } else if (clientSeqIdx >= 4) {
        phase = 'Active Intervention';
      }

      // Map granular mood weights for plotting
      let moodValue = 5.0;
      if (s.mood === 'Positive' || s.mood === 'Productive') moodValue = 9.5;
      else if (s.mood === 'Calm') moodValue = 8.0;
      else if (s.mood === 'Reflective') moodValue = 6.5;
      else if (s.mood === 'Neutral') moodValue = 5.0;
      else if (s.mood === 'Anxious') moodValue = 3.5;
      else if (s.mood === 'Difficult' || s.mood === 'Overwhelmed') moodValue = 2.0;

      // Calculate cohort comparison averages if overlay active
      let otherSleepAvg = null;
      let otherMoodAvg = null;

      if (overlayCompareOther) {
        let otherSessionsList: any[] = [];
        if (chartSelectedTag !== 'all') {
          otherSessionsList = clients
            .filter(c => !(c.tags && c.tags.includes(chartSelectedTag)))
            .flatMap(c => c.history);
        } else {
          otherSessionsList = clients
            .filter(c => client ? c.id !== client.id : true)
            .flatMap(c => c.history);
        }

        otherSessionsList = filterByDateRange(otherSessionsList);

        if (otherSessionsList.length > 0) {
          otherSleepAvg = Math.round((otherSessionsList.reduce((sum, h) => sum + h.sleepQuality, 0) / otherSessionsList.length) * 10) / 10;
          
          const sumMood = otherSessionsList.reduce((sum, h) => {
            let val = 5.0;
            if (h.mood === 'Positive' || h.mood === 'Productive') val = 9.5;
            else if (h.mood === 'Calm') val = 8.0;
            else if (h.mood === 'Reflective') val = 6.5;
            else if (h.mood === 'Neutral') val = 5.0;
            else if (h.mood === 'Anxious') val = 3.5;
            else if (h.mood === 'Difficult' || h.mood === 'Overwhelmed') val = 2.0;
            return sum + val;
          }, 0);
          otherMoodAvg = Math.round((sumMood / otherSessionsList.length) * 10) / 10;
        }
      }

      return {
        seq: `S#${idx + 1}`,
        date: s.date,
        clientName: client ? (isPrivacyMode ? client.clinicalId : client.name) : 'Anonymous',
        sleep: s.sleepQuality,
        mood: s.mood,
        moodValue: moodValue,
        energy: s.energyLevel,
        phase: phase,
        clientSeqIdx: clientSeqIdx,
        otherSleepAvg,
        otherMoodAvg
      };
    });

    if (zoomRange) {
      const leftIdx = items.findIndex(item => item.seq === zoomRange.left);
      const rightIdx = items.findIndex(item => item.seq === zoomRange.right);
      if (leftIdx !== -1 && rightIdx !== -1) {
        const start = Math.min(leftIdx, rightIdx);
        const end = Math.max(leftIdx, rightIdx);
        return items.slice(start, end + 1);
      }
    }

    return items;
  };

  // Export PDF mockup
  const handlePrintPDFReport = (client: ClientProfile) => {
    setIsExportingPDF(true);
    setExportedPdfContent(`
---------------- CLIENTFLOW MANAGEMENT REPORT ----------------
Practice ID: LB-JOS-NG | HIPAA-aligned Standard Export
Date generated: ${new Date().toLocaleDateString()}
Client Clinical Identifier: ${client.clinicalId}
Status: ${client.status} | Primary Modality: ${client.modality}
--------------------------------------------------------------

PRIMARY THERAPEUTIC ALIGNMENT:
"${client.goals}"

CLINICAL HISTORIC SUMMARY METRICS:
Total Sessions Logged: ${client.history.length}
SaaS Active Milestone: ${client.progressPercentage}% Progress Verified
Average Sleep Quality: ${(client.history.reduce((a, b) => a + b.sleepQuality, 0) / (client.history.length || 1)).toFixed(1)}/10
Client Contact Protocol: ${client.phone} | ${client.email}

RECORDED SESSION LOG ENTRIES:
${client.history.map((log, index) => `
[Session #${client.history.length - index} - Date: ${log.date}]
Mood indicator: ${log.mood} | Distress/Energy: ${log.energyLevel}/10
Observed clinical tags: ${log.tags.join(', ') || 'None'}
Clinical Notes:
"${log.notes}"
Homework Completed: ${log.homeworkCompleted ? 'YES' : 'NO'}
`).join('\n')}

--------------------- END OF AUDIT FILE ---------------------
Generated securely on ClientFlow web server.
    `);
  };

  const handleBulkExportAll = () => {
    setIsExportingPDF(true);
    const dateStr = new Date().toLocaleDateString();
    
    let reportText = `---------------- CLIENTFLOW CONSOLIDATED BULK REPORT ----------------\n`;
    reportText += `Practice ID: LB-JOS-NG | HIPAA-aligned Standard Export\n`;
    reportText += `Date generated: ${dateStr}\n`;
    reportText += `Total Active Caseload: ${clients.length} clients\n`;
    reportText += `---------------------------------------------------------------------\n\n`;

    clients.forEach((client, idx) => {
      const isPrivacy = isPrivacyMode;
      const clientName = isPrivacy ? client.clinicalId : client.name;
      const avgSleep = (client.history.reduce((sum, item) => sum + item.sleepQuality, 0) / (client.history.length || 1)).toFixed(1);
      
      reportText += `${idx + 1}. CLIENT CASE RECORD: ${clientName}\n`;
      reportText += `   Clinical Identifier: ${client.clinicalId}\n`;
      reportText += `   Status: ${client.status} | Primary Modality: ${client.modality}\n`;
      reportText += `   Session Rate: ${client.sessionRate ? `$${client.sessionRate}` : 'Self-Pay'} | Billing: ${client.billingMethod || 'Self-Pay'}\n`;
      reportText += `   Preferred Cadence: ${client.preferredFrequency || 'Weekly'} on ${client.preferredSessionDay || 'Monday'}\n`;
      reportText += `   Intake Diagnosis (ICD-10): ${client.intakeDiagnosisCode || 'Diagnostic Pending'}\n`;
      reportText += `   Therapeutic Alignment Goals:\n`;
      reportText += `     "${client.goals}"\n`;
      reportText += `   Metrics overview:\n`;
      reportText += `     - Total Sessions Logged: ${client.history.length}\n`;
      reportText += `     - Milestone Progress State: ${client.progressPercentage}%\n`;
      reportText += `     - Average Sleep Quality Rating: ${avgSleep}/10\n`;
      if (client.clinicalNotesSummary) {
        reportText += `   Confidential Intake Summary Notes:\n`;
        reportText += `     "${client.clinicalNotesSummary}"\n`;
      }
      reportText += `---------------------------------------------------------------------\n\n`;
    });

    reportText += `--------------------- END OF BULK AUDIT FILE ---------------------\n`;
    reportText += `Generated securely on ClientFlow web server.\n`;
    
    setExportedPdfContent(reportText);
  };

  // Check if we need to show onboarding/wizard
  if (isOnboardingNew) {
    return (
      <PractitionerOnboarding
        onComplete={(profile, mode) => {
          handleOnboardComplete(profile, mode);
          setIsOnboardingNew(false);
        }}
        isDarkMode={isDarkMode}
        toggleDarkMode={toggleDarkMode}
      />
    );
  }

  // Check if we have no active practitioner
  if (!currentPractitionerId) {
    if (practitioners.length === 0) {
      return (
        <PractitionerOnboarding
          onComplete={(profile, mode) => {
            handleOnboardComplete(profile, mode);
          }}
          isDarkMode={isDarkMode}
          toggleDarkMode={toggleDarkMode}
        />
      );
    }

    // Render Practitioner Sign-In / Account Selection screen
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[#0b0f19] flex flex-col items-center justify-center p-4 selection:bg-emerald-500/20 font-sans">
        
        {/* Brand Header */}
        <div className="text-center mb-8">
          <div className="bg-slate-900 dark:bg-emerald-500/15 rounded-2xl p-3.5 inline-flex items-center justify-center shadow-lg mb-3">
            <span className="font-mono font-black text-2xl text-emerald-400">CF</span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center justify-center gap-2">
            <span>ClientFlow Hub</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 uppercase tracking-widest font-bold">Secure Clinic Entrance Gate</p>
        </div>

        {/* Profiles Layout */}
        <div className="bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-[#1e293b] p-6 rounded-3xl w-full max-w-md shadow-xl transition-all">
          <h2 className="text-[11px] font-bold text-slate-400 dark:text-slate-300 uppercase tracking-widest mb-4 text-center">Select Clinical Workspace</h2>
          
          <div className="space-y-2.5 max-h-[280px] overflow-y-auto pr-1">
            {practitioners.map((practitioner) => (
              <button
                key={practitioner.id}
                onClick={() => {
                  setCurrentPractitionerId(practitioner.id);
                  localStorage.setItem('clientflow_current_practitioner_id', practitioner.id);
                  setProfileData(practitioner);
                  localStorage.setItem('clientflow_profile_data', JSON.stringify(practitioner));
                  localStorage.setItem('clientflow_custom_pin', practitioner.pin);
                  
                  const storedClients = localStorage.getItem(`clientflow_clients_${practitioner.id}`);
                  if (storedClients) {
                    setClients(JSON.parse(storedClients));
                  } else {
                    setClients([]);
                  }
                  
                  const storedCalendar = localStorage.getItem(`clientflow_calendar_${practitioner.id}`);
                  if (storedCalendar) {
                    setCalendar(JSON.parse(storedCalendar));
                  } else {
                    setCalendar([]);
                  }
                  
                  setIsLocked(true); // Locks so PIN is requested of this user!
                }}
                className="w-full text-left p-3.5 rounded-2xl border border-slate-150 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-900/35 hover:bg-slate-100 hover:dark:bg-slate-800/80 transition flex items-center gap-3.5 group cursor-pointer"
              >
                <Avatar 
                  src={practitioner.avatarUrl} 
                  name={practitioner.fullName} 
                  className="w-11 h-11 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-extrabold text-slate-900 dark:text-white text-sm truncate group-hover:text-emerald-600 dark:group-hover:text-emerald-400">{practitioner.fullName}</p>
                  <p className="text-[10px] text-slate-400 dark:text-slate-400 truncate mt-0.5">{practitioner.license.split('(')[0]?.trim() || ''}</p>
                  <p className="text-[10.5px] text-slate-500 dark:text-emerald-400 mt-1 font-semibold flex items-center gap-1">
                    <span className="truncate">{practitioner.practiceName}</span>
                  </p>
                </div>
                <div className="p-1.5 rounded-full bg-slate-100 dark:bg-slate-850 text-slate-400 group-hover:bg-emerald-500/10 group-hover:text-emerald-500 transition shrink-0">
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </button>
            ))}
          </div>

          <div className="border-t border-slate-150 dark:border-[#1e293b] my-4" />

          {/* New Profile Registration Button */}
          <button
            onClick={() => {
              setIsOnboardingNew(true);
            }}
            className="w-full bg-emerald-500 hover:bg-emerald-400 dark:bg-emerald-500/10 hover:dark:bg-emerald-500/20 text-slate-950 dark:text-emerald-400 border border-emerald-500/20 font-bold py-3 px-4 rounded-2xl text-xs transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>➕ REGISTER NEW CLINIC WORKSPACE</span>
          </button>
        </div>
      </div>
    );
  }

  // Check if we need to show the Security Screen
  if (isLocked) {
    return <LockScreen onUnlock={() => setIsLocked(false)} />;
  }

  // Get active clients list with filtering applied
  const filteredClients = clients.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(clientSearch.toLowerCase()) || 
                          c.clinicalId.toLowerCase().includes(clientSearch.toLowerCase()) ||
                          c.goals.toLowerCase().includes(clientSearch.toLowerCase());
    
    if (clientTagFilter === 'All') return matchesSearch;
    return matchesSearch && c.tags.includes(clientTagFilter);
  });

  // Extract all unique tags in active system for filters list
  const allSystemTags = ['All', ...Array.from(new Set(clients.flatMap(c => c.tags)))];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0b0f19] text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors duration-200">
      
      {/* 📡 Simulated Sync/Offline Diagnostic Banner */}
      <AnimatePresence>
        {isOffline && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="bg-amber-600 text-amber-50 px-4 py-2 text-xs font-semibold flex items-center justify-between shadow-inner"
          >
            <div className="flex items-center gap-2">
              <WifiOff className="w-4 h-4 animate-pulse shrink-0" />
              <span>
                <strong>Simulated Offline Mode Active:</strong> Data is running via secure decentralized local Hive storage.
              </span>
              {offlineSyncQueue > 0 && (
                <span className="bg-amber-950/40 text-amber-100 px-2 py-0.5 rounded-full font-mono">
                  {offlineSyncQueue} unsynced changes cache
                </span>
              )}
            </div>
            <button
              onClick={toggleOfflineMode}
              className="bg-amber-950 text-white hover:bg-amber-900 px-3 py-1 rounded-md font-mono text-[10px] uppercase transition"
            >
              Force Sync Cloud Sync
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 🚀 Top Navigation Dashboard Bar */}
      <header className="bg-white dark:bg-[#0f172a] border-b border-slate-200 dark:border-slate-800 sticky top-0 z-40 px-6 py-4 shadow-xs transition-colors duration-200">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          
          {/* Main Title Metadata */}
          <div className="flex items-center gap-3">
            <div className="bg-slate-900 dark:bg-slate-800 text-white rounded-xl p-2.5 shadow-md flex items-center justify-center border border-slate-800 dark:border-slate-700">
              <span className="font-bold text-lg tracking-wider font-mono text-emerald-400">CF</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">ClientFlow</h1>
                <span className="text-[10px] uppercase tracking-widest bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full text-slate-500 dark:text-slate-400 font-bold">
                  Phase 2 MVP
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isPersonal ? "Personal growth companion & secure vault" : "Operating system for modern therapy practices"} · by <strong className="text-slate-700 dark:text-slate-300">LBtech</strong> (Jos, Nigeria)
              </p>
            </div>
          </div>

          {/* Quick Stats / Environment Controls */}
          <div className="flex flex-wrap items-center gap-2.5">
            
            {/* Highly Visually Distinct Theme Selector Slide-Toggle */}
            <div className="relative flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl border border-slate-200 dark:border-slate-700/50 shadow-sm">
              {/* Sliding highlight indicator using motion.div */}
              <motion.div
                className="absolute inset-y-1 bg-white dark:bg-slate-900 rounded-xl shadow-xs"
                layout
                transition={{ type: "spring", stiffness: 400, damping: 30 }}
                style={{
                  width: "calc(50% - 4px)",
                  left: isDarkMode ? "calc(50% + 2px)" : "2px"
                }}
              />
              
              {/* Light Mode Button option */}
              <button
                onClick={() => { if (isDarkMode) toggleDarkMode(); }}
                className={`relative z-10 flex items-center justify-center gap-1.5 px-4 min-h-[44px] sm:min-h-0 sm:px-3 sm:py-1.5 rounded-xl text-xs font-bold transition-all active:scale-95 duration-100 ease-out cursor-pointer ${
                  !isDarkMode 
                    ? "text-slate-900 dark:text-white" 
                    : "text-slate-400 hover:text-slate-500"
                }`}
                title="Switch to Light Mode"
                id="header-theme-light"
              >
                <Sun className={`w-3.5 h-3.5 transition-transform duration-300 ${!isDarkMode ? "text-amber-500 rotate-12 scale-110" : ""}`} />
                <span className="hidden sm:inline">Light</span>
              </button>

              {/* Dark Mode Button option */}
              <button
                onClick={() => { if (!isDarkMode) toggleDarkMode(); }}
                className={`relative z-10 flex items-center justify-center gap-1.5 px-4 min-h-[44px] sm:min-h-0 sm:px-3 sm:py-1.5 rounded-xl text-xs font-bold transition-all active:scale-95 duration-100 ease-out cursor-pointer ${
                  isDarkMode 
                    ? "text-slate-900 dark:text-white" 
                    : "text-slate-400 hover:text-slate-500"
                }`}
                title="Switch to Dark Mode"
                id="header-theme-dark"
              >
                <Moon className={`w-3.5 h-3.5 transition-transform duration-300 ${isDarkMode ? "text-indigo-400 -rotate-12 scale-110" : ""}`} />
                <span className="hidden sm:inline">Dark</span>
              </button>
            </div>

            {/* Privacy Mode Trigger */}
            <div className="flex items-center gap-1">
              <button
                onClick={() => {
                  setIsPrivacyMode(!isPrivacyMode);
                  isAutoEngagedRef.current = false;
                }}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition ${
                  isPrivacyMode 
                    ? 'bg-rose-50 text-rose-700 border border-rose-200 shadow-xs' 
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
                id="privacy-mode-btn"
                title="Instantly block names and images in public spaces. Privacy Auto-Trigger active (will automatically engage after 60s of inactive user focus)."
              >
                {isPrivacyMode ? (
                  <EyeOff className="w-3.5 h-3.5 text-rose-600 animate-pulse" />
                ) : (
                  <Eye className="w-3.5 h-3.5" />
                )}
                <span>
                  {isPrivacyMode 
                    ? isAutoEngagedRef.current 
                      ? 'Privacy Guard (Auto)' 
                      : 'Privacy Mode Active'
                    : 'Enable Privacy Guard'}
                </span>
              </button>

              {/* Privacy Settings Cog */}
              <div className="relative">
                <button
                  onClick={() => setShowPrivacyConfig(!showPrivacyConfig)}
                  className={`flex items-center justify-center p-2 rounded-xl transition ${
                    showPrivacyConfig 
                      ? 'bg-slate-800 text-slate-100 shadow-md ring-1 ring-slate-700' 
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                  }`}
                  title="Configure Granular Privacy Guard Options"
                >
                  <Settings className={`w-3.5 h-3.5 ${showPrivacyConfig ? 'animate-spin' : ''}`} />
                </button>
                
                <AnimatePresence>
                  {showPrivacyConfig && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.95 }}
                      className="absolute right-0 mt-2 z-50 w-72 bg-slate-900 border border-slate-800 text-white rounded-2xl p-4 shadow-2xl flex flex-col gap-3.5 text-left font-sans"
                    >
                      <div className="flex items-center gap-2 border-b border-slate-800 pb-2.5">
                        <Lock className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
                        <div>
                          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200 leading-tight">{isPersonal ? "Diary Privacy Shield" : "HIPAA Privacy Settings"}</h4>
                          <span className="text-[8.5px] text-slate-400 uppercase tracking-widest font-bold block mt-0.5">{isPersonal ? "Personal Security Deck" : "Practice Control Deck"}</span>
                        </div>
                      </div>

                      {/* Option 1: Names masking */}
                      <div className="flex items-center justify-between gap-3 text-xs">
                        <div className="flex-1">
                          <p className="font-bold text-slate-200">{isPersonal ? "Diary Topic Masking" : "Clinical ID Obfuscation"}</p>
                          <p className="text-[10px] text-slate-450 leading-tight">{isPersonal ? "Replace sensitive name headings with secure pseudonyms inside diaries." : "Replace client names with secure clinical IDs inside caseload catalogs."}</p>
                        </div>
                        <button
                          onClick={() => setPrivacyMaskNames(!privacyMaskNames)}
                          className={`w-9 h-5 rounded-full p-0.5 transition-colors duration-200 shrink-0 focus:outline-none ${
                            privacyMaskNames ? 'bg-emerald-500' : 'bg-slate-700'
                          }`}
                        >
                          <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
                            privacyMaskNames ? 'translate-x-4' : 'translate-x-0'
                          }`} />
                        </button>
                      </div>

                      {/* Option 2: Address and Contacts */}
                      <div className="flex items-center justify-between gap-3 text-xs border-t border-slate-800/60 pt-2.5">
                        <div className="flex-1">
                          <p className="font-bold text-slate-200">Redact Contact Info</p>
                          <p className="text-[10px] text-slate-450 leading-tight">Conceal phone, emails, emergency contacts, & home addresses.</p>
                        </div>
                        <button
                          onClick={() => setPrivacyObfuscateContact(!privacyObfuscateContact)}
                          className={`w-9 h-5 rounded-full p-0.5 transition-colors duration-200 shrink-0 focus:outline-none ${
                            privacyObfuscateContact ? 'bg-emerald-500' : 'bg-slate-700'
                          }`}
                        >
                          <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
                            privacyObfuscateContact ? 'translate-x-4' : 'translate-x-0'
                          }`} />
                        </button>
                      </div>

                      {/* Option 3: Redact and blur Patient Notes */}
                      <div className="flex items-center justify-between gap-3 text-xs border-t border-slate-800/60 pt-2.5">
                        <div className="flex-1">
                          <p className="font-bold text-slate-200">Frosted Notes Shield</p>
                          <p className="text-[10px] text-slate-450 leading-tight">Apply blurred security lens on records to prevent over-the-shoulder leaks.</p>
                        </div>
                        <button
                          onClick={() => setPrivacyBlurNotes(!privacyBlurNotes)}
                          className={`w-9 h-5 rounded-full p-0.5 transition-colors duration-200 shrink-0 focus:outline-none ${
                            privacyBlurNotes ? 'bg-emerald-500' : 'bg-slate-700'
                          }`}
                        >
                          <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
                            privacyBlurNotes ? 'translate-x-4' : 'translate-x-0'
                          }`} />
                        </button>
                      </div>

                      {/* Option 4: Hover Peek Reveal */}
                      <div className="flex items-center justify-between gap-3 text-xs border-t border-slate-800/60 pt-2.5">
                        <div className="flex-1">
                          <p className="font-bold text-slate-200">Interactive Hover Reveal</p>
                          <p className="text-[10px] text-slate-450 leading-tight">Allow instant reveal of blurred text elements when hovered or hovered.</p>
                        </div>
                        <button
                          onClick={() => setPrivacyHoverReveal(!privacyHoverReveal)}
                          className={`w-9 h-5 rounded-full p-0.5 transition-colors duration-250 shrink-0 focus:outline-none ${
                            privacyHoverReveal ? 'bg-emerald-500' : 'bg-slate-700'
                          }`}
                        >
                          <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
                            privacyHoverReveal ? 'translate-x-4' : 'translate-x-0'
                          }`} />
                        </button>
                      </div>

                      {/* Option 5: Double Escape Emergency panic button */}
                      <div className="flex items-center justify-between gap-3 text-xs border-t border-slate-800/60 pt-2.5">
                        <div className="flex-1">
                          <p className="font-bold text-slate-200 font-mono tracking-tight text-rose-450">Double-Esc Panic Lock</p>
                          <p className="text-[10px] text-slate-450 leading-tight">Instantly secure the software workspace on pressing the 'Esc' key twice.</p>
                        </div>
                        <button
                          onClick={() => setPrivacyPanicMode(!privacyPanicMode)}
                          className={`w-9 h-5 rounded-full p-0.5 transition-colors duration-200 shrink-0 focus:outline-none ${
                            privacyPanicMode ? 'bg-emerald-500' : 'bg-slate-700'
                          }`}
                        >
                          <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
                            privacyPanicMode ? 'translate-x-4' : 'translate-x-0'
                          }`} />
                        </button>
                      </div>
                      
                      <div className="text-[9px] text-slate-500 text-center border-t border-slate-800 pt-2 mt-1">
                        Options synced to browser LocalStorage.
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Offline Simulator Switcher */}
            <button
              onClick={toggleOfflineMode}
              disabled={isSyncing}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition ${
                isOffline 
                  ? 'bg-amber-100 text-amber-800 border border-amber-200' 
                  : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-100'
              }`}
            >
              {isSyncing ? (
                <div className="w-3.5 h-3.5 rounded-full border-2 border-slate-600 border-t-white animate-spin" />
              ) : isOffline ? (
                <WifiOff className="w-3.5 h-3.5" />
              ) : (
                <Wifi className="w-3.5 h-3.5" />
              )}
              <span>{isOffline ? 'Offline Mode' : 'Online Sync'}</span>
            </button>

            {/* Lock App Panel */}
            <button
              onClick={() => setIsLocked(true)}
              className="flex items-center gap-1.5 px-3 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold transition"
              title="Lock practice log instantly"
            >
              <Lock className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Secure Lock</span>
            </button>

            <div className="h-6 w-[1px] bg-slate-200" />

            {/* Monetization SaaS status info */}
            {/* Real Practitioner Dropdown Selector */}
            <div className="relative group/account">
              <button
                className="flex items-center gap-2.5 text-left bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-755 p-1.5 rounded-xl border border-slate-200 dark:border-slate-800/60 transition cursor-pointer"
                title="Manage practitioner clinical account"
              >
                <Avatar 
                  src={profileData.avatarUrl} 
                  name={profileData.fullName} 
                  className="w-8 h-8 rounded-full object-cover border border-slate-250 dark:border-slate-700"
                />
                <div className="text-left text-[11.5px] leading-tight pr-1.5 hidden md:block">
                  <span className="font-bold text-slate-800 dark:text-slate-200 block truncate max-w-[125px]">{profileData.fullName.split(',')[0]}</span>
                  <span className="text-slate-500 dark:text-slate-400 font-semibold font-mono text-[9px] uppercase tracking-wider block">{profileData.license.split(' ').slice(0, 2).join(' ')}</span>
                </div>
              </button>

              {/* Hover Dropdown Menu */}
              <div className="absolute right-0 mt-1.5 w-56 bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl p-2 hidden group-hover/account:block hover:block z-50 text-xs animate-in fade-in duration-100">
                <div className="px-2.5 py-2 border-b border-slate-100 dark:border-slate-800/60 mb-1.5">
                  <p className="font-extrabold text-slate-900 dark:text-white truncate">{profileData.fullName}</p>
                  <p className="text-[10px] text-slate-450 dark:text-slate-400 truncate mt-0.5">{profileData.practiceName}</p>
                </div>

                <div className="space-y-0.5">
                  <button
                    onClick={() => {
                      setCurrentView('settings');
                    }}
                    className="w-full text-left px-2.5 py-2 rounded-xl hover:bg-slate-50 hover:dark:bg-slate-800/70 text-slate-700 dark:text-slate-300 flex items-center gap-2 transition cursor-pointer"
                  >
                    <User className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Credentials Profile</span>
                  </button>

                  <button
                    onClick={() => {
                      setCurrentPractitionerId(null);
                      localStorage.removeItem('clientflow_current_practitioner_id');
                      setIsLocked(true);
                    }}
                    className="w-full text-left px-2.5 py-2 rounded-xl hover:bg-slate-50 hover:dark:bg-slate-800/70 text-slate-700 dark:text-slate-300 flex items-center gap-2 transition cursor-pointer"
                  >
                    <Users className="w-3.5 h-3.5 text-indigo-500" />
                    <span>Switch Workspace</span>
                  </button>

                  <button
                    onClick={() => {
                      setIsOnboardingNew(true);
                    }}
                    className="w-full text-left px-2.5 py-2 rounded-xl hover:bg-slate-50 hover:dark:bg-slate-800/70 text-slate-700 dark:text-slate-300 flex items-center gap-2 transition cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 text-blue-500" />
                    <span>Register New Practice</span>
                  </button>

                  <div className="border-t border-slate-100 dark:border-slate-800/60 my-1.5" />

                  <button
                    onClick={() => {
                      setIsLocked(true);
                    }}
                    className="w-full text-left px-2.5 py-2 rounded-xl hover:bg-rose-50 dark:hover:bg-rose-950/20 text-rose-600 dark:text-rose-400 flex items-center gap-2 transition font-semibold cursor-pointer"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>Lock Session</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

        </div>
      </header>

      {/* 💼 Sub-Header Caseload Ribbon */}
      <section className="bg-slate-900 text-slate-350 py-3.5 px-6 border-b border-slate-800 text-xs shadow-md">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-3 font-medium">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-1.5 text-slate-300">
            <span className="flex items-center gap-1.5">
              <UserCheck className="w-4 h-4 text-emerald-400" />
              <strong>{isPersonal ? "Diary Topics" : "Caseload"}:</strong> {getCaseloadSummary().total} active/listed {isPersonal ? "topics" : "clients"}
            </span>
            <span className="flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-orange-400 animate-pulse" />
              <strong>{isPersonal ? "Reflection Velocity" : "Milestone Velocity"}:</strong> {getCaseloadSummary().avgProgress}% progress average
            </span>
            <span className="hidden sm:inline-block text-slate-500">|</span>
            <span className="text-emerald-400 flex items-center gap-1">
              ✓ {isPersonal ? "Encrypted Private Local Vault Active" : "HIPAA Compliant Cloud Sync Active"}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="text-slate-400 text-[11px]">Local client time context: 2026-06-14 (Jos)</span>
            <div className="flex items-center gap-2">
              {clients.length > 0 && clients.some(c => c.id === '1') ? (
                <button
                  type="button"
                  onClick={handleClearToRealData}
                  className="bg-amber-500/15 text-amber-300 hover:bg-amber-550/20 border border-amber-500/30 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer"
                  title="Wipe sandbox patient history and optimize database for real workspace caseload files"
                >
                  Demo Sandbox (Wipe & Use Real Data)
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleRestoreDemoData}
                  className="bg-emerald-500/15 text-emerald-400 hover:bg-emerald-555/20 border border-emerald-500/30 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer"
                  title="Running in clean clinical mode. Click to load sandbox case files to test AI and features."
                >
                  Real Practice Mode (Load Demo Data)
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 🌿 Main Workspace Split Interface */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 pb-24 lg:pb-6">
        
        {/* Left Column Navigation (Visual Tab Bar - Desktop-only) */}
        <div className="hidden lg:flex lg:col-span-3 flex-col gap-2.5 overflow-visible select-none">
          
          <button
            onClick={() => { setCurrentView('dashboard'); setSelectedClient(null); }}
            className={`w-full text-left px-4 py-3 rounded-xl flex items-center gap-3 font-semibold text-sm transition shrink-0 ${
              currentView === 'dashboard'
                ? 'bg-slate-100 text-slate-900 border border-slate-250/60 shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <LayoutDashboard className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{scheduleTerm}</span>
          </button>

          <button
            onClick={() => { setCurrentView('clients'); }}
            className={`w-full text-left px-4 py-3 rounded-xl flex items-center gap-3 font-semibold text-sm transition shrink-0 ${
              currentView === 'clients'
                ? 'bg-slate-100 text-slate-900 border border-slate-250/60 shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Users className="w-4 h-4 text-blue-500 shrink-0" />
            <span>{caseloadTerm}</span>
          </button>

          <button
            onClick={() => { setCurrentView('analytics'); setSelectedClient(null); }}
            className={`w-full text-left px-4 py-3 rounded-xl flex items-center gap-3 font-semibold text-sm transition shrink-0 ${
              currentView === 'analytics'
                ? 'bg-slate-100 text-slate-900 border border-slate-250/60 shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <TrendingUp className="w-4 h-4 text-indigo-500 shrink-0" />
            <span>{practiceTerm}</span>
          </button>

          <button
            onClick={() => { setCurrentView('personalDocs'); setSelectedClient(null); }}
            className={`w-full text-left px-4 py-3 rounded-xl flex items-center gap-3 font-semibold text-sm transition shrink-0 ${
              currentView === 'personalDocs'
                ? 'bg-slate-100 text-slate-900 border border-slate-250/60 shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <BookOpen className="w-4 h-4 text-emerald-500 shrink-0" />
            <span>Reflections Journal</span>
          </button>

          <button
            onClick={() => { setCurrentView('settings'); setSelectedClient(null); }}
            className={`w-full text-left px-4 py-3 rounded-xl flex items-center gap-3 font-semibold text-sm transition shrink-0 ${
              currentView === 'settings'
                ? 'bg-slate-100 text-slate-900 border border-slate-250/60 shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Settings className="w-4 h-4 text-slate-700 shrink-0" />
            <span>Settings & Profile</span>
          </button>

          <div className="my-3 border-t border-slate-200" />

          {/* Quick Actions Panel */}
          <div className="flex flex-col gap-3 p-4 bg-slate-900 text-white rounded-2xl shadow-inner relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Fast Practitioner Logs</h4>
            <p className="text-[11px] text-slate-300">Complete standard documentation notes in under 3 minutes.</p>
            
            <button
              onClick={() => {
                setLoggingSessionClient(clients[0]);
                setCurrentView('clients');
              }}
              className="mt-1 w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold py-2 px-3 rounded-xl text-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Record Active Session</span>
            </button>

            <button
              onClick={() => setIsAddingClient(true)}
              className="w-full bg-slate-800 hover:bg-slate-750 text-white font-semibold py-2 px-3 rounded-xl text-xs transition flex items-center justify-center gap-1.5 border border-slate-700 cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              <span>Register New Client</span>
            </button>
          </div>

          {/* Localized stats details regarding Paper/Spreadsheet challenge */}
          <div className="bg-white p-4 rounded-2xl border border-slate-250/60 shadow-xs text-xs">
            <div className="flex items-center gap-1.5 font-bold text-slate-700 mb-1">
              <AlertTriangle className="w-4 h-4 text-amber-500 animate-pulse" />
              <span>Did you know?</span>
            </div>
            <p className="text-slate-500 leading-relaxed text-[11px]">
              <strong className="text-slate-800">73% of Therapists</strong> in the US still use paper diaries or fragile spreadsheets. ClientFlow provides end-to-end alignment.
            </p>
          </div>

        </div>

        {/* Column 2 - Content Stages (Lg:col-span-9) */}
        <div className="lg:col-span-9 space-y-6">
          
          {/* Active Dialog Windows Panels */}
          {/* NEW CLIENT DIALOG */}
          <AnimatePresence>
            {isAddingClient && (
              <motion.div 
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 15 }}
                className="bg-white border border-slate-200 shadow-xl rounded-2xl p-6"
              >
                <div className="flex justify-between items-center border-b border-slate-100 pb-3 mb-4">
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <UserPlus className="text-emerald-500 w-5 h-5" />
                    <span>{isPersonal ? "Add New Personal Diary Focus" : "Onboard New Therapy Practice Client"}</span>
                  </h3>
                  <button onClick={() => setIsAddingClient(false)} className="text-slate-400 hover:text-slate-600 p-1">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleCreateClient} className="space-y-5 text-xs text-slate-700">
                  
                  {/* --- Section 1: Core Biographical Information --- */}
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-150 space-y-3">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">1. Core Biographical Profile</span>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="space-y-1">
                        <label className="font-semibold text-slate-700">Full Name *</label>
                        <input
                          type="text"
                          required
                          value={newClientForm.name}
                          onChange={(e) => setNewClientForm({...newClientForm, name: e.target.value})}
                          placeholder="e.g. John Doe"
                          className="w-full text-xs p-2.5 bg-white border border-slate-250 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="font-semibold text-slate-700">Date of Birth</label>
                        <input
                          type="date"
                          value={newClientForm.dob}
                          onChange={(e) => setNewClientForm({...newClientForm, dob: e.target.value})}
                          className="w-full text-xs p-2.5 bg-white border border-slate-250 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="font-semibold text-slate-700">{isPersonal ? "Focus Category *" : "Primary Modality *"}</label>
                        <select
                          value={newClientForm.modality}
                          onChange={(e) => setNewClientForm({...newClientForm, modality: e.target.value as any})}
                          className="w-full text-xs p-2.5 bg-white border border-slate-250 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        >
                          <option value="CBT">{isPersonal ? "Habit & Productivity Flow (CBT)" : "CBT (Cognitive Behavioral)"}</option>
                          <option value="ACT">{isPersonal ? "Mindfulness & Gratitude (ACT)" : "ACT (Acceptance & Commitment)"}</option>
                          <option value="Psychodynamic">{isPersonal ? "Emotional Deep Dive" : "Psychodynamic Theory"}</option>
                          <option value="Integrative">{isPersonal ? "General Study / Goal Setting" : "Integrative Approach"}</option>
                          <option value="Humanistic">{isPersonal ? "Self-Actualization" : "Humanistic Therapy"}</option>
                          <option value="Coaching">{isPersonal ? "Personal Execution Tactics" : "Mental Wellness Coaching"}</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="space-y-1">
                        <label className="font-semibold text-slate-700">Phone Contact *</label>
                        <input
                          type="text"
                          required
                          value={newClientForm.phone}
                          onChange={(e) => setNewClientForm({...newClientForm, phone: e.target.value})}
                          placeholder="+234 803 123 4567"
                          className="w-full text-xs p-2.5 bg-white border border-slate-250 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="font-semibold text-slate-700">Email Address *</label>
                        <input
                          type="email"
                          required
                          value={newClientForm.email}
                          onChange={(e) => setNewClientForm({...newClientForm, email: e.target.value})}
                          placeholder="client@clientflow.com"
                          className="w-full text-xs p-2.5 bg-white border border-slate-250 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="font-semibold text-slate-700">Home Address</label>
                        <input
                          type="text"
                          value={newClientForm.address}
                          onChange={(e) => setNewClientForm({...newClientForm, address: e.target.value})}
                          placeholder="Plot 4, Anglo-Jos Commercial Court"
                          className="w-full text-xs p-2.5 bg-white border border-slate-250 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        />
                      </div>
                    </div>
                  </div>

                  {/* --- Section 2: Financials & Scheduler Preferences --- */}
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-150 space-y-3">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">2. Administrative & Billing Settings</span>
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                      <div className="space-y-1">
                        <label className="font-semibold text-slate-700">Hourly Session Rate ($)</label>
                        <input
                          type="number"
                          value={newClientForm.sessionRate}
                          onChange={(e) => setNewClientForm({...newClientForm, sessionRate: Number(e.target.value)})}
                          className="w-full text-xs p-2.5 bg-white border border-slate-250 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="font-semibold text-slate-700">Billing Method</label>
                        <select
                          value={newClientForm.billingMethod}
                          onChange={(e) => setNewClientForm({...newClientForm, billingMethod: e.target.value as any})}
                          className="w-full text-xs p-2.5 bg-white border border-slate-250 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        >
                          <option value="Self-Pay">Self-Pay (Direct)</option>
                          <option value="Insurance">Third-Party Insurance</option>
                          <option value="Sliding Scale">Sliding Scale Assessment</option>
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="font-semibold text-slate-700">Standard Frequency</label>
                        <select
                          value={newClientForm.preferredFrequency}
                          onChange={(e) => setNewClientForm({...newClientForm, preferredFrequency: e.target.value as any})}
                          className="w-full text-xs p-2.5 bg-white border border-slate-250 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        >
                          <option value="Weekly">Weekly Sessions</option>
                          <option value="Bi-weekly">Bi-weekly Cadence</option>
                          <option value="Monthly">Monthly Evaluation</option>
                          <option value="As Needed">As Needed / Ad Hoc</option>
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="font-semibold text-slate-700">Preferred Day</label>
                        <select
                          value={newClientForm.preferredSessionDay}
                          onChange={(e) => setNewClientForm({...newClientForm, preferredSessionDay: e.target.value})}
                          className="w-full text-xs p-2.5 bg-white border border-slate-250 rounded-lg focus:outline-none"
                        >
                          <option value="Monday">Monday</option>
                          <option value="Tuesday">Tuesday</option>
                          <option value="Wednesday">Wednesday</option>
                          <option value="Thursday">Thursday</option>
                          <option value="Friday">Friday</option>
                          <option value="Saturday">Saturday</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* --- Section 3: Emergency Contacts & Referral Source --- */}
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-150 space-y-3">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">3. Emergency Protocols & Referral Channel</span>
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                      <div className="space-y-1 sm:col-span-2">
                        <label className="font-semibold text-slate-700">Referred By / Sourced From</label>
                        <input
                          type="text"
                          value={newClientForm.referredBy}
                          onChange={(e) => setNewClientForm({...newClientForm, referredBy: e.target.value})}
                          placeholder="e.g. General Hospital Dr. Bello / Search Engine"
                          className="w-full text-xs p-2.5 bg-white border border-slate-250 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="font-semibold text-slate-700">Emergency Contact Name</label>
                        <input
                          type="text"
                          value={newClientForm.emergencyContactName}
                          onChange={(e) => setNewClientForm({...newClientForm, emergencyContactName: e.target.value})}
                          placeholder="e.g. Mary Doe"
                          className="w-full text-xs p-2.5 bg-white border border-slate-250 rounded-lg focus:outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="font-semibold text-slate-700">Emergency Contact Relation</label>
                        <input
                          type="text"
                          value={newClientForm.emergencyContactRelation}
                          onChange={(e) => setNewClientForm({...newClientForm, emergencyContactRelation: e.target.value})}
                          placeholder="e.g. Parent / Spouse"
                          className="w-full text-xs p-2.5 bg-white border border-slate-250 rounded-lg focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="font-semibold text-slate-700">Emergency Contact Phone Number</label>
                        <input
                          type="text"
                          value={newClientForm.emergencyContactPhone}
                          onChange={(e) => setNewClientForm({...newClientForm, emergencyContactPhone: e.target.value})}
                          placeholder="+234 803 111 2222"
                          className="w-full text-xs p-2.5 bg-white border border-slate-250 rounded-lg focus:outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="font-semibold text-slate-700">ICD-10 Diagnostic Code</label>
                        <input
                          type="text"
                          value={newClientForm.intakeDiagnosisCode}
                          onChange={(e) => setNewClientForm({...newClientForm, intakeDiagnosisCode: e.target.value})}
                          placeholder="e.g. F41.1 (Generalized anxiety disorder)"
                          className="w-full text-xs p-2.5 bg-white border border-slate-250 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        />
                      </div>
                    </div>
                  </div>

                  {/* --- Section 4: Clinical Objectives & Screen Summary --- */}
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-150 space-y-3">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">4. {isPersonal ? "Focus Target Objectives & Baseline Rating" : "Therapy Target Objectives & Baseline Rating"}</span>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                      <div className="space-y-1 sm:col-span-3">
                        <label className="font-semibold text-slate-700">{isPersonal ? "Personal Objectives & Growth Goals *" : "Therapy Objectives & Treatment Goals *"}</label>
                        <input
                          type="text"
                          required
                          value={newClientForm.goals}
                          onChange={(e) => setNewClientForm({...newClientForm, goals: e.target.value})}
                          placeholder="e.g. Address chronic sleeplessness and explore boundary settings"
                          className="w-full text-xs p-2.5 bg-white border border-slate-250 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="font-semibold text-slate-700">Baseline Sleep Quality (1-10)</label>
                        <input
                          type="number"
                          min="1"
                          max="10"
                          value={newClientForm.sleepBaseline}
                          onChange={(e) => setNewClientForm({...newClientForm, sleepBaseline: Number(e.target.value)})}
                          className="w-full text-xs p-2.5 bg-white border border-slate-250 rounded-lg focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700">Biographical Tags (Comma-separated)</label>
                      <input
                        type="text"
                        value={newClientForm.tagsText}
                        onChange={(e) => setNewClientForm({...newClientForm, tagsText: e.target.value})}
                        placeholder="e.g. Workplace, Insomnia, Grounding, Grief"
                        className="w-full text-xs p-2.5 bg-white border border-slate-250 rounded-lg focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700">Confidential Intake Screening Narrative / Notes</label>
                      <textarea
                        value={newClientForm.clinicalNotesSummary}
                        onChange={(e) => setNewClientForm({...newClientForm, clinicalNotesSummary: e.target.value})}
                        placeholder="Log secondary historical background, current prescriptions, medical markers, or screening checklist findings..."
                        className="w-full text-xs p-2.5 bg-white border border-slate-250 rounded-lg focus:outline-none"
                        rows={3}
                      />
                    </div>
                  </div>

                  <div className="flex gap-2 justify-end pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => setIsAddingClient(false)}
                      className="px-4 py-2 text-xs font-semibold bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 text-xs font-bold bg-slate-900 text-white rounded-lg hover:bg-slate-800"
                    >
                      Onboard Client File
                    </button>
                  </div>
                </form>
              </motion.div>
            )}
          </AnimatePresence>

          {/* CLIENT PROFILE EDIT DIALOG */}
          <AnimatePresence>
            {isEditingClient && editClientForm && (
              <motion.div 
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 15 }}
                className="bg-white border border-slate-200 shadow-xl rounded-2xl p-6"
              >
                <div className="flex justify-between items-center border-b border-slate-200 pb-3 mb-4">
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <span>✏️ Edit Client Case Profile: {editClientForm.name}</span>
                  </h3>
                  <button 
                    onClick={() => {
                      setIsEditingClient(false);
                      setEditClientForm(null);
                    }} 
                    className="text-slate-400 hover:text-slate-600 p-1"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleSaveClientEdit} className="space-y-5 text-xs text-slate-700">
                  
                  {/* --- Section 1: Core Biographical Information --- */}
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-150 space-y-3">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">1. Core Biographical Profile</span>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="space-y-1">
                        <label className="font-semibold text-slate-700">Full Name *</label>
                        <input
                          type="text"
                          required
                          value={editClientForm.name}
                          onChange={(e) => setEditClientForm({...editClientForm, name: e.target.value})}
                          className="w-full text-xs p-2.5 bg-white border border-slate-250 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="font-semibold text-slate-700">Date of Birth</label>
                        <input
                          type="date"
                          value={editClientForm.dob || ''}
                          onChange={(e) => setEditClientForm({...editClientForm, dob: e.target.value})}
                          className="w-full text-xs p-2.5 bg-white border border-slate-250 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="font-semibold text-slate-700">{isPersonal ? "Focus Category *" : "Primary Modality *"}</label>
                        <select
                          value={editClientForm.modality}
                          onChange={(e) => setEditClientForm({...editClientForm, modality: e.target.value as any})}
                          className="w-full text-xs p-2.5 bg-white border border-slate-250 rounded-lg focus:outline-none"
                        >
                          <option value="CBT">{isPersonal ? "Habit & Productivity Flow (CBT)" : "CBT (Cognitive Behavioral)"}</option>
                          <option value="ACT">{isPersonal ? "Mindfulness & Gratitude (ACT)" : "ACT (Acceptance & Commitment)"}</option>
                          <option value="Psychodynamic">{isPersonal ? "Emotional Deep Dive" : "Psychodynamic Theory"}</option>
                          <option value="Integrative">{isPersonal ? "General Study / Goal Setting" : "Integrative Approach"}</option>
                          <option value="Humanistic">{isPersonal ? "Self-Actualization" : "Humanistic Therapy"}</option>
                          <option value="Coaching">{isPersonal ? "Personal Execution Tactics" : "Mental Wellness Coaching"}</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="space-y-1">
                        <label className="font-semibold text-slate-700">Phone Contact *</label>
                        <input
                          type="text"
                          required
                          value={editClientForm.phone}
                          onChange={(e) => setEditClientForm({...editClientForm, phone: e.target.value})}
                          className="w-full text-xs p-2.5 bg-white border border-slate-250 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="font-semibold text-slate-700">Email Address *</label>
                        <input
                          type="email"
                          required
                          value={editClientForm.email}
                          onChange={(e) => setEditClientForm({...editClientForm, email: e.target.value})}
                          className="w-full text-xs p-2.5 bg-white border border-slate-250 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="font-semibold text-slate-700">Home Address</label>
                        <input
                          type="text"
                          value={editClientForm.address || ''}
                          onChange={(e) => setEditClientForm({...editClientForm, address: e.target.value})}
                          className="w-full text-xs p-2.5 bg-white border border-slate-250 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        />
                      </div>
                    </div>
                  </div>

                  {/* --- Section 2: Financials & Scheduler Preferences --- */}
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-150 space-y-3">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">2. Administrative & Billing Settings</span>
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                      <div className="space-y-1">
                        <label className="font-semibold text-slate-700">Hourly Session Rate ($)</label>
                        <input
                          type="number"
                          value={editClientForm.sessionRate || ''}
                          onChange={(e) => setEditClientForm({...editClientForm, sessionRate: Number(e.target.value)})}
                          className="w-full text-xs p-2.5 bg-white border border-slate-250 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="font-semibold text-slate-700">Billing Method</label>
                        <select
                          value={editClientForm.billingMethod}
                          onChange={(e) => setEditClientForm({...editClientForm, billingMethod: e.target.value as any})}
                          className="w-full text-xs p-2.5 bg-white border border-slate-250 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        >
                          <option value="Self-Pay">Self-Pay (Direct)</option>
                          <option value="Insurance">Third-Party Insurance</option>
                          <option value="Sliding Scale">Sliding Scale Assessment</option>
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="font-semibold text-slate-700">Standard Frequency</label>
                        <select
                          value={editClientForm.preferredFrequency}
                          onChange={(e) => setEditClientForm({...editClientForm, preferredFrequency: e.target.value as any})}
                          className="w-full text-xs p-2.5 bg-white border border-slate-250 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        >
                          <option value="Weekly">Weekly Sessions</option>
                          <option value="Bi-weekly">Bi-weekly Cadence</option>
                          <option value="Monthly">Monthly Evaluation</option>
                          <option value="As Needed">As Needed / Ad Hoc</option>
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="font-semibold text-slate-700">Preferred Day</label>
                        <select
                          value={editClientForm.preferredSessionDay || 'Monday'}
                          onChange={(e) => setEditClientForm({...editClientForm, preferredSessionDay: e.target.value})}
                          className="w-full text-xs p-2.5 bg-white border border-slate-250 rounded-lg focus:outline-none"
                        >
                          <option value="Monday">Monday</option>
                          <option value="Tuesday">Tuesday</option>
                          <option value="Wednesday">Wednesday</option>
                          <option value="Thursday">Thursday</option>
                          <option value="Friday">Friday</option>
                          <option value="Saturday">Saturday</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* --- Section 3: Emergency Contacts & Referral Source --- */}
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-150 space-y-3">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">3. Emergency Protocols & Referral Channel</span>
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                      <div className="space-y-1 sm:col-span-2">
                        <label className="font-semibold text-slate-700">Referred By / Sourced From</label>
                        <input
                          type="text"
                          value={editClientForm.referredBy || ''}
                          onChange={(e) => setEditClientForm({...editClientForm, referredBy: e.target.value})}
                          className="w-full text-xs p-2.5 bg-white border border-slate-250 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="font-semibold text-slate-700">Emergency Contact Name</label>
                        <input
                          type="text"
                          value={editClientForm.emergencyContactName || ''}
                          onChange={(e) => setEditClientForm({...editClientForm, emergencyContactName: e.target.value})}
                          className="w-full text-xs p-2.5 bg-white border border-slate-250 rounded-lg focus:outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="font-semibold text-slate-700">Emergency Contact Relation</label>
                        <input
                          type="text"
                          value={editClientForm.emergencyContactRelation || ''}
                          onChange={(e) => setEditClientForm({...editClientForm, emergencyContactRelation: e.target.value})}
                          className="w-full text-xs p-2.5 bg-white border border-slate-250 rounded-lg focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="font-semibold text-slate-700">Emergency Contact Phone Number</label>
                        <input
                          type="text"
                          value={editClientForm.emergencyContactPhone || ''}
                          onChange={(e) => setEditClientForm({...editClientForm, emergencyContactPhone: e.target.value})}
                          className="w-full text-xs p-2.5 bg-white border border-slate-250 rounded-lg focus:outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="font-semibold text-slate-700">ICD-10 Diagnostic Code</label>
                        <input
                          type="text"
                          value={editClientForm.intakeDiagnosisCode || ''}
                          onChange={(e) => setEditClientForm({...editClientForm, intakeDiagnosisCode: e.target.value})}
                          className="w-full text-xs p-2.5 bg-white border border-slate-250 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        />
                      </div>
                    </div>
                  </div>

                  {/* --- Section 4: Clinical Objectives & Screen Summary --- */}
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-150 space-y-3">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">4. {isPersonal ? "Focus Target Objectives & Baseline Rating" : "Therapy Target Objectives & Baseline Rating"}</span>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                      <div className="space-y-1 sm:col-span-3">
                        <label className="font-semibold text-slate-700">{isPersonal ? "Personal Objectives & Growth Goals *" : "Therapy Objectives & Treatment Goals *"}</label>
                        <input
                          type="text"
                          required
                          value={editClientForm.goals}
                          onChange={(e) => setEditClientForm({...editClientForm, goals: e.target.value})}
                          className="w-full text-xs p-2.5 bg-white border border-slate-250 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="font-semibold text-slate-700">Baseline Sleep Quality (1-10)</label>
                        <input
                          type="number"
                          min="1"
                          max="10"
                          value={editClientForm.sleepBaseline}
                          onChange={(e) => setEditClientForm({...editClientForm, sleepBaseline: Number(e.target.value)})}
                          className="w-full text-xs p-2.5 bg-white border border-slate-250 rounded-lg focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="space-y-1 font-semibold">
                      <label className="font-medium text-slate-750">Client Case status</label>
                      <select
                        value={editClientForm.status}
                        onChange={(e) => setEditClientForm({...editClientForm, status: e.target.value as any})}
                        className="w-full text-xs p-2.5 bg-white border border-slate-250 rounded-lg focus:outline-none"
                      >
                        <option value="Active">Active Case</option>
                        <option value="Inactive">Inactive / Suspended File</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700">Biographical Tags (Comma-separated)</label>
                      <input
                        type="text"
                        value={editClientForm.tagsText}
                        onChange={(e) => setEditClientForm({...editClientForm, tagsText: e.target.value})}
                        className="w-full text-xs p-2.5 bg-white border border-slate-250 rounded-lg focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-semibold text-slate-700">Confidential Intake Screening Narrative / Notes</label>
                      <textarea
                        value={editClientForm.clinicalNotesSummary || ''}
                        onChange={(e) => setEditClientForm({...editClientForm, clinicalNotesSummary: e.target.value})}
                        className="w-full text-xs p-2.5 bg-white border border-slate-250 rounded-lg focus:outline-none"
                        rows={3}
                      />
                    </div>
                  </div>

                  <div className="flex gap-2 justify-end pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => {
                        setIsEditingClient(false);
                        setEditClientForm(null);
                      }}
                      className="px-4 py-2 text-xs font-semibold bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 text-xs font-bold bg-slate-900 text-white rounded-lg hover:bg-slate-800"
                    >
                      Save Case Changes
                    </button>
                  </div>
                </form>
              </motion.div>
            )}
          </AnimatePresence>

          {/* MAIN CHANNELS RENDERING */}

          {/* CHANNEL 1: SCHEDULE & PRE-SESSION RESEARCH COOLDOWN */}
          {currentView === 'dashboard' && (
            <div className="space-y-6">
              {/* Daily schedule header */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
                       <Calendar className="text-slate-700 w-5 h-5" />
                       <span>{isPersonal ? "My Daily Flow & Action Scheduler" : "Today's Action Review Scheduler"}</span>
                    </h2>
                    <p className="text-xs text-slate-500">
                      {isPersonal ? "View hourly tracker tasks and custom AI schedule helper suggestions." : "View clinical schedule for June 15-16, 2026. Review and prepare Pre-Session briefs in real-time."}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {/* Browser Notification request button */}
                    <button
                      onClick={requestNotificationPermission}
                      className={`text-xs font-semibold py-2 px-3 rounded-xl transition flex items-center gap-1.5 ${
                        notificationPermission === 'granted'
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          : notificationPermission === 'denied'
                          ? 'bg-rose-50 text-rose-800 border border-rose-200'
                          : 'bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 animate-pulse'
                      }`}
                      title={isPersonal ? "Enables a desktop chime notification 15 minutes before the reflection block starts" : "Enables a desktop chime notification 15 minutes before the session starts"}
                    >
                      <Volume2 className="w-4 h-4 text-indigo-650 shrink-0" />
                      <span>
                        {notificationPermission === 'granted' ? 'Alerts Mode Active' :
                         notificationPermission === 'denied' ? 'Alerts Blocked (Unlock)' :
                         isPersonal ? 'Allow Day Planner Alerts' : 'Allow Session Alerts'}
                      </span>
                    </button>

                    <button
                      onClick={() => setIsScheduling(true)}
                      className="bg-slate-950 text-white text-xs font-semibold py-2 px-3.5 rounded-xl hover:bg-slate-800 transition flex items-center gap-1.5 self-start"
                    >
                      <Plus className="w-4 h-4" />
                      <span>{isPersonal ? "Schedule Reflection Slot" : "Schedule Appt Block"}</span>
                    </button>
                  </div>
                </div>

                {/* Event Registration dialog block inside context */}
                {isScheduling && (
                  <form onSubmit={handleScheduleEvent} className="bg-slate-50 border border-slate-200 p-4 rounded-xl mb-4 space-y-3.5 animate-fadeIn">
                    <div className="flex justify-between items-center border-b border-slate-200 pb-1.5 text-xs font-bold text-slate-800 uppercase tracking-widest">
                      <span>{isPersonal ? "Schedule Upcoming Reflection Segment" : "Schedule Upcoming Slot Context"}</span>
                      <button type="button" onClick={() => setIsScheduling(false)} className="text-slate-400 hover:text-slate-600">✕</button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                      <div className="space-y-1 sm:col-span-2">
                        <label className="text-[11px] font-semibold text-slate-600">{isPersonal ? "Personal Topic Selection" : "Therapy Client Selection"}</label>
                        <select
                          value={scheduleForm.clientId}
                          onChange={(e) => setScheduleForm({...scheduleForm, clientId: e.target.value})}
                          className="w-full text-xs p-2 bg-white border border-slate-250 rounded-md focus:outline-none"
                        >
                          {clients.map(c => (
                            <option key={c.id} value={c.id}>
                              {isPrivacyMode ? c.clinicalId : `${c.name} (${c.clinicalId})`}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-slate-600">{isPersonal ? "Focus Priority" : "Modality Platform"}</label>
                        <select
                          value={scheduleForm.modality}
                          onChange={(e) => setScheduleForm({...scheduleForm, modality: e.target.value as any})}
                          className="w-full text-xs p-2 bg-white border border-slate-250 rounded-md focus:outline-none"
                        >
                          <option value="Video">{isPersonal ? "Deep Solitude" : "Video Session"}</option>
                          <option value="In-person">{isPersonal ? "Physical Crafting" : "In-person Visit"}</option>
                          <option value="Phone">{isPersonal ? "Quick Reflection" : "Telephone Check"}</option>
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-slate-600">Duration (Minutes)</label>
                        <input
                          type="number"
                          value={scheduleForm.durationMinutes}
                          onChange={(e) => setScheduleForm({...scheduleForm, durationMinutes: Number(e.target.value)})}
                          className="w-full text-xs p-2 bg-white border border-slate-250 rounded-md"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-slate-600">Appointment Date</label>
                        <input
                          type="date"
                          value={scheduleForm.date}
                          onChange={(e) => setScheduleForm({...scheduleForm, date: e.target.value})}
                          className="w-full text-xs p-2 bg-white border border-slate-250 rounded-md"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-slate-600">Start Time</label>
                        <input
                          type="text"
                          placeholder="e.g. 14:15"
                          value={scheduleForm.time}
                          onChange={(e) => setScheduleForm({...scheduleForm, time: e.target.value})}
                          className="w-full text-xs p-2 bg-white border border-slate-250 rounded-md"
                        />
                      </div>
                    </div>

                    <div className="flex gap-2 justify-end">
                      <button
                        type="button"
                        onClick={() => setIsScheduling(false)}
                        className="py-1 px-3 bg-slate-200 hover:bg-slate-300 rounded text-xs text-slate-700"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="py-1 px-3 bg-slate-900 text-white rounded text-xs font-bold hover:bg-slate-800"
                      >
                        {isPersonal ? "Save Reflection Block" : "Save New Appointment"}
                      </button>
                    </div>
                  </form>
                )}

                {/* Calendar listing cards */}
                <div className="space-y-3">
                  {calendar.length === 0 ? (
                    <div className="text-center py-10 bg-slate-50 border border-slate-150 rounded-xl">
                      <Calendar className="w-8 h-8 text-slate-300 mx-auto" />
                      <p className="text-xs font-bold text-slate-700 mt-2">{isPersonal ? "No Reflections Scheduled Today" : "No Appointments Scheduled Today"}</p>
                      <p className="text-[10px] text-slate-450 mt-1 max-w-xs mx-auto">
                        {isPersonal 
                          ? "Your schedule is currently clear. Press 'Schedule Reflection Slot' above to establish blocks." 
                          : "Your schedule is currently clear. Press 'Schedule Appt Block' above to set custom clinical sessions."}
                      </p>
                    </div>
                  ) : (
                    calendar.map((ev) => {
                      const matchedClip = clients.find(c => c.id === ev.clientId);
                      if (!matchedClip) return null;
                      return (
                        <div
                          key={ev.id}
                          className={`p-4 rounded-xl border transition flex flex-col md:flex-row items-start md:items-center justify-between gap-4 ${
                            ev.anomaliesFlag 
                              ? 'bg-rose-50/50 border-rose-200/60 hover:bg-rose-50' 
                              : 'bg-slate-50/50 border-slate-100 hover:bg-slate-55'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-lg font-mono text-center shrink-0 w-16 text-slate-100 ${
                              ev.modality === 'Video' ? 'bg-indigo-650 bg-slate-800' :
                              ev.modality === 'In-person' ? 'bg-emerald-700' : 'bg-slate-700'
                            }`}>
                              <span className="text-[10px] uppercase block leading-none font-bold">
                                {ev.modality}
                              </span>
                              <span className="text-xs font-bold block mt-1">
                                {ev.time}
                              </span>
                            </div>

                            <div>
                              <div className="flex items-center gap-2">
                                <h4 className="text-sm font-bold text-slate-900">
                                  {isPrivacyMode ? matchedClip.clinicalId : matchedClip.name}
                                </h4>
                                {ev.anomaliesFlag && (
                                  <span className="bg-rose-100 text-rose-800 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                                    <ShieldAlert className="w-3 h-3 text-rose-600 shrink-0" />
                                    <span>Pre-consult Warning</span>
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-slate-500 font-medium">
                                Estimated {ev.durationMinutes} min consultation · Primary alignment: 
                                <span className="text-slate-705 italic ml-1">"{matchedClip.goals.slice(0, 50)}..."</span>
                              </p>
                            </div>
                          </div>

                          {/* Prep Interaction Buttons */}
                          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
                            
                            {/* ⏰ Quick-Test Notification trigger */}
                            <button
                              onClick={() => {
                                if (typeof window !== 'undefined' && 'Notification' in window) {
                                  if (Notification.permission === 'granted') {
                                    new Notification(`Upcoming Session Alert`, {
                                      body: `Your ${ev.modality} session with ${isPrivacyMode ? matchedClip.clinicalId : matchedClip.name} starts in 15 minutes (${ev.time})!`,
                                      icon: matchedClip.avatar
                                    });
                                  } else {
                                    triggerToast('Notification Permission Required', `Desktop permission is currently "${Notification.permission}". Simulated Alert: Upcoming session with ${isPrivacyMode ? matchedClip.clinicalId : matchedClip.name} in 15 mins.`, 'warning');
                                  }
                                } else {
                                  triggerToast('Simulated Upcoming Session Alarm', `Upcoming session with ${isPrivacyMode ? matchedClip.clinicalId : matchedClip.name} starts in 15 minutes!`, 'info');
                                }
                              }}
                              className="bg-slate-100 hover:bg-slate-200 text-slate-700 py-2 px-3 rounded-xl text-xs font-semibold flex items-center gap-1"
                              title="Mock immediate 15 minutes warning notification bubble"
                            >
                              <span className="text-amber-500 font-bold shrink-0">⏰</span>
                              <span>Sim Alert</span>
                            </button>

                            <button
                              onClick={() => {
                                setSelectedClient(matchedClip);
                                handleFetchAIBrief(matchedClip);
                              }}
                              className="flex-1 md:flex-none bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold py-2 px-3.5 rounded-xl transition flex items-center justify-center gap-1.5 shadow-sm"
                            >
                              <Sparkles className="w-3.5 h-3.5" />
                              <span>Prepare AI Brief</span>
                            </button>

                            <button
                              onClick={() => {
                                setSelectedClient(matchedClip);
                                setCurrentView('clients');
                              }}
                              className="bg-slate-100 hover:bg-slate-200 text-slate-700 py-2 px-3.5 rounded-xl text-xs font-semibold"
                            >
                              View File
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* DYNAMIC SHADOW PREPARATION SHIMMER ENGINE COOLDOWN */}
              {selectedClient && (
                <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm relative overflow-hidden animate-slideUp">
                  
                  {/* Backdrop glowing logo vector decoration */}
                  <div className="absolute right-0 bottom-0 translate-x-12 translate-y-12 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

                  <div className="flex justify-between items-start border-b border-slate-100 pb-4 mb-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-emerald-600 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/20 uppercase tracking-wider">
                          Intelligence Dashboard
                        </span>
                        <span className="text-xs text-slate-500 font-mono">
                          Client File: {selectedClient.clinicalId}
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-slate-900 mt-2">
                        Pre-Session Clinical Brief: <span className="text-emerald-700">{isPrivacyMode ? selectedClient.clinicalId : selectedClient.name}</span>
                      </h3>
                    </div>

                    <button 
                      onClick={() => setSelectedClient(null)}
                      className="text-slate-400 hover:text-slate-600 p-1 bg-slate-100 hover:bg-slate-200 rounded-lg"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Shimmer state fallback */}
                  {loadingBrief ? (
                    <div className="space-y-4 py-6">
                      <div className="flex items-center gap-3">
                        <div className="w-6 h-6 rounded-full border-2 border-emerald-500 border-t-transparent animate-spin shrink-0" />
                        <span className="text-xs font-semibold text-slate-600 font-mono">
                          ClientFlow querying Gemini API model engine to assemble clinical summary history logs...
                        </span>
                      </div>
                      <div className="h-4 bg-slate-100 rounded w-3/4 animate-pulse" />
                      <div className="h-4 bg-slate-100 rounded w-5/6 animate-pulse" />
                      <div className="h-4 bg-slate-100 rounded w-1/2 animate-pulse" />
                    </div>
                  ) : activeAIPrepBrief ? (
                    <div className="space-y-5 text-sm animate-fadeIn">
                      
                      {/* Clinical Summary Brief Panel */}
                      <div className="bg-slate-900 text-slate-100 rounded-xl p-4 border border-slate-850">
                        <div className="flex items-center gap-2 text-xs font-bold text-emerald-400 tracking-wider uppercase mb-1.5">
                          <BookOpen className="w-3.5 h-3.5" />
                          <span>Clinical Synthesis Summary</span>
                        </div>
                        <p className="text-slate-200 text-xs italic leading-relaxed">
                          "{activeAIPrepBrief.summary}"
                        </p>
                      </div>

                      {/* Flagged anomalies in Client Profile */}
                      <div>
                        <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                          <span>Identified Risk Flags ({activeAIPrepBrief.anomalies.length})</span>
                        </h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {activeAIPrepBrief.anomalies.map((anom, idx) => (
                            <div 
                              key={idx} 
                              className={`p-3 rounded-lg border text-xs flex gap-2.5 items-start ${
                                anom.severity === 'high' ? 'bg-rose-50 border-rose-200 text-rose-800' :
                                anom.severity === 'medium' ? 'bg-amber-50 border-amber-200 text-amber-800' :
                                'bg-slate-50 border-slate-150 text-slate-700'
                              }`}
                            >
                              <span className={`px-1.5 py-0.5 rounded-sm font-bold uppercase text-[9px] shrink-0 ${
                                anom.severity === 'high' ? 'bg-rose-500 text-white' :
                                anom.severity === 'medium' ? 'bg-amber-500 text-slate-950' :
                                'bg-slate-700 text-white'
                              }`}>
                                {anom.severity}
                              </span>
                              <p className="font-semibold">{anom.description}</p>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Directional trends */}
                      <div className="bg-slate-50 rounded-xl p-4 border border-slate-150">
                        <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                          <TrendingUp className="w-3.5 h-3.5 text-slate-600" />
                          <span>Historical Metrics Direction Trajectory</span>
                        </h4>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                          <div className="bg-white p-3 rounded-lg border border-slate-100">
                            <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider block mb-1">Mood Track</span>
                            <p className="font-semibold text-slate-800">{activeAIPrepBrief.trends.mood}</p>
                          </div>
                          <div className="bg-white p-3 rounded-lg border border-slate-100">
                            <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider block mb-1">Sleep Metrics</span>
                            <p className="font-semibold text-slate-800">{activeAIPrepBrief.trends.sleep}</p>
                          </div>
                          <div className="bg-white p-3 rounded-lg border border-slate-100">
                            <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider block mb-1">Homework/Engagement</span>
                            <p className="font-semibold text-slate-800">{activeAIPrepBrief.trends.engagement}</p>
                          </div>
                        </div>
                      </div>

                      {/* Suggested Clinical opening focus question */}
                      <div className="bg-emerald-50 border-l-4 border-emerald-500 p-4 rounded-r-xl">
                        <div className="flex items-center gap-1 text-xs font-bold text-emerald-800 mb-1">
                          <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Recommended Therapeutic Direction Focus</span>
                        </div>
                        <p className="text-xs text-emerald-950 leading-relaxed font-semibold">
                          {activeAIPrepBrief.suggestedFocus}
                        </p>
                      </div>

                      {/* Copy Action for handover clipboard */}
                      <div className="flex justify-between items-center pt-3 border-t border-slate-100 text-xs">
                        <span className="text-slate-400 italic">HIPAA-aligned sandbox pre-prep records</span>
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              navigator.clipboard.writeText(JSON.stringify(activeAIPrepBrief, null, 2));
                              triggerToast("Clipboard Synced", "Pre-Session Brief copied to clipboard successfully!");
                            }}
                            className="bg-slate-900 hover:bg-slate-800 text-white font-bold py-1.5 px-3 rounded-lg"
                          >
                            Copy Brief
                          </button>
                        </div>
                      </div>

                    </div>
                  ) : (
                    <div className="py-8 text-center text-slate-500">
                      <p className="text-xs">No active brief compiled. Tap "Prepare AI Brief" to trigger analysis.</p>
                    </div>
                  )}

                  {briefError && (
                    <div className="bg-rose-50 border border-rose-200 text-rose-800 p-3 rounded-lg text-xs mt-3 flex items-center gap-2">
                      <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0" />
                      <span>{briefError}</span>
                    </div>
                  )}

                </div>
              )}

            </div>
          )}

          {/* CHANNEL 2: CLIENT RECORDS & HISTORY TREE */}
          {currentView === 'clients' && (
            <div className="space-y-6">
              
              {/* Profile master cards listing */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs bento-card">
                
                {/* Search & Tag Ribbon filter bar */}
                <div className="flex flex-col sm:flex-row gap-4 items-center justify-between mb-6">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
                      <Users className="text-slate-700 w-5 h-5" />
                      <span>{isPersonal ? "Smart Diary & Life Folders" : "Smart Practice Caseload Master"}</span>
                    </h2>
                    <p className="text-xs text-slate-500">
                      {isPersonal ? "Reflect on journals, manage active media pins, and track personal goals." : "Onboard clients, manage files... (rest remains)"}
                    </p>
                  </div>

                  <div className="relative w-full sm:w-64">
                    <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      value={clientSearch}
                      onChange={(e) => setClientSearch(e.target.value)}
                      placeholder={isPersonal ? "Search diaries, goals, tags..." : "Search clients, goals, tags..."}
                      className="w-full text-xs pl-9 pr-3 py-2 bg-slate-50 border border-slate-205 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:bg-white"
                    />
                  </div>
                </div>

                {/* Filter tags panel */}
                <div className="flex flex-wrap items-center gap-1.5 mb-6 pb-4 border-b border-slate-100">
                  <span className="text-[11px] font-bold text-slate-450 uppercase tracking-wider mr-2">Filter Tag:</span>
                  {allSystemTags.map(tag => (
                    <button
                      key={tag}
                      onClick={() => setClientTagFilter(tag)}
                      className={`px-2.5 py-1 text-xs rounded-full font-semibold transition ${
                        clientTagFilter === tag 
                          ? 'bg-slate-900 text-white' 
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                      }`}
                    >
                      {tag}
                    </button>
                  ))}
                </div>

                {/* Clients listing rows */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <AnimatePresence mode="popLayout">
                    {filteredClients.length === 0 ? (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="col-span-full text-center py-16 bg-slate-50 border border-slate-150 rounded-2xl p-6"
                      >
                        <UserCheck className="w-10 h-10 text-slate-350 mx-auto mb-2" />
                        <h4 className="text-sm font-bold text-slate-700">{isPersonal ? "No Personal Diaries Registered" : "No Clinical Profiles Registered"}</h4>
                        <p className="text-xs text-slate-450 mt-1.5 max-w-sm mx-auto leading-normal">
                          {isPersonal 
                            ? "Your ClientFlow storage is active and ready. Click \"Add New Diary Segment\" or load the Personal Demo in onboarding to view pre-populated archives."
                            : "ClientFlow workspace is optimized for clean real data. Click \"Register New Case\" or load the Practitioner Demo in onboarding to view caseload records."}
                        </p>
                      </motion.div>
                    ) : (
                      filteredClients.map((client) => {
                        return (
                          <motion.div
                            key={client.id}
                            layout
                            initial={{ opacity: 0, scale: 0.95, y: 15 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: -15 }}
                            transition={{ duration: 0.25, ease: "easeOut" }}
                            className={`p-4 border rounded-2xl transition cursor-pointer hover:shadow-md flex flex-col justify-between gap-3 ${
                              selectedClient?.id === client.id 
                                ? 'bg-slate-905 border-slate-800 text-white' 
                                : 'bg-slate-50/50 border-slate-150 text-slate-900 hover:bg-white'
                            }`}
                            onClick={() => {
                              setSelectedClient(client);
                              // Reset brief so we look clean
                              setActiveAIPrepBrief(null);
                            }}
                          >
                            <div className="space-y-2">
                              <div className="flex items-center gap-3">
                                {/* Privacy Mode conditional avatar */}
                                {(isPrivacyMode && privacyMaskNames) ? (
                                  <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center font-bold text-emerald-400 font-mono text-xs border border-slate-700 shrink-0">
                                    {client.clinicalId.slice(-3)}
                                  </div>
                                ) : (
                                  <Avatar
                                    src={client.avatar}
                                    name={client.name}
                                    className="w-10 h-10 rounded-full object-cover border border-slate-200 shrink-0"
                                  />
                                )}

                                <div>
                                  <div className="flex items-center gap-2">
                                    <h3 className="text-sm font-bold tracking-tight">
                                      {(isPrivacyMode && privacyMaskNames) ? client.clinicalId : client.name}
                                    </h3>
                                    <span className="text-[10px] bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 px-1.5 py-0.5 rounded font-bold uppercase">
                                      {client.modality}
                                    </span>
                                  </div>
                                  <span className="text-[10.5px] uppercase font-bold tracking-wider text-slate-400">
                                    {client.clinicalId} · {client.status}
                                  </span>
                                </div>
                              </div>

                              <div className="text-xs transition-all duration-300">
                                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest block mb-0.5">Therapeutic Target</span>
                                <div 
                                  className="relative group/caseload-goal"
                                  style={{
                                    filter: (isPrivacyMode && privacyBlurNotes) ? 'blur(4.5px)' : 'none',
                                    transition: 'filter 0.3s ease'
                                  }}
                                  onMouseEnter={(e) => {
                                    if (isPrivacyMode && privacyBlurNotes && privacyHoverReveal) {
                                      e.currentTarget.style.filter = 'none';
                                    }
                                  }}
                                  onMouseLeave={(e) => {
                                    if (isPrivacyMode && privacyBlurNotes) {
                                      e.currentTarget.style.filter = 'blur(4.5px)';
                                    }
                                  }}
                                >
                                  <p className="italic leading-normal">
                                    "{client.goals.slice(0, 95)}..."
                                  </p>
                                </div>
                              </div>
                            </div>

                            <div className="border-t border-slate-200/20 pt-2 flex items-center justify-between mt-1 text-xs">
                              <div>
                                <span className="text-slate-400 block text-[9px] uppercase font-bold">Milestone Progress</span>
                                <div className="flex items-center gap-2 mt-0.5">
                                  <div className="w-20 bg-slate-200 rounded-full h-1.5 overflow-hidden">
                                    <div 
                                      className="bg-emerald-500 h-1.5 rounded-full" 
                                      style={{ width: `${client.progressPercentage}%` }} 
                                    />
                                  </div>
                                  <span className="font-bold">{client.progressPercentage}%</span>
                                </div>
                              </div>

                              <div className="text-right">
                                <span className="text-slate-400 block text-[9px] uppercase font-bold">Logged Visits</span>
                                {(() => {
                                  const currentDate = new Date();
                                  const currentYear = currentDate.getFullYear();
                                  const currentMonth = String(currentDate.getMonth() + 1).padStart(2, '0');
                                  const currentMonthStr = `${currentYear}-${currentMonth}`;
                                  const sessionsCurrentMonth = client.history.filter(h => h.date && h.date.startsWith(currentMonthStr)).length;
                                  return (
                                    <div className="flex items-center justify-end gap-1.5 mt-0.5">
                                      {sessionsCurrentMonth > 0 && (
                                        <span className="bg-indigo-50 text-indigo-700 text-[9px] px-1.5 py-0.5 rounded-md border border-indigo-100 font-bold whitespace-nowrap" title="Sessions logged in current month">
                                          📅 {sessionsCurrentMonth} this month
                                        </span>
                                      )}
                                      <span className="font-bold text-slate-800 text-xs">{client.history.length} standard sessions</span>
                                    </div>
                                  );
                                })()}
                              </div>
                            </div>

                            {/* Direct session logger trigger button click */}
                            <div className="flex items-center gap-1.5 mt-2">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setLoggingSessionClient(client);
                                }}
                                className="w-full text-center py-1.5 text-[11px] font-bold bg-slate-900 border border-slate-850 hover:bg-slate-800 text-white rounded-lg flex items-center justify-center gap-1"
                              >
                                <PlusCircle className="w-3.5 h-3.5" />
                                <span>Quick log visit</span>
                              </button>
                            </div>
                          </motion.div>
                        );
                      })
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* RECORD LOGGING FORM POP-UP DRAWER OR FRAME */}
              {loggingSessionClient && (
                <div className="bg-white border border-slate-250 shadow-xl rounded-2xl p-6 relative overflow-hidden animate-slideUp">
                  
                  <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 w-64 h-64 bg-slate-950/5 rounded-full blur-2xl pointer-events-none" />

                  <div className="flex justify-between items-center border-b border-slate-100 pb-3 mb-4">
                    <div>
                      <span className="text-xs font-bold text-slate-500 uppercase tracking-widest block">CLIENTFLOW CLINICAL LOGGER</span>
                      <h3 className="text-base font-bold text-slate-905 mt-0.5">
                        Log Structured Session for: <strong className="text-emerald-700">{isPrivacyMode ? loggingSessionClient.clinicalId : loggingSessionClient.name}</strong>
                      </h3>
                    </div>
                    <button onClick={() => setLoggingSessionClient(null)} className="text-slate-400 hover:text-slate-600 p-1">
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <form onSubmit={handleSaveSessionLog} className="space-y-4 text-xs font-medium text-slate-700">
                    
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      
                      {/* Metric 1 - Session Date */}
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold uppercase tracking-wider block">Consultation Date</label>
                        <input
                          type="date"
                          required
                          value={sessionForm.date}
                          onChange={(e) => setSessionForm({...sessionForm, date: e.target.value})}
                          className="w-full text-xs p-2.5 bg-slate-50 border border-slate-205 rounded-xl text-slate-900"
                        />
                      </div>

                      {/* Metric 2 - Consultation duration */}
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold uppercase tracking-wider block">Duration (Minutes)</label>
                        <select
                          value={sessionForm.durationMinutes}
                          onChange={(e) => setSessionForm({...sessionForm, durationMinutes: Number(e.target.value)})}
                          className="w-full text-xs p-2.5 bg-slate-50 border border-slate-205 rounded-xl text-slate-900"
                        >
                          <option value={30}>30 Minutes</option>
                          <option value={45}>45 Minutes</option>
                          <option value={50}>50 Minutes (Standard)</option>
                          <option value={60}>60 Minutes (Long Form)</option>
                          <option value={90}>90 Minutes (Crisis Interval)</option>
                        </select>
                      </div>

                      {/* Metric 3 - Mood Selection */}
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold uppercase tracking-wider block">Observed Mood Indicator</label>
                        <div className="grid grid-cols-3 gap-1">
                          {(['Positive', 'Neutral', 'Difficult'] as const).map((moodOption) => (
                            <button
                              key={moodOption}
                              type="button"
                              onClick={() => setSessionForm({...sessionForm, mood: moodOption})}
                              className={`py-2 text-[10px] font-bold rounded-xl transition ${
                                sessionForm.mood === moodOption 
                                  ? moodOption === 'Positive' ? 'bg-emerald-500 text-slate-950 font-bold' :
                                    moodOption === 'Neutral' ? 'bg-amber-400 text-slate-950 font-bold' :
                                    'bg-rose-500 text-white'
                                  : 'bg-slate-50 border border-slate-200 text-slate-600 hover:text-slate-800'
                              }`}
                            >
                              {moodOption === 'Positive' ? '😊 Positive' : moodOption === 'Neutral' ? '😐 Neutral' : '😟 Difficult'}
                            </button>
                          ))}
                        </div>
                      </div>

                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      
                      {/* Metric 4 - Distress / Energy Level slider */}
                      <div className="space-y-1.5 bg-slate-50/50 p-3 rounded-xl border border-slate-200">
                        <div className="flex justify-between text-[11px] font-bold uppercase">
                          <span>Energy / Distress Level Indicator</span>
                          <span className="font-mono text-emerald-600 font-bold">{sessionForm.energyLevel}/10</span>
                        </div>
                        <input
                          type="range"
                          min="1"
                          max="10"
                          value={sessionForm.energyLevel}
                          onChange={(e) => setSessionForm({...sessionForm, energyLevel: Number(e.target.value)})}
                          className="w-full accent-emerald-500 bg-slate-200 h-1 rounded-lg"
                        />
                        <div className="flex justify-between text-[9px] text-slate-400">
                          <span>1 (Low/Depleted)</span>
                          <span>10 (High Peak)</span>
                        </div>
                      </div>

                      {/* Metric 5 - Sleep quality survey */}
                      <div className="space-y-1.5 bg-slate-50/50 p-3 rounded-xl border border-slate-200">
                        <div className="flex justify-between text-[11px] font-bold uppercase">
                          <span>Client Sleep Quality Rating</span>
                          <span className="font-mono text-indigo-600 font-bold">{sessionForm.sleepQuality}/10</span>
                        </div>
                        <input
                          type="range"
                          min="1"
                          max="10"
                          value={sessionForm.sleepQuality}
                          onChange={(e) => setSessionForm({...sessionForm, sleepQuality: Number(e.target.value)})}
                          className="w-full accent-indigo-500 bg-slate-200 h-1 rounded-lg"
                        />
                        <div className="flex justify-between text-[9px] text-slate-400">
                          <span>1 (Insomnia/Disrupted)</span>
                          <span>10 (Excellent Rest)</span>
                        </div>
                      </div>

                    </div>

                    {/* Speech Transcription Simulation Panel */}
                    <div className="bg-slate-900 text-slate-150 p-4 rounded-xl border border-slate-800 space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="flex items-center gap-1.5 text-xs text-emerald-400 font-mono">
                          <Mic className={`w-4 h-4 ${(isRecording && !isRecordingPaused) ? 'text-red-500 animate-pulse' : isRecording ? 'text-amber-500' : ''}`} />
                          <span>Voice Note Dictation transcription module</span>
                        </span>

                        <button
                          type="button"
                          onClick={() => {
                            if (isRecording) {
                              setIsRecording(false);
                            } else {
                              setRecordingProgress(0);
                              setRecordingSeconds(0);
                              setIsRecordingPaused(false);
                              setIsRecording(true);
                              setShowResetConfirm(false);
                            }
                          }}
                          className={`px-3 py-1 text-[10px] rounded font-bold uppercase transition ${
                            isRecording 
                              ? 'bg-rose-500 hover:bg-rose-600 text-white' 
                              : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                          }`}
                        >
                          {isRecording ? 'Stop Recording' : '🎙️ Start dictation'}
                        </button>
                      </div>

                      {isRecording && (
                        <div id="session-recording-timer" className={`flex items-center justify-between p-3 rounded-xl border transition-all duration-300 ${
                          isRecordingPaused 
                            ? 'bg-amber-950/40 border-amber-500/30' 
                            : 'bg-slate-950/80 border-red-500/30'
                        }`}>
                          <div className="flex items-center gap-2.5">
                            <span className="relative flex h-2.5 w-2.5">
                              {!isRecordingPaused && (
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                              )}
                              <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${isRecordingPaused ? 'bg-amber-500' : 'bg-red-500'}`}></span>
                            </span>
                            <span className={`text-[11px] font-bold uppercase tracking-wider font-mono ${isRecordingPaused ? 'text-amber-400' : 'text-red-500'}`}>
                              Clinical Dictation {isRecordingPaused ? 'Session Timer (PAUSED):' : 'Session Timer:'}
                            </span>
                          </div>
                          
                          <div className="flex items-center gap-3">
                            <span className={`text-sm font-extrabold font-mono px-2.5 py-1 rounded-lg border leading-none flex items-center justify-center gap-0.5 ${
                              isRecordingPaused 
                                ? 'text-amber-400 bg-amber-950/65 border-amber-900' 
                                : 'text-red-400 bg-red-950/40 border-red-900 px-[10px] py-[4px]'
                            }`}>
                              {formatMMSSTime(recordingSeconds).split('').map((char, index) => {
                                if (char === ':') {
                                  return (
                                    <span key={`colon-${index}`} className="mx-0.5 select-none opacity-80">
                                      :
                                    </span>
                                  );
                                }
                                return (
                                  <span
                                    key={`digit-container-${index}`}
                                    className="inline-flex relative overflow-hidden h-4 w-[9px] items-center justify-center"
                                  >
                                    <AnimatePresence mode="popLayout">
                                      <motion.span
                                        key={`char-${index}-${char}`}
                                        initial={{ y: 8, opacity: 0 }}
                                        animate={{ y: 0, opacity: 1 }}
                                        exit={{ y: -8, opacity: 0 }}
                                        transition={{ type: "spring", stiffness: 350, damping: 25 }}
                                        className="absolute font-mono inline-block"
                                      >
                                        {char}
                                      </motion.span>
                                    </AnimatePresence>
                                  </span>
                                );
                              })}
                            </span>

                            <div className="border-l border-slate-800 pl-3 flex items-center gap-2">
                              {!showResetConfirm ? (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => setIsRecordingPaused(!isRecordingPaused)}
                                    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded text-[10px] font-bold uppercase transition ${
                                      isRecordingPaused 
                                        ? 'bg-amber-550 hover:bg-amber-450 text-slate-950' 
                                        : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-750'
                                    }`}
                                    title={isRecordingPaused ? "Resume Recording Clock" : "Pause Recording Clock"}
                                  >
                                    {isRecordingPaused ? (
                                      <>
                                        <Play className="w-3 h-3 text-slate-950 shrink-0" />
                                        <span>Resume</span>
                                      </>
                                    ) : (
                                      <>
                                        <Pause className="w-3 h-3 text-slate-300 shrink-0" />
                                        <span>Pause</span>
                                      </>
                                    )}
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => setShowResetConfirm(true)}
                                    className="flex items-center gap-1.5 px-2.5 py-1.5 rounded text-[10px] font-bold uppercase transition bg-slate-800 hover:bg-red-950/80 text-rose-400 hover:text-rose-300 border border-slate-750 hover:border-red-900/50"
                                    title="Discard timer & dictation"
                                  >
                                    <RotateCcw className="w-3 h-3 shrink-0" />
                                    <span>Reset</span>
                                  </button>
                                </>
                              ) : (
                                <div className="flex items-center gap-1.5 animate-in fade-in zoom-in-95 duration-150">
                                  <span className="text-[9px] font-bold text-rose-400 uppercase tracking-tight select-none mr-0.5">
                                    Discard?
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      wasRecordingRef.current = false;
                                      setIsRecording(false);
                                      setIsRecordingPaused(false);
                                      setRecordingProgress(0);
                                      setRecordingSeconds(0);
                                      setShowResetConfirm(false);
                                    }}
                                    className="px-2 py-1 rounded bg-rose-600 hover:bg-rose-500 text-white font-bold text-[9px] uppercase transition"
                                    title="Confirm Discard"
                                  >
                                    Yes
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setShowResetConfirm(false)}
                                    className="px-2 py-1 rounded bg-slate-805 hover:bg-slate-700 text-slate-300 font-bold text-[9px] uppercase transition border border-slate-700"
                                    title="Cancel"
                                  >
                                    No
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      )}

                      {isRecording && (
                        <div className="space-y-1.5 font-mono text-[10px] text-slate-350">
                          <div className="flex items-center justify-between text-slate-100">
                             <span>{isRecordingPaused ? 'Transcription Paused...' : 'Transcribing Speech...'}</span>
                             <span>{recordingProgress}% done</span>
                          </div>
                          <div className="w-full bg-slate-800 rounded-full h-1 overflow-hidden">
                            <div className={`h-1 transition-all duration-300 ${isRecordingPaused ? 'bg-amber-450' : 'bg-emerald-400'}`} style={{ width: `${recordingProgress}%` }} />
                          </div>
                          <p className="italic text-slate-400">
                            {isRecordingPaused 
                              ? '"Practice audio feed suspended - click Resume to continue dictionary stream"'
                              : '"Simulating speech metrics listening loop aligned with clinical terminology..."'
                            }
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Session Goals input */}
                    <div className="space-y-1 bg-indigo-50/25 p-3.5 rounded-xl border border-indigo-100/45">
                      <label className="text-[11px] font-bold text-indigo-900 uppercase tracking-wider flex items-center gap-1.5">
                        <span>🎯</span>
                        <span>Session Goals & Objectives</span>
                      </label>
                      <input
                        type="text"
                        value={sessionForm.sessionGoals || ''}
                        onChange={(e) => setSessionForm({...sessionForm, sessionGoals: e.target.value})}
                        placeholder="e.g. Set somatic grounding boundaries, analyze relationship patterns, explore grief triggers..."
                        className="w-full text-xs p-2.5 bg-white border border-indigo-200/60 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-400 text-slate-900 placeholder:text-slate-400 font-medium"
                      />
                    </div>

                    {/* Textnotes markdown box list */}
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold uppercase tracking-wider block">{isPersonal ? "Personal Reflection Notes / Markdown Narrative" : "Clinical Notes / Markdown Narrative"}</label>
                      <textarea
                        required
                        value={sessionForm.notes}
                        onChange={(e) => setSessionForm({...sessionForm, notes: e.target.value})}
                        placeholder={isPersonal ? "Reflect on personal goals, daily reminders, action items, and advice suggestions..." : "Log clinical milestones, physical symptoms, objective review triggers, therapy outcomes..."}
                        className="w-full text-xs p-3 bg-slate-50 border border-slate-205 rounded-xl focus:outline-none focus:ring-1 focus:bg-white text-slate-900"
                        rows={5}
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold uppercase tracking-wider block">{isPersonal ? "Diary focus tags (comma-separated)" : "Session tags (comma-separated)"}</label>
                        <input
                          type="text"
                          value={sessionForm.tagsText}
                          onChange={(e) => setSessionForm({...sessionForm, tagsText: e.target.value})}
                          placeholder="e.g. CBT, Insomnia, Grounding, Boundaries"
                          className="w-full text-xs p-2.5 bg-slate-50 border border-slate-205 rounded-xl text-slate-900"
                        />
                      </div>

                      {/* Mock Media Upload Attachment preset choice */}
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold uppercase tracking-wider block">Attach Diagnostic Media Chart</label>
                        <select
                          value={sessionForm.mediaUrlOption}
                          onChange={(e) => setSessionForm({...sessionForm, mediaUrlOption: e.target.value})}
                          className="w-full text-xs p-2.5 bg-slate-50 border border-slate-205 rounded-xl text-slate-900"
                        >
                          <option value="none">No image attached</option>
                          <option value="maps_mindmap">Attach Boundaries Mapping Mindmap Diagram</option>
                          <option value="grief_wave">Attach Somatic Grief Wave Drawing</option>
                        </select>
                      </div>

                    </div>

                    {/* Homework toggle */}
                    <div className="flex items-center gap-2 bg-slate-50 p-3 rounded-xl border border-slate-200">
                      <input
                        type="checkbox"
                        id="hw-completed"
                        checked={sessionForm.homeworkCompleted}
                        onChange={(e) => setSessionForm({...sessionForm, homeworkCompleted: e.target.checked})}
                        className="w-4 h-4 accent-emerald-500 rounded border-slate-300"
                      />
                      <label htmlFor="hw-completed" className="text-xs font-bold text-slate-800 cursor-pointer select-none">
                        Homework assigned during previous consult was completed successfully
                      </label>
                    </div>

                    <div className="flex gap-2 justify-end pt-2 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => setLoggingSessionClient(null)}
                        className="px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-lg text-slate-700"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-2 bg-slate-900 hover:bg-slate-805 text-white rounded-lg font-bold"
                      >
                        Commit Session Log
                      </button>
                    </div>

                  </form>
                </div>
              )}

              {/* DUAL SCREEN DETAIL CASEFILE TREE INTERACTION */}
              {!selectedClient && !loggingSessionClient && (
                <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-xs flex flex-col items-center justify-center text-center py-20 animate-slideUp">
                  <div className="bg-slate-50 text-slate-400 p-4 rounded-full mb-4 border border-slate-100">
                    <FileText className="w-8 h-8 text-slate-400" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-700">No Patient Case Selected</h3>
                  <p className="text-xs text-slate-450 mt-1.5 max-w-xs leading-relaxed mx-auto">
                    Please select a patient file from the caseload master on the left to review histories, log sessions, or generate clinical AI briefs.
                  </p>
                </div>
              )}

              {selectedClient && !loggingSessionClient && (
                <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6 animate-slideUp">
                  
                  {/* Client title banner info */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                    <div className="flex items-center gap-3">
                      {(isPrivacyMode && privacyMaskNames) ? (
                        <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center font-bold text-emerald-400 font-mono">
                          {selectedClient.clinicalId.slice(-3)}
                        </div>
                      ) : (
                        <Avatar
                          src={selectedClient.avatar}
                          name={selectedClient.name}
                          className="w-12 h-12 rounded-full object-cover border border-slate-200"
                        />
                      )}
                      
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-lg font-bold text-slate-900 tracking-tight animate-fadeIn">
                            {(isPrivacyMode && privacyMaskNames) ? selectedClient.clinicalId : selectedClient.name}
                          </h3>
                          <span className="bg-slate-900 text-white text-[10px] font-bold px-2.5 py-0.5 rounded uppercase">
                            {selectedClient.modality}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 font-semibold font-mono flex flex-wrap items-center gap-1.5 mt-0.5">
                          <span>Case File: {selectedClient.clinicalId}</span>
                          <span>·</span>
                          <span>Contact:</span>
                          {(isPrivacyMode && privacyObfuscateContact) ? (
                            <span 
                              className="cursor-pointer bg-slate-100 hover:bg-slate-200 text-slate-800 px-1.5 py-0.5 rounded text-[10px] uppercase font-bold select-none border border-slate-250 transition-all duration-200" 
                              title={privacyHoverReveal ? "Hover to reveal secure phone" : "Private Fields Hidden"}
                              onMouseEnter={(e) => {
                                if (privacyHoverReveal) {
                                  e.currentTarget.style.filter = 'none';
                                  e.currentTarget.innerText = selectedClient.phone;
                                }
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.innerText = "🚨 Redacted (Hover)";
                              }}
                            >
                              🚨 Redacted (Hover)
                            </span>
                          ) : (
                            <span>{selectedClient.phone}</span>
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-2 w-full sm:w-auto">
                      
                      <button
                        onClick={() => handleFetchAIBrief(selectedClient)}
                        className="flex-1 sm:flex-none uppercase tracking-wider text-[10px] font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-950 py-2 px-3 rounded-lg flex items-center justify-center gap-1 shadow-xs"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Prep AI Brief</span>
                      </button>

                      <button
                        onClick={() => handlePrintPDFReport(selectedClient)}
                        className="flex-1 sm:flex-none py-2 px-3 text-[10px] font-bold uppercase tracking-wider text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg flex items-center justify-center gap-1"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Export CSV/PDF</span>
                      </button>

                      <button
                        onClick={() => setLoggingSessionClient(selectedClient)}
                        className="flex-1 sm:flex-none py-2 px-3 text-[10px] font-bold uppercase tracking-wider text-white bg-slate-900 hover:bg-slate-800 rounded-lg"
                      >
                        Add Consult Log
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-2 w-full sm:w-auto">
                      <button
                        onClick={() => {
                          setEditClientForm({
                            ...selectedClient,
                            tagsText: selectedClient.tags.join(', ')
                          });
                          setIsEditingClient(true);
                        }}
                        className="flex-1 sm:flex-none uppercase tracking-wider text-[10px] font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 py-2 px-3.5 rounded-lg flex items-center justify-center gap-1 border border-slate-300"
                      >
                         ✏️ Edit Profile Info
                      </button>

                      <button
                        onClick={() => handleFetchAIBrief(selectedClient)}
                        className="flex-1 sm:flex-none uppercase tracking-wider text-[10px] font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-950 py-2 px-3 rounded-lg flex items-center justify-center gap-1 shadow-xs"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Prep AI Brief</span>
                      </button>

                      <button
                        onClick={() => handlePrintPDFReport(selectedClient)}
                        className="flex-1 sm:flex-none py-2 px-3 text-[10px] font-bold uppercase tracking-wider text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg flex items-center justify-center gap-1"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Export CSV/PDF</span>
                      </button>

                      <button
                        onClick={() => setLoggingSessionClient(selectedClient)}
                        className="flex-1 sm:flex-none py-2 px-3 text-[10px] font-bold uppercase tracking-wider text-white bg-slate-900 hover:bg-slate-800 rounded-lg"
                      >
                        Add Consult Log
                      </button>
                    </div>
                  </div>

                  {/* Diagnostic PDF Visual Display Mockup */}
                  <AnimatePresence>
                    {isExportingPDF && exportedPdfContent && (
                      <motion.div 
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="bg-slate-950 text-slate-350 p-5 rounded-2xl font-mono text-[11px] relative leading-relaxed overflow-x-auto"
                      >
                        <button
                          onClick={() => { setIsExportingPDF(false); setExportedPdfContent(null); }}
                          className="absolute right-4 top-4 bg-slate-800 hover:bg-slate-700 text-white rounded p-1"
                        >
                          ✕ Close Export View
                        </button>
                        <pre className="whitespace-pre">{exportedPdfContent}</pre>
                        
                        <div className="mt-4 flex justify-end">
                          <button
                            type="button"
                            onClick={() => {
                              triggerToast("Print Task Handed Over", "PDF export dispatched to practice local prints directory.");
                              setIsExportingPDF(false); 
                              setExportedPdfContent(null);
                            }}
                            className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-3 py-1.5 rounded"
                          >
                            Print Document Now
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Primary Target Goal display with progress percentage chart */}
                  <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="md:col-span-2 space-y-1.5">
                        <span className="text-[10px] font-bold uppercase text-indigo-700 tracking-wider">Primary Treatment Goals & Objectives</span>
                        <p className="text-xs text-slate-805 font-semibold leading-relaxed">
                          "{selectedClient.goals}"
                        </p>
                      </div>

                      {(() => {
                        const sortedHistory = selectedClient.history && selectedClient.history.length > 0
                          ? [...selectedClient.history].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                          : [];
                        const latestSession = sortedHistory[0] || null;

                        return (
                          <div className="space-y-1 bg-white p-3 rounded-lg border border-slate-150 flex flex-col justify-between relative">
                            <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">Velocity Milestones Match</span>
                            <div className="space-y-1 relative">
                              <div className="flex justify-between font-bold text-xs">
                                <span>Verified progress state</span>
                                <span className="text-emerald-600">{selectedClient.progressPercentage}%</span>
                              </div>
                              <div 
                                className="w-full bg-slate-150 h-3 rounded-full overflow-hidden cursor-pointer hover:bg-slate-200 transition-all duration-200 relative"
                                onMouseEnter={() => setShowProgressTooltip(true)}
                                onMouseLeave={() => setShowProgressTooltip(false)}
                              >
                                <div className="bg-emerald-500 h-3 rounded-full transition-all duration-300" style={{ width: `${selectedClient.progressPercentage}%` }} />
                              </div>

                              {/* Tooltip */}
                              <AnimatePresence>
                                {showProgressTooltip && (
                                  <motion.div
                                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                    transition={{ duration: 0.2 }}
                                    className="absolute bottom-full mb-3 left-1/2 -translate-x-1/2 z-50 w-72 bg-slate-900 text-white rounded-xl p-4 shadow-2xl text-xs space-y-2.5 border border-slate-850"
                                  >
                                    <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                                      <span className="font-bold text-[10px] text-emerald-400 uppercase tracking-widest flex items-center gap-1">
                                        ⚡ Most Recent Increment
                                      </span>
                                      {latestSession && (
                                        <span className="text-[10px] font-mono bg-slate-800 px-2 py-0.5 rounded text-slate-350">
                                          {latestSession.date}
                                        </span>
                                      )}
                                    </div>

                                    {latestSession ? (
                                      <div className="space-y-2">
                                        <div className="flex items-center gap-1">
                                          <span className="text-[10px] font-bold uppercase text-slate-400">Observed Mood:</span>
                                          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                                            latestSession.mood === 'Positive' ? 'bg-emerald-500/20 text-emerald-400' :
                                            latestSession.mood === 'Neutral' ? 'bg-amber-500/20 text-amber-400' : 'bg-rose-500/20 text-rose-400'
                                          }`}>
                                            {latestSession.mood}
                                          </span>
                                        </div>
                                        <p className="text-slate-200 font-medium leading-relaxed italic text-[11px] bg-slate-950 p-2.5 rounded-lg border border-slate-800/85 line-clamp-3">
                                          "{latestSession.notes}"
                                        </p>
                                        {latestSession.sessionGoals && (
                                          <div className="text-[10px] text-indigo-400 mt-1 font-semibold flex items-center gap-1">
                                            <span>🎯 Goal:</span>
                                            <span className="italic truncate">"{latestSession.sessionGoals}"</span>
                                          </div>
                                        )}
                                        <div className="flex justify-between text-[10px] text-slate-400 border-t border-slate-850 pt-1.5 font-mono">
                                          <span>Sleep Quality: <strong className="text-slate-200">{latestSession.sleepQuality}/10</strong></span>
                                          <span>Energy Level: <strong className="text-slate-200">{latestSession.energyLevel}/10</strong></span>
                                        </div>
                                      </div>
                                    ) : (
                                      <div className="py-2 text-center text-slate-400 text-[11px] italic">
                                        No core clinical logs registered yet. Tracking at intake baseline.
                                      </div>
                                    )}

                                    {/* Little tooltip pointer arrow */}
                                    <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-4 border-transparent border-t-slate-900" />
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </div>
                          </div>
                        );
                      })()}
                    </div>

                    {/* Goal Completion Status Tracker */}
                    {(() => {
                      const allGoals = getClientGoals(selectedClient);
                      return (
                        <div className="border-t border-slate-200/65 pt-4 space-y-3">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="p-1.5 bg-indigo-50 text-indigo-750 rounded-lg">
                                <Target className="w-4 h-4" />
                              </span>
                              <div>
                                <h4 className="text-xs font-bold text-slate-850 uppercase tracking-wider flex items-center gap-1">
                                  Goal Completion Status Tracker
                                </h4>
                                <span className="text-[10px] text-slate-550 block leading-tight mt-0.5">
                                  Updates automatically from 'Session Goals' inputs. Single-click any goal below to toggle state.
                                </span>
                              </div>
                            </div>
                            
                            {/* Summary Badge */}
                            {allGoals.length > 0 && (
                              <div className="self-start sm:self-auto flex items-center gap-1.5 bg-indigo-50 text-indigo-750 font-bold font-mono text-[10px] px-2.5 py-1 rounded-full border border-indigo-100">
                                <span className="text-xs">🏆</span>
                                <span>
                                  {allGoals.filter(g => g.status === 'Achieved').length} of {allGoals.length} Achieved
                                </span>
                              </div>
                            )}
                          </div>

                          {allGoals.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
                              {allGoals.map((goal) => {
                                const isAchieved = goal.status === 'Achieved';
                                return (
                                  <button
                                    key={goal.id}
                                    type="button"
                                    onClick={() => handleToggleGoalStatus(selectedClient.id, goal.id)}
                                    className={`text-left p-3 rounded-xl border flex items-start gap-2.5 transition active:scale-[0.98] outline-none group ${
                                      isAchieved 
                                        ? 'bg-emerald-500/10 border-emerald-500/15 hover:bg-emerald-500/15 text-slate-800' 
                                        : 'bg-white border-slate-200 hover:border-indigo-200 hover:bg-indigo-50/5 text-slate-700 shadow-2xs'
                                    }`}
                                  >
                                    <div className="mt-0.5 shrink-0">
                                      {isAchieved ? (
                                        <div className="w-4 h-4 rounded-full bg-emerald-500 flex items-center justify-center text-white scale-110 shadow-xs transition duration-200">
                                          <svg className="w-2.5 h-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                                          </svg>
                                        </div>
                                      ) : (
                                        <div className="w-4 h-4 rounded-full border border-slate-350 group-hover:border-indigo-400 bg-white transition duration-200" />
                                      )}
                                    </div>
                                    <div className="space-y-0.5">
                                      <span className={`text-[11px] font-semibold leading-snug block transition ${
                                        isAchieved ? 'line-through text-slate-450 font-normal' : 'text-slate-850'
                                      }`}>
                                        {goal.text}
                                      </span>
                                      <div className="flex items-center gap-1.5 text-[8.5px] font-mono font-medium text-slate-400">
                                        <span>📅 Created: {goal.createdAt}</span>
                                        {goal.sourceSessionId && (
                                          <span className="text-indigo-600 bg-indigo-50 px-1 py-0.2 rounded-md tracking-wide text-[8px] uppercase font-bold">
                                            Session Goal
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                  </button>
                                );
                              })}
                            </div>
                          ) : (
                            <div className="bg-white border border-dashed border-slate-200 rounded-xl p-4 text-center">
                              <p className="text-[11.5px] text-slate-500 leading-normal italic">
                                🎯 No session goals logged for this client yet. Add specific objectives in the <strong>"Session Goals"</strong> field when logging future consultations to automatically populate this interactive tracker.
                              </p>
                            </div>
                          )}
                        </div>
                      );
                    })()}

                    {/* Rich Administrative, Billing, Demographics, and Clinical Intake Metadata Panels */}
                    <div className="border-t border-slate-200/60 pt-4 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                      
                      {/* Section A: Billing & Administrative preferences */}
                      <div className="bg-white p-3 rounded-xl border border-slate-150 space-y-2">
                        <div className="flex items-center gap-1.5 border-b border-slate-100 pb-1.5">
                          <span className="text-slate-500">💳</span>
                          <span className="font-bold text-slate-800 uppercase tracking-wide text-[10px]">Billing & Administration</span>
                        </div>
                        <ul className="space-y-1 text-[11px] text-slate-650 font-medium">
                          <li><span className="text-slate-450 font-bold uppercase text-[9px]">Billing Source:</span> {selectedClient.billingMethod || 'Self-Pay'}</li>
                          <li><span className="text-slate-450 font-bold uppercase text-[9px]">Hourly Rate:</span> {selectedClient.sessionRate ? `$${selectedClient.sessionRate}` : 'Not Specified'}</li>
                          <li><span className="text-slate-450 font-bold uppercase text-[9px]">Frequency Cadence:</span> {selectedClient.preferredFrequency || 'Weekly'}</li>
                          <li><span className="text-slate-450 font-bold uppercase text-[9px]">Preferred Day:</span> {selectedClient.preferredSessionDay || 'Monday'}</li>
                        </ul>
                      </div>

                      {/* Section B: Demographics & Contacts details */}
                      <div className="bg-white p-3 rounded-xl border border-slate-150 space-y-2">
                        <div className="flex items-center gap-1.5 border-b border-slate-100 pb-1.5">
                          <span className="text-slate-500">👤</span>
                          <span className="font-bold text-slate-800 uppercase tracking-wide text-[10px]">Demographics & Referral</span>
                        </div>
                        <ul className="space-y-1 text-[11px] text-slate-650 font-medium">
                          <li>
                            <span className="text-slate-450 font-bold uppercase text-[9px]">Date of Birth:</span>{' '}
                            {(isPrivacyMode && privacyObfuscateContact) ? (
                              <span 
                                className="cursor-pointer font-mono text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1 border border-emerald-100 rounded hover:bg-emerald-100 transition-all"
                                title={privacyHoverReveal ? "Hover to reveal secure info" : "Redacted"}
                                onMouseEnter={(e) => {
                                  if (privacyHoverReveal) {
                                    e.currentTarget.innerText = selectedClient.dob || 'Not Filled';
                                    e.currentTarget.className = "font-mono text-[10px] text-slate-700 bg-slate-100 px-1 border border-slate-200 rounded transition-all";
                                  }
                                }}
                                onMouseLeave={(e) => {
                                  e.currentTarget.innerText = "🚨 Redacted (Hover)";
                                  e.currentTarget.className = "cursor-pointer font-mono text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1 border border-emerald-100 rounded hover:bg-emerald-100 transition-all";
                                }}
                              >
                                🚨 Redacted (Hover)
                              </span>
                            ) : (
                              selectedClient.dob || 'Not Filled'
                            )}
                          </li>
                          <li><span className="text-slate-450 font-bold uppercase text-[9px]">Referral Sourced:</span> {selectedClient.referredBy || 'Direct outreach'}</li>
                          <li>
                            <span className="text-slate-450 font-bold uppercase text-[9px]">Home Address:</span>{' '}
                            {(isPrivacyMode && privacyObfuscateContact) ? (
                              <span 
                                className="cursor-pointer font-mono text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1 border border-emerald-100 rounded hover:bg-emerald-100 transition-all"
                                title={privacyHoverReveal ? "Hover to reveal secure info" : "Redacted"}
                                onMouseEnter={(e) => {
                                  if (privacyHoverReveal) {
                                    e.currentTarget.innerText = selectedClient.address || 'No Registered Location';
                                    e.currentTarget.className = "font-mono text-[10px] text-slate-700 bg-slate-100 px-1 border border-slate-200 rounded transition-all";
                                  }
                                }}
                                onMouseLeave={(e) => {
                                  e.currentTarget.innerText = "🚨 Redacted (Hover)";
                                  e.currentTarget.className = "cursor-pointer font-mono text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1 border border-emerald-100 rounded hover:bg-emerald-100 transition-all";
                                }}
                              >
                                🚨 Redacted (Hover)
                              </span>
                            ) : (
                              selectedClient.address || 'No Registered Location'
                            )}
                          </li>
                          <li><span className="text-slate-450 font-bold uppercase text-[9px]">Emergency Contact:</span> {selectedClient.emergencyContactName ? `${selectedClient.emergencyContactName} (${selectedClient.emergencyContactRelation || 'Relation'})` : 'None Listed'}</li>
                        </ul>
                      </div>

                      {/* Section C: Clinical protocols & diagnostic rules */}
                      <div className="bg-white p-3 rounded-xl border border-slate-150 space-y-2">
                        <div className="flex items-center gap-1.5 border-b border-slate-100 pb-1.5">
                          <span className="text-slate-500">🩺</span>
                          <span className="font-bold text-slate-800 uppercase tracking-wide text-[10px]">Clinical Protocols</span>
                        </div>
                        <ul className="space-y-1 text-[11px] text-slate-650 font-medium">
                          <li><span className="text-slate-450 font-bold uppercase text-[9px]">ICD-10 Code:</span> <span className="font-mono text-indigo-700 font-bold">{selectedClient.intakeDiagnosisCode || 'Diagnostic Pending'}</span></li>
                          <li>
                            <span className="text-slate-450 font-bold uppercase text-[9px]">Emergency Phone:</span>{' '}
                            {(isPrivacyMode && privacyObfuscateContact) ? (
                              <span 
                                className="cursor-pointer font-mono text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1 border border-emerald-100 rounded hover:bg-emerald-100 transition-all"
                                title={privacyHoverReveal ? "Hover to reveal secure info" : "Redacted"}
                                onMouseEnter={(e) => {
                                  if (privacyHoverReveal) {
                                    e.currentTarget.innerText = selectedClient.emergencyContactPhone || 'Not Specified';
                                    e.currentTarget.className = "font-mono text-[10px] text-slate-700 bg-slate-100 px-1 border border-slate-200 rounded transition-all";
                                  }
                                }}
                                onMouseLeave={(e) => {
                                  e.currentTarget.innerText = "🚨 Redacted (Hover)";
                                  e.currentTarget.className = "cursor-pointer font-mono text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1 border border-emerald-100 rounded hover:bg-emerald-100 transition-all";
                                }}
                              >
                                🚨 Redacted (Hover)
                              </span>
                            ) : (
                              selectedClient.emergencyContactPhone || 'Not Specified'
                            )}
                          </li>
                          <li><span className="text-slate-450 font-bold uppercase text-[9px]">Baseline Sleep Trace:</span> {selectedClient.sleepBaseline || '7'}/10 rating</li>
                        </ul>
                      </div>

                    </div>

                    {selectedClient.clinicalNotesSummary && (
                      <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-100/70 p-3.5 text-xs transition-all duration-300">
                        <span className="font-bold uppercase tracking-wider text-[9px] text-slate-500 block mb-1">Confidential Intake screening narrative file</span>
                        <div 
                          className="relative"
                          style={{
                            filter: (isPrivacyMode && privacyBlurNotes) ? 'blur(6px)' : 'none',
                            userSelect: (isPrivacyMode && privacyBlurNotes) ? 'none' : 'text',
                            transition: 'filter 0.3s ease'
                          }}
                          onMouseEnter={(e) => {
                            if (isPrivacyMode && privacyBlurNotes && privacyHoverReveal) {
                              e.currentTarget.style.filter = 'none';
                            }
                          }}
                          onMouseLeave={(e) => {
                            if (isPrivacyMode && privacyBlurNotes) {
                              e.currentTarget.style.filter = 'blur(6px)';
                            }
                          }}
                        >
                          <p className="text-slate-655 italic leading-relaxed text-[11px]">
                            "{selectedClient.clinicalNotesSummary}"
                          </p>
                        </div>
                        {isPrivacyMode && privacyBlurNotes && (
                          <div className="absolute inset-0 bg-slate-50/10 pointer-events-none flex items-center justify-center">
                            <span className="text-[9px] font-bold px-2 py-1 bg-slate-900/90 text-white rounded-lg uppercase tracking-wider shadow-sm select-none">
                              {privacyHoverReveal ? 'Hover confidential section to reveal' : 'Private Screening Redacted'}
                            </span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Annotated Media Studio trigger if available */}
                  <div>
                    <h4 className="text-xs font-bold text-slate-600 uppercase tracking-widest mb-3">
                      Annotated Case Media Attachments
                    </h4>

                    {/* Find any session logs with media, then display an interactive uploader/viewer */}
                    {selectedClient.history.some(h => Array.isArray(h.media) && h.media.length > 0) ? (
                      <div className="space-y-4">
                        {selectedClient.history.flatMap(h => h.media || []).map(med => (
                          <div key={med.id} className="space-y-2">
                            <div className="flex justify-between items-center bg-slate-50 p-3 rounded-lg border border-slate-100">
                              <div className="text-xs">
                                <span className="font-bold text-slate-800 block">{med.name}</span>
                                <span className="text-slate-400 text-[10px]">{med.pins?.length || 0} pin annotation markers saved context</span>
                              </div>

                              <button
                                onClick={() => setActiveMediaDetails({ client: selectedClient, media: med })}
                                className="bg-slate-900 border border-slate-800 text-white text-[11px] font-bold py-1.5 px-3 rounded-lg"
                              >
                                View / Annotate Pins
                              </button>
                            </div>

                            {/* Active interactive board rendered directly inline if clicked */}
                            {activeMediaDetails?.media.id === med.id && (
                              <div className="p-2.5 bg-slate-950 rounded-2xl">
                                <div className="flex justify-end p-1">
                                  <button 
                                    onClick={() => setActiveMediaDetails(null)}
                                    className="text-xs font-semibold text-slate-400 hover:text-slate-200 bg-slate-900 border border-slate-850 py-1 px-2.5 rounded"
                                  >
                                    ✕ Close board
                                  </button>
                                </div>
                                <AnnotatedMediaBoard
                                  media={activeMediaDetails.media}
                                  onUpdateMedia={handleUpdateMediaAttachment}
                                  isPrivacyMode={isPrivacyMode}
                                />
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="p-4 border border-dashed border-slate-200 rounded-xl bg-slate-50 text-center text-xs text-slate-500">
                        No physical drawings or annotations loaded for this client file. File a session log with attachments to trace pins here.
                      </div>
                    )}
                  </div>

                  {/* Side-by-Side Session Comparison View */}
                  <div className="bg-slate-50 border border-slate-205 rounded-2xl p-5 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-200 pb-3">
                      <div>
                        <h4 className="text-xs font-bold text-slate-800 uppercase tracking-widest flex items-center gap-2">
                          <GitCompare className="w-4 h-4 text-slate-600" />
                          <span>Side-by-Side Clinical Session Comparison</span>
                        </h4>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          Compare mood, sleep metrics, and thematic focus between two consultations.
                        </p>
                      </div>
                      
                      {selectedClient.history.length >= 2 && (
                        <div className="flex bg-white px-2.5 py-1 rounded-lg border border-slate-200 text-[10px] text-indigo-700 font-bold self-start sm:self-auto shadow-xs">
                          📊 Correlation Engine Active
                        </div>
                      )}
                    </div>

                    {selectedClient.history.length < 2 ? (
                      <div className="py-6 text-center text-xs text-slate-400 bg-white rounded-xl border border-dashed border-slate-200">
                        <span className="text-lg mb-1 block">📊</span>
                        <p className="font-bold text-slate-700 mb-0.5">Session Comparison Unavailable</p>
                        <p className="max-w-md mx-auto text-slate-400">
                          This case file requires at least 2 logged sessions to compute trajectories and render delta analysis. Log another session to trigger comparisons!
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {/* Selector drop-downs */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-white p-3.5 rounded-xl border border-slate-200/60 shadow-xs">
                          <div>
                            <label className="text-[9px] uppercase font-bold text-slate-450 block mb-1">Session A (Older Reference)</label>
                            <select
                              value={compareSessionIdA}
                              onChange={(e) => setCompareSessionIdA(e.target.value)}
                              className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-400 text-slate-800 font-medium"
                            >
                              {[...selectedClient.history].sort((a,b) => a.date.localeCompare(b.date)).map(h => (
                                <option key={h.id} value={h.id}>
                                  🗓️ {h.date} (Mood: {h.mood} · Sleep: {h.sleepQuality}/10)
                                </option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label className="text-[9px] uppercase font-bold text-slate-450 block mb-1">Session B (Newer Reference)</label>
                            <select
                              value={compareSessionIdB}
                              onChange={(e) => setCompareSessionIdB(e.target.value)}
                              className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-400 text-slate-800 font-medium"
                            >
                              {[...selectedClient.history].sort((a,b) => a.date.localeCompare(b.date)).map(h => (
                                <option key={h.id} value={h.id}>
                                  🗓️ {h.date} (Mood: {h.mood} · Sleep: {h.sleepQuality}/10)
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        {compareSessionIdA === compareSessionIdB && (
                          <div className="bg-amber-50 text-amber-800 border border-amber-200/50 p-2.5 rounded-xl text-center text-[11px] font-medium">
                            ⚠️ Same session selected for both slots. Choose different sessions in A and B to run the progressive differential engine.
                          </div>
                        )}

                        {(() => {
                          const sessA = selectedClient.history.find(h => h.id === compareSessionIdA);
                          const sessB = selectedClient.history.find(h => h.id === compareSessionIdB);
                          
                          if (!sessA || !sessB) return null;

                          const deltaSleep = sessB.sleepQuality - sessA.sleepQuality;
                          const deltaEnergy = sessB.energyLevel - sessA.energyLevel;
                          const deltaDuration = sessB.durationMinutes - sessA.durationMinutes;

                          // Theme/Tags Venn analysis
                          const sharedTags = sessA.tags.filter(t => sessB.tags.includes(t));
                          const uniqueTagsA = sessA.tags.filter(t => !sessB.tags.includes(t));
                          const uniqueTagsB = sessB.tags.filter(t => !sessA.tags.includes(t));

                          return (
                            <div className="space-y-4">
                              
                              {/* Delta Indicators Grid */}
                              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                                
                                {/* Sleep Quality item card */}
                                <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between">
                                  <div>
                                    <span className="text-[9px] uppercase font-bold text-slate-405 block">Sleep Quality Track</span>
                                    <div className="flex items-baseline gap-2 mt-1">
                                      <span className="text-lg font-bold text-slate-800 font-mono">{sessA.sleepQuality}</span>
                                      <ArrowRight className="w-3 h-3 text-slate-300" />
                                      <span className="text-xl font-bold text-slate-800 font-mono">{sessB.sleepQuality}</span>
                                      <span className="text-xs text-slate-400">/10</span>
                                    </div>
                                  </div>
                                  
                                  <div className="mt-2.5 pt-1.5 border-t border-slate-100 flex items-center justify-between">
                                    <span className="text-[10px] text-slate-400 font-semibold">Quality Delta:</span>
                                    {deltaSleep > 0 ? (
                                      <span className="bg-emerald-50 text-emerald-700 text-[10px] font-bold px-1.5 py-0.5 rounded border border-emerald-100">
                                        ▲ +{deltaSleep} Better
                                      </span>
                                    ) : deltaSleep < 0 ? (
                                      <span className="bg-rose-50 text-rose-700 text-[10px] font-bold px-1.5 py-0.5 rounded border border-rose-100">
                                        ▼ {deltaSleep} Worse
                                      </span>
                                    ) : (
                                      <span className="bg-slate-50 text-slate-500 text-[10px] font-bold px-1.5 py-0.5 rounded border border-slate-150">
                                        ● Pure Stable
                                      </span>
                                    )}
                                  </div>
                                </div>

                                {/* Observed Energy activity */}
                                <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between">
                                  <div>
                                    <span className="text-[9px] uppercase font-bold text-slate-405 block">Observed Energy Track</span>
                                    <div className="flex items-baseline gap-2 mt-1">
                                      <span className="text-lg font-bold text-slate-800 font-mono">{sessA.energyLevel}</span>
                                      <ArrowRight className="w-3 h-3 text-slate-300" />
                                      <span className="text-xl font-bold text-slate-800 font-mono">{sessB.energyLevel}</span>
                                      <span className="text-xs text-slate-400">/10</span>
                                    </div>
                                  </div>
                                  
                                  <div className="mt-2.5 pt-1.5 border-t border-slate-100 flex items-center justify-between">
                                    <span className="text-[10px] text-slate-400 font-semibold">Velocity Delta:</span>
                                    {deltaEnergy > 0 ? (
                                      <span className="bg-emerald-50 text-emerald-700 text-[10px] font-bold px-1.5 py-0.5 rounded border border-emerald-100">
                                        ▲ +{deltaEnergy} Higher
                                      </span>
                                    ) : deltaEnergy < 0 ? (
                                      <span className="bg-rose-50 text-rose-700 text-[10px] font-bold px-1.5 py-0.5 rounded border border-rose-100">
                                        ▼ {deltaEnergy} Lower
                                      </span>
                                    ) : (
                                      <span className="bg-slate-50 text-slate-500 text-[10px] font-bold px-1.5 py-0.5 rounded border border-slate-150">
                                        ● Pure Stable
                                      </span>
                                    )}
                                  </div>
                                </div>

                                {/* Session Duration */}
                                <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between">
                                  <div>
                                    <span className="text-[9px] uppercase font-bold text-slate-405 block">Session Duration</span>
                                    <div className="flex items-baseline gap-2 mt-1">
                                      <span className="text-lg font-bold text-slate-800 font-mono">{sessA.durationMinutes}</span>
                                      <ArrowRight className="w-3 h-3 text-slate-300" />
                                      <span className="text-xl font-bold text-slate-800 font-mono">{sessB.durationMinutes}</span>
                                      <span className="text-[11px] text-slate-400">Min</span>
                                    </div>
                                  </div>
                                  
                                  <div className="mt-2.5 pt-1.5 border-t border-slate-100 flex items-center justify-between">
                                    <span className="text-[10px] text-slate-400 font-semibold">Session Delta:</span>
                                    {deltaDuration > 0 ? (
                                      <span className="bg-emerald-50 text-emerald-700 text-[10px] font-bold px-1.5 py-0.5 rounded border border-emerald-100">
                                        ▲ +{deltaDuration} mins
                                      </span>
                                    ) : deltaDuration < 0 ? (
                                      <span className="bg-rose-50 text-rose-700 text-[10px] font-bold px-1.5 py-0.5 rounded border border-rose-100">
                                        ▼ {deltaDuration} mins
                                      </span>
                                    ) : (
                                      <span className="bg-slate-50 text-slate-500 text-[10px] font-bold px-1.5 py-0.5 rounded border border-slate-150">
                                        ● No Change
                                      </span>
                                    )}
                                  </div>
                                </div>

                                {/* Homework compliance */}
                                <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between">
                                  <div>
                                    <span className="text-[9px] uppercase font-bold text-slate-405 block">Homework Compliance</span>
                                    <div className="flex items-center gap-1.5 mt-1.5">
                                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${sessA.homeworkCompleted ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-rose-50 text-rose-700 border border-rose-100'}`}>
                                        {sessA.homeworkCompleted ? 'Done' : 'Missed'}
                                      </span>
                                      <ArrowRight className="w-3 h-3 text-slate-300 shrink-0" />
                                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${sessB.homeworkCompleted ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-rose-50 text-rose-700 border border-rose-100'}`}>
                                        {sessB.homeworkCompleted ? 'Done' : 'Missed'}
                                      </span>
                                    </div>
                                  </div>
                                  
                                  <div className="mt-2.5 pt-1.5 border-t border-slate-100 flex items-center justify-between text-[10px]">
                                    <span className="text-slate-400 font-semibold">Traj Transition:</span>
                                    {sessA.homeworkCompleted && sessB.homeworkCompleted ? (
                                      <span className="text-emerald-600 font-bold">Consistent</span>
                                    ) : !sessA.homeworkCompleted && sessB.homeworkCompleted ? (
                                      <span className="text-emerald-700 font-bold">📈 Improved</span>
                                    ) : sessA.homeworkCompleted && !sessB.homeworkCompleted ? (
                                      <span className="text-rose-500 font-bold">📉 Deficit</span>
                                    ) : (
                                      <span className="text-slate-500 font-bold">Deficit</span>
                                    )}
                                  </div>
                                </div>

                              </div>

                              {/* Mood transition large notification banner banner */}
                              <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs leading-normal">
                                <div className="flex items-center gap-2">
                                  <span className="text-base">🎭</span>
                                  <div>
                                    <span className="font-bold text-slate-700 block">Observed Clinical Mood Change Trajectory</span>
                                    <span className="text-slate-450 text-[11px]">Evaluating progress in client's baseline distress and sentiment state.</span>
                                  </div>
                                </div>

                                <div className="flex items-center gap-2 self-start sm:self-auto">
                                  <span className={`px-2.5 py-1 rounded bg-slate-150 font-bold text-[11px] ${
                                    sessA.mood === 'Positive' ? 'bg-emerald-50 text-emerald-700 border border-emerald-150' :
                                    sessA.mood === 'Neutral' ? 'bg-amber-50 text-amber-700 border border-amber-150' :
                                    'bg-rose-50 text-rose-700 border border-rose-150'
                                  }`}>
                                    {sessA.mood}
                                  </span>
                                  <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                                  <span className={`px-2.5 py-1 rounded bg-slate-150 font-bold text-[11px] ${
                                    sessB.mood === 'Positive' ? 'bg-emerald-50 text-emerald-700 border border-emerald-150' :
                                    sessB.mood === 'Neutral' ? 'bg-amber-50 text-amber-700 border border-amber-150' :
                                    'bg-rose-50 text-rose-700 border border-rose-150'
                                  }`}>
                                    {sessB.mood}
                                  </span>
                                  
                                  {sessA.mood === sessB.mood ? (
                                    <span className="ml-1.5 text-[10.5px] font-bold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                                      Maintained
                                    </span>
                                  ) : (sessA.mood === 'Difficult' || (sessA.mood === 'Neutral' && sessB.mood === 'Positive')) ? (
                                    <span className="ml-1.5 text-[10.5px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-100">
                                      📈 Recovering
                                    </span>
                                  ) : (
                                    <span className="ml-1.5 text-[10.5px] font-bold text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded border border-rose-100">
                                      📉 Retracting
                                    </span>
                                  )}
                                </div>
                              </div>

                              {/* Document Highlight Side-by-Side Comparison */}
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                
                                {/* Session A notes column */}
                                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-2 flex flex-col justify-between">
                                  <div className="space-y-2">
                                    <div className="flex justify-between items-center border-b border-slate-100 pb-1.5">
                                      <span className="font-bold text-slate-700 font-mono text-[11px]">🗓️ Session A: {sessA.date}</span>
                                      <span className="text-[10px] text-slate-400 font-semibold">{sessA.durationMinutes} mins completed</span>
                                    </div>
                                    <div className="bg-slate-50/50 p-3 rounded-lg border border-slate-100 text-xs text-slate-700 leading-relaxed italic line-clamp-6" title={sessA.notes}>
                                      "{sessA.notes}"
                                    </div>
                                  </div>
                                  
                                  <div className="pt-2">
                                    <span className="text-[9px] uppercase font-bold text-slate-400 block mb-1">Session A Core Tags</span>
                                    <div className="flex flex-wrap gap-1">
                                      {sessA.tags.length > 0 ? sessA.tags.map(t => (
                                        <span key={t} className="bg-slate-50 text-slate-605 px-1.5 py-0.5 rounded border border-slate-200 mt-0.5 text-[10px] font-medium">#{t}</span>
                                      )) : (
                                        <span className="text-slate-400 italic text-[10px]">No tags recorded.</span>
                                      )}
                                    </div>
                                  </div>
                                </div>

                                {/* Session B notes column */}
                                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-2 flex flex-col justify-between">
                                  <div className="space-y-2">
                                    <div className="flex justify-between items-center border-b border-slate-100 pb-1.5">
                                      <span className="font-bold text-slate-700 font-mono text-[11px]">🗓️ Session B: {sessB.date}</span>
                                      <span className="text-[10px] text-slate-400 font-semibold">{sessB.durationMinutes} mins completed</span>
                                    </div>
                                    <div className="bg-slate-50/50 p-3 rounded-lg border border-slate-100 text-xs text-slate-700 leading-relaxed italic line-clamp-6" title={sessB.notes}>
                                      "{sessB.notes}"
                                    </div>
                                  </div>
                                  
                                  <div className="pt-2">
                                    <span className="text-[9px] uppercase font-bold text-slate-400 block mb-1">Session B Core Tags</span>
                                    <div className="flex flex-wrap gap-1">
                                      {sessB.tags.length > 0 ? sessB.tags.map(t => (
                                        <span key={t} className="bg-slate-50 text-slate-605 px-1.5 py-0.5 rounded border border-slate-200 mt-0.5 text-[10px] font-medium">#{t}</span>
                                      )) : (
                                        <span className="text-slate-400 italic text-[10px]">No tags recorded.</span>
                                      )}
                                    </div>
                                  </div>
                                </div>

                              </div>

                              {/* Clinical Theme Overlay Venn Analysis */}
                              <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs space-y-2 text-xs leading-normal">
                                <div className="flex items-center gap-1.5 border-b border-slate-100 pb-1.5">
                                  <span>🏷️</span>
                                  <span className="font-bold text-slate-850 uppercase tracking-wide text-[10px]">Clinical Theme Evolution Analysis</span>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                  
                                  {/* Overlapping Tags */}
                                  <div className="p-2.5 bg-indigo-50/40 rounded-lg border border-indigo-100/50 space-y-1">
                                    <span className="font-bold text-indigo-805 block text-[10.5px]">🌀 Persistent Focus Areas ({sharedTags.length})</span>
                                    <div className="flex flex-wrap gap-1 pt-1">
                                      {sharedTags.length > 0 ? sharedTags.map(t => (
                                        <span key={t} className="bg-indigo-100/60 text-indigo-700 px-1.5 py-0.5 rounded text-[10px] font-bold">#{t}</span>
                                      )) : (
                                        <span className="text-slate-400 text-[10px] italic">No persistent clinical overlaps found.</span>
                                      )}
                                    </div>
                                  </div>

                                  {/* Specific tag A */}
                                  <div className="p-2.5 bg-amber-50/40 rounded-lg border border-amber-100/50 space-y-1">
                                    <span className="font-bold text-amber-805 block text-[10.5px]">⏮️ Resolved / Past Topic focus ({uniqueTagsA.length})</span>
                                    <div className="flex flex-wrap gap-1 pt-1">
                                      {uniqueTagsA.length > 0 ? uniqueTagsA.map(t => (
                                        <span key={t} className="bg-amber-100/60 text-amber-700 px-1.5 py-0.5 rounded text-[10px] font-bold">#{t}</span>
                                      )) : (
                                        <span className="text-slate-400 text-[10px] italic">All topics persisted into future session.</span>
                                      )}
                                    </div>
                                  </div>

                                  {/* Specific tag B */}
                                  <div className="p-2.5 bg-emerald-50/40 rounded-lg border border-emerald-100/50 space-y-1">
                                    <span className="font-bold text-emerald-805 block text-[10.5px]">🆕 Emerging / New Theme focus ({uniqueTagsB.length})</span>
                                    <div className="flex flex-wrap gap-1 pt-1">
                                      {uniqueTagsB.length > 0 ? uniqueTagsB.map(t => (
                                        <span key={t} className="bg-emerald-100/60 text-emerald-700 px-1.5 py-0.5 rounded text-[10px] font-bold">#{t}</span>
                                      )) : (
                                        <span className="text-slate-400 text-[10px] italic">No new focus areas introduced.</span>
                                      )}
                                    </div>
                                  </div>

                                </div>
                              </div>

                            </div>
                          );
                        })()}
                      </div>
                    )}
                  </div>

                  {/* Chronology timeline of past consultations logs */}
                  <div className="space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-100 pb-2">
                      <div>
                        <h4 className="text-xs font-bold text-slate-650 uppercase tracking-widest">
                          Chronology Consultation History ({selectedClient.history.length})
                        </h4>
                        {selectedClient.history.length >= 2 && (
                          <span className="text-[10px] text-slate-400 block mt-0.5">
                            ↕️ Drag and drop any log below to manually reorder.
                          </span>
                        )}
                      </div>
                      {selectedClient.history.length > 0 && (
                        <div className="relative w-full sm:w-60">
                          <Search className="absolute left-2.5 top-2 w-3.5 h-3.5 text-slate-400" />
                          <input
                            type="text"
                            value={consultationSearchQuery}
                            onChange={(e) => setConsultationSearchQuery(e.target.value)}
                            placeholder="Filter logs by keyword, note, tag..."
                            className="w-full text-[11px] pl-8 pr-7 py-1.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:bg-white transition-all text-slate-700"
                          />
                          {consultationSearchQuery && (
                            <button
                              onClick={() => setConsultationSearchQuery('')}
                              className="absolute right-2 top-2 text-slate-400 hover:text-slate-605 transition"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    {(() => {
                      const filteredHistory = selectedClient.history.filter((hLog) => {
                        if (!consultationSearchQuery) return true;
                        const query = consultationSearchQuery.toLowerCase();
                        const matchesNotes = hLog.notes?.toLowerCase().includes(query) || (hLog.sessionGoals && hLog.sessionGoals.toLowerCase().includes(query));
                        const matchesTags = hLog.tags?.some(tag => tag.toLowerCase().includes(query));
                        const matchesMood = hLog.mood?.toLowerCase().includes(query);
                        const matchesDate = hLog.date?.toLowerCase().includes(query);
                        return matchesNotes || matchesTags || matchesMood || matchesDate;
                      });

                      if (selectedClient.history.length === 0) {
                        return (
                          <div className="py-6 text-center text-xs text-slate-400 bg-slate-50 rounded-xl">
                            No previous session records completed.
                          </div>
                        );
                      }

                      if (filteredHistory.length === 0) {
                        return (
                          <div className="py-8 text-center text-xs text-slate-400 bg-slate-50 rounded-xl space-y-1.5 border border-dashed border-slate-200">
                            <p className="font-bold text-slate-500">No session logs match "{consultationSearchQuery}"</p>
                            <p className="text-[11px] text-slate-400">Try adjusting your keywords or clearing the search query input.</p>
                            <button
                              onClick={() => setConsultationSearchQuery('')}
                              className="text-[10px] font-bold text-indigo-600 hover:underline mt-1 block mx-auto uppercase tracking-wider"
                            >
                              Clear filter
                            </button>
                          </div>
                        );
                      }

                      return (
                        <div className="divide-y divide-slate-150">
                          {filteredHistory.map((hLog) => {
                            const isDragged = hLog.id === draggedSessionId;
                            const isOver = hLog.id === dragOverSessionId;

                            return (
                              <div
                                key={hLog.id}
                                draggable
                                onDragStart={(e) => {
                                  setDraggedSessionId(hLog.id);
                                  e.dataTransfer.effectAllowed = 'move';
                                }}
                                onDragOver={(e) => {
                                  e.preventDefault();
                                }}
                                onDragEnter={(e) => {
                                  e.preventDefault();
                                  setDragOverSessionId(hLog.id);
                                }}
                                onDragLeave={() => {
                                  if (dragOverSessionId === hLog.id) {
                                    setDragOverSessionId(null);
                                  }
                                }}
                                onDrop={(e) => {
                                  e.preventDefault();
                                  if (!draggedSessionId || draggedSessionId === hLog.id) return;
                                  
                                  const updatedHistory = [...selectedClient.history];
                                  const draggedIdx = updatedHistory.findIndex(h => h.id === draggedSessionId);
                                  const targetIdx = updatedHistory.findIndex(h => h.id === hLog.id);
                                  
                                  if (draggedIdx !== -1 && targetIdx !== -1) {
                                    const [draggedItem] = updatedHistory.splice(draggedIdx, 1);
                                    updatedHistory.splice(targetIdx, 0, draggedItem);
                                    
                                    const updatedClients = clients.map(c => {
                                      if (c.id === selectedClient.id) {
                                        return { ...c, history: updatedHistory };
                                      }
                                      return c;
                                    });
                                    setClients(updatedClients);
                                    setSelectedClient({ ...selectedClient, history: updatedHistory });
                                  }
                                  
                                  setDraggedSessionId(null);
                                  setDragOverSessionId(null);
                                }}
                                onDragEnd={() => {
                                  setDraggedSessionId(null);
                                  setDragOverSessionId(null);
                                }}
                                className={`py-4 space-y-2 text-xs transition-all duration-150 ${
                                  isDragged ? 'opacity-40 bg-slate-100 scale-[0.98]' : ''
                                } ${isOver ? 'border-t-2 border-indigo-500 bg-indigo-50/10' : ''}`}
                              >
                                <div className="flex justify-between items-start">
                                  <div className="flex items-center gap-2">
                                    <div 
                                      className="cursor-grab active:cursor-grabbing text-slate-400 hover:text-indigo-600 transition p-0.5" 
                                      title="Drag to reorder"
                                    >
                                      <GripVertical className="w-3.5 h-3.5" />
                                    </div>
                                    <span className="font-bold text-slate-800">{hLog.date}</span>
                                    <span className="text-slate-400">·</span>
                                    <span className="text-slate-500 bg-slate-100 px-2 py-0.5 rounded font-bold uppercase tracking-wider text-[10px]">
                                      {hLog.durationMinutes} Mins
                                    </span>
                                    <span className="text-slate-400">·</span>
                                    <span className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                                      hLog.mood === 'Positive' ? 'bg-emerald-100 text-emerald-800' :
                                      hLog.mood === 'Neutral' ? 'bg-amber-100 text-amber-800' :
                                      'bg-rose-100 text-rose-800'
                                    }`}>
                                      {hLog.mood} Observed Mood
                                    </span>
                                  </div>

                                  <div className="text-right text-[11px] font-semibold text-slate-500">
                                    Homework: <span className={hLog.homeworkCompleted ? 'text-emerald-600 font-bold' : 'text-rose-500'}>
                                      {hLog.homeworkCompleted ? 'Completed' : 'Missed'}
                                    </span>
                                  </div>
                                </div>

                                {hLog.sessionGoals && (
                                  <div className="bg-indigo-50/25 border border-indigo-100 rounded-xl p-3 text-xs leading-relaxed">
                                    <div className="flex items-center gap-1 text-[10px] font-bold uppercase text-indigo-700 tracking-wider mb-1">
                                      <span>🎯</span>
                                      <span>Session Goals & Objectives</span>
                                    </div>
                                    <p className="text-slate-700 font-medium">{hLog.sessionGoals}</p>
                                  </div>
                                )}

                                <p className="text-slate-705 leading-relaxed bg-slate-50/50 p-3 rounded-lg border border-slate-100">
                                  {hLog.notes}
                                </p>

                                <div className="flex flex-wrap gap-1">
                                  {hLog.tags.map(t => (
                                    <span key={t} className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded text-[10px] font-semibold">
                                      #{t}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      );
                    })()}
                  </div>

                </div>
              )}

            </div>
          )}

          {/* CHANNEL 3: PRACTICE INSIGHTS & OUTCOME ANALYTICS */}
          {currentView === 'analytics' && (
            <div className="space-y-6">
              
              {/* Analytics dashboard container card */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 pb-4 border-b border-slate-100">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
                      <TrendingUp className="text-slate-705 w-5 h-5" />
                      <span>Practice-wide Outcome Management System</span>
                    </h2>
                    <p className="text-xs text-slate-500">
                      Real-time outcomes tracked by LBtech algorithm engines representing baseline sleep recovery vs clinical session velocity.
                    </p>
                  </div>
                  <button
                    onClick={handleBulkExportAll}
                    className="shrink-0 flex items-center justify-center gap-1.5 bg-slate-905 hover:bg-slate-800 text-white font-bold text-xs py-2.5 px-4 rounded-xl border border-slate-950 transition shadow-sm bg-slate-900"
                  >
                    <Download className="w-4 h-4 text-emerald-400" />
                    <span>Bulk Export All Clients</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                  
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-150">
                    <span className="text-[10px] uppercase font-bold text-slate-450 tracking-wider">{isPersonal ? "Diary Topics Size" : "Caseload size"}</span>
                    <p className="text-2xl font-bold font-mono text-slate-800">{clients.length} Active</p>
                    <span className="text-[10px] text-slate-500">{isPersonal ? "Unrestricted personal entries authorized" : "Unrestricted clinical files authorized"}</span>
                  </div>

                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-150">
                    <span className="text-[10px] uppercase font-bold text-slate-450 tracking-wider">{isPersonal ? "Diary Reflection Rate" : "Therapy engagement rate"}</span>
                    <p className="text-2xl font-bold font-mono text-emerald-600">88.5%</p>
                    <span className="text-[10px] text-slate-500">{isPersonal ? "Task & advice completion average" : "Homework completion index average"}</span>
                  </div>

                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-150">
                    <span className="text-[10px] uppercase font-bold text-slate-450 tracking-wider">{isPersonal ? "Vault synchronization" : "Practice synchronization"}</span>
                    <p className="text-2xl font-bold font-mono text-indigo-700">100% Locked</p>
                    <span className="text-[10px] text-slate-500">{isPersonal ? "E2E Encrypted Private storage" : "E2E Sync HIPAA compliance"}</span>
                  </div>

                </div>

                {/* Graphical charts using recharts */}
                <div className="space-y-6">
                  <div id="analytics-chart-container" className="bg-slate-50/50 border border-slate-200 p-4 rounded-xl space-y-4">
                    <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3 pb-2 border-b border-slate-100">
                      <div className="space-y-1">
                        <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-widest flex items-center gap-1.5">
                          <TrendingUp className="w-4 h-4 text-emerald-600" />
                          <span>Client Sleep (1-10) vs Mood Value Dynamics</span>
                        </h3>
                        <p className="text-[10px] text-slate-500 max-w-lg flex flex-wrap items-center gap-1.5 leading-relaxed">
                          <span>Observe how client emotional states and sleep quality correlate with specialized therapeutic phases.</span>
                          {zoomRange ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-750 border border-indigo-250 text-[9px] font-bold font-mono">
                              Zoomed: {zoomRange.left} to {zoomRange.right}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 border border-slate-200 text-[9px] font-medium">
                              Tip: Click & drag over data points to Zoom
                            </span>
                          )}
                        </p>
                      </div>
                      
                      <div className="flex flex-wrap items-center gap-2">
                        {/* Reset Zoom Button */}
                        {zoomRange && (
                          <button
                            id="reset-chart-zoom"
                            type="button"
                            onClick={() => setZoomRange(null)}
                            className="flex items-center gap-1.5 bg-rose-50 border border-rose-200 text-rose-700 hover:bg-rose-100 rounded-xl px-2.5 py-1 shadow-3xs transition-all active:scale-95 text-[9.5px] font-bold uppercase tracking-wider cursor-pointer"
                          >
                            <RotateCcw className="w-3 h-3" />
                            <span>Reset Zoom</span>
                          </button>
                        )}

                        {/* Demographic / Case Tag Dropdown Selector */}
                        <div className="flex items-center gap-1.5 bg-white border border-slate-250 rounded-xl px-2.5 py-1 shadow-3xs">
                          <Filter className="w-3.5 h-3.5 text-indigo-550 text-indigo-600" />
                          <span className="text-[9.5px] font-extrabold text-slate-500 uppercase tracking-widest">Case Group:</span>
                          <select
                            id="chart-tag-filter"
                            value={chartSelectedTag}
                            onChange={(e) => {
                              setChartSelectedTag(e.target.value);
                              setZoomRange(null); // Reset zoom on tag filter change to avoid stale range
                            }}
                            className="bg-transparent border-none text-[10px] font-bold text-slate-700 focus:outline-none cursor-pointer pr-1"
                          >
                            <option value="all">All Sub-Groups</option>
                            {getAllClientTags().map((tag) => (
                              <option key={tag} value={tag}>#{tag}</option>
                            ))}
                          </select>
                        </div>

                        {/* Cohort Comparison Overlay Toggle */}
                        <div id="cohort-overlay-toggle-wrapper" className="flex items-center gap-2 bg-white border border-slate-250 rounded-xl px-3 py-1 shadow-3xs">
                          <span className="text-[9.5px] font-extrabold text-slate-500 uppercase tracking-widest">Overlay Cohort Baseline:</span>
                          <button
                            id="toggle-cohort-overlay"
                            type="button"
                            onClick={() => setOverlayCompareOther(!overlayCompareOther)}
                            className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                              overlayCompareOther ? 'bg-indigo-600' : 'bg-slate-250'
                            }`}
                          >
                            <span
                              className={`pointer-events-none inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs ring-0 transition duration-200 ease-in-out ${
                                overlayCompareOther ? 'translate-x-4' : 'translate-x-0'
                              }`}
                            />
                          </button>
                        </div>

                        {/* Date Range Selector */}
                        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
                          {(['all', 'week', 'month', 'year'] as const).map((range) => {
                            const labels = { all: 'Show All', week: 'Past Week', month: 'Past Month', year: 'Past Year' };
                            const isActive = trendDateRange === range;
                            return (
                              <button
                                key={range}
                                onClick={() => {
                                  setTrendDateRange(range);
                                  setZoomRange(null); // Reset zoom on date range change
                                }}
                                className={`px-2.5 py-1 rounded-lg text-[9px] font-extrabold transition-all active:scale-95 uppercase tracking-wider cursor-pointer ${
                                  isActive 
                                    ? 'bg-slate-900 text-white shadow-3xs' 
                                    : 'text-slate-600 hover:text-slate-900'
                                }`}
                              >
                                {labels[range]}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    <div className="h-64 select-none">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart
                          data={getOverallAnalyticalTrends()}
                          onMouseDown={(e: any) => {
                            if (e && e.activeLabel) {
                              setRefAreaLeft(e.activeLabel);
                            }
                          }}
                          onMouseMove={(e: any) => {
                            if (refAreaLeft && e && e.activeLabel) {
                              setRefAreaRight(e.activeLabel);
                            }
                          }}
                          onMouseUp={() => {
                            if (refAreaLeft && refAreaRight && refAreaLeft !== refAreaRight) {
                              setZoomRange({ left: refAreaLeft, right: refAreaRight });
                            }
                            setRefAreaLeft(null);
                            setRefAreaRight(null);
                          }}
                        >
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="seq" />
                          <YAxis domain={[0, 10]} />
                          <Tooltip 
                            content={({ active, payload }) => {
                              if (active && payload && payload.length) {
                                const data = payload[0].payload;
                                return (
                                  <div className="bg-slate-900 text-white p-3 rounded-xl border border-slate-800 shadow-xl text-[10.5px] space-y-1.5 font-sans leading-normal min-w-[180px]">
                                    <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-1">
                                      <span className="font-extrabold text-white text-[11px]">{data.clientName}</span>
                                      <span className="font-mono text-slate-400 text-[9.5px]">{data.date}</span>
                                    </div>
                                    <div className="space-y-0.5 pt-0.5">
                                      <p className="flex items-center justify-between gap-4">
                                        <span className="text-slate-400">Mood Code State:</span>
                                        <span className="font-bold text-emerald-400">{data.mood}</span>
                                      </p>
                                      <p className="flex items-center justify-between gap-4">
                                        <span className="text-slate-400">Sleep Quality:</span>
                                        <span className="font-bold text-indigo-300">{data.sleep}/10</span>
                                      </p>
                                      <p className="flex items-center justify-between gap-4">
                                        <span className="text-slate-400">Energy Level:</span>
                                        <span className="font-bold text-amber-300">{data.energy}/10</span>
                                      </p>
                                      {overlayCompareOther && data.otherSleepAvg !== null && (
                                        <p className="flex items-center justify-between gap-4 border-t border-white/10 pt-1 mt-1 text-[9.5px]">
                                          <span className="text-indigo-300 font-bold">Other Cohort Sleep Bias:</span>
                                          <span className="font-bold text-indigo-200">{data.otherSleepAvg}/10</span>
                                        </p>
                                      )}
                                      {overlayCompareOther && data.otherMoodAvg !== null && (
                                        <p className="flex items-center justify-between gap-4 text-[9.5px]">
                                          <span className="text-emerald-400 font-bold">Other Cohort Mood Bias:</span>
                                          <span className="font-bold text-emerald-300">{data.otherMoodAvg}/10</span>
                                        </p>
                                      )}
                                      <p className="flex items-center justify-between gap-4 border-t border-white/5 pt-1 mt-1 text-[9.5px]">
                                        <span className="text-slate-400">Therapeutic Phase:</span>
                                        <span className="font-extrabold text-teal-400 uppercase tracking-widest">{data.phase} (S#{data.clientSeqIdx})</span>
                                      </p>
                                    </div>
                                  </div>
                                );
                              }
                              return null;
                            }}
                          />
                          <Legend />
                          <Line type="monotone" dataKey="sleep" stroke="#4f46e5" activeDot={{ r: 8 }} name="Sleep Rating (1-10)" strokeWidth={2.5} />
                          <Line type="monotone" dataKey="moodValue" stroke="#10b981" name="Mood Code Weight (1-10)" strokeWidth={2.5} />
                          {overlayCompareOther && (
                            <Line type="monotone" dataKey="otherSleepAvg" stroke="#818cf8" strokeDasharray="4 4" name="Other Cohort Sleep Base" strokeWidth={2} dot={false} />
                          )}
                          {overlayCompareOther && (
                            <Line type="monotone" dataKey="otherMoodAvg" stroke="#34d399" strokeDasharray="4 4" name="Other Cohort Mood Base" strokeWidth={2} dot={false} />
                          )}
                          {refAreaLeft && refAreaRight && (
                            <ReferenceArea {...({ x1: refAreaLeft, x2: refAreaRight, fill: "#4f46e5", fillOpacity: 0.15 } as any)} />
                          )}
                        </LineChart>
                      </ResponsiveContainer>
                    </div>

                    {/* Therapeutic Phase Correlation Explanation Legend */}
                    <div className="mt-4 pt-3 border-t border-slate-200/85 grid grid-cols-1 md:grid-cols-3 gap-3 text-[10.5px]">
                      <div className="flex items-start gap-2 bg-white/70 p-2.5 rounded-xl border border-slate-150">
                        <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 mt-1 flex-shrink-0" />
                        <div className="space-y-0.5">
                          <span className="font-bold text-slate-800 uppercase tracking-wide">Assessment Phase <span className="text-[9.5px] font-mono text-indigo-600">(S#1-3)</span></span>
                          <p className="text-slate-500 leading-tight">Focus on therapeutic alliance, comprehensive clinical intakes, and establishing baseline symptomatic sleep indices.</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-2 bg-white/70 p-2.5 rounded-xl border border-slate-150">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 mt-1 flex-shrink-0" />
                        <div className="space-y-0.5">
                          <span className="font-bold text-slate-800 uppercase tracking-wide">Active Intervention <span className="text-[9.5px] font-mono text-emerald-600">(S#4-8)</span></span>
                          <p className="text-slate-500 leading-tight">Application of structured CBT cognitive restructuring, ACT psychological flexibility methods, and skill practice homework.</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-2 bg-white/70 p-2.5 rounded-xl border border-slate-150">
                        <span className="w-2.5 h-2.5 rounded-full bg-amber-500 mt-1 flex-shrink-0" />
                        <div className="space-y-0.5">
                          <span className="font-bold text-slate-800 uppercase tracking-wide">Maintenance & Recovery <span className="text-[9.5px] font-mono text-amber-600">(S#9+)</span></span>
                          <p className="text-slate-500 leading-tight font-sans">Self-management strategies, autonomous coping, relapse prevention modeling, and gradual clinical discharge protocols.</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Chart 2: Modality Caseload Distribution */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    
                    <div className="bg-slate-50/50 border border-slate-20 p-4 rounded-xl space-y-3">
                      <h3 className="text-xs font-bold text-slate-800 uppercase tracking-widest">
                        Clinical Methodologies Utilized
                      </h3>
                      
                      <div className="space-y-2 pt-2">
                        {['CBT', 'ACT', 'Psychodynamic', 'Integrative', 'Humanistic', 'Coaching'].map(mod => {
                          const matchingCount = clients.filter(c => c.modality === mod).length;
                          const ratio = clients.length ? (matchingCount / clients.length) * 100 : 0;
                          return (
                            <div key={mod} className="text-xs space-y-1">
                              <div className="flex justify-between items-center">
                                <span className="font-semibold text-slate-700">{mod}</span>
                                <span className="font-mono text-slate-500">{matchingCount} ({Math.round(ratio)}%)</span>
                              </div>
                              <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                                <div className="bg-slate-900 h-1.5" style={{ width: `${ratio}%` }} />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Challenges list context for clinic reference */}
                    <div className="bg-slate-900 text-slate-350 p-4 rounded-xl border border-slate-850 flex flex-col justify-between">
                      <div className="space-y-2">
                        <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest block">Practice Growth Statistics</span>
                        <h4 className="text-sm font-bold text-white tracking-tight leading-snug">
                          Tackling clinical preparation waste & secure document sync.
                        </h4>
                        <p className="text-xs text-slate-300 leading-normal">
                          ClientFlow allows solo therapists to shave off up to 16 minutes per session by automating the clinical notes lookup cycle using local AI.
                        </p>
                      </div>

                      <div className="pt-4 border-t border-slate-800 flex justify-between items-center text-[10px] font-mono">
                        <span>LBtech Software Laboratory (Nigeria)</span>
                        <span className="text-white">Q3 Beta Released</span>
                      </div>
                    </div>

                  </div>

                </div>

              </div>

              {/* Practice Mood Trends Calendar */}
              <MoodTrendsCalendar 
                clients={clients} 
                isPrivacyMode={isPrivacyMode} 
                isPersonal={isPersonal} 
                setClients={setClients} 
              />

            </div>
          )}

          {/* CHANNEL 4: PERSONAL REFLECTION JOURNAL & PRACTITIONER REFRESH FILES */}
          {currentView === 'personalDocs' && (
            <PersonalDocsPanel 
              isPrivacyMode={isPrivacyMode} 
              privacyBlurNotes={privacyBlurNotes}
              privacyHoverReveal={privacyHoverReveal}
            />
          )}

          {/* CHANNEL 5: PRACTITIONER SETTINGS AND PROFILE CONFIG */}
          {currentView === 'settings' && (
            <SettingsPanel 
              clients={clients}
              profileData={profileData}
              setProfileData={setProfileData}
              isPrivacyMode={isPrivacyMode}
              setIsPrivacyMode={setIsPrivacyMode}
              privacyMaskNames={privacyMaskNames}
              setPrivacyMaskNames={setPrivacyMaskNames}
              privacyBlurNotes={privacyBlurNotes}
              setPrivacyBlurNotes={setPrivacyBlurNotes}
              privacyObfuscateContact={privacyObfuscateContact}
              setPrivacyObfuscateContact={setPrivacyObfuscateContact}
              privacyHoverReveal={privacyHoverReveal}
              setPrivacyHoverReveal={setPrivacyHoverReveal}
              privacyPanicMode={privacyPanicMode}
              setPrivacyPanicMode={setPrivacyPanicMode}
              isDarkMode={isDarkMode}
              toggleDarkMode={toggleDarkMode}
            />
          )}

        </div>

      </main>

      {/* 🔮 Deep-seated Professional Margin Footer */}
      <footer className="bg-slate-950 text-slate-500 py-6 px-6 text-center text-xs border-t border-slate-900 mt-12 mb-20 lg:mb-0">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-left leading-normal max-w-xs sm:max-w-none">
            ClientFlow is a secure offline-first application created by 
            <strong className="text-slate-300 ml-1">LBtech (Bari Love Angul)</strong>, Jos, Plateau State, Nigeria.<br className="hidden sm:inline" />
            Designed globally to displace high compliance risks and fragmented paper spreadsheets.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-1 text-slate-400">
            <a href="https://clientflow.lbtech.site" target="_blank" className="hover:text-emerald-400 transition">website</a>
            <span>·</span>
            <span className="font-mono">hello@lbtech.ng</span>
            <span>·</span>
            <span className="text-emerald-500 font-bold flex items-center gap-1">🔒 HIPAA Encrypted SSL</span>
          </div>
        </div>
      </footer>

      {/* 📱 Tactile Bottom Sticky Tab Navigation for Mobile & Tablet screens */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/85 shadow-[0_-5px_30px_rgba(0,0,0,0.08)] px-2 py-2.5 flex items-center justify-around pb-safe">
        <button
          onClick={() => { setCurrentView('dashboard'); setSelectedClient(null); }}
          className={`flex flex-col items-center gap-1 py-1 px-2.5 transition-all text-center focus:outline-none ${
            currentView === 'dashboard' ? 'text-emerald-600 scale-105' : 'text-slate-500 hover:text-slate-800'
          }`}
          title={scheduleTerm}
          type="button"
        >
          <LayoutDashboard className={`w-5 h-5 ${currentView === 'dashboard' ? 'stroke-[2.5px]' : 'stroke-[1.8px]'}`} />
          <span className="text-[10px] font-extrabold tracking-tight">{isPersonal ? 'Planner' : 'Schedule'}</span>
        </button>

        <button
          onClick={() => { setCurrentView('clients'); }}
          className={`flex flex-col items-center gap-1 py-1 px-2.5 transition-all text-center relative focus:outline-none ${
            currentView === 'clients' ? 'text-blue-600 scale-105' : 'text-slate-500 hover:text-slate-800'
          }`}
          title={caseloadTerm}
          type="button"
        >
          <Users className={`w-5 h-5 ${currentView === 'clients' ? 'stroke-[2.5px]' : 'stroke-[1.8px]'}`} />
          <span className="text-[10px] font-extrabold tracking-tight">{isPersonal ? 'Diaries' : 'Caseload'}</span>
          {clients.filter(c => c.status === 'Active').length > 0 && (
            <span className="absolute top-0 ml-4 bg-emerald-500 text-slate-950 font-bold h-4 min-w-[16px] px-1 rounded-full text-[9px] flex items-center justify-center border border-white">
              {clients.filter(c => c.status === 'Active').length}
            </span>
          )}
        </button>

        <button
          onClick={() => { setCurrentView('analytics'); setSelectedClient(null); }}
          className={`flex flex-col items-center gap-1 py-1 px-2.5 transition-all text-center focus:outline-none ${
            currentView === 'analytics' ? 'text-indigo-600 scale-105' : 'text-slate-500 hover:text-slate-800'
          }`}
          title={practiceTerm}
          type="button"
        >
          <TrendingUp className={`w-5 h-5 ${currentView === 'analytics' ? 'stroke-[2.5px]' : 'stroke-[1.8px]'}`} />
          <span className="text-[10px] font-extrabold tracking-tight">{isPersonal ? 'Insights' : 'Insights'}</span>
        </button>

        <button
          onClick={() => { setCurrentView('personalDocs'); setSelectedClient(null); }}
          className={`flex flex-col items-center gap-1 py-1 px-2.5 transition-all text-center focus:outline-none ${
            currentView === 'personalDocs' ? 'text-emerald-600 scale-105' : 'text-slate-500 hover:text-slate-800'
          }`}
          title="Journal"
          type="button"
        >
          <BookOpen className={`w-5 h-5 ${currentView === 'personalDocs' ? 'stroke-[2.5px]' : 'stroke-[1.8px]'}`} />
          <span className="text-[10px] font-extrabold tracking-tight">Journal</span>
        </button>

        <button
          onClick={() => { setCurrentView('settings'); setSelectedClient(null); }}
          className={`flex flex-col items-center gap-1 py-1 px-2.5 transition-all text-center focus:outline-none ${
            currentView === 'settings' ? 'text-slate-800 scale-105' : 'text-slate-500 hover:text-slate-800'
          }`}
          title="Settings & Profile"
          type="button"
        >
          <Settings className={`w-5 h-5 ${currentView === 'settings' ? 'stroke-[2.5px]' : 'stroke-[1.8px]'}`} />
          <span className="text-[10px] font-extrabold tracking-tight">Settings</span>
        </button>
      </nav>

      {/* Global WIPING sandbox confirm dialog to bypass iframe confirm limitations */}
      <AnimatePresence>
        {showWipeSandboxConfirm && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 z-55 text-left"
            id="wipe-sandbox-modal-overlay"
          >
            <motion.div 
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 w-full max-w-sm shadow-2xl relative text-left"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="bg-amber-100 dark:bg-amber-500/10 text-amber-600 p-2.5 rounded-xl">
                  <ShieldAlert className="w-5 h-5 text-amber-500" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white text-sm">Wipe Clinical Sandbox?</h4>
                  <p className="text-[10.5px] text-slate-400 mt-0.5 font-medium">Clear demo records & practice caseload.</p>
                </div>
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-4">
                Are you sure you want to remove all clinical sample sandbox clients and schedule records? This converts ClientFlow to a clean, empty state for real data.
              </p>

              <div className="flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setShowWipeSandboxConfirm(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-xl transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={confirmClearToRealData}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-xl transition cursor-pointer"
                >
                  Yes, Wipe Sandbox
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Persistent global HIPAA notifications inside sandbox iframe block boundaries */}
      <AnimatePresence>
        {activeToast && (
          <motion.div
            initial={{ opacity: 0, y: 25, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="fixed bottom-24 right-6 left-6 sm:left-auto sm:w-80 z-55 bg-slate-900/95 dark:bg-[#0b0f19]/95 backdrop-blur-md border border-slate-700 dark:border-slate-800 text-white p-4 rounded-2xl shadow-2xl flex items-start gap-3 text-xs"
            id="global-session-toast"
          >
            <div className={`p-1.5 rounded-lg shrink-0 ${
              activeToast.type === 'warning' ? 'bg-amber-500 text-slate-950' :
              activeToast.type === 'info' ? 'bg-blue-500 text-white' : 'bg-emerald-500 text-slate-950'
            }`}>
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="flex-1 text-left">
              <p className="font-bold text-slate-100">{activeToast.title}</p>
              <p className="text-slate-400 text-[10.5px] mt-0.5 leading-relaxed">{activeToast.description}</p>
            </div>
            <button 
              onClick={() => setActiveToast(null)}
              className="text-slate-500 hover:text-slate-300 transition text-[10px] uppercase font-bold shrink-0"
            >
              ✕
            </button>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
