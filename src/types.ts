export interface MediaPin {
  id: string;
  x: number; // percentage from left (0 to 100)
  y: number; // percentage from top (0 to 100)
  note: string;
  color: 'emerald' | 'blue' | 'rose' | 'amber';
}

export interface MediaAttachment {
  id: string;
  name: string;
  url: string;
  mimeType: string;
  pins?: MediaPin[];
}

export interface SessionLog {
  id: string;
  clientId: string;
  date: string;
  durationMinutes: number;
  mood: 'Positive' | 'Neutral' | 'Difficult' | 'Anxious' | 'Productive' | 'Reflective' | 'Calm' | 'Overwhelmed';
  energyLevel: number; // 1-10
  sleepQuality: number; // 1-10
  tags: string[];
  notes: string;
  homeworkCompleted: boolean;
  sessionGoals?: string;
  media?: MediaAttachment[];
}

export interface GoalTrackerItem {
  id: string;
  text: string;
  status: 'Pending' | 'Achieved';
  createdAt: string;
  sourceSessionId?: string;
}

export interface ClientProfile {
  id: string;
  name: string;
  avatar: string;
  clinicalId: string; // e.g. CF-2093
  goals: string;
  goalTracker?: GoalTrackerItem[];
  progressPercentage: number;
  tags: string[];
  modality: 'CBT' | 'ACT' | 'Psychodynamic' | 'Integrative' | 'Humanistic' | 'Coaching';
  status: 'Active' | 'On Hold' | 'Discharged';
  phone: string;
  email: string;
  sleepBaseline: number; // 1-10
  history: SessionLog[];
  // New Enhanced Biographical & Clinical Intake Fields
  dob?: string;
  address?: string;
  sessionRate?: number;
  billingMethod?: 'Self-Pay' | 'Insurance' | 'Sliding Scale';
  preferredFrequency?: 'Weekly' | 'Bi-weekly' | 'Monthly' | 'As Needed';
  preferredSessionDay?: string;
  referredBy?: string;
  intakeDiagnosisCode?: string; // ICD-10 code reference
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  emergencyContactRelation?: string;
  clinicalNotesSummary?: string; // Long-form intake screening notes
}

export interface CalendarEvent {
  id: string;
  clientId: string;
  time: string;
  date: string;
  durationMinutes: number;
  modality: 'Video' | 'In-person' | 'Phone';
  anomaliesFlag?: boolean;
}

export interface AIBrief {
  summary: string;
  anomalies: { severity: 'low' | 'medium' | 'high'; description: string }[];
  trends: {
    sleep: string;
    mood: string;
    engagement: string;
  };
  suggestedFocus: string;
}

export interface PersonalDocSession {
  id: string;
  date: string;
  title: string;
  category: 'Clinical Reflection' | 'Supervision Notes' | 'Continuing Education' | 'Administrative' | 'Self-Care & Burnout';
  durationMinutes: number;
  moodLevel: 'Balanced' | 'Energized' | 'Fatigued' | 'Exhausted';
  notes: string;
  actionItems: string[];
}

