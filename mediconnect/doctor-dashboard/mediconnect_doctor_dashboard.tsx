import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  LayoutDashboard,
  Calendar,
  Clock,
  FolderHeart,
  FileText,
  UserCheck,
  Search,
  Plus,
  Sparkles,
  ShieldCheck,
  Sunrise,
  Sun,
  Moon,
  ChevronDown,
  ChevronUp,
  Check,
  Copy,
  Eye,
  EyeOff,
  Menu,
  X,
  ArrowRight,
  Stethoscope,
  Building2,
  FileSearch,
  MessageSquarePlus,
  Trash2,
  RotateCcw,
  AlertCircle,
  CheckCircle2,
  Activity,
  ClipboardList,
  Lock
} from 'lucide-react';

// ============================================================================
// DESIGN TOKENS & TYPOGRAPHY
// ============================================================================
const COLORS = {
  bg: '#F4F6F4',
  surface: '#FFFFFF',
  primary: '#145C54',
  primaryLight: '#E1F0EC',
  primaryDeep: '#0E433D',
  sage: '#6E9C87',
  sageLight: '#EAF2ED',
  amber: '#C97D2E',
  amberLight: '#FBEEE0',
  text: '#1B2420',
  muted: '#6B7770',
  border: '#E4E9E5',
};

// ============================================================================
// INITIAL MOCK DATA (INDIAN CLINIC CONTEXT — DEHRADUN)
// ============================================================================
const DOCTOR_PROFILE = {
  name: 'Dr. Ananya Verma',
  shortName: 'Dr. Verma',
  qualification: 'MD (Internal Medicine), MBBS',
  specialization: 'Internal Medicine',
  clinic: 'CarePlus Polyclinic, Dehradun',
  uniqueDoctorId: 'DOC-MED-4092',
  email: 'ananya.verma@careplus-dehradun.in',
  phone: '+91 98114 72019',
  experience: '11 years',
  provisionedBy: 'Clinic Admin · Vikram Rawat',
};

const TODAY_STR = '2026-12-02';
const DATES_LIST = [
  { date: '2026-12-02', label: 'Today', short: '02 Dec' },
  { date: '2026-12-03', label: 'Thu', short: '03 Dec' },
  { date: '2026-12-04', label: 'Fri', short: '04 Dec' },
  { date: '2026-12-05', label: 'Sat', short: '05 Dec' },
  { date: '2026-12-06', label: 'Sun', short: '06 Dec' },
  { date: '2026-12-07', label: 'Mon', short: '07 Dec' },
];

const INITIAL_PATIENTS = [
  {
    id: 'PAT-101',
    fullName: 'Aarav Sharma',
    initials: 'AS',
    dob: '1978-04-14',
    age: 48,
    gender: 'Male',
    bloodGroup: 'B+',
    phone: '+91 98370 44102',
    allergies: ['Penicillin', 'Aspirin sensitivity'],
    activeReason: 'Elevated BP readings (148/94) & mild evening headache',
    summary: {
      overview:
        '48M with a 4-year history of Stage 1–2 essential hypertension and documented Penicillin allergy. Recent home BP logs show mild evening elevation despite Telmisartan 40 mg.',
      highlights: [
        { text: 'Hypertension diagnosed in 2022; stabilized on Telmisartan 40 mg OD until Oct 2026.', citation: 'REC-1042' },
        { text: 'Documented urticarial rash after Amoxicillin-Clavulanate in 2024 — avoid beta-lactams.', citation: 'REC-1039' },
        { text: 'Recent fasting lipid panel shows borderline LDL (134 mg/dL); renal function normal (eGFR 92).', citation: 'REC-1045' },
      ],
    },
  },
  {
    id: 'PAT-102',
    fullName: 'Meera Joshi',
    initials: 'MJ',
    dob: '1990-09-21',
    age: 36,
    gender: 'Female',
    bloodGroup: 'O+',
    phone: '+91 94120 88211',
    allergies: [],
    activeReason: 'Quarterly Type 2 Diabetes review & HbA1c discussion',
    summary: {
      overview:
        '36F with Type 2 Diabetes Mellitus (diagnosed 2023) managed on Metformin 500 mg BD and lifestyle modification. Glycemic control has improved over the last 6 months.',
      highlights: [
        { text: 'HbA1c improved from 7.8% (May 2026) to 6.7% (Nov 2026) with good medication adherence.', citation: 'REC-2011' },
        { text: 'Self-uploaded ophthalmology screening (Aug 2026) confirms no diabetic retinopathy.', citation: 'REC-2008' },
      ],
    },
  },
  {
    id: 'PAT-103',
    fullName: 'Rohan Kulkarni',
    initials: 'RK',
    dob: '1972-01-08',
    age: 54,
    gender: 'Male',
    bloodGroup: 'A+',
    phone: '+91 97601 55390',
    allergies: ['Sulfonamides'],
    activeReason: 'Persistent fatigue & follow-up on elevated triglycerides',
    summary: {
      overview:
        '54M presenting with mild exertional fatigue and dyslipidemia. History of Sulfa drug hypersensitivity. Initiated on Atorvastatin 10 mg in Sept 2026.',
      highlights: [
        { text: 'Triglycerides 242 mg/dL and LDL 156 mg/dL on Sept 2026 lab panel; repeat panel due.', citation: 'REC-3014' },
        { text: 'Discharge summary from Max Dehradun (2025) notes mild dehydration episode; ECG normal.', citation: 'REC-3009' },
      ],
    },
  },
  {
    id: 'PAT-104',
    fullName: 'Sunita Negi',
    initials: 'SN',
    dob: '1964-11-30',
    age: 62,
    gender: 'Female',
    bloodGroup: 'AB+',
    phone: '+91 98972 19044',
    allergies: [],
    activeReason: 'Hypothyroidism dose titration & morning joint stiffness',
    summary: {
      overview:
        '62F with primary hypothyroidism on Levothyroxine 50 mcg OD and mild age-related knee osteoarthritis. TSH slightly elevated on latest self-uploaded lab.',
      highlights: [
        { text: 'TSH 6.4 mIU/L (Nov 2026) — may require titration to 62.5 mcg or adherence check.', citation: 'REC-4021' },
        { text: 'Vitamin D3 deficient (18 ng/mL); completed 8-week Cholecalciferol course in Oct 2026.', citation: 'REC-4018' },
      ],
    },
  },
];

const INITIAL_APPOINTMENTS = [
  {
    id: 'APT-8801',
    patientId: 'PAT-101',
    date: '2026-12-02',
    time: '09:30 AM',
    endTime: '10:00 AM',
    status: 'completed',
    type: 'consultation',
    reason: 'Elevated BP readings (148/94) & mild evening headache',
  },
  {
    id: 'APT-8802',
    patientId: 'PAT-102',
    date: '2026-12-02',
    time: '10:30 AM',
    endTime: '11:00 AM',
    status: 'confirmed',
    type: 'follow_up',
    reason: 'Quarterly Type 2 Diabetes review & HbA1c discussion',
  },
  {
    id: 'APT-8803',
    patientId: 'PAT-103',
    date: '2026-12-02',
    time: '11:30 AM',
    endTime: '12:00 PM',
    status: 'confirmed',
    type: 'consultation',
    reason: 'Persistent fatigue & follow-up on elevated triglycerides',
  },
  {
    id: 'APT-8804',
    patientId: 'PAT-104',
    date: '2026-12-02',
    time: '04:30 PM',
    endTime: '05:00 PM',
    status: 'confirmed',
    type: 'follow_up',
    reason: 'Hypothyroidism dose titration & morning joint stiffness',
  },
  {
    id: 'APT-8805',
    patientId: 'PAT-101',
    date: '2026-12-04',
    time: '10:00 AM',
    endTime: '10:30 AM',
    status: 'confirmed',
    type: 'follow_up',
    reason: 'BP log re-check after dosage adjustment',
  },
  {
    id: 'APT-8790',
    patientId: 'PAT-102',
    date: '2026-11-28',
    time: '05:00 PM',
    endTime: '05:30 PM',
    status: 'cancelled',
    type: 'consultation',
    reason: 'Rescheduled due to lab delay',
  },
];

const INITIAL_SLOTS = [
  { id: 'SLT-01', date: '2026-12-02', startTime: '09:30 AM', endTime: '10:00 AM', status: 'booked', patientName: 'Aarav Sharma', patientInitials: 'AS' },
  { id: 'SLT-02', date: '2026-12-02', startTime: '10:00 AM', endTime: '10:30 AM', status: 'available' },
  { id: 'SLT-03', date: '2026-12-02', startTime: '10:30 AM', endTime: '11:00 AM', status: 'booked', patientName: 'Meera Joshi', patientInitials: 'MJ' },
  { id: 'SLT-04', date: '2026-12-02', startTime: '11:00 AM', endTime: '11:30 AM', status: 'cancelled' },
  { id: 'SLT-05', date: '2026-12-02', startTime: '11:30 AM', endTime: '12:00 PM', status: 'booked', patientName: 'Rohan Kulkarni', patientInitials: 'RK' },
  { id: 'SLT-06', date: '2026-12-02', startTime: '04:00 PM', endTime: '04:30 PM', status: 'available' },
  { id: 'SLT-07', date: '2026-12-02', startTime: '04:30 PM', endTime: '05:00 PM', status: 'booked', patientName: 'Sunita Negi', patientInitials: 'SN' },
  { id: 'SLT-08', date: '2026-12-02', startTime: '05:00 PM', endTime: '05:30 PM', status: 'available' },
  { id: 'SLT-09', date: '2026-12-03', startTime: '09:30 AM', endTime: '10:00 AM', status: 'available' },
  { id: 'SLT-10', date: '2026-12-03', startTime: '10:00 AM', endTime: '10:30 AM', status: 'available' },
  { id: 'SLT-11', date: '2026-12-03', startTime: '10:30 AM', endTime: '11:00 AM', status: 'available' },
  { id: 'SLT-12', date: '2026-12-04', startTime: '10:00 AM', endTime: '10:30 AM', status: 'booked', patientName: 'Aarav Sharma', patientInitials: 'AS' },
];

const INITIAL_RECORDS = [
  // Aarav Sharma (PAT-101)
  {
    id: 'REC-1045',
    patientId: 'PAT-101',
    visitDate: '2026-11-18',
    title: 'Comprehensive Metabolic & Lipid Panel',
    recordType: 'Lab Report',
    conditionTag: 'Lipid Profile',
    source: 'self_uploaded',
    externalDoctor: 'Dr. R. K. Bansal',
    externalHospital: 'Lal PathLabs, Rajpur Road',
    extractedText:
      'Total Cholesterol: 208 mg/dL | LDL: 134 mg/dL (Borderline High) | HDL: 46 mg/dL | Triglycerides: 142 mg/dL | Serum Creatinine: 0.92 mg/dL | eGFR: 92 mL/min. Fasting glucose: 96 mg/dL.',
    notes: [],
  },
  {
    id: 'REC-1042',
    patientId: 'PAT-101',
    visitDate: '2026-08-12',
    title: 'Hypertension Follow-up Prescription',
    recordType: 'Prescription',
    conditionTag: 'Hypertension',
    source: 'mediconnect',
    externalDoctor: 'Dr. Ananya Verma',
    externalHospital: 'CarePlus Polyclinic, Dehradun',
    extractedText:
      'BP recorded 134/86 mmHg. Continue Telmisartan 40 mg once daily in the morning. Low-sodium diet (<5g/day) and 30-min brisk walk advised. Review in 3 months with renal & lipid panel.',
    notes: [
      { id: 'N-1', author: 'Dr. Ananya Verma', time: '2026-08-12 10:15 AM', text: 'Patient tolerating Telmisartan well; no orthostatic dizziness.' },
    ],
  },
  {
    id: 'REC-1039',
    patientId: 'PAT-101',
    visitDate: '2024-05-04',
    title: 'Emergency OPD Note — Drug Allergy',
    recordType: 'Discharge Summary',
    conditionTag: 'Allergy',
    source: 'self_uploaded',
    externalDoctor: 'Dr. S. Rawat',
    externalHospital: 'Synergy Hospital, Dehradun',
    extractedText:
      'Presented with acute generalized urticarial rash 4 hours after taking Amoxicillin-Clavulanate 625 mg for sinusitis. Treated with IV Chlorpheniramine and Hydrocortisone. Documented Penicillin / Beta-lactam allergy.',
    notes: [],
  },
  // Meera Joshi (PAT-102)
  {
    id: 'REC-2011',
    patientId: 'PAT-102',
    visitDate: '2026-11-24',
    title: 'HbA1c & Fasting Blood Sugar Report',
    recordType: 'Lab Report',
    conditionTag: 'Type 2 Diabetes',
    source: 'self_uploaded',
    externalDoctor: 'Self-ordered',
    externalHospital: 'SRL Diagnostics, Dehradun',
    extractedText:
      'HbA1c (HPLC): 6.7% (Good control; down from 7.8% in May 2026). Fasting Plasma Glucose: 112 mg/dL. Post-prandial (2 hr): 144 mg/dL.',
    notes: [],
  },
  {
    id: 'REC-2008',
    patientId: 'PAT-102',
    visitDate: '2026-08-19',
    title: 'Annual Diabetic Retinopathy Screening',
    recordType: 'Scan',
    conditionTag: 'Type 2 Diabetes',
    source: 'mediconnect',
    externalDoctor: 'Dr. Priya Nair (Ophthalmology)',
    externalHospital: 'CarePlus Polyclinic, Dehradun',
    extractedText:
      'Dilated fundus examination bilateral: Media clear, optic disc healthy, macula normal. No microaneurysms or exudates. Repeat screening in 12 months.',
    notes: [],
  },
  // Rohan Kulkarni (PAT-103)
  {
    id: 'REC-3014',
    patientId: 'PAT-103',
    visitDate: '2026-09-10',
    title: 'Lipid Profile & Liver Function Panel',
    recordType: 'Lab Report',
    conditionTag: 'Lipid Profile',
    source: 'mediconnect',
    externalDoctor: 'Dr. Ananya Verma',
    externalHospital: 'CarePlus Polyclinic, Dehradun',
    extractedText:
      'Total Cholesterol: 248 mg/dL | LDL: 156 mg/dL | Triglycerides: 242 mg/dL | SGOT: 28 U/L | SGPT: 31 U/L. Started Atorvastatin 10 mg HS.',
    notes: [],
  },
  {
    id: 'REC-3009',
    patientId: 'PAT-103',
    visitDate: '2025-07-02',
    title: 'Short-Stay Discharge Summary',
    recordType: 'Discharge Summary',
    conditionTag: 'Allergy',
    source: 'self_uploaded',
    externalDoctor: 'Dr. Vivek Joshi',
    externalHospital: 'Max Super Speciality, Dehradun',
    extractedText:
      'Admitted for acute gastroenteritis and mild dehydration. Managed with IV fluids. Noted prior history of Sulfonamide rash. Baseline 12-lead ECG normal sinus rhythm.',
    notes: [],
  },
  // Sunita Negi (PAT-104)
  {
    id: 'REC-4021',
    patientId: 'PAT-104',
    visitDate: '2026-11-26',
    title: 'Thyroid Function Test (TFT)',
    recordType: 'Lab Report',
    conditionTag: 'Thyroid',
    source: 'self_uploaded',
    externalDoctor: 'Self-ordered',
    externalHospital: 'Dr. Lal PathLabs, Dehradun',
    extractedText:
      'TSH (Ultrasensitive): 6.42 mIU/L (Reference: 0.45–4.50) | Free T4: 1.05 ng/dL | Free T3: 2.8 pg/mL. Currently on Levothyroxine 50 mcg.',
    notes: [],
  },
  {
    id: 'REC-4018',
    patientId: 'PAT-104',
    visitDate: '2026-08-28',
    title: 'Vitamin D & Bone Profile',
    recordType: 'Lab Report',
    conditionTag: 'Thyroid',
    source: 'mediconnect',
    externalDoctor: 'Dr. Ananya Verma',
    externalHospital: 'CarePlus Polyclinic, Dehradun',
    extractedText:
      '25-OH Vitamin D: 18.2 ng/mL (Deficient). Serum Calcium: 9.1 mg/dL. Prescribed Cholecalciferol 60,000 IU weekly for 8 weeks.',
    notes: [],
  },
];

const INITIAL_PRESCRIPTIONS = [
  {
    id: 'RX-5021',
    appointmentId: 'APT-8801',
    patientId: 'PAT-101',
    date: '2026-12-02',
    followUpDate: '2026-12-16',
    notes: 'Monitor morning and evening BP for 14 days. Avoid NSAIDs and penicillin-class antibiotics.',
    items: [
      {
        medicineName: 'Telmisartan + Amlodipine',
        dosage: '40 mg / 5 mg',
        timing: ['morning'],
        foodInstruction: 'After food',
        durationDays: 30,
      },
      {
        medicineName: 'Paracetamol (SOS for headache)',
        dosage: '500 mg',
        timing: ['afternoon', 'night'],
        foodInstruction: 'After food',
        durationDays: 5,
      },
    ],
  },
  {
    id: 'RX-5018',
    appointmentId: 'APT-8802',
    patientId: 'PAT-102',
    date: '2026-10-15',
    followUpDate: '2026-12-02',
    notes: 'Good glycemic response. Continue low-GI diet and 40 min daily walking. Repeat HbA1c before next visit.',
    items: [
      {
        medicineName: 'Metformin SR',
        dosage: '500 mg',
        timing: ['morning', 'night'],
        foodInstruction: 'After food',
        durationDays: 60,
      },
    ],
  },
];

const INITIAL_ACCESS_LOGS = [
  {
    id: 'LOG-901',
    timestamp: '2026-12-02 09:34 AM',
    patientName: 'Aarav Sharma',
    recordIds: ['REC-1045', 'REC-1042', 'REC-1039'],
    reason: 'Vault Review',
  },
  {
    id: 'LOG-902',
    timestamp: '2026-12-02 09:38 AM',
    patientName: 'Aarav Sharma',
    recordIds: ['REC-1039', 'REC-1042'],
    reason: 'AI Query',
  },
];

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================
function getCurrentTimeLabel() {
  const now = new Date();
  return now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
}

function generateMockAIResponse(question, patient, patientRecords) {
  const q = question.toLowerCase();
  const matched = patientRecords.filter((r) => {
    const hay = `${r.title} ${r.conditionTag} ${r.extractedText} ${r.recordType}`.toLowerCase();
    return q
      .split(/\s+/)
      .filter((w) => w.length > 3)
      .some((word) => hay.includes(word));
  });

  const usedRecords = matched.length > 0 ? matched : patientRecords.slice(0, 2);

  if (q.includes('allerg') || q.includes('drug') || q.includes('penicillin') || q.includes('sulfa')) {
    if (patient.allergies.length > 0) {
      const allergyRec = patientRecords.find((r) => r.conditionTag.toLowerCase() === 'allergy') || usedRecords[0];
      return {
        answer: `Yes. ${patient.fullName} has documented hypersensitivity to ${patient.allergies.join(' and ')}. ${
          allergyRec ? `Clinical records note: "${allergyRec.extractedText.slice(0, 155)}..."` : ''
        }`,
        citations: allergyRec ? [allergyRec.id] : usedRecords.map((r) => r.id),
      };
    }
    return {
      answer: `No drug allergies are documented across ${patient.fullName}'s uploaded or MediConnect records.`,
      citations: usedRecords.map((r) => r.id),
    };
  }

  if (q.includes('bp') || q.includes('hypertension') || q.includes('pressure')) {
    const rec = patientRecords.find((r) => r.conditionTag === 'Hypertension') || usedRecords[0];
    return {
      answer: rec
        ? `${patient.fullName}'s latest hypertension record (${rec.visitDate}) shows: ${rec.extractedText}`
        : `No dedicated hypertension records found in ${patient.fullName}'s vault.`,
      citations: rec ? [rec.id] : [],
    };
  }

  if (q.includes('hba1c') || q.includes('diabetes') || q.includes('sugar') || q.includes('thyroid') || q.includes('tsh') || q.includes('lipid')) {
    const primaryRec = usedRecords[0];
    return {
      answer: primaryRec
        ? `Based on ${primaryRec.title} (${primaryRec.visitDate}, ${primaryRec.source === 'mediconnect' ? 'MediConnect verified' : 'Self-uploaded'}): ${primaryRec.extractedText}`
        : `No matching lab reports were found for that query in ${patient.fullName}'s vault.`,
      citations: usedRecords.map((r) => r.id),
    };
  }

  return {
    answer: `Based on ${usedRecords.length} relevant record(s) in ${patient.fullName}'s vault: ${usedRecords
      .map((r) => `${r.title} (${r.visitDate}) notes ${r.extractedText.slice(0, 110)}...`)
      .join(' ')}`,
    citations: usedRecords.map((r) => r.id),
  };
}

// ============================================================================
// MAIN APPLICATION COMPONENT
// ============================================================================
export default function App() {
  // Navigation & Responsive Drawer
  const [activeTab, setActiveTab] = useState('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Core Interactive State
  const [appointments, setAppointments] = useState(INITIAL_APPOINTMENTS);
  const [slots, setSlots] = useState(INITIAL_SLOTS);
  const [records, setRecords] = useState(INITIAL_RECORDS);
  const [prescriptions, setPrescriptions] = useState(INITIAL_PRESCRIPTIONS);
  const [accessLogs, setAccessLogs] = useState(INITIAL_ACCESS_LOGS);

  // Cross-view selection state
  const [selectedTimelineAptId, setSelectedTimelineAptId] = useState('APT-8802');
  const [selectedPatientId, setSelectedPatientId] = useState('PAT-101');
  const [highlightedRecordId, setHighlightedRecordId] = useState(null);

  // Appointments view filters
  const [aptFilter, setAptFilter] = useState('today');
  const [aptSearch, setAptSearch] = useState('');

  // Slots view state
  const [selectedSlotDate, setSelectedSlotDate] = useState(TODAY_STR);
  const [newSlotStart, setNewSlotStart] = useState('05:30 PM');
  const [newSlotEnd, setNewSlotEnd] = useState('06:00 PM');
  const [slotNotice, setSlotNotice] = useState('');

  // Vault & AI view state
  const [showAISummary, setShowAISummary] = useState(false);
  const [aiQuestion, setAiQuestion] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState(null);
  const [aiQueryCount, setAiQueryCount] = useState(6);
  const [conditionFilter, setConditionFilter] = useState('All');
  const [sourceFilter, setSourceFilter] = useState('All');
  const [expandedOcrIds, setExpandedOcrIds] = useState({ 'REC-1045': true });
  const [noteDrafts, setNoteDrafts] = useState({});
  const recordRefs = useRef({});

  // Prescriptions view state
  const [rxSubTab, setRxSubTab] = useState('issue');
  const [rxPatientId, setRxPatientId] = useState('PAT-102');
  const [rxNotes, setRxNotes] = useState('');
  const [rxFollowUp, setRxFollowUp] = useState('2026-12-16');
  const [rxItems, setRxItems] = useState([
    { medicineName: '', dosage: '500 mg', timing: ['morning'], foodInstruction: 'After food', durationDays: 14 },
  ]);
  const [rxBanner, setRxBanner] = useState('');
  const [expandedRxId, setExpandedRxId] = useState('RX-5021');

  // Profile view state
  const [showDoctorId, setShowDoctorId] = useState(false);
  const [copiedId, setCopiedId] = useState(false);

  // Derived Helpers
  const patientMap = useMemo(() => {
    const map = {};
    INITIAL_PATIENTS.forEach((p) => {
      map[p.id] = p;
    });
    return map;
  }, []);

  const selectedPatient = patientMap[selectedPatientId] || INITIAL_PATIENTS[0];
  const todayAppointments = useMemo(
    () => appointments.filter((a) => a.date === TODAY_STR),
    [appointments]
  );
  const openSlotsTodayCount = useMemo(
    () => slots.filter((s) => s.date === TODAY_STR && s.status === 'available').length,
    [slots]
  );

  // Clear temporary banners automatically
  useEffect(() => {
    if (!slotNotice) return;
    const t = setTimeout(() => setSlotNotice(''), 3500);
    return () => clearTimeout(t);
  }, [slotNotice]);

  useEffect(() => {
    if (!rxBanner) return;
    const t = setTimeout(() => setRxBanner(''), 4500);
    return () => clearTimeout(t);
  }, [rxBanner]);

  // ============================================================================
  // HANDLERS
  // ============================================================================
  const logAccess = (patientName, recordIds, reason) => {
    if (!recordIds || recordIds.length === 0) return;
    setAccessLogs((prev) => [
      {
        id: `LOG-${Math.floor(1000 + Math.random() * 9000)}`,
        timestamp: `${TODAY_STR} ${getCurrentTimeLabel()}`,
        patientName,
        recordIds,
        reason,
      },
      ...prev,
    ]);
  };

  const openVaultForPatient = (patientId) => {
    setSelectedPatientId(patientId);
    setAiResult(null);
    setShowAISummary(false);
    setConditionFilter('All');
    setSourceFilter('All');
    setActiveTab('vault');
    const p = patientMap[patientId];
    const pRecs = records.filter((r) => r.patientId === patientId).map((r) => r.id);
    if (p && pRecs.length > 0) {
      logAccess(p.fullName, pRecs, 'Vault Review');
    }
  };

  const openPrescribeForPatient = (patientId) => {
    setRxPatientId(patientId);
    setRxSubTab('issue');
    setActiveTab('prescriptions');
  };

  const markAppointmentCompleted = (aptId) => {
    setAppointments((prev) =>
      prev.map((a) => (a.id === aptId ? { ...a, status: 'completed' } : a))
    );
  };

  const handleAddSlot = (e) => {
    e.preventDefault();
    if (!newSlotStart.trim() || !newSlotEnd.trim()) return;
    const newSlot = {
      id: `SLT-${Date.now().toString().slice(-4)}`,
      date: selectedSlotDate,
      startTime: newSlotStart.trim(),
      endTime: newSlotEnd.trim(),
      status: 'available',
    };
    setSlots((prev) => [...prev, newSlot]);
    setSlotNotice(`Published slot ${newSlot.startTime} – ${newSlot.endTime} for ${selectedSlotDate}.`);
  };

  const handleGenerateBatchSlots = () => {
    const batch = [
      { startTime: '06:00 PM', endTime: '06:30 PM' },
      { startTime: '06:30 PM', endTime: '07:00 PM' },
      { startTime: '07:00 PM', endTime: '07:30 PM' },
    ];
    const existingStarts = new Set(
      slots.filter((s) => s.date === selectedSlotDate).map((s) => s.startTime)
    );
    const toAdd = batch
      .filter((b) => !existingStarts.has(b.startTime))
      .map((b, idx) => ({
        id: `SLT-B${Date.now().toString().slice(-3)}${idx}`,
        date: selectedSlotDate,
        startTime: b.startTime,
        endTime: b.endTime,
        status: 'available',
      }));
    if (toAdd.length === 0) {
      setSlotNotice('Evening 30-min batch slots already exist for this date.');
      return;
    }
    setSlots((prev) => [...prev, ...toAdd]);
    setSlotNotice(`Generated ${toAdd.length} evening 30-min slots for ${selectedSlotDate}.`);
  };

  const toggleSlotStatus = (slotId, targetStatus) => {
    setSlots((prev) =>
      prev.map((s) => (s.id === slotId ? { ...s, status: targetStatus } : s))
    );
  };

  const handleRunAIQuery = (questionText = aiQuestion) => {
    const query = (questionText ?? aiQuestion).trim();
    if (!query) return;
    setAiQuestion(query);
    setAiLoading(true);
    setAiResult(null);

    const pRecords = records.filter((r) => r.patientId === selectedPatient.id);
    setTimeout(() => {
      const response = generateMockAIResponse(query, selectedPatient, pRecords);
      setAiResult({
        question: query,
        ...response,
        timestamp: getCurrentTimeLabel(),
      });
      setAiQueryCount((c) => c + 1);
      logAccess(selectedPatient.fullName, response.citations, 'AI Query');
      setAiLoading(false);
    }, 850);
  };

  const scrollToCitation = (recId) => {
    setConditionFilter('All');
    setSourceFilter('All');
    setExpandedOcrIds((prev) => ({ ...prev, [recId]: true }));
    setHighlightedRecordId(recId);
    setTimeout(() => {
      const el = recordRefs.current[recId];
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 80);
    setTimeout(() => setHighlightedRecordId(null), 2600);
  };

  const handleAddRecordNote = (recId) => {
    const text = (noteDrafts[recId] || '').trim();
    if (!text) return;
    setRecords((prev) =>
      prev.map((r) =>
        r.id === recId
          ? {
              ...r,
              notes: [
                ...r.notes,
                {
                  id: `N-${Date.now()}`,
                  author: DOCTOR_PROFILE.name,
                  time: `${TODAY_STR} ${getCurrentTimeLabel()}`,
                  text,
                },
              ],
            }
          : r
      )
    );
    setNoteDrafts((prev) => ({ ...prev, [recId]: '' }));
  };

  const handleUpdateRxItem = (idx, field, value) => {
    setRxItems((prev) => prev.map((item, i) => (i === idx ? { ...item, [field]: value } : item)));
  };

  const handleToggleRxTiming = (idx, slotKey) => {
    setRxItems((prev) =>
      prev.map((item, i) => {
        if (i !== idx) return item;
        const exists = item.timing.includes(slotKey);
        const nextTiming = exists
          ? item.timing.filter((t) => t !== slotKey)
          : [...item.timing, slotKey];
        return { ...item, timing: nextTiming.length > 0 ? nextTiming : [slotKey] };
      })
    );
  };

  const handleSubmitPrescription = (e) => {
    e.preventDefault();
    const validItems = rxItems.filter((item) => item.medicineName.trim().length > 0);
    if (validItems.length === 0) return;

    const newRx = {
      id: `RX-${Math.floor(5030 + Math.random() * 900)}`,
      appointmentId:
        appointments.find((a) => a.patientId === rxPatientId && a.status !== 'cancelled')?.id ||
        'APT-ACTIVE',
      patientId: rxPatientId,
      date: TODAY_STR,
      followUpDate: rxFollowUp,
      notes: rxNotes.trim() || 'Follow prescribed dosage schedule and hydration.',
      items: validItems,
    };

    setPrescriptions((prev) => [newRx, ...prev]);
    setRxItems([
      { medicineName: '', dosage: '500 mg', timing: ['morning'], foodInstruction: 'After food', durationDays: 14 },
    ]);
    setRxNotes('');
    setExpandedRxId(newRx.id);
    setRxBanner('Prescription saved · Patient medicine & follow-up reminders queued');
    setRxSubTab('history');
  };

  const handleCopyDoctorId = async () => {
    if (!navigator.clipboard) {
      console.error('Clipboard access is unavailable in this browser context.');
      return;
    }
    try {
      await navigator.clipboard.writeText(DOCTOR_PROFILE.uniqueDoctorId);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 2000);
    } catch (error) {
      console.error('Unable to copy the doctor ID to the clipboard:', error);
    }
  };

  // ============================================================================
  // NAVIGATION ITEMS
  // ============================================================================
  const NAV_ITEMS = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'appointments', label: 'Appointments', icon: Calendar },
    { id: 'slots', label: 'Slots', icon: Clock },
    { id: 'vault', label: 'Patient Vault & AI', icon: FolderHeart },
    { id: 'prescriptions', label: 'Prescriptions', icon: FileText },
    { id: 'profile', label: 'Profile', icon: UserCheck },
  ];

  // ============================================================================
  // RENDER HELPERS
  // ============================================================================
  const renderStatusPill = (status) => {
    if (status === 'confirmed') {
      return (
        <span
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium"
          style={{ backgroundColor: COLORS.primaryLight, color: COLORS.primary }}
        >
          <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: COLORS.primary }} />
          Confirmed
        </span>
      );
    }
    if (status === 'completed') {
      return (
        <span
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium"
          style={{ backgroundColor: COLORS.sageLight, color: COLORS.sage }}
        >
          <Check className="w-3 h-3" />
          Completed
        </span>
      );
    }
    return (
      <span
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium"
        style={{ backgroundColor: COLORS.amberLight, color: COLORS.amber }}
      >
        Cancelled
      </span>
    );
  };

  // ============================================================================
  // VIEW 1: OVERVIEW
  // ============================================================================
  const renderOverview = () => {
    const timelineNodes = [
      ...todayAppointments.map((a) => ({
        id: a.id,
        time: a.time,
        label: patientMap[a.patientId]?.fullName || 'Patient',
        sub: a.type === 'follow_up' ? 'Follow-up' : 'Consultation',
        dotColor: a.type === 'follow_up' ? COLORS.sage : COLORS.primary,
        status: a.status,
        apt: a,
      })),
    ];

    const selectedTimelineApt =
      todayAppointments.find((a) => a.id === selectedTimelineAptId) || todayAppointments[0];

    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5 mb-1.5">
              <span
                className="font-mono text-xs px-2.5 py-1 rounded-full border"
                style={{
                  backgroundColor: COLORS.surface,
                  borderColor: COLORS.border,
                  color: COLORS.muted,
                }}
              >
                WED · 02 DEC 2026
              </span>
              <span
                className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full"
                style={{ backgroundColor: COLORS.primaryLight, color: COLORS.primary }}
              >
                <Building2 className="w-3.5 h-3.5" />
                {DOCTOR_PROFILE.clinic}
              </span>
            </div>
            <h1 className="font-heading text-[26px] leading-tight font-semibold" style={{ color: COLORS.text }}>
              Good evening, {DOCTOR_PROFILE.shortName}
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setActiveTab('slots')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium border transition-transform hover:-translate-y-0.5"
              style={{
                backgroundColor: COLORS.surface,
                borderColor: COLORS.border,
                color: COLORS.text,
              }}
            >
              <Clock className="w-4 h-4" style={{ color: COLORS.primary }} />
              Publish Slots
            </button>
            <button
              onClick={() => {
                setRxSubTab('issue');
                setActiveTab('prescriptions');
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-white transition-transform hover:-translate-y-0.5"
              style={{ backgroundColor: COLORS.primary }}
            >
              <Plus className="w-4 h-4" />
              New Prescription
            </button>
          </div>
        </div>

        {/* 4 KPI Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              label: "TODAY'S APPOINTMENTS",
              value: todayAppointments.length,
              sub: `${todayAppointments.filter((a) => a.status === 'completed').length} completed`,
              icon: Calendar,
              accentBg: COLORS.primaryLight,
              accentColor: COLORS.primary,
            },
            {
              label: 'OPEN SLOTS TODAY',
              value: openSlotsTodayCount,
              sub: 'Bookable by patients',
              icon: Clock,
              accentBg: COLORS.sageLight,
              accentColor: COLORS.sage,
            },
            {
              label: 'PRESCRIPTIONS ISSUED',
              value: prescriptions.length,
              sub: 'Reminders auto-queued',
              icon: ClipboardList,
              accentBg: COLORS.primaryLight,
              accentColor: COLORS.primary,
            },
            {
              label: 'AI VAULT QUERIES',
              value: aiQueryCount,
              sub: 'Patient-scoped & cited',
              icon: Sparkles,
              accentBg: COLORS.amberLight,
              accentColor: COLORS.amber,
            },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="rounded-[16px] p-[20px] border transition-transform hover:-translate-y-0.5"
                style={{ backgroundColor: COLORS.surface, borderColor: COLORS.border }}
              >
                <div className="flex items-start justify-between mb-3">
                  <span className="text-[11px] font-semibold tracking-wider uppercase" style={{ color: COLORS.muted }}>
                    {stat.label}
                  </span>
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: stat.accentBg, color: stat.accentColor }}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                </div>
                <div className="font-mono text-2xl font-semibold" style={{ color: COLORS.text }}>
                  {stat.value}
                </div>
                <div className="text-xs mt-1" style={{ color: COLORS.muted }}>
                  {stat.sub}
                </div>
              </div>
            );
          })}
        </div>

        {/* Signature Horizontal "Today's Timeline" */}
        <div
          className="rounded-[16px] p-[20px] border"
          style={{ backgroundColor: COLORS.surface, borderColor: COLORS.border }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
            <h2 className="text-[13px] font-semibold uppercase tracking-wider" style={{ color: COLORS.muted }}>
              Today's Timeline
            </h2>
            <div className="flex items-center gap-4 text-xs" style={{ color: COLORS.muted }}>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS.primary }} />
                Consultation
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS.sage }} />
                Follow-up Review
              </span>
            </div>
          </div>

          <div className="overflow-x-auto pb-2">
            <div className="relative flex items-start justify-between min-w-[540px] px-4 pt-2">
              {/* Connecting Track */}
              <div
                className="absolute left-8 right-8 top-[15px] h-[2px]"
                style={{ backgroundColor: COLORS.border }}
              />
              {timelineNodes.map((node) => {
                const isSelected = selectedTimelineApt?.id === node.id;
                return (
                  <button
                    key={node.id}
                    onClick={() => setSelectedTimelineAptId(node.id)}
                    className="relative z-10 flex flex-col items-center text-center group focus:outline-none w-32"
                  >
                    <div
                      className="w-4 h-4 rounded-full border-2 transition-transform group-hover:scale-110"
                      style={{
                        backgroundColor: node.dotColor,
                        borderColor: isSelected ? COLORS.text : COLORS.surface,
                        boxShadow: isSelected ? `0 0 0 4px ${COLORS.primaryLight}` : 'none',
                      }}
                    />
                    <span
                      className="font-mono text-xs mt-2.5 font-medium"
                      style={{ color: isSelected ? COLORS.primary : COLORS.text }}
                    >
                      {node.time}
                    </span>
                    <span className="text-xs font-medium mt-0.5 truncate max-w-full" style={{ color: COLORS.text }}>
                      {node.label}
                    </span>
                    <span className="text-[11px]" style={{ color: COLORS.muted }}>
                      {node.sub}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {selectedTimelineApt && (
            <div
              className="mt-4 pt-4 border-t flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              style={{ borderColor: COLORS.border }}
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-medium" style={{ color: COLORS.primary }}>
                    {selectedTimelineApt.time} – {selectedTimelineApt.endTime}
                  </span>
                  <span className="text-sm font-semibold" style={{ color: COLORS.text }}>
                    {patientMap[selectedTimelineApt.patientId]?.fullName}
                  </span>
                  {renderStatusPill(selectedTimelineApt.status)}
                </div>
                <p className="text-xs mt-1" style={{ color: COLORS.muted }}>
                  {selectedTimelineApt.reason}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => openVaultForPatient(selectedTimelineApt.patientId)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium"
                  style={{ backgroundColor: COLORS.primaryLight, color: COLORS.primary }}
                >
                  <FolderHeart className="w-3.5 h-3.5" />
                  Open Vault & AI
                </button>
                <button
                  onClick={() => openPrescribeForPatient(selectedTimelineApt.patientId)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border"
                  style={{ borderColor: COLORS.border, color: COLORS.text }}
                >
                  <FileText className="w-3.5 h-3.5" />
                  Prescribe
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Today's Patient Queue */}
        <div
          className="rounded-[16px] p-[20px] border"
          style={{ backgroundColor: COLORS.surface, borderColor: COLORS.border }}
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[13px] font-semibold uppercase tracking-wider" style={{ color: COLORS.muted }}>
              Today's Patient Queue
            </h2>
            <button
              onClick={() => setActiveTab('appointments')}
              className="inline-flex items-center gap-1 text-xs font-medium"
              style={{ color: COLORS.primary }}
            >
              View all appointments
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y" style={{ borderColor: COLORS.border }}>
            {todayAppointments.map((apt) => {
              const patient = patientMap[apt.patientId];
              return (
                <div
                  key={apt.id}
                  className="py-3.5 first:pt-0 last:pb-0 flex flex-col lg:flex-row lg:items-center justify-between gap-3"
                >
                  <div className="flex items-start sm:items-center gap-3.5">
                    <div
                      className="font-mono text-xs font-medium px-2.5 py-1.5 rounded-lg shrink-0"
                      style={{ backgroundColor: COLORS.bg, color: COLORS.text }}
                    >
                      {apt.time}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold" style={{ color: COLORS.text }}>
                          {patient?.fullName}
                        </span>
                        <span className="font-mono text-xs" style={{ color: COLORS.muted }}>
                          {patient?.age}y · {patient?.gender} · {patient?.bloodGroup}
                        </span>
                        {renderStatusPill(apt.status)}
                      </div>
                      <p className="text-xs mt-0.5" style={{ color: COLORS.muted }}>
                        {apt.reason}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      onClick={() => openVaultForPatient(apt.patientId)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium transition-colors"
                      style={{ backgroundColor: COLORS.primaryLight, color: COLORS.primary }}
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      Open Vault & AI
                    </button>
                    <button
                      onClick={() => openPrescribeForPatient(apt.patientId)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border transition-colors"
                      style={{ borderColor: COLORS.border, color: COLORS.text }}
                    >
                      <FileText className="w-3.5 h-3.5" />
                      Prescribe
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  // ============================================================================
  // VIEW 2: APPOINTMENTS
  // ============================================================================
  const renderAppointments = () => {
    const filtered = appointments.filter((a) => {
      const patient = patientMap[a.patientId];
      const matchesSearch =
        !aptSearch.trim() ||
        patient?.fullName.toLowerCase().includes(aptSearch.toLowerCase()) ||
        a.reason.toLowerCase().includes(aptSearch.toLowerCase());

      if (!matchesSearch) return false;
      if (aptFilter === 'today') return a.date === TODAY_STR;
      if (aptFilter === 'upcoming') return a.status === 'confirmed';
      if (aptFilter === 'completed') return a.status === 'completed';
      if (aptFilter === 'cancelled') return a.status === 'cancelled';
      return true;
    });

    return (
      <div className="space-y-6">
        <div>
          <h1 className="font-heading text-[26px] font-semibold" style={{ color: COLORS.text }}>
            Appointments
          </h1>
          <p className="text-sm mt-1" style={{ color: COLORS.muted }}>
            Manage your clinic schedule, mark consultations complete, or jump straight into a patient's record vault.
          </p>
        </div>

        {/* Filter Bar */}
        <div
          className="rounded-[16px] p-[20px] border flex flex-col md:flex-row md:items-center justify-between gap-4"
          style={{ backgroundColor: COLORS.surface, borderColor: COLORS.border }}
        >
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'today', label: 'Today' },
              { id: 'upcoming', label: 'Upcoming' },
              { id: 'completed', label: 'Completed' },
              { id: 'cancelled', label: 'Cancelled' },
            ].map((tab) => {
              const active = aptFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setAptFilter(tab.id)}
                  className="px-3.5 py-2 rounded-xl text-xs font-medium transition-colors"
                  style={{
                    backgroundColor: active ? COLORS.primaryLight : COLORS.bg,
                    color: active ? COLORS.primary : COLORS.muted,
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-72">
            <Search
              className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2"
              style={{ color: COLORS.muted }}
            />
            <input
              type="text"
              value={aptSearch}
              onChange={(e) => setAptSearch(e.target.value)}
              placeholder="Search patient or reason..."
              className="w-full pl-9 pr-3 py-2 rounded-xl text-sm border focus:outline-none"
              style={{
                backgroundColor: COLORS.bg,
                borderColor: COLORS.border,
                color: COLORS.text,
              }}
            />
          </div>
        </div>

        {/* Appointments List */}
        <div className="space-y-3">
          {filtered.length === 0 ? (
            <div
              className="rounded-[16px] p-10 border text-center"
              style={{ backgroundColor: COLORS.surface, borderColor: COLORS.border }}
            >
              <p className="text-sm font-medium" style={{ color: COLORS.text }}>
                No appointments match this filter.
              </p>
              <p className="text-xs mt-1" style={{ color: COLORS.muted }}>
                Try switching tabs or clearing your search query.
              </p>
            </div>
          ) : (
            filtered.map((apt) => {
              const patient = patientMap[apt.patientId];
              return (
                <div
                  key={apt.id}
                  className="rounded-[16px] p-[20px] border flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  style={{ backgroundColor: COLORS.surface, borderColor: COLORS.border }}
                >
                  <div className="flex items-start gap-4">
                    <div
                      className="w-11 h-11 rounded-xl flex items-center justify-center font-mono text-sm font-semibold shrink-0"
                      style={{ backgroundColor: COLORS.primaryLight, color: COLORS.primary }}
                    >
                      {patient?.initials}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-base font-semibold" style={{ color: COLORS.text }}>
                          {patient?.fullName}
                        </span>
                        <span className="font-mono text-xs" style={{ color: COLORS.muted }}>
                          {apt.id}
                        </span>
                        {renderStatusPill(apt.status)}
                      </div>
                      <div className="font-mono text-xs mt-1" style={{ color: COLORS.primary }}>
                        {apt.date} · {apt.time} – {apt.endTime}
                      </div>
                      <p className="text-sm mt-1" style={{ color: COLORS.muted }}>
                        {apt.reason}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {apt.status === 'confirmed' && (
                      <button
                        onClick={() => markAppointmentCompleted(apt.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium"
                        style={{ backgroundColor: COLORS.sageLight, color: COLORS.sage }}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Mark Completed
                      </button>
                    )}
                    {apt.status !== 'cancelled' && (
                      <>
                        <button
                          onClick={() => openVaultForPatient(apt.patientId)}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium"
                          style={{ backgroundColor: COLORS.primaryLight, color: COLORS.primary }}
                        >
                          <FolderHeart className="w-3.5 h-3.5" />
                          Vault & AI
                        </button>
                        <button
                          onClick={() => openPrescribeForPatient(apt.patientId)}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border"
                          style={{ borderColor: COLORS.border, color: COLORS.text }}
                        >
                          <FileText className="w-3.5 h-3.5" />
                          Prescribe
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    );
  };

  // ============================================================================
  // VIEW 3: SLOTS
  // ============================================================================
  const renderSlots = () => {
    const dateSlots = slots.filter((s) => s.date === selectedSlotDate);

    return (
      <div className="space-y-6">
        <div>
          <h1 className="font-heading text-[26px] font-semibold" style={{ color: COLORS.text }}>
            Slot Management
          </h1>
          <p className="text-sm mt-1" style={{ color: COLORS.muted }}>
            Patients can only book from your published available slots. Booked slots remain visible and locked.
          </p>
        </div>

        {/* Date Selector */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {DATES_LIST.map((d) => {
            const active = selectedSlotDate === d.date;
            return (
              <button
                key={d.date}
                onClick={() => setSelectedSlotDate(d.date)}
                className="px-4 py-2.5 rounded-xl border text-left shrink-0 transition-colors"
                style={{
                  backgroundColor: active ? COLORS.primary : COLORS.surface,
                  borderColor: active ? COLORS.primary : COLORS.border,
                  color: active ? '#FFFFFF' : COLORS.text,
                }}
              >
                <div className="text-xs opacity-80">{d.label}</div>
                <div className="font-mono text-sm font-semibold">{d.short}</div>
              </button>
            );
          })}
        </div>

        {/* Publish Slot Form */}
        <div
          className="rounded-[16px] p-[20px] border"
          style={{ backgroundColor: COLORS.surface, borderColor: COLORS.border }}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
            <h2 className="text-[13px] font-semibold uppercase tracking-wider" style={{ color: COLORS.muted }}>
              Publish New Slot · <span className="font-mono">{selectedSlotDate}</span>
            </h2>
            <button
              type="button"
              onClick={handleGenerateBatchSlots}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium"
              style={{ backgroundColor: COLORS.sageLight, color: COLORS.sage }}
            >
              <Sparkles className="w-3.5 h-3.5" />
              Generate 30-min Evening Batch
            </button>
          </div>

          <form onSubmit={handleAddSlot} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1" style={{ color: COLORS.muted }}>
                Start Time
              </label>
              <input
                type="text"
                value={newSlotStart}
                onChange={(e) => setNewSlotStart(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border font-mono text-sm focus:outline-none"
                style={{ backgroundColor: COLORS.bg, borderColor: COLORS.border, color: COLORS.text }}
                placeholder="05:30 PM"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1" style={{ color: COLORS.muted }}>
                End Time
              </label>
              <input
                type="text"
                value={newSlotEnd}
                onChange={(e) => setNewSlotEnd(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border font-mono text-sm focus:outline-none"
                style={{ backgroundColor: COLORS.bg, borderColor: COLORS.border, color: COLORS.text }}
                placeholder="06:00 PM"
              />
            </div>
            <div className="flex items-end">
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-white"
                style={{ backgroundColor: COLORS.primary }}
              >
                <Plus className="w-4 h-4" />
                Publish Slot
              </button>
            </div>
          </form>

          {slotNotice && (
            <div
              className="mt-3 px-3.5 py-2 rounded-xl text-xs font-medium flex items-center gap-2"
              style={{ backgroundColor: COLORS.primaryLight, color: COLORS.primary }}
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              {slotNotice}
            </div>
          )}
        </div>

        {/* Slots Grid */}
        <div
          className="rounded-[16px] p-[20px] border"
          style={{ backgroundColor: COLORS.surface, borderColor: COLORS.border }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h2 className="text-[13px] font-semibold uppercase tracking-wider" style={{ color: COLORS.muted }}>
              Slots for {selectedSlotDate} ({dateSlots.length})
            </h2>
            <div className="flex items-center gap-4 text-xs" style={{ color: COLORS.muted }}>
              <span>Available: {dateSlots.filter((s) => s.status === 'available').length}</span>
              <span>Booked: {dateSlots.filter((s) => s.status === 'booked').length}</span>
            </div>
          </div>

          {dateSlots.length === 0 ? (
            <p className="text-sm py-6 text-center" style={{ color: COLORS.muted }}>
              No slots published for this date yet. Use the form above or generate a 30-min batch.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {dateSlots.map((slot) => {
                const isBooked = slot.status === 'booked';
                const isCancelled = slot.status === 'cancelled';

                return (
                  <div
                    key={slot.id}
                    className="rounded-xl p-4 border flex flex-col justify-between gap-3"
                    style={{
                      backgroundColor: isBooked || isCancelled ? COLORS.bg : COLORS.surface,
                      borderColor: isBooked
                        ? COLORS.border
                        : isCancelled
                        ? COLORS.border
                        : COLORS.primary,
                      opacity: isCancelled ? 0.78 : 1,
                    }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div
                          className={`font-mono text-sm font-semibold ${isBooked ? 'line-through' : ''}`}
                          style={{ color: isBooked || isCancelled ? COLORS.muted : COLORS.text }}
                        >
                          {slot.startTime} – {slot.endTime}
                        </div>
                        {isBooked ? (
                          <div className="text-xs mt-1 font-medium" style={{ color: COLORS.muted }}>
                            Booked · {slot.patientName} ({slot.patientInitials})
                          </div>
                        ) : isCancelled ? (
                          <div className="text-xs mt-1" style={{ color: COLORS.amber }}>
                            Cancelled by doctor
                          </div>
                        ) : (
                          <div className="text-xs mt-1" style={{ color: COLORS.primary }}>
                            Available for booking
                          </div>
                        )}
                      </div>

                      <span
                        className="text-[11px] font-medium px-2 py-0.5 rounded-full"
                        style={{
                          backgroundColor: isBooked
                            ? COLORS.border
                            : isCancelled
                            ? COLORS.amberLight
                            : COLORS.primaryLight,
                          color: isBooked
                            ? COLORS.muted
                            : isCancelled
                            ? COLORS.amber
                            : COLORS.primary,
                        }}
                      >
                        {isBooked ? 'Locked' : isCancelled ? 'Closed' : 'Open'}
                      </span>
                    </div>

                    <div className="pt-2 border-t flex justify-end" style={{ borderColor: COLORS.border }}>
                      {isBooked ? (
                        <span className="text-[11px] font-mono" style={{ color: COLORS.muted }}>
                          Disabled · Active Booking
                        </span>
                      ) : isCancelled ? (
                        <button
                          onClick={() => toggleSlotStatus(slot.id, 'available')}
                          className="inline-flex items-center gap-1 text-xs font-medium"
                          style={{ color: COLORS.primary }}
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          Re-open Slot
                        </button>
                      ) : (
                        <button
                          onClick={() => toggleSlotStatus(slot.id, 'cancelled')}
                          className="text-xs font-medium"
                          style={{ color: COLORS.amber }}
                        >
                          Cancel Slot
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  };

  // ============================================================================
  // VIEW 4: PATIENT VAULT & AI
  // ============================================================================
  const renderVaultAndAI = () => {
    const patientRecords = records.filter((r) => r.patientId === selectedPatient.id);
    const conditions = ['All', ...Array.from(new Set(patientRecords.map((r) => r.conditionTag)))];

    const filteredRecords = patientRecords.filter((r) => {
      const matchCond = conditionFilter === 'All' || r.conditionTag === conditionFilter;
      const matchSrc = sourceFilter === 'All' || r.source === sourceFilter;
      return matchCond && matchSrc;
    });

    const suggestedQuestions = [
      'Does this patient have any documented drug allergies?',
      'Summarize recent lab findings and abnormal values.',
      'What medications or treatments were previously prescribed?',
    ];

    return (
      <div className="space-y-6">
        <div>
          <h1 className="font-heading text-[26px] font-semibold" style={{ color: COLORS.text }}>
            Patient Health Record Vault & AI
          </h1>
          <p className="text-sm mt-1" style={{ color: COLORS.muted }}>
            Query cross-doctor medical history in natural language with grounded citations.
          </p>
        </div>

        {/* Consent Boundary Banner */}
        <div
          className="rounded-xl px-4 py-3 border flex items-center gap-3 text-xs"
          style={{
            backgroundColor: COLORS.primaryLight,
            borderColor: COLORS.primary,
            color: COLORS.primaryDeep,
          }}
        >
          <ShieldCheck className="w-4 h-4 shrink-0" style={{ color: COLORS.primary }} />
          <span>
            <strong>Active appointment consent verified</strong> · Only patients with an active or booked appointment
            appear below. All record views and AI queries are logged to the patient's transparency trail.
          </span>
        </div>

        {/* Patient Selector Bar */}
        <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
          {INITIAL_PATIENTS.map((p) => {
            const active = p.id === selectedPatient.id;
            return (
              <button
                key={p.id}
                onClick={() => openVaultForPatient(p.id)}
                className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border shrink-0 transition-colors"
                style={{
                  backgroundColor: active ? COLORS.primary : COLORS.surface,
                  borderColor: active ? COLORS.primary : COLORS.border,
                  color: active ? '#FFFFFF' : COLORS.text,
                }}
              >
                <span
                  className="w-7 h-7 rounded-lg flex items-center justify-center font-mono text-xs font-semibold"
                  style={{
                    backgroundColor: active ? 'rgba(255,255,255,0.18)' : COLORS.primaryLight,
                    color: active ? '#FFFFFF' : COLORS.primary,
                  }}
                >
                  {p.initials}
                </span>
                <div className="text-left">
                  <div className="text-xs font-semibold">{p.fullName}</div>
                  <div className="font-mono text-[11px] opacity-80">
                    {p.age}y · {p.bloodGroup}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Patient Clinical Header */}
        <div
          className="rounded-[16px] p-[20px] border"
          style={{ backgroundColor: COLORS.surface, borderColor: COLORS.border }}
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="font-heading text-xl font-semibold" style={{ color: COLORS.text }}>
                  {selectedPatient.fullName}
                </h2>
                <span
                  className="font-mono text-xs px-2 py-0.5 rounded-md"
                  style={{ backgroundColor: COLORS.bg, color: COLORS.text }}
                >
                  {selectedPatient.age}y · {selectedPatient.gender} · {selectedPatient.bloodGroup}
                </span>
                {selectedPatient.allergies.length > 0 && (
                  <span
                    className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-0.5 rounded-full"
                    style={{ backgroundColor: COLORS.amberLight, color: COLORS.amber }}
                  >
                    <AlertCircle className="w-3.5 h-3.5" />
                    Allergy: {selectedPatient.allergies.join(', ')}
                  </span>
                )}
              </div>
              <p className="text-xs mt-1.5" style={{ color: COLORS.muted }}>
                Current Visit Reason: <span style={{ color: COLORS.text }}>{selectedPatient.activeReason}</span>
              </p>
            </div>

            <button
              onClick={() => setShowAISummary((s) => !s)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium shrink-0 transition-colors"
              style={{
                backgroundColor: showAISummary ? COLORS.primaryDeep : COLORS.primaryLight,
                color: showAISummary ? '#FFFFFF' : COLORS.primary,
              }}
            >
              <Sparkles className="w-4 h-4" />
              {showAISummary ? 'Hide AI One-Page Summary' : 'Generate AI One-Page Summary'}
            </button>
          </div>

          {/* Optional AI One-Page Summary */}
          {showAISummary && (
            <div
              className="mt-4 p-4 rounded-xl border"
              style={{ backgroundColor: COLORS.bg, borderColor: COLORS.border }}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: COLORS.primary }}>
                  AI Clinical Brief · Grounded in {patientRecords.length} Records
                </span>
                <span className="font-mono text-[11px]" style={{ color: COLORS.muted }}>
                  PII Stripped before LLM
                </span>
              </div>
              <p className="text-sm leading-relaxed" style={{ color: COLORS.text }}>
                {selectedPatient.summary.overview}
              </p>
              <ul className="mt-3 space-y-2">
                {selectedPatient.summary.highlights.map((h, i) => (
                  <li key={i} className="text-xs flex items-start gap-2" style={{ color: COLORS.text }}>
                    <span className="mt-1 w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: COLORS.primary }} />
                    <span>
                      {h.text}{' '}
                      <button
                        onClick={() => scrollToCitation(h.citation)}
                        className="font-mono text-[11px] px-1.5 py-0.5 rounded ml-1 font-medium"
                        style={{ backgroundColor: COLORS.primaryLight, color: COLORS.primary }}
                      >
                        [{h.citation}]
                      </button>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* AI Clinical Query Box */}
        <div
          className="rounded-[16px] p-[20px] border"
          style={{ backgroundColor: COLORS.surface, borderColor: COLORS.border }}
        >
          <div className="flex items-center gap-2 mb-3">
            <FileSearch className="w-4 h-4" style={{ color: COLORS.primary }} />
            <h3 className="text-[13px] font-semibold uppercase tracking-wider" style={{ color: COLORS.muted }}>
              Ask AI About {selectedPatient.fullName}'s History
            </h3>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleRunAIQuery();
            }}
            className="flex flex-col sm:flex-row gap-2.5"
          >
            <input
              type="text"
              value={aiQuestion}
              onChange={(e) => setAiQuestion(e.target.value)}
              placeholder={`e.g., Does ${selectedPatient.fullName} have a history of hypertension or drug allergies?`}
              className="flex-1 px-4 py-2.5 rounded-xl border text-sm focus:outline-none"
              style={{ backgroundColor: COLORS.bg, borderColor: COLORS.border, color: COLORS.text }}
            />
            <button
              type="submit"
              disabled={aiLoading}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium text-white shrink-0 disabled:opacity-60"
              style={{ backgroundColor: COLORS.primary }}
            >
              <Sparkles className="w-4 h-4" />
              {aiLoading ? 'Searching...' : 'Query Vault'}
            </button>
          </form>

          {/* Suggested Questions */}
          <div className="flex flex-wrap items-center gap-2 mt-3">
            {suggestedQuestions.map((sq) => (
              <button
                key={sq}
                type="button"
                onClick={() => handleRunAIQuery(sq)}
                className="text-xs px-3 py-1.5 rounded-full border transition-colors"
                style={{
                  backgroundColor: COLORS.bg,
                  borderColor: COLORS.border,
                  color: COLORS.muted,
                }}
              >
                {sq}
              </button>
            ))}
          </div>

          {/* Loading State */}
          {aiLoading && (
            <div
              className="mt-4 p-4 rounded-xl border flex items-center gap-3 text-xs"
              style={{ backgroundColor: COLORS.bg, borderColor: COLORS.border, color: COLORS.primary }}
            >
              <Activity className="w-4 h-4 animate-pulse" />
              Searching patient-scoped embeddings & generating cited answer...
            </div>
          )}

          {/* Grounded AI Result */}
          {aiResult && !aiLoading && (
            <div
              className="mt-4 p-4 rounded-xl border"
              style={{ backgroundColor: COLORS.primaryLight, borderColor: COLORS.primary }}
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-xs font-semibold" style={{ color: COLORS.primaryDeep }}>
                  Cited Clinical Answer
                </span>
                <span className="font-mono text-[11px]" style={{ color: COLORS.primary }}>
                  {aiResult.timestamp}
                </span>
              </div>
              <p className="text-sm leading-relaxed" style={{ color: COLORS.text }}>
                {aiResult.answer}
              </p>
              <div className="mt-3 pt-2.5 border-t flex flex-wrap items-center justify-between gap-2" style={{ borderColor: 'rgba(20,92,84,0.18)' }}>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs font-medium" style={{ color: COLORS.primaryDeep }}>
                    Citations:
                  </span>
                  {aiResult.citations.map((cid) => (
                    <button
                      key={cid}
                      onClick={() => scrollToCitation(cid)}
                      className="font-mono text-xs px-2 py-0.5 rounded-md font-medium"
                      style={{ backgroundColor: COLORS.surface, color: COLORS.primary }}
                    >
                      [{cid}]
                    </button>
                  ))}
                </div>
                <span className="font-mono text-[11px] flex items-center gap-1" style={{ color: COLORS.primaryDeep }}>
                  <Lock className="w-3 h-3" />
                  Logged to record_access_logs
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Chronological Vertical Timeline of Medical Records */}
        <div
          className="rounded-[16px] p-[20px] border"
          style={{ backgroundColor: COLORS.surface, borderColor: COLORS.border }}
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-5">
            <h3 className="text-[13px] font-semibold uppercase tracking-wider" style={{ color: COLORS.muted }}>
              Chronological Medical Records ({filteredRecords.length})
            </h3>
            <div className="flex flex-wrap items-center gap-2">
              {conditions.map((c) => (
                <button
                  key={c}
                  onClick={() => setConditionFilter(c)}
                  className="text-xs px-2.5 py-1 rounded-lg font-medium"
                  style={{
                    backgroundColor: conditionFilter === c ? COLORS.primaryLight : COLORS.bg,
                    color: conditionFilter === c ? COLORS.primary : COLORS.muted,
                  }}
                >
                  {c}
                </button>
              ))}
              <span className="mx-1 text-xs" style={{ color: COLORS.border }}>
                |
              </span>
              {[
                { id: 'All', label: 'All Sources' },
                { id: 'mediconnect', label: 'MediConnect' },
                { id: 'self_uploaded', label: 'Self-uploaded' },
              ].map((src) => (
                <button
                  key={src.id}
                  onClick={() => setSourceFilter(src.id)}
                  className="text-xs px-2.5 py-1 rounded-lg font-medium"
                  style={{
                    backgroundColor: sourceFilter === src.id ? COLORS.sageLight : COLORS.bg,
                    color: sourceFilter === src.id ? COLORS.sage : COLORS.muted,
                  }}
                >
                  {src.label}
                </button>
              ))}
            </div>
          </div>

          <div className="relative pl-6 space-y-5">
            {/* Vertical Line */}
            <div
              className="absolute left-[9px] top-2 bottom-2 w-[2px]"
              style={{ backgroundColor: COLORS.border }}
            />

            {filteredRecords.map((rec) => {
              const isVerified = rec.source === 'mediconnect';
              const isExpanded = !!expandedOcrIds[rec.id];
              const isHighlighted = highlightedRecordId === rec.id;

              return (
                <div
                  key={rec.id}
                  ref={(el) => {
                    recordRefs.current[rec.id] = el;
                  }}
                  className="relative rounded-xl p-4 border transition-all"
                  style={{
                    backgroundColor: isHighlighted ? COLORS.primaryLight : COLORS.bg,
                    borderColor: isHighlighted ? COLORS.primary : COLORS.border,
                  }}
                >
                  {/* Timeline Node Dot */}
                  <div
                    className="absolute -left-[22px] top-5 w-3.5 h-3.5 rounded-full border-2"
                    style={{
                      backgroundColor: isVerified ? COLORS.primary : COLORS.sage,
                      borderColor: COLORS.surface,
                    }}
                  />

                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-semibold" style={{ color: COLORS.primary }}>
                          {rec.visitDate}
                        </span>
                        <span className="font-mono text-xs" style={{ color: COLORS.muted }}>
                          {rec.id}
                        </span>
                        {/* Prominent Source Badge */}
                        <span
                          className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full"
                          style={{
                            backgroundColor: isVerified ? COLORS.primaryLight : COLORS.sageLight,
                            color: isVerified ? COLORS.primary : COLORS.sage,
                          }}
                        >
                          {isVerified ? 'MediConnect' : 'Self-uploaded'}
                        </span>
                        <span
                          className="text-[11px] font-medium px-2 py-0.5 rounded-full border"
                          style={{ backgroundColor: COLORS.surface, borderColor: COLORS.border, color: COLORS.text }}
                        >
                          {rec.conditionTag}
                        </span>
                      </div>

                      <h4 className="text-sm font-semibold mt-1.5" style={{ color: COLORS.text }}>
                        {rec.title} · <span className="font-normal" style={{ color: COLORS.muted }}>{rec.recordType}</span>
                      </h4>
                      <p className="text-xs mt-0.5" style={{ color: COLORS.muted }}>
                        {rec.externalDoctor} · {rec.externalHospital}
                      </p>
                    </div>

                    <button
                      onClick={() =>
                        setExpandedOcrIds((prev) => ({ ...prev, [rec.id]: !prev[rec.id] }))
                      }
                      className="inline-flex items-center gap-1 text-xs font-medium shrink-0"
                      style={{ color: COLORS.primary }}
                    >
                      {isExpanded ? 'Hide OCR Text' : 'View OCR Text'}
                      {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>
                  </div>

                  {/* Expandable OCR Snippet */}
                  {isExpanded && (
                    <div
                      className="mt-3 p-3 rounded-lg border text-xs leading-relaxed"
                      style={{ backgroundColor: COLORS.surface, borderColor: COLORS.border, color: COLORS.text }}
                    >
                      <div className="font-mono text-[10px] uppercase tracking-wider mb-1" style={{ color: COLORS.muted }}>
                        Extracted OCR Text
                      </div>
                      {rec.extractedText}
                    </div>
                  )}

                  {/* Existing Doctor Notes */}
                  {rec.notes.length > 0 && (
                    <div className="mt-3 space-y-1.5">
                      {rec.notes.map((n) => (
                        <div
                          key={n.id}
                          className="text-xs px-3 py-2 rounded-lg border"
                          style={{ backgroundColor: COLORS.surface, borderColor: COLORS.border }}
                        >
                          <div className="flex items-center justify-between mb-0.5">
                            <span className="font-medium" style={{ color: COLORS.primary }}>
                              {n.author}
                            </span>
                            <span className="font-mono text-[11px]" style={{ color: COLORS.muted }}>
                              {n.time}
                            </span>
                          </div>
                          <p style={{ color: COLORS.text }}>{n.text}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Inline Add Clinical Note */}
                  <div className="mt-3 flex items-center gap-2">
                    <input
                      type="text"
                      value={noteDrafts[rec.id] || ''}
                      onChange={(e) => setNoteDrafts((prev) => ({ ...prev, [rec.id]: e.target.value }))}
                      placeholder="Add clinical note referencing this record..."
                      className="flex-1 px-3 py-1.5 rounded-lg border text-xs focus:outline-none"
                      style={{ backgroundColor: COLORS.surface, borderColor: COLORS.border, color: COLORS.text }}
                    />
                    <button
                      type="button"
                      onClick={() => handleAddRecordNote(rec.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium"
                      style={{ backgroundColor: COLORS.primaryLight, color: COLORS.primary }}
                    >
                      <MessageSquarePlus className="w-3.5 h-3.5" />
                      Add Note
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  // ============================================================================
  // VIEW 5: PRESCRIPTIONS
  // ============================================================================
  const renderPrescriptions = () => {
    const timingOptions = [
      { key: 'morning', label: 'Morning', time: '8:00 AM', icon: Sunrise },
      { key: 'afternoon', label: 'Afternoon', time: '2:00 PM', icon: Sun },
      { key: 'night', label: 'Night', time: '9:00 PM', icon: Moon },
    ];

    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h1 className="font-heading text-[26px] font-semibold" style={{ color: COLORS.text }}>
              Prescriptions
            </h1>
            <p className="text-sm mt-1" style={{ color: COLORS.muted }}>
              Issue structured digital prescriptions that automatically schedule patient medicine & follow-up reminders.
            </p>
          </div>

          <div
            className="inline-flex p-1 rounded-xl border"
            style={{ backgroundColor: COLORS.surface, borderColor: COLORS.border }}
          >
            {[
              { id: 'issue', label: 'Issue Prescription' },
              { id: 'history', label: `Issued History (${prescriptions.length})` },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setRxSubTab(t.id)}
                className="px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors"
                style={{
                  backgroundColor: rxSubTab === t.id ? COLORS.primaryLight : 'transparent',
                  color: rxSubTab === t.id ? COLORS.primary : COLORS.muted,
                }}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {rxBanner && (
          <div
            className="rounded-xl px-4 py-3 border flex items-center gap-2.5 text-xs font-medium"
            style={{ backgroundColor: COLORS.primaryLight, borderColor: COLORS.primary, color: COLORS.primaryDeep }}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: COLORS.primary }} />
            {rxBanner}
          </div>
        )}

        {rxSubTab === 'issue' ? (
          <form
            onSubmit={handleSubmitPrescription}
            className="rounded-[16px] p-[20px] border space-y-5"
            style={{ backgroundColor: COLORS.surface, borderColor: COLORS.border }}
          >
            {/* Patient Selection & Follow-up Date */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[13px] font-semibold uppercase tracking-wider mb-1.5" style={{ color: COLORS.muted }}>
                  Patient (Active Appointment)
                </label>
                <select
                  value={rxPatientId}
                  onChange={(e) => setRxPatientId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none"
                  style={{ backgroundColor: COLORS.bg, borderColor: COLORS.border, color: COLORS.text }}
                >
                  {INITIAL_PATIENTS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.fullName} ({p.age}y · {p.bloodGroup})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[13px] font-semibold uppercase tracking-wider mb-1.5" style={{ color: COLORS.muted }}>
                  Follow-up Date
                </label>
                <input
                  type="date"
                  value={rxFollowUp}
                  onChange={(e) => setRxFollowUp(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border font-mono text-sm focus:outline-none"
                  style={{ backgroundColor: COLORS.bg, borderColor: COLORS.border, color: COLORS.text }}
                />
              </div>
            </div>

            {/* Medicine Items */}
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-[13px] font-semibold uppercase tracking-wider" style={{ color: COLORS.muted }}>
                  Medicines & Dosage Schedule
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setRxItems((prev) => [
                      ...prev,
                      {
                        medicineName: '',
                        dosage: '500 mg',
                        timing: ['morning'],
                        foodInstruction: 'After food',
                        durationDays: 10,
                      },
                    ])
                  }
                  className="inline-flex items-center gap-1 text-xs font-medium px-3 py-1.5 rounded-lg"
                  style={{ backgroundColor: COLORS.primaryLight, color: COLORS.primary }}
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Medicine
                </button>
              </div>

              <div className="space-y-3">
                {rxItems.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl border space-y-3"
                    style={{ backgroundColor: COLORS.bg, borderColor: COLORS.border }}
                  >
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                      <div className="md:col-span-5">
                        <label className="block text-xs mb-1" style={{ color: COLORS.muted }}>
                          Medicine Name
                        </label>
                        <input
                          type="text"
                          required
                          value={item.medicineName}
                          onChange={(e) => handleUpdateRxItem(idx, 'medicineName', e.target.value)}
                          placeholder="e.g., Telmisartan"
                          className="w-full px-3 py-2 rounded-lg border text-sm focus:outline-none"
                          style={{ backgroundColor: COLORS.surface, borderColor: COLORS.border, color: COLORS.text }}
                        />
                      </div>
                      <div className="md:col-span-3">
                        <label className="block text-xs mb-1" style={{ color: COLORS.muted }}>
                          Dosage
                        </label>
                        <input
                          type="text"
                          value={item.dosage}
                          onChange={(e) => handleUpdateRxItem(idx, 'dosage', e.target.value)}
                          placeholder="40 mg"
                          className="w-full px-3 py-2 rounded-lg border font-mono text-sm focus:outline-none"
                          style={{ backgroundColor: COLORS.surface, borderColor: COLORS.border, color: COLORS.text }}
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-xs mb-1" style={{ color: COLORS.muted }}>
                          Food
                        </label>
                        <select
                          value={item.foodInstruction}
                          onChange={(e) => handleUpdateRxItem(idx, 'foodInstruction', e.target.value)}
                          className="w-full px-2.5 py-2 rounded-lg border text-xs focus:outline-none"
                          style={{ backgroundColor: COLORS.surface, borderColor: COLORS.border, color: COLORS.text }}
                        >
                          <option>After food</option>
                          <option>Before food</option>
                          <option>With food</option>
                        </select>
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-xs mb-1" style={{ color: COLORS.muted }}>
                          Days
                        </label>
                        <input
                          type="number"
                          min="1"
                          value={item.durationDays}
                          onChange={(e) => handleUpdateRxItem(idx, 'durationDays', Number(e.target.value))}
                          className="w-full px-3 py-2 rounded-lg border font-mono text-sm focus:outline-none"
                          style={{ backgroundColor: COLORS.surface, borderColor: COLORS.border, color: COLORS.text }}
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <div className="flex flex-wrap items-center gap-2">
                        {timingOptions.map((opt) => {
                          const Icon = opt.icon;
                          const selected = item.timing.includes(opt.key);
                          return (
                            <button
                              key={opt.key}
                              type="button"
                              onClick={() => handleToggleRxTiming(idx, opt.key)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors"
                              style={{
                                backgroundColor: selected ? COLORS.primaryLight : COLORS.surface,
                                borderColor: selected ? COLORS.primary : COLORS.border,
                                color: selected ? COLORS.primary : COLORS.muted,
                              }}
                            >
                              <Icon className="w-3.5 h-3.5" />
                              {opt.label}
                              <span className="font-mono text-[10px] opacity-80">· {opt.time}</span>
                            </button>
                          );
                        })}
                      </div>

                      {rxItems.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setRxItems((prev) => prev.filter((_, i) => i !== idx))}
                          className="inline-flex items-center gap-1 text-xs"
                          style={{ color: COLORS.amber }}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Clinical Notes */}
            <div>
              <label className="block text-[13px] font-semibold uppercase tracking-wider mb-1.5" style={{ color: COLORS.muted }}>
                Clinical Notes & Advice
              </label>
              <textarea
                rows={3}
                value={rxNotes}
                onChange={(e) => setRxNotes(e.target.value)}
                placeholder="Dietary guidance, warning signs, or lab tests to bring on follow-up..."
                className="w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none"
                style={{ backgroundColor: COLORS.bg, borderColor: COLORS.border, color: COLORS.text }}
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium text-white"
                style={{ backgroundColor: COLORS.primary }}
              >
                <Check className="w-4 h-4" />
                Save Prescription & Queue Reminders
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-3.5">
            {prescriptions.map((rx) => {
              const patient = patientMap[rx.patientId];
              const isOpen = expandedRxId === rx.id;
              return (
                <div
                  key={rx.id}
                  className="rounded-[16px] p-[20px] border"
                  style={{ backgroundColor: COLORS.surface, borderColor: COLORS.border }}
                >
                  <button
                    type="button"
                    onClick={() => setExpandedRxId(isOpen ? null : rx.id)}
                    className="w-full flex items-center justify-between gap-3 text-left"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-semibold" style={{ color: COLORS.primary }}>
                          {rx.id}
                        </span>
                        <span className="text-base font-semibold" style={{ color: COLORS.text }}>
                          {patient?.fullName}
                        </span>
                        <span
                          className="font-mono text-xs px-2 py-0.5 rounded-md"
                          style={{ backgroundColor: COLORS.bg, color: COLORS.muted }}
                        >
                          Issued {rx.date}
                        </span>
                      </div>
                      <p className="text-xs mt-1" style={{ color: COLORS.muted }}>
                        {rx.items.length} medicine(s) · Follow-up:{' '}
                        <span className="font-mono" style={{ color: COLORS.text }}>
                          {rx.followUpDate}
                        </span>
                      </p>
                    </div>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 shrink-0" style={{ color: COLORS.muted }} />
                    ) : (
                      <ChevronDown className="w-4 h-4 shrink-0" style={{ color: COLORS.muted }} />
                    )}
                  </button>

                  {isOpen && (
                    <div className="mt-4 pt-4 border-t space-y-3" style={{ borderColor: COLORS.border }}>
                      {rx.items.map((med, i) => (
                        <div
                          key={i}
                          className="p-3 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                          style={{ backgroundColor: COLORS.bg, borderColor: COLORS.border }}
                        >
                          <div>
                            <div className="text-sm font-semibold" style={{ color: COLORS.text }}>
                              {med.medicineName}{' '}
                              <span className="font-mono text-xs font-normal ml-1" style={{ color: COLORS.primary }}>
                                {med.dosage}
                              </span>
                            </div>
                            <div className="text-xs mt-0.5" style={{ color: COLORS.muted }}>
                              {med.foodInstruction} ·{' '}
                              <span className="font-mono">{med.durationDays} days</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5">
                            {med.timing.includes('morning') && (
                              <span
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium"
                                style={{ backgroundColor: COLORS.primaryLight, color: COLORS.primary }}
                              >
                                <Sunrise className="w-3 h-3" /> Morning
                              </span>
                            )}
                            {med.timing.includes('afternoon') && (
                              <span
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium"
                                style={{ backgroundColor: COLORS.sageLight, color: COLORS.sage }}
                              >
                                <Sun className="w-3 h-3" /> Afternoon
                              </span>
                            )}
                            {med.timing.includes('night') && (
                              <span
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium"
                                style={{ backgroundColor: COLORS.primaryLight, color: COLORS.primaryDeep }}
                              >
                                <Moon className="w-3 h-3" /> Night
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                      <div className="text-xs pt-1" style={{ color: COLORS.muted }}>
                        <strong style={{ color: COLORS.text }}>Doctor Notes:</strong> {rx.notes}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  // ============================================================================
  // VIEW 6: PROFILE & AUDIT TRAIL
  // ============================================================================
  const renderProfile = () => (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-[26px] font-semibold" style={{ color: COLORS.text }}>
          Profile & Audit Trail
        </h1>
        <p className="text-sm mt-1" style={{ color: COLORS.muted }}>
          Verified clinician credentials and real-time record access log for patient transparency.
        </p>
      </div>

      {/* Doctor Credentials Card */}
      <div
        className="rounded-[16px] p-[20px] border"
        style={{ backgroundColor: COLORS.surface, borderColor: COLORS.border }}
      >
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b" style={{ borderColor: COLORS.border }}>
          <div className="flex items-center gap-4">
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center text-white font-heading text-xl font-semibold"
              style={{ backgroundColor: COLORS.primary }}
            >
              AV
            </div>
            <div>
              <h2 className="font-heading text-xl font-semibold" style={{ color: COLORS.text }}>
                {DOCTOR_PROFILE.name}
              </h2>
              <p className="text-sm" style={{ color: COLORS.muted }}>
                {DOCTOR_PROFILE.qualification} · {DOCTOR_PROFILE.specialization}
              </p>
              <p className="text-xs mt-1" style={{ color: COLORS.primary }}>
                {DOCTOR_PROFILE.clinic}
              </p>
            </div>
          </div>

          <span
            className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full self-start"
            style={{ backgroundColor: COLORS.sageLight, color: COLORS.sage }}
          >
            <Lock className="w-3.5 h-3.5" />
            Admin-Provisioned Account (Read-Only)
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-5">
          <div>
            <div className="text-[11px] uppercase tracking-wider font-semibold" style={{ color: COLORS.muted }}>
              Unique Doctor ID
            </div>
            <div className="mt-1.5 flex items-center gap-2">
              <span
                className="font-mono text-sm font-semibold px-2.5 py-1 rounded-lg"
                style={{ backgroundColor: COLORS.primaryLight, color: COLORS.primary }}
              >
                {showDoctorId ? DOCTOR_PROFILE.uniqueDoctorId : 'DOC-MED-••••'}
              </span>
              <button
                onClick={() => setShowDoctorId((v) => !v)}
                className="p-1.5 rounded-lg border"
                style={{ borderColor: COLORS.border, color: COLORS.muted }}
                title={showDoctorId ? 'Mask ID' : 'Reveal ID'}
              >
                {showDoctorId ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
              <button
                onClick={handleCopyDoctorId}
                className="p-1.5 rounded-lg border"
                style={{ borderColor: COLORS.border, color: copiedId ? COLORS.primary : COLORS.muted }}
                title="Copy Doctor ID"
              >
                {copiedId ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <div className="text-[11px] uppercase tracking-wider font-semibold" style={{ color: COLORS.muted }}>
              Clinic Email
            </div>
            <div className="mt-1.5 text-sm font-medium" style={{ color: COLORS.text }}>
              {DOCTOR_PROFILE.email}
            </div>
          </div>

          <div>
            <div className="text-[11px] uppercase tracking-wider font-semibold" style={{ color: COLORS.muted }}>
              Provisioned By
            </div>
            <div className="mt-1.5 text-sm font-medium" style={{ color: COLORS.text }}>
              {DOCTOR_PROFILE.provisionedBy}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Record Access Log */}
      <div
        className="rounded-[16px] p-[20px] border"
        style={{ backgroundColor: COLORS.surface, borderColor: COLORS.border }}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-[13px] font-semibold uppercase tracking-wider" style={{ color: COLORS.muted }}>
            Recent Record Access Log (record_access_logs)
          </h3>
          <span className="font-mono text-xs" style={{ color: COLORS.muted }}>
            {accessLogs.length} entries
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b text-[11px] uppercase tracking-wider" style={{ borderColor: COLORS.border, color: COLORS.muted }}>
                <th className="py-2.5 pr-4 font-semibold">Timestamp</th>
                <th className="py-2.5 pr-4 font-semibold">Patient</th>
                <th className="py-2.5 pr-4 font-semibold">Records Accessed</th>
                <th className="py-2.5 font-semibold">Reason</th>
              </tr>
            </thead>
            <tbody className="divide-y text-sm" style={{ borderColor: COLORS.border }}>
              {accessLogs.map((log) => (
                <tr key={log.id}>
                  <td className="py-3 pr-4 font-mono text-xs whitespace-nowrap" style={{ color: COLORS.muted }}>
                    {log.timestamp}
                  </td>
                  <td className="py-3 pr-4 font-medium" style={{ color: COLORS.text }}>
                    {log.patientName}
                  </td>
                  <td className="py-3 pr-4">
                    <div className="flex flex-wrap gap-1.5">
                      {log.recordIds.map((rid) => (
                        <span
                          key={rid}
                          className="font-mono text-[11px] px-2 py-0.5 rounded"
                          style={{ backgroundColor: COLORS.bg, color: COLORS.primary }}
                        >
                          {rid}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="py-3">
                    <span
                      className="text-xs font-medium px-2.5 py-0.5 rounded-full"
                      style={{
                        backgroundColor: log.reason === 'AI Query' ? COLORS.primaryLight : COLORS.sageLight,
                        color: log.reason === 'AI Query' ? COLORS.primary : COLORS.sage,
                      }}
                    >
                      {log.reason}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  // ============================================================================
  // SHELL LAYOUT
  // ============================================================================
  return (
    <div className="min-h-screen flex" style={{ backgroundColor: COLORS.bg, color: COLORS.text }}>
      {/* Google Fonts Injection */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600&family=IBM+Plex+Mono:wght@400;500;600&family=Inter:wght@400;500;600&display=swap');
        body { font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; }
        .font-heading { font-family: 'Fraunces', Georgia, serif; }
        .font-mono { font-family: 'IBM Plex Mono', ui-monospace, SFMono-Regular, monospace; }
      `}</style>

      {/* Mobile Drawer Backdrop */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 bg-black/25 z-40 lg:hidden"
        />
      )}

      {/* Fixed Left Sidebar (232px on Desktop) */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-[232px] shrink-0 border-r flex flex-col justify-between transition-transform duration-200 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
        style={{ backgroundColor: COLORS.surface, borderColor: COLORS.border }}
      >
        <div>
          {/* Brand Header */}
          <div
            className="h-16 px-5 flex items-center justify-between border-b"
            style={{ borderColor: COLORS.border }}
          >
            <div className="flex items-center gap-2.5">
              <div
                className="w-8 h-8 rounded-xl flex items-center justify-center text-white"
                style={{ backgroundColor: COLORS.primary }}
              >
                <Stethoscope className="w-4 h-4" />
              </div>
              <div>
                <div className="font-heading text-base font-semibold leading-none" style={{ color: COLORS.text }}>
                  MediConnect
                </div>
                <div className="text-[10px] font-mono uppercase tracking-wider mt-0.5" style={{ color: COLORS.primary }}>
                  Doctor Portal
                </div>
              </div>
            </div>
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="lg:hidden p-1"
              style={{ color: COLORS.muted }}
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* 6 Navigation Items */}
          <nav className="p-3 space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors"
                  style={{
                    backgroundColor: active ? COLORS.primaryLight : 'transparent',
                    color: active ? COLORS.primary : COLORS.muted,
                  }}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer — Logged-in Doctor */}
        <div className="p-4 border-t" style={{ borderColor: COLORS.border }}>
          <div className="flex items-center gap-2.5">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center text-xs font-semibold text-white shrink-0"
              style={{ backgroundColor: COLORS.primaryDeep }}
            >
              AV
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold truncate" style={{ color: COLORS.text }}>
                {DOCTOR_PROFILE.name}
              </div>
              <div className="font-mono text-[11px] truncate" style={{ color: COLORS.muted }}>
                {DOCTOR_PROFILE.uniqueDoctorId}
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Mobile Top Bar */}
        <header
          className="lg:hidden sticky top-0 z-30 h-14 px-4 border-b flex items-center justify-between"
          style={{ backgroundColor: COLORS.surface, borderColor: COLORS.border }}
        >
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="p-2 -ml-2 rounded-lg"
            style={{ color: COLORS.text }}
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-heading text-base font-semibold" style={{ color: COLORS.text }}>
            MediConnect
          </span>
          <span className="font-mono text-xs" style={{ color: COLORS.primary }}>
            {DOCTOR_PROFILE.shortName}
          </span>
        </header>

        <main className="flex-1 w-full max-w-6xl mx-auto p-4 sm:p-6 lg:p-8">
          {activeTab === 'overview' && renderOverview()}
          {activeTab === 'appointments' && renderAppointments()}
          {activeTab === 'slots' && renderSlots()}
          {activeTab === 'vault' && renderVaultAndAI()}
          {activeTab === 'prescriptions' && renderPrescriptions()}
          {activeTab === 'profile' && renderProfile()}
        </main>
      </div>
    </div>
  );
}