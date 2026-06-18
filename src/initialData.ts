import { ClientProfile, CalendarEvent } from './types';

export const INITIAL_CLIENTS: ClientProfile[] = [
  {
    id: '1',
    name: 'Chinedu Oke',
    clinicalId: 'CF-8402',
    avatar: 'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExMzlzYnhrMGtyenNzZHhtMjg0ZjFzb2JmNDF0ZzhvdmNxNnpiYzZzMSZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9cw/L3W2vFz8fHl4T6g8gS/giphy.gif',
    goals: 'Address severe burnout symptoms, implement CBT sleep hygiene, and establish healthy workplace boundaries.',
    progressPercentage: 65,
    tags: ['Burnout', 'Workplace-Stress', 'CBT', 'Hypertension'],
    modality: 'CBT',
    status: 'Active',
    phone: '+234 803 123 4567',
    email: 'chinedu.oke@example.com',
    sleepBaseline: 7,
    dob: '1988-11-23',
    address: 'Plot 4, Anglo-Jos Commercial Avenue, Jos, Nigeria',
    sessionRate: 150,
    billingMethod: 'Self-Pay',
    preferredFrequency: 'Weekly',
    preferredSessionDay: 'Monday',
    referredBy: 'Dr. Yusuf, Jos General Clinic',
    intakeDiagnosisCode: 'F43.23 (Adjustment disorder with mixed anxiety and depressed mood)',
    emergencyContactName: 'Amaka Oke',
    emergencyContactPhone: '+234 803 987 6543',
    emergencyContactRelation: 'Spouse',
    clinicalNotesSummary: 'Intake screener completed on 2026-05-18. Client presents with intense physical distress, persistent workplace rumination, and somatic sleeplessness because of a hostile corporate workflow environment.',
    history: [
      {
        id: 's1-1',
        clientId: '1',
        date: '2026-06-01',
        durationMinutes: 50,
        mood: 'Difficult',
        energyLevel: 3,
        sleepQuality: 4,
        tags: ['Workplace-Stress', 'Sleep-Hygiene'],
        notes: 'Chinedu reported extreme fatigue and stress from an upcoming deployment deadline. He described feeling "completely depleted" and was unable to follow the sleep routine we built last week. We spent the session on somatic grounding and adjusting expectations for work outputs. Chinedu feels trapped into over-delivering.',
        homeworkCompleted: false,
        media: [
          {
            id: 'm1-1',
            name: 'Burnout Mapping.jpg',
            url: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&auto=format&fit=crop&q=80',
            mimeType: 'image/jpeg',
            pins: [
              { id: 'pin1', x: 25, y: 35, note: 'Core trigger: "Always-on" expectation', color: 'rose' },
              { id: 'pin2', x: 70, y: 55, note: 'High physical anxiety indicators: chest pressure', color: 'amber' }
            ]
          }
        ]
      },
      {
        id: 's1-2',
        clientId: '1',
        date: '2026-06-08',
        durationMinutes: 50,
        mood: 'Neutral',
        energyLevel: 5,
        sleepQuality: 6,
        tags: ['Boundary-Setting', 'CBT'],
        notes: 'Significant improvement in setting evening boundaries. Chinedu turned off work notifications after 7 PM for 4 out of 7 days. Sleep quality rose from 4/10 to 6/10. We reviewed his boundary conversations with his technical director. Practiced assertion exercises to manage pushback on timelines.',
        homeworkCompleted: true
      }
    ]
  },
  {
    id: '2',
    name: 'Sarah Jenkins',
    clinicalId: 'CF-1192',
    avatar: 'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExbWpweHFhcDNhNGRrNzN6M2ZhbXJndG95Z3pxdWt0OXBhMnAxbmswMiZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9cw/Vbd8eCrzQsh6p60fVP/giphy.gif',
    goals: 'Navigate active grief, rebuild primary community supports, and handle emotional disassociation patterns.',
    progressPercentage: 40,
    tags: ['Grief', 'Bereavement', 'Attachment', 'Somatic'],
    modality: 'Psychodynamic',
    status: 'Active',
    phone: '+44 7700 900077',
    email: 'sarah.j@example.co.uk',
    sleepBaseline: 6,
    dob: '1995-04-12',
    address: '22b Golder Green Mews, Hampstead, London, NW3',
    sessionRate: 180,
    billingMethod: 'Insurance',
    preferredFrequency: 'Bi-weekly',
    preferredSessionDay: 'Wednesday',
    referredBy: 'Hampstead Bereavement Support Network',
    intakeDiagnosisCode: 'F43.21 (Adjustment disorder with depressed mood / Prolonged grief)',
    emergencyContactName: 'Richard Jenkins',
    emergencyContactPhone: '+44 7700 900122',
    emergencyContactRelation: 'Brother',
    clinicalNotesSummary: 'Intake executed on 2026-05-01. Client requested assistance with grief disassociation patterns following paternal loss. Expresses strong somatic heavy throat block sensations when addressing bereavement milestone phases.',
    history: [
      {
        id: 's2-1',
        clientId: '2',
        date: '2026-05-15',
        durationMinutes: 50,
        mood: 'Difficult',
        energyLevel: 2,
        sleepQuality: 3,
        tags: ['Grief', 'Bereavement'],
        notes: 'First session following her father’s annual memorial. Emotional availability was shallow as she defaulted to intellectualizing. We explored physical tightness in her throat during discussions of shared memories. Discussed the concept of "grief waves" and allowed slow emotional venting without rush.',
        homeworkCompleted: false
      },
      {
        id: 's2-2',
        clientId: '2',
        date: '2026-05-29',
        durationMinutes: 50,
        mood: 'Neutral',
        energyLevel: 4,
        sleepQuality: 5,
        tags: ['Social-Support', 'Grief'],
        notes: 'Sarah attended a support group we selected. Reported minor relief in knowing others share her physical heavy feeling. Reconnected with an old friend. Sleep quality remains volatile but fatigue is moderately less crippling. We mapped out her triggers chart during art review.',
        homeworkCompleted: true,
        media: [
          {
            id: 'm2-1',
            name: 'Grief Wave Drawing.jpg',
            url: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=600&auto=format&fit=crop&q=80',
            mimeType: 'image/jpeg',
            pins: [
              { id: 'pin3', x: 50, y: 40, note: 'Deep blue section: represents overwhelming fear of isolation', color: 'blue' },
              { id: 'pin4', x: 85, y: 75, note: 'Yellow brush stroke: signs of emergent hope/connection', color: 'emerald' }
            ]
          }
        ]
      }
    ]
  },
  {
    id: '3',
    name: 'Aisha Yusuf',
    clinicalId: 'CF-3031',
    avatar: 'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExMXZudjRraTFsNXQyeWwwYWZnbTJub2Y2ZDJ1MzR5bXB3bDR0ZWZudSZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9cw/hW7gq5T8zK1eomf1eH/giphy.gif',
    goals: 'Mitigate secondary traumatic stress (STS) from emergency response, utilize somatic reset practices, and track burnout levels.',
    progressPercentage: 80,
    tags: ['Secondary-Trauma', 'STS', 'Somatic', 'NGO-Clinic'],
    modality: 'Integrative',
    status: 'Active',
    phone: '+234 816 777 8888',
    email: 'a.yusuf@ngo-clinic.org',
    sleepBaseline: 8,
    dob: '1992-08-30',
    address: 'Apartment B8, Rayfield Sector Apartments, Jos, Nigeria',
    sessionRate: 120,
    billingMethod: 'Sliding Scale',
    preferredFrequency: 'Weekly',
    preferredSessionDay: 'Tuesday',
    referredBy: 'Doctors Without Boarders - Staff Care Division',
    intakeDiagnosisCode: 'F43.10 (Post-traumatic stress disorder, unspecified / Secondary traumatic stress)',
    emergencyContactName: 'Kamil Yusuf',
    emergencyContactPhone: '+234 816 111 2222',
    emergencyContactRelation: 'Uncle',
    clinicalNotesSummary: 'Intake screener recorded on 2026-05-10. Field coordinator evaluating secondary trauma exposure from emergency rescue workloads. High baseline resilience, but prone to hyper-vigilant emotional blocks following active crisis assignments.',
    history: [
      {
        id: 's3-1',
        clientId: '3',
        date: '2026-05-18',
        durationMinutes: 60,
        mood: 'Positive',
        energyLevel: 8,
        sleepQuality: 8,
        tags: ['Resilience', 'Somatic'],
        notes: 'Aisha reported felt-safety during community-facing tasks. Somatic reset exercises (4-7-8 breathing + unilateral tapping) have become daily practices. She feels highly proactive and is acting as a peer mentor inside the crisis project.',
        homeworkCompleted: true
      },
      {
        id: 's3-2',
        clientId: '3',
        date: '2026-06-05',
        durationMinutes: 60,
        mood: 'Difficult',
        energyLevel: 4,
        sleepQuality: 5,
        tags: ['Trauma-Trigger', 'Burnout'],
        notes: 'Sudden onset of distress following a field rescue mission failure. Sleep quality plummeted due to intrusive thoughts and guilt loops. Aisha exhibited hyper-vigilance in session. We shifted focus to bilateral safe-place induction and physiological down-regulation. Discussed emergency relief rotation protocols.',
        homeworkCompleted: false
      }
    ]
  }
];

export const INITIAL_CALENDAR: CalendarEvent[] = [
  {
    id: 'cal-1',
    clientId: '1',
    time: '09:00',
    date: '2026-06-15',
    durationMinutes: 50,
    modality: 'Video',
    anomaliesFlag: true // has a flag because of declining sleep/mood
  },
  {
    id: 'cal-2',
    clientId: '2',
    time: '11:30',
    date: '2026-06-15',
    durationMinutes: 50,
    modality: 'In-person'
  },
  {
    id: 'cal-3',
    clientId: '3',
    time: '15:00',
    date: '2026-06-16',
    durationMinutes: 60,
    modality: 'Phone',
    anomaliesFlag: true // acute secondary trauma episode
  }
];
