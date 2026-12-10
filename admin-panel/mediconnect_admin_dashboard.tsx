import React, { useState, useMemo, useEffect } from 'react';
import {
  LayoutDashboard,
  Stethoscope,
  Building2,
  BarChart3,
  ShieldCheck,
  UserCog,
  Search,
  Plus,
  RefreshCw,
  Copy,
  Check,
  Edit3,
  Power,
  X,
  Menu,
  ChevronDown,
  ChevronUp,
  Lock,
  AlertTriangle,
  Activity,
  FileText,
  Sparkles,
  Calendar,
  Clock,
  ArrowRight,
  Layers,
  CheckCircle2,
  Server,
  KeyRound,
  Bell,
} from 'lucide-react';

// ============================================================================
// DESIGN TOKENS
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
// INITIAL MOCK DATA (DEHRADUN / INDIA CLINIC CONTEXT)
// ============================================================================
const ADMIN_PROFILE = {
  name: 'Mayank Negi',
  email: 'mediconnect.healthapp@gmail.com',
  role: 'System Admin',
  adminId: 'ADM-MC-0014',
  lastLogin: '2026-12-02 09:12 AM IST',
  region: 'Dehradun Clinic Network, Uttarakhand',
};

const INITIAL_CLINICS = [
  {
    id: 'CLN-101',
    name: 'Doon Valley Clinic',
    address: '42 EC Road, Near Survey Chowk, Dehradun, UK 248001',
    activeSlotsToday: 28,
    status: 'active',
  },
  {
    id: 'CLN-102',
    name: 'Rajpur Road Specialty Center',
    address: '118 Rajpur Road, Jakhan, Dehradun, UK 248009',
    activeSlotsToday: 34,
    status: 'active',
  },
  {
    id: 'CLN-103',
    name: 'Mussoorie Foothills Care',
    address: '14 Malsi Diversion Road, Dehradun, UK 248009',
    activeSlotsToday: 16,
    status: 'active',
  },
];

const INITIAL_DEPARTMENTS = [
  { id: 'DEP-01', name: 'General Medicine', avgWeeklyApts: 64 },
  { id: 'DEP-02', name: 'Cardiology', avgWeeklyApts: 48 },
  { id: 'DEP-03', name: 'Dermatology', avgWeeklyApts: 39 },
  { id: 'DEP-04', name: 'Orthopedics', avgWeeklyApts: 42 },
  { id: 'DEP-05', name: 'Pediatrics', avgWeeklyApts: 51 },
  { id: 'DEP-06', name: 'Neurology', avgWeeklyApts: 27 },
];

const INITIAL_DOCTORS = [
  {
    id: 'USR-DOC-101',
    fullName: 'Dr. Ananya Verma',
    email: 'ananya.verma@doonvalley.in',
    phone: '+91 98114 72019',
    specialization: 'General Medicine',
    qualification: 'MBBS, MD (Internal Medicine)',
    clinicId: 'CLN-101',
    uniqueDoctorIdMasked: 'DOC-MED-••••',
    status: 'active',
    publishedSlots: 40,
    bookedSlots: 36,
    rating: 4.9,
    createdAt: '2026-06-14',
  },
  {
    id: 'USR-DOC-102',
    fullName: 'Dr. Rajeshwari Rawat',
    email: 'rajeshwari.rawat@rajpurcare.in',
    phone: '+91 94120 55108',
    specialization: 'Cardiology',
    qualification: 'MBBS, DM (Cardiology)',
    clinicId: 'CLN-102',
    uniqueDoctorIdMasked: 'DOC-MED-••••',
    status: 'active',
    publishedSlots: 32,
    bookedSlots: 29,
    rating: 4.8,
    createdAt: '2026-07-02',
  },
  {
    id: 'USR-DOC-103',
    fullName: 'Dr. Siddharth Joshi',
    email: 'siddharth.joshi@rajpurcare.in',
    phone: '+91 97601 88412',
    specialization: 'Orthopedics',
    qualification: 'MBBS, MS (Ortho)',
    clinicId: 'CLN-102',
    uniqueDoctorIdMasked: 'DOC-MED-••••',
    status: 'active',
    publishedSlots: 36,
    bookedSlots: 27,
    rating: 4.7,
    createdAt: '2026-08-19',
  },
  {
    id: 'USR-DOC-104',
    fullName: 'Dr. Meera Negi',
    email: 'meera.negi@foothillscare.in',
    phone: '+91 98972 33091',
    specialization: 'Pediatrics',
    qualification: 'MBBS, MD (Pediatrics)',
    clinicId: 'CLN-103',
    uniqueDoctorIdMasked: 'DOC-MED-••••',
    status: 'active',
    publishedSlots: 30,
    bookedSlots: 25,
    rating: 4.9,
    createdAt: '2026-09-05',
  },
  {
    id: 'USR-DOC-105',
    fullName: 'Dr. Vikramaditya Bisht',
    email: 'v.bisht@doonvalley.in',
    phone: '+91 98370 11294',
    specialization: 'Dermatology',
    qualification: 'MBBS, MD (Dermatology)',
    clinicId: 'CLN-101',
    uniqueDoctorIdMasked: 'DOC-MED-••••',
    status: 'deactivated',
    publishedSlots: 20,
    bookedSlots: 0,
    rating: 4.6,
    createdAt: '2026-05-22',
  },
];

const INITIAL_AUDIT_LOGS = [
  {
    id: 'AUD-9408',
    timestamp: '2026-12-02 10:42:18',
    actorName: 'Dr. Ananya Verma',
    actorRole: 'doctor',
    action: 'RECORD_VIEWED',
    entity: 'medical_records',
    entityId: 'REC-1045',
    details: 'AI clinical query & vault inspection for active appointment APT-8801',
    ip: '103.82.14.91',
    verification: 'Active appointment consent verified · RBAC: doctor',
    metadata: { patient_id: 'PAT-101', appointment_id: 'APT-8801', access_reason: 'AI Query', cited_records: ['REC-1045', 'REC-1039'] },
  },
  {
    id: 'AUD-9407',
    timestamp: '2026-12-02 10:18:04',
    actorName: 'Dr. Rajeshwari Rawat',
    actorRole: 'doctor',
    action: 'PRESCRIPTION_CREATED',
    entity: 'prescriptions',
    entityId: 'RX-5024',
    details: 'Issued 2 medicines with BullMQ reminder jobs queued',
    ip: '103.82.14.104',
    verification: 'JWT + RolesGuard(doctor) passed',
    metadata: { appointment_id: 'APT-8812', items_count: 2, follow_up_date: '2026-12-18' },
  },
  {
    id: 'AUD-9406',
    timestamp: '2026-12-02 09:51:30',
    actorName: 'Mayank Negi',
    actorRole: 'admin',
    action: 'DOCTOR_ID_REGENERATED',
    entity: 'doctors',
    entityId: 'USR-DOC-103',
    details: 'Regenerated unique_doctor_id for Dr. Siddharth Joshi; prior ID invalidated',
    ip: '103.82.14.12',
    verification: 'JWT + RolesGuard(admin) passed',
    metadata: { target_doctor: 'Dr. Siddharth Joshi', previous_id_revoked: true },
  },
  {
    id: 'AUD-9405',
    timestamp: '2026-12-02 09:12:09',
    actorName: 'Mayank Negi',
    actorRole: 'admin',
    action: 'LOGIN',
    entity: 'users',
    entityId: 'ADM-MC-0014',
    details: 'Admin console session established via TLS',
    ip: '103.82.14.12',
    verification: 'Rate limit OK · Password hash verified (argon2)',
    metadata: { method: 'email+password', user_agent: 'Chrome/131 macOS' },
  },
  {
    id: 'AUD-9404',
    timestamp: '2026-12-02 08:45:52',
    actorName: 'Aarav Sharma',
    actorRole: 'patient',
    action: 'LOGIN',
    entity: 'users',
    entityId: 'PAT-101',
    details: 'Patient portal login & reminder acknowledgement',
    ip: '49.36.211.78',
    verification: 'Rate limit OK · JWT access+refresh issued',
    metadata: { method: 'email+password' },
  },
  {
    id: 'AUD-9403',
    timestamp: '2026-12-01 18:20:11',
    actorName: 'Mayank Negi',
    actorRole: 'admin',
    action: 'DOCTOR_STATUS_CHANGED',
    entity: 'doctors',
    entityId: 'USR-DOC-105',
    details: 'Soft-deactivated Dr. Vikramaditya Bisht (sabbatical leave); records retained',
    ip: '103.82.14.12',
    verification: 'JWT + RolesGuard(admin) passed',
    metadata: { status: 'deactivated', soft_delete_preserved: true },
  },
];

const OPERATIONAL_TIMELINE = [
  {
    id: 'TL-1',
    time: '09:00 AM',
    title: 'Clinic Slots Opened',
    type: 'clinical',
    detail: '78 total slots published across Doon Valley, Rajpur Road & Mussoorie Foothills clinics.',
  },
  {
    id: 'TL-2',
    time: '09:51 AM',
    title: 'Doctor ID Rotated',
    type: 'admin',
    detail: 'Admin regenerated unique_doctor_id for Dr. Siddharth Joshi (USR-DOC-103) per rotation policy.',
  },
  {
    id: 'TL-3',
    time: '10:30 AM',
    title: 'Peak Morning OPD',
    type: 'clinical',
    detail: '24 concurrent consultations underway; 0 double-booking conflicts under PostgreSQL row locks.',
  },
  {
    id: 'TL-4',
    time: '01:00 PM',
    title: 'Reminder Batch Sent',
    type: 'admin',
    detail: 'BullMQ dispatched 112 afternoon medicine & follow-up reminders via Resend/Twilio (99.1% delivered).',
  },
  {
    id: 'TL-5',
    time: '04:30 PM',
    title: 'Evening OPD Session',
    type: 'clinical',
    detail: '19 confirmed evening appointments across 4 active clinicians.',
  },
];

const ANALYTICS_DATASETS = {
  '7d': {
    label: 'Last 7 Days',
    totalAppointments: 248,
    completionRate: '88.7%',
    aiQueries: 94,
    totalRecords: 1420,
    mediconnectRecords: 880,
    selfUploadedRecords: 540,
    series: [
      { label: 'Thu', confirmed: 12, completed: 24, cancelled: 3 },
      { label: 'Fri', confirmed: 10, completed: 29, cancelled: 4 },
      { label: 'Sat', confirmed: 14, completed: 31, cancelled: 2 },
      { label: 'Sun', confirmed: 6, completed: 15, cancelled: 1 },
      { label: 'Mon', confirmed: 15, completed: 28, cancelled: 3 },
      { label: 'Tue', confirmed: 13, completed: 26, cancelled: 2 },
      { label: 'Wed', confirmed: 18, completed: 19, cancelled: 2 },
    ],
  },
  '30d': {
    label: 'Last 30 Days',
    totalAppointments: 1042,
    completionRate: '89.4%',
    aiQueries: 386,
    totalRecords: 1420,
    mediconnectRecords: 880,
    selfUploadedRecords: 540,
    series: [
      { label: 'Wk 1', confirmed: 32, completed: 198, cancelled: 18 },
      { label: 'Wk 2', confirmed: 38, completed: 214, cancelled: 15 },
      { label: 'Wk 3', confirmed: 41, completed: 229, cancelled: 21 },
      { label: 'Wk 4', confirmed: 48, completed: 210, cancelled: 16 },
    ],
  },
  quarter: {
    label: 'Q4 2026',
    totalAppointments: 3120,
    completionRate: '90.2%',
    aiQueries: 1140,
    totalRecords: 1420,
    mediconnectRecords: 880,
    selfUploadedRecords: 540,
    series: [
      { label: 'Oct', confirmed: 84, completed: 890, cancelled: 62 },
      { label: 'Nov', confirmed: 96, completed: 945, cancelled: 58 },
      { label: 'Dec', confirmed: 112, completed: 815, cancelled: 58 },
    ],
  },
};

// ============================================================================
// HELPERS
// ============================================================================
function generateUniqueDoctorId() {
  const digits = Math.floor(1000 + Math.random() * 9000);
  return `DOC-MED-${digits}`;
}

function getTimestampString() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `2026-12-02 ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
}

// ============================================================================
// MAIN APPLICATION
// ============================================================================
export default function App({ onLogout }) {
  // Navigation & Responsive Drawer
  const [activeTab, setActiveTab] = useState('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Shared Domain State
  const [doctors, setDoctors] = useState(INITIAL_DOCTORS);
  const [clinics, setClinics] = useState(INITIAL_CLINICS);
  const [departments, setDepartments] = useState(INITIAL_DEPARTMENTS);
  const [auditLogs, setAuditLogs] = useState(INITIAL_AUDIT_LOGS);

  // Overview Timeline Selection
  const [selectedTimelineId, setSelectedTimelineId] = useState('TL-2');

  // Doctors Filters & Modals
  const [docSearch, setDocSearch] = useState('');
  const [docSpecFilter, setDocSpecFilter] = useState('All');
  const [docClinicFilter, setDocClinicFilter] = useState('All');
  const [docStatusFilter, setDocStatusFilter] = useState('All');

  // Provision Doctor Modal State
  const [createDocModalOpen, setCreateDocModalOpen] = useState(false);
  const [createdDoctorReveal, setCreatedDoctorReveal] = useState(null);
  const [docForm, setDocForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    specialization: 'General Medicine',
    qualification: 'MBBS, MD',
    clinicId: 'CLN-101',
    tempPassword: '',
  });

  // Regenerate ID Modal State
  const [regenTargetDoc, setRegenTargetDoc] = useState(null);
  const [regenRevealedId, setRegenRevealedId] = useState(null);

  // Edit Doctor Modal State
  const [editTargetDoc, setEditTargetDoc] = useState(null);
  const [editForm, setEditForm] = useState({ clinicId: '', specialization: '' });

  // Copy feedback
  const [copiedIdValue, setCopiedIdValue] = useState('');

  // Clinics & Depts State
  const [clinicSubTab, setClinicSubTab] = useState('clinics');
  const [addClinicModalOpen, setAddClinicModalOpen] = useState(false);
  const [clinicForm, setClinicForm] = useState({ name: '', address: '' });
  const [newDeptName, setNewDeptName] = useState('');

  // Analytics State
  const [analyticsRange, setAnalyticsRange] = useState('7d');
  const [hoveredBarIdx, setHoveredBarIdx] = useState(null);

  // Audit Logs State
  const [auditSearch, setAuditSearch] = useState('');
  const [auditActionFilter, setAuditActionFilter] = useState('All');
  const [auditRoleFilter, setAuditRoleFilter] = useState('All');
  const [expandedAuditId, setExpandedAuditId] = useState(null);

  // Profile Alert Preferences
  const [alertPrefs, setAlertPrefs] = useState({
    failedLoginAlerts: true,
    doctorIdRegenAlerts: true,
    dailyUtilisationDigest: true,
    vaultAnomalyAlerts: false,
  });

  // Clinic Lookup Map
  const clinicMap = useMemo(() => {
    const map = {};
    clinics.forEach((c) => {
      map[c.id] = c;
    });
    return map;
  }, [clinics]);

  useEffect(() => {
    if (!copiedIdValue) return;
    const t = setTimeout(() => setCopiedIdValue(''), 2200);
    return () => clearTimeout(t);
  }, [copiedIdValue]);

  // ============================================================================
  // AUDIT HELPER
  // ============================================================================
  const appendAuditLog = ({ action, entity, entityId, details, metadata }) => {
    const newEntry = {
      id: `AUD-${Math.floor(9410 + Math.random() * 580)}`,
      timestamp: getTimestampString(),
      actorName: ADMIN_PROFILE.name,
      actorRole: 'admin',
      action,
      entity,
      entityId,
      details,
      ip: '103.82.14.12',
      verification: 'JWT + RolesGuard(admin) passed',
      metadata: metadata || {},
    };
    setAuditLogs((prev) => [newEntry, ...prev]);
  };

  // ============================================================================
  // HANDLERS
  // ============================================================================
  const handleCopyText = async (val) => {
    if (!navigator.clipboard) {
      console.error('Clipboard access is unavailable in this browser context.');
      return;
    }
    try {
      await navigator.clipboard.writeText(val);
      setCopiedIdValue(val);
    } catch (error) {
      console.error('Unable to copy the value to the clipboard:', error);
    }
  };

  const handleProvisionDoctor = (e) => {
    e.preventDefault();
    if (!docForm.fullName.trim() || !docForm.email.trim()) return;
    const freshId = generateUniqueDoctorId();
    const newDoctor = {
      id: `USR-DOC-${Math.floor(106 + Math.random() * 890)}`,
      fullName: docForm.fullName.trim(),
      email: docForm.email.trim(),
      phone: docForm.phone.trim() || '+91 98110 00000',
      specialization: docForm.specialization,
      qualification: docForm.qualification.trim() || 'MBBS, MD',
      clinicId: docForm.clinicId,
      uniqueDoctorIdMasked: 'DOC-MED-••••',
      status: 'active',
      publishedSlots: 0,
      bookedSlots: 0,
      rating: 5.0,
      createdAt: '2026-12-02',
    };
    setDoctors((prev) => [newDoctor, ...prev]);
    appendAuditLog({
      action: 'DOCTOR_CREATED',
      entity: 'doctors',
      entityId: newDoctor.id,
      details: `Provisioned ${newDoctor.fullName} (${newDoctor.specialization}) at ${clinicMap[newDoctor.clinicId]?.name || 'Clinic'}`,
      metadata: {
        email: newDoctor.email,
        clinic_id: newDoctor.clinicId,
        unique_doctor_id_issued: true,
      },
    });
    setCreatedDoctorReveal({ doctor: newDoctor, plainId: freshId });
  };

  const closeCreateDoctorModal = () => {
    setCreateDocModalOpen(false);
    setCreatedDoctorReveal(null);
    setDocForm({
      fullName: '',
      email: '',
      phone: '',
      specialization: departments[0]?.name || 'General Medicine',
      qualification: 'MBBS, MD',
      clinicId: clinics[0]?.id || 'CLN-101',
      tempPassword: '',
    });
  };

  const handleConfirmRegenerateId = () => {
    if (!regenTargetDoc) return;
    const freshId = generateUniqueDoctorId();
    setRegenRevealedId(freshId);
    appendAuditLog({
      action: 'DOCTOR_ID_REGENERATED',
      entity: 'doctors',
      entityId: regenTargetDoc.id,
      details: `Regenerated unique_doctor_id for ${regenTargetDoc.fullName}; previous ID invalidated immediately`,
      metadata: { doctor_id: regenTargetDoc.id, previous_id_revoked: true },
    });
  };

  const handleToggleDoctorStatus = (doc) => {
    const nextStatus = doc.status === 'active' ? 'deactivated' : 'active';
    setDoctors((prev) =>
      prev.map((d) => (d.id === doc.id ? { ...d, status: nextStatus } : d))
    );
    appendAuditLog({
      action: 'DOCTOR_STATUS_CHANGED',
      entity: 'doctors',
      entityId: doc.id,
      details:
        nextStatus === 'deactivated'
          ? `Soft-deactivated ${doc.fullName}; login blocked, medical records preserved`
          : `Reactivated ${doc.fullName}; login access restored`,
      metadata: { new_status: nextStatus, soft_delete_enforced: true },
    });
  };

  const handleSaveDoctorEdit = (e) => {
    e.preventDefault();
    if (!editTargetDoc) return;
    setDoctors((prev) =>
      prev.map((d) =>
        d.id === editTargetDoc.id
          ? { ...d, clinicId: editForm.clinicId, specialization: editForm.specialization }
          : d
      )
    );
    appendAuditLog({
      action: 'DOCTOR_STATUS_CHANGED',
      entity: 'doctors',
      entityId: editTargetDoc.id,
      details: `Updated assignment for ${editTargetDoc.fullName} to ${clinicMap[editForm.clinicId]?.name} (${editForm.specialization})`,
      metadata: { clinic_id: editForm.clinicId, specialization: editForm.specialization },
    });
    setEditTargetDoc(null);
  };

  const handleAddClinic = (e) => {
    e.preventDefault();
    if (!clinicForm.name.trim() || !clinicForm.address.trim()) return;
    const newClinic = {
      id: `CLN-${Math.floor(104 + Math.random() * 890)}`,
      name: clinicForm.name.trim(),
      address: clinicForm.address.trim(),
      activeSlotsToday: 0,
      status: 'active',
    };
    setClinics((prev) => [...prev, newClinic]);
    appendAuditLog({
      action: 'CLINIC_CREATED',
      entity: 'clinics',
      entityId: newClinic.id,
      details: `Added clinic "${newClinic.name}"`,
      metadata: { address: newClinic.address },
    });
    setClinicForm({ name: '', address: '' });
    setAddClinicModalOpen(false);
  };

  const handleAddDepartment = (e) => {
    e.preventDefault();
    const trimmed = newDeptName.trim();
    if (!trimmed) return;
    if (departments.some((d) => d.name.toLowerCase() === trimmed.toLowerCase())) return;
    const newDep = {
      id: `DEP-${String(departments.length + 1).padStart(2, '0')}`,
      name: trimmed,
      avgWeeklyApts: 0,
    };
    setDepartments((prev) => [...prev, newDep]);
    appendAuditLog({
      action: 'CLINIC_CREATED',
      entity: 'departments',
      entityId: newDep.id,
      details: `Added clinical department "${newDep.name}"`,
      metadata: { department_name: newDep.name },
    });
    setNewDeptName('');
  };

  // ============================================================================
  // NAVIGATION CONFIG (EXACTLY 6 ITEMS)
  // ============================================================================
  const NAV_ITEMS = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'doctors', label: 'Doctors', icon: Stethoscope },
    { id: 'clinics', label: 'Clinics & Depts', icon: Building2 },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'audit', label: 'Audit Logs', icon: ShieldCheck },
    { id: 'profile', label: 'Profile', icon: UserCog },
  ];

  // ============================================================================
  // VIEW 1: OVERVIEW
  // ============================================================================
  const renderOverview = () => {
    const activeDoctorsCount = doctors.filter((d) => d.status === 'active').length;
    const selectedNode =
      OPERATIONAL_TIMELINE.find((t) => t.id === selectedTimelineId) || OPERATIONAL_TIMELINE[0];

    return (
      <div className="space-y-6">
        {/* Top Greeting Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5 mb-1.5">
              <span
                className="font-mono text-xs px-2.5 py-1 rounded-full border"
                style={{ backgroundColor: COLORS.surface, borderColor: COLORS.border, color: COLORS.muted }}
              >
                ADMIN CONSOLE · 02 DEC 2026
              </span>
              <span
                className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full"
                style={{ backgroundColor: COLORS.primaryLight, color: COLORS.primary }}
              >
                <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: COLORS.primary }} />
                All {clinics.length} Clinics Operational
              </span>
            </div>
            <h1 className="font-heading text-[26px] leading-tight font-semibold" style={{ color: COLORS.text }}>
              Good evening, Admin
            </h1>
          </div>

          <button
            onClick={() => setCreateDocModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-white transition-transform hover:-translate-y-0.5 self-start md:self-auto"
            style={{ backgroundColor: COLORS.primary }}
          >
            <Plus className="w-4 h-4" />
            Provision New Doctor
          </button>
        </div>

        {/* 4 KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              label: 'ACTIVE DOCTORS',
              value: activeDoctorsCount,
              sub: `${doctors.length} total provisioned`,
              icon: Stethoscope,
              bg: COLORS.primaryLight,
              fg: COLORS.primary,
            },
            {
              label: 'CLINICS & DEPTS',
              value: `${clinics.length} / ${departments.length}`,
              sub: 'Dehradun network',
              icon: Building2,
              bg: COLORS.sageLight,
              fg: COLORS.sage,
            },
            {
              label: 'APPOINTMENTS TODAY',
              value: '43',
              sub: '88.7% completion rate',
              icon: Calendar,
              bg: COLORS.primaryLight,
              fg: COLORS.primary,
            },
            {
              label: 'AUDIT EVENTS (24H)',
              value: auditLogs.length,
              sub: '100% RBAC verified',
              icon: ShieldCheck,
              bg: COLORS.amberLight,
              fg: COLORS.amber,
            },
          ].map((kpi) => {
            const Icon = kpi.icon;
            return (
              <div
                key={kpi.label}
                className="rounded-[16px] p-[20px] border transition-transform hover:-translate-y-0.5"
                style={{ backgroundColor: COLORS.surface, borderColor: COLORS.border }}
              >
                <div className="flex items-start justify-between mb-3">
                  <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: COLORS.muted }}>
                    {kpi.label}
                  </span>
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: kpi.bg, color: kpi.fg }}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                </div>
                <div className="font-mono text-2xl font-semibold" style={{ color: COLORS.text }}>
                  {kpi.value}
                </div>
                <div className="text-xs mt-1" style={{ color: COLORS.muted }}>
                  {kpi.sub}
                </div>
              </div>
            );
          })}
        </div>

        {/* Signature Horizontal "Today's Operational Timeline" */}
        <div
          className="rounded-[16px] p-[20px] border"
          style={{ backgroundColor: COLORS.surface, borderColor: COLORS.border }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
            <h2 className="text-[13px] font-semibold uppercase tracking-wider" style={{ color: COLORS.muted }}>
              Today's Operational Timeline
            </h2>
            <div className="flex items-center gap-4 text-xs" style={{ color: COLORS.muted }}>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS.primary }} />
                Clinical Milestone
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS.sage }} />
                Admin / System Event
              </span>
            </div>
          </div>

          <div className="overflow-x-auto pb-2">
            <div className="relative flex items-start justify-between min-w-[580px] px-4 pt-2">
              <div
                className="absolute left-8 right-8 top-[15px] h-[2px]"
                style={{ backgroundColor: COLORS.border }}
              />
              {OPERATIONAL_TIMELINE.map((node) => {
                const isSelected = selectedNode.id === node.id;
                const dotColor = node.type === 'clinical' ? COLORS.primary : COLORS.sage;
                return (
                  <button
                    key={node.id}
                    onClick={() => setSelectedTimelineId(node.id)}
                    className="relative z-10 flex flex-col items-center text-center group focus:outline-none w-32"
                  >
                    <div
                      className="w-4 h-4 rounded-full border-2 transition-transform group-hover:scale-110"
                      style={{
                        backgroundColor: dotColor,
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
                    <span className="text-xs font-medium mt-0.5 leading-snug" style={{ color: COLORS.text }}>
                      {node.title}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div
            className="mt-4 pt-4 border-t flex flex-col sm:flex-row sm:items-center justify-between gap-2"
            style={{ borderColor: COLORS.border }}
          >
            <div>
              <span className="font-mono text-xs font-semibold mr-2" style={{ color: COLORS.primary }}>
                {selectedNode.time}
              </span>
              <span className="text-sm font-semibold" style={{ color: COLORS.text }}>
                {selectedNode.title}
              </span>
              <p className="text-xs mt-1" style={{ color: COLORS.muted }}>
                {selectedNode.detail}
              </p>
            </div>
            <span
              className="text-[11px] font-medium px-2.5 py-1 rounded-full self-start sm:self-center shrink-0"
              style={{
                backgroundColor: selectedNode.type === 'clinical' ? COLORS.primaryLight : COLORS.sageLight,
                color: selectedNode.type === 'clinical' ? COLORS.primary : COLORS.sage,
              }}
            >
              {selectedNode.type === 'clinical' ? 'Clinical Ops' : 'System / Admin'}
            </span>
          </div>
        </div>

        {/* Quick Actions Card */}
        <div
          className="rounded-[16px] p-[20px] border flex flex-col md:flex-row md:items-center justify-between gap-4"
          style={{ backgroundColor: COLORS.surface, borderColor: COLORS.border }}
        >
          <div>
            <h2 className="text-[13px] font-semibold uppercase tracking-wider" style={{ color: COLORS.muted }}>
              Quick Actions
            </h2>
            <p className="text-xs mt-1" style={{ color: COLORS.muted }}>
              Common administrative workflows — every action is automatically recorded in the audit log.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => setCreateDocModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium text-white"
              style={{ backgroundColor: COLORS.primary }}
            >
              <Plus className="w-3.5 h-3.5" />
              Provision New Doctor
            </button>
            <button
              onClick={() => {
                setActiveTab('clinics');
                setAddClinicModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium border"
              style={{ borderColor: COLORS.border, color: COLORS.text, backgroundColor: COLORS.bg }}
            >
              <Building2 className="w-3.5 h-3.5" style={{ color: COLORS.primary }} />
              Add Clinic
            </button>
            <button
              onClick={() => setActiveTab('audit')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium border"
              style={{ borderColor: COLORS.border, color: COLORS.text, backgroundColor: COLORS.bg }}
            >
              <ShieldCheck className="w-3.5 h-3.5" style={{ color: COLORS.sage }} />
              Inspect Audit Logs
            </button>
          </div>
        </div>

        {/* Two-Column Lower Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Doctor Utilisation Snapshot */}
          <div
            className="rounded-[16px] p-[20px] border"
            style={{ backgroundColor: COLORS.surface, borderColor: COLORS.border }}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-[13px] font-semibold uppercase tracking-wider" style={{ color: COLORS.muted }}>
                Doctor Utilisation Snapshot
              </h2>
              <button
                onClick={() => setActiveTab('analytics')}
                className="inline-flex items-center gap-1 text-xs font-medium"
                style={{ color: COLORS.primary }}
              >
                Full analytics <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-4">
              {doctors
                .filter((d) => d.status === 'active')
                .slice(0, 4)
                .map((doc) => {
                  const pct = doc.publishedSlots > 0 ? Math.round((doc.bookedSlots / doc.publishedSlots) * 100) : 0;
                  return (
                    <div key={doc.id}>
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <div>
                          <span className="font-semibold" style={{ color: COLORS.text }}>
                            {doc.fullName}
                          </span>
                          <span className="ml-2" style={{ color: COLORS.muted }}>
                            {doc.specialization}
                          </span>
                        </div>
                        <span className="font-mono font-medium" style={{ color: COLORS.primary }}>
                          {doc.bookedSlots}/{doc.publishedSlots} ({pct}%)
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full overflow-hidden" style={{ backgroundColor: COLORS.bg }}>
                        <div
                          className="h-full rounded-full transition-all"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: pct >= 80 ? COLORS.primary : COLORS.sage,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>

          {/* Recent Security & Audit Activity */}
          <div
            className="rounded-[16px] p-[20px] border"
            style={{ backgroundColor: COLORS.surface, borderColor: COLORS.border }}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-[13px] font-semibold uppercase tracking-wider" style={{ color: COLORS.muted }}>
                Recent Security & Audit Activity
              </h2>
              <button
                onClick={() => setActiveTab('audit')}
                className="inline-flex items-center gap-1 text-xs font-medium"
                style={{ color: COLORS.primary }}
              >
                All logs <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="divide-y" style={{ borderColor: COLORS.border }}>
              {auditLogs.slice(0, 5).map((log) => (
                <div key={log.id} className="py-2.5 first:pt-0 last:pb-0 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs font-semibold" style={{ color: COLORS.text }}>
                        {log.actorName}
                      </span>
                      <span
                        className="font-mono text-[10px] px-1.5 py-0.5 rounded"
                        style={{
                          backgroundColor:
                            log.action.includes('REGENERATED') || log.action.includes('STATUS')
                              ? COLORS.amberLight
                              : COLORS.primaryLight,
                          color:
                            log.action.includes('REGENERATED') || log.action.includes('STATUS')
                              ? COLORS.amber
                              : COLORS.primary,
                        }}
                      >
                        {log.action}
                      </span>
                    </div>
                    <p className="text-xs truncate mt-0.5" style={{ color: COLORS.muted }}>
                      {log.details}
                    </p>
                  </div>
                  <span className="font-mono text-[11px] shrink-0" style={{ color: COLORS.muted }}>
                    {log.timestamp.split(' ')[1]}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  // ============================================================================
  // VIEW 2: DOCTORS
  // ============================================================================
  const renderDoctors = () => {
    const filteredDocs = doctors.filter((d) => {
      const matchSearch =
        !docSearch.trim() ||
        d.fullName.toLowerCase().includes(docSearch.toLowerCase()) ||
        d.email.toLowerCase().includes(docSearch.toLowerCase()) ||
        d.specialization.toLowerCase().includes(docSearch.toLowerCase());
      const matchSpec = docSpecFilter === 'All' || d.specialization === docSpecFilter;
      const matchClinic = docClinicFilter === 'All' || d.clinicId === docClinicFilter;
      const matchStatus = docStatusFilter === 'All' || d.status === docStatusFilter;
      return matchSearch && matchSpec && matchClinic && matchStatus;
    });

    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="font-heading text-[26px] font-semibold" style={{ color: COLORS.text }}>
              Doctor Provisioning & Directory
            </h1>
            <p className="text-sm mt-1" style={{ color: COLORS.muted }}>
              Doctors cannot self-signup. Admin creates accounts, issues one-time unique Doctor IDs, and manages access.
            </p>
          </div>
          <button
            onClick={() => setCreateDocModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-white shrink-0"
            style={{ backgroundColor: COLORS.primary }}
          >
            <Plus className="w-4 h-4" />
            Provision Doctor
          </button>
        </div>

        {/* Filter Bar */}
        <div
          className="rounded-[16px] p-[20px] border grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
          style={{ backgroundColor: COLORS.surface, borderColor: COLORS.border }}
        >
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2" style={{ color: COLORS.muted }} />
            <input
              type="text"
              value={docSearch}
              onChange={(e) => setDocSearch(e.target.value)}
              placeholder="Search name, email, specialty..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border text-sm focus:outline-none"
              style={{ backgroundColor: COLORS.bg, borderColor: COLORS.border, color: COLORS.text }}
            />
          </div>

          <select
            value={docSpecFilter}
            onChange={(e) => setDocSpecFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border text-sm focus:outline-none"
            style={{ backgroundColor: COLORS.bg, borderColor: COLORS.border, color: COLORS.text }}
          >
            <option value="All">All Specializations</option>
            {departments.map((dep) => (
              <option key={dep.id} value={dep.name}>
                {dep.name}
              </option>
            ))}
          </select>

          <select
            value={docClinicFilter}
            onChange={(e) => setDocClinicFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border text-sm focus:outline-none"
            style={{ backgroundColor: COLORS.bg, borderColor: COLORS.border, color: COLORS.text }}
          >
            <option value="All">All Clinics</option>
            {clinics.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={docStatusFilter}
            onChange={(e) => setDocStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border text-sm focus:outline-none"
            style={{ backgroundColor: COLORS.bg, borderColor: COLORS.border, color: COLORS.text }}
          >
            <option value="All">All Statuses</option>
            <option value="active">Active</option>
            <option value="deactivated">Deactivated</option>
          </select>
        </div>

        {/* Doctor Directory List */}
        <div className="space-y-3">
          {filteredDocs.map((doc) => {
            const isActive = doc.status === 'active';
            const utilPct = doc.publishedSlots > 0 ? Math.round((doc.bookedSlots / doc.publishedSlots) * 100) : 0;
            return (
              <div
                key={doc.id}
                className="rounded-[16px] p-[20px] border flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                style={{ backgroundColor: COLORS.surface, borderColor: COLORS.border }}
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-base font-semibold" style={{ color: COLORS.text }}>
                      {doc.fullName}
                    </span>
                    <span
                      className="text-xs font-medium px-2.5 py-0.5 rounded-full"
                      style={{
                        backgroundColor: isActive ? COLORS.primaryLight : COLORS.amberLight,
                        color: isActive ? COLORS.primary : COLORS.amber,
                      }}
                    >
                      {isActive ? 'Active' : 'Deactivated'}
                    </span>
                    <span
                      className="font-mono text-xs px-2 py-0.5 rounded-md border"
                      style={{ backgroundColor: COLORS.bg, borderColor: COLORS.border, color: COLORS.muted }}
                      title="Unique Doctor ID is only shown once at creation or regeneration"
                    >
                      {doc.uniqueDoctorIdMasked}
                    </span>
                  </div>

                  <div className="text-xs" style={{ color: COLORS.muted }}>
                    <span className="font-medium" style={{ color: COLORS.text }}>
                      {doc.specialization}
                    </span>{' '}
                    · {doc.qualification} · {clinicMap[doc.clinicId]?.name || 'Unassigned'}
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs font-mono" style={{ color: COLORS.muted }}>
                    <span>{doc.email}</span>
                    <span>
                      Slots: {doc.bookedSlots}/{doc.publishedSlots} ({utilPct}%)
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    onClick={() => {
                      setRegenTargetDoc(doc);
                      setRegenRevealedId(null);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium"
                    style={{ backgroundColor: COLORS.primaryLight, color: COLORS.primary }}
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Regenerate ID
                  </button>

                  <button
                    onClick={() => {
                      setEditTargetDoc(doc);
                      setEditForm({ clinicId: doc.clinicId, specialization: doc.specialization });
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border"
                    style={{ borderColor: COLORS.border, color: COLORS.text }}
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    Edit
                  </button>

                  <button
                    onClick={() => handleToggleDoctorStatus(doc)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium"
                    style={{
                      backgroundColor: isActive ? COLORS.amberLight : COLORS.sageLight,
                      color: isActive ? COLORS.amber : COLORS.sage,
                    }}
                  >
                    <Power className="w-3.5 h-3.5" />
                    {isActive ? 'Deactivate' : 'Reactivate'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // ============================================================================
  // VIEW 3: CLINICS & DEPTS
  // ============================================================================
  const renderClinicsAndDepts = () => (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-heading text-[26px] font-semibold" style={{ color: COLORS.text }}>
            Clinics & Departments
          </h1>
          <p className="text-sm mt-1" style={{ color: COLORS.muted }}>
            Manage physical clinic locations and clinical specializations across your network.
          </p>
        </div>

        <div
          className="inline-flex p-1 rounded-xl border self-start sm:self-auto"
          style={{ backgroundColor: COLORS.surface, borderColor: COLORS.border }}
        >
          {[
            { id: 'clinics', label: `Clinics (${clinics.length})` },
            { id: 'departments', label: `Departments (${departments.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setClinicSubTab(tab.id)}
              className="px-3.5 py-1.5 rounded-lg text-xs font-medium"
              style={{
                backgroundColor: clinicSubTab === tab.id ? COLORS.primaryLight : 'transparent',
                color: clinicSubTab === tab.id ? COLORS.primary : COLORS.muted,
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {clinicSubTab === 'clinics' ? (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              onClick={() => setAddClinicModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-white"
              style={{ backgroundColor: COLORS.primary }}
            >
              <Plus className="w-4 h-4" />
              Add Clinic
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {clinics.map((clinic) => {
              const assignedCount = doctors.filter((d) => d.clinicId === clinic.id).length;
              return (
                <div
                  key={clinic.id}
                  className="rounded-[16px] p-[20px] border flex flex-col justify-between gap-4"
                  style={{ backgroundColor: COLORS.surface, borderColor: COLORS.border }}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-mono text-xs" style={{ color: COLORS.muted }}>
                        {clinic.id}
                      </span>
                      <span
                        className="text-[11px] font-medium px-2.5 py-0.5 rounded-full"
                        style={{ backgroundColor: COLORS.primaryLight, color: COLORS.primary }}
                      >
                        Active
                      </span>
                    </div>
                    <h3 className="font-heading text-lg font-semibold mt-2" style={{ color: COLORS.text }}>
                      {clinic.name}
                    </h3>
                    <p className="text-xs mt-1 leading-relaxed" style={{ color: COLORS.muted }}>
                      {clinic.address}
                    </p>
                  </div>

                  <div
                    className="pt-3 border-t grid grid-cols-2 gap-2"
                    style={{ borderColor: COLORS.border }}
                  >
                    <div>
                      <div className="text-[11px] uppercase tracking-wider" style={{ color: COLORS.muted }}>
                        Assigned Doctors
                      </div>
                      <div className="font-mono text-lg font-semibold" style={{ color: COLORS.text }}>
                        {assignedCount}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] uppercase tracking-wider" style={{ color: COLORS.muted }}>
                        Active Slots Today
                      </div>
                      <div className="font-mono text-lg font-semibold" style={{ color: COLORS.primary }}>
                        {clinic.activeSlotsToday}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Add Department Inline Form */}
          <form
            onSubmit={handleAddDepartment}
            className="rounded-[16px] p-[20px] border flex flex-col sm:flex-row gap-3"
            style={{ backgroundColor: COLORS.surface, borderColor: COLORS.border }}
          >
            <input
              type="text"
              value={newDeptName}
              onChange={(e) => setNewDeptName(e.target.value)}
              placeholder="Add new clinical department (e.g., Endocrinology, ENT)..."
              className="flex-1 px-3.5 py-2 rounded-xl border text-sm focus:outline-none"
              style={{ backgroundColor: COLORS.bg, borderColor: COLORS.border, color: COLORS.text }}
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-white shrink-0"
              style={{ backgroundColor: COLORS.primary }}
            >
              <Plus className="w-4 h-4" />
              Add Department
            </button>
          </form>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {departments.map((dep) => {
              const docCount = doctors.filter((d) => d.specialization === dep.name).length;
              return (
                <div
                  key={dep.id}
                  className="rounded-[16px] p-[20px] border flex items-center justify-between gap-3"
                  style={{ backgroundColor: COLORS.surface, borderColor: COLORS.border }}
                >
                  <div>
                    <div className="font-mono text-[11px]" style={{ color: COLORS.muted }}>
                      {dep.id}
                    </div>
                    <div className="text-base font-semibold mt-0.5" style={{ color: COLORS.text }}>
                      {dep.name}
                    </div>
                    <div className="text-xs mt-1" style={{ color: COLORS.muted }}>
                      <span className="font-mono font-medium" style={{ color: COLORS.primary }}>
                        {docCount}
                      </span>{' '}
                      doctor(s) ·{' '}
                      <span className="font-mono font-medium" style={{ color: COLORS.text }}>
                        {dep.avgWeeklyApts}
                      </span>{' '}
                      apts/wk
                    </div>
                  </div>
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                    style={{ backgroundColor: COLORS.sageLight, color: COLORS.sage }}
                  >
                    <Layers className="w-4 h-4" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );

  // ============================================================================
  // VIEW 4: ANALYTICS
  // ============================================================================
  const renderAnalytics = () => {
    const data = ANALYTICS_DATASETS[analyticsRange];
    const maxVal = Math.max(
      ...data.series.map((s) => Math.max(s.confirmed, s.completed, s.cancelled)),
      10
    );
    const medPct = Math.round((data.mediconnectRecords / data.totalRecords) * 100);
    const selfPct = 100 - medPct;

    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="font-heading text-[26px] font-semibold" style={{ color: COLORS.text }}>
              Usage & Clinical Analytics
            </h1>
            <p className="text-sm mt-1" style={{ color: COLORS.muted }}>
              Appointment throughput, clinician slot utilisation, and Health Record Vault AI adoption.
            </p>
          </div>

          <div
            className="inline-flex p-1 rounded-xl border self-start sm:self-auto"
            style={{ backgroundColor: COLORS.surface, borderColor: COLORS.border }}
          >
            {[
              { id: '7d', label: '7 Days' },
              { id: '30d', label: '30 Days' },
              { id: 'quarter', label: 'Quarter' },
            ].map((r) => (
              <button
                key={r.id}
                onClick={() => setAnalyticsRange(r.id)}
                className="px-3.5 py-1.5 rounded-lg text-xs font-medium"
                style={{
                  backgroundColor: analyticsRange === r.id ? COLORS.primaryLight : 'transparent',
                  color: analyticsRange === r.id ? COLORS.primary : COLORS.muted,
                }}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-[16px] p-[20px] border" style={{ backgroundColor: COLORS.surface, borderColor: COLORS.border }}>
            <div className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: COLORS.muted }}>
              Total Appointments ({data.label})
            </div>
            <div className="font-mono text-2xl font-semibold mt-2" style={{ color: COLORS.text }}>
              {data.totalAppointments}
            </div>
          </div>
          <div className="rounded-[16px] p-[20px] border" style={{ backgroundColor: COLORS.surface, borderColor: COLORS.border }}>
            <div className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: COLORS.muted }}>
              Completion Rate
            </div>
            <div className="font-mono text-2xl font-semibold mt-2" style={{ color: COLORS.primary }}>
              {data.completionRate}
            </div>
          </div>
          <div className="rounded-[16px] p-[20px] border" style={{ backgroundColor: COLORS.surface, borderColor: COLORS.border }}>
            <div className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: COLORS.muted }}>
              AI Clinical Queries
            </div>
            <div className="font-mono text-2xl font-semibold mt-2" style={{ color: COLORS.sage }}>
              {data.aiQueries}
            </div>
          </div>
        </div>

        {/* Custom SVG Appointment Volume Bar Chart */}
        <div
          className="rounded-[16px] p-[20px] border"
          style={{ backgroundColor: COLORS.surface, borderColor: COLORS.border }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
            <h2 className="text-[13px] font-semibold uppercase tracking-wider" style={{ color: COLORS.muted }}>
              Appointment Volume · {data.label}
            </h2>
            <div className="flex items-center gap-4 text-xs" style={{ color: COLORS.muted }}>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: COLORS.primary }} />
                Confirmed
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: COLORS.sage }} />
                Completed
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: COLORS.amber }} />
                Cancelled
              </span>
            </div>
          </div>

          <div className="relative overflow-x-auto">
            <svg viewBox="0 0 640 220" className="w-full min-w-[480px] h-56">
              {/* Horizontal Grid Lines */}
              {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
                const y = 185 - ratio * 155;
                const val = Math.round(maxVal * ratio);
                return (
                  <g key={i}>
                    <line x1="42" y1={y} x2="625" y2={y} stroke={COLORS.border} strokeDasharray="3 3" />
                    <text
                      x="34"
                      y={y + 4}
                      textAnchor="end"
                      fill={COLORS.muted}
                      fontSize="10"
                      fontFamily="IBM Plex Mono, monospace"
                    >
                      {val}
                    </text>
                  </g>
                );
              })}

              {/* Grouped Bars */}
              {data.series.map((item, idx) => {
                const groupWidth = 570 / data.series.length;
                const xCenter = 48 + idx * groupWidth + groupWidth / 2;
                const barW = Math.min(18, groupWidth / 5);
                const hConf = (item.confirmed / maxVal) * 155;
                const hComp = (item.completed / maxVal) * 155;
                const hCanc = (item.cancelled / maxVal) * 155;

                return (
                  <g
                    key={item.label}
                    onMouseEnter={() => setHoveredBarIdx(idx)}
                    onMouseLeave={() => setHoveredBarIdx(null)}
                    className="cursor-pointer"
                  >
                    <rect
                      x={xCenter - barW * 1.6}
                      y={185 - hConf}
                      width={barW}
                      height={hConf}
                      rx="3"
                      fill={COLORS.primary}
                      opacity={hoveredBarIdx === null || hoveredBarIdx === idx ? 1 : 0.45}
                    />
                    <rect
                      x={xCenter - barW * 0.5}
                      y={185 - hComp}
                      width={barW}
                      height={hComp}
                      rx="3"
                      fill={COLORS.sage}
                      opacity={hoveredBarIdx === null || hoveredBarIdx === idx ? 1 : 0.45}
                    />
                    <rect
                      x={xCenter + barW * 0.6}
                      y={185 - hCanc}
                      width={barW}
                      height={hCanc}
                      rx="3"
                      fill={COLORS.amber}
                      opacity={hoveredBarIdx === null || hoveredBarIdx === idx ? 1 : 0.45}
                    />
                    <text
                      x={xCenter}
                      y="206"
                      textAnchor="middle"
                      fill={COLORS.muted}
                      fontSize="11"
                      fontFamily="IBM Plex Mono, monospace"
                    >
                      {item.label}
                    </text>
                  </g>
                );
              })}
            </svg>

            {hoveredBarIdx !== null && data.series[hoveredBarIdx] && (
              <div
                className="mt-2 inline-flex flex-wrap items-center gap-3 px-3 py-1.5 rounded-lg border text-xs font-mono"
                style={{ backgroundColor: COLORS.bg, borderColor: COLORS.border, color: COLORS.text }}
              >
                <span className="font-semibold">{data.series[hoveredBarIdx].label}:</span>
                <span style={{ color: COLORS.primary }}>
                  Confirmed {data.series[hoveredBarIdx].confirmed}
                </span>
                <span style={{ color: COLORS.sage }}>
                  Completed {data.series[hoveredBarIdx].completed}
                </span>
                <span style={{ color: COLORS.amber }}>
                  Cancelled {data.series[hoveredBarIdx].cancelled}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Lower Analytics Split */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Appointment Volume by Department */}
          <div
            className="rounded-[16px] p-[20px] border"
            style={{ backgroundColor: COLORS.surface, borderColor: COLORS.border }}
          >
            <h2 className="text-[13px] font-semibold uppercase tracking-wider mb-4" style={{ color: COLORS.muted }}>
              Appointment Volume by Department
            </h2>
            <div className="space-y-3.5">
              {departments.map((dep) => {
                const maxDep = Math.max(...departments.map((d) => d.avgWeeklyApts), 1);
                const pct = Math.round((dep.avgWeeklyApts / maxDep) * 100);
                return (
                  <div key={dep.id}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="font-medium" style={{ color: COLORS.text }}>
                        {dep.name}
                      </span>
                      <span className="font-mono" style={{ color: COLORS.muted }}>
                        {dep.avgWeeklyApts} / wk
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full overflow-hidden" style={{ backgroundColor: COLORS.bg }}>
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${pct}%`, backgroundColor: COLORS.primary }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Record Vault & AI Usage */}
          <div
            className="rounded-[16px] p-[20px] border flex flex-col justify-between gap-4"
            style={{ backgroundColor: COLORS.surface, borderColor: COLORS.border }}
          >
            <div>
              <h2 className="text-[13px] font-semibold uppercase tracking-wider mb-4" style={{ color: COLORS.muted }}>
                Health Record Vault & AI Usage
              </h2>
              <div className="grid grid-cols-2 gap-3 mb-5">
                <div className="p-3.5 rounded-xl border" style={{ backgroundColor: COLORS.bg, borderColor: COLORS.border }}>
                  <div className="text-[11px] uppercase" style={{ color: COLORS.muted }}>
                    Total Records
                  </div>
                  <div className="font-mono text-xl font-semibold mt-1" style={{ color: COLORS.text }}>
                    {data.totalRecords}
                  </div>
                </div>
                <div className="p-3.5 rounded-xl border" style={{ backgroundColor: COLORS.bg, borderColor: COLORS.border }}>
                  <div className="text-[11px] uppercase" style={{ color: COLORS.muted }}>
                    AI Queries ({data.label})
                  </div>
                  <div className="font-mono text-xl font-semibold mt-1" style={{ color: COLORS.primary }}>
                    {data.aiQueries}
                  </div>
                </div>
              </div>

              <div className="text-xs font-medium mb-2" style={{ color: COLORS.text }}>
                Record Source Breakdown
              </div>
              <div className="w-full h-3 rounded-full overflow-hidden flex" style={{ backgroundColor: COLORS.bg }}>
                <div style={{ width: `${medPct}%`, backgroundColor: COLORS.primary }} />
                <div style={{ width: `${selfPct}%`, backgroundColor: COLORS.sage }} />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 mt-3">
                <span
                  className="text-xs font-medium px-2.5 py-1 rounded-full"
                  style={{ backgroundColor: COLORS.primaryLight, color: COLORS.primary }}
                >
                  MediConnect · <span className="font-mono">{data.mediconnectRecords} ({medPct}%)</span>
                </span>
                <span
                  className="text-xs font-medium px-2.5 py-1 rounded-full"
                  style={{ backgroundColor: COLORS.sageLight, color: COLORS.sage }}
                >
                  Self-uploaded · <span className="font-mono">{data.selfUploadedRecords} ({selfPct}%)</span>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Doctor Utilisation Table */}
        <div
          className="rounded-[16px] p-[20px] border"
          style={{ backgroundColor: COLORS.surface, borderColor: COLORS.border }}
        >
          <h2 className="text-[13px] font-semibold uppercase tracking-wider mb-4" style={{ color: COLORS.muted }}>
            Doctor Slot Utilisation
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b text-[11px] uppercase tracking-wider" style={{ borderColor: COLORS.border, color: COLORS.muted }}>
                  <th className="py-2.5 pr-4">Doctor</th>
                  <th className="py-2.5 pr-4">Clinic</th>
                  <th className="py-2.5 pr-4">Booked / Published</th>
                  <th className="py-2.5 pr-4">Utilisation</th>
                  <th className="py-2.5">Rating</th>
                </tr>
              </thead>
              <tbody className="divide-y text-sm" style={{ borderColor: COLORS.border }}>
                {doctors.map((doc) => {
                  const pct = doc.publishedSlots > 0 ? Math.round((doc.bookedSlots / doc.publishedSlots) * 100) : 0;
                  return (
                    <tr key={doc.id}>
                      <td className="py-3 pr-4 font-medium" style={{ color: COLORS.text }}>
                        {doc.fullName}
                        <div className="text-xs font-normal" style={{ color: COLORS.muted }}>
                          {doc.specialization}
                        </div>
                      </td>
                      <td className="py-3 pr-4 text-xs" style={{ color: COLORS.muted }}>
                        {clinicMap[doc.clinicId]?.name}
                      </td>
                      <td className="py-3 pr-4 font-mono text-xs" style={{ color: COLORS.text }}>
                        {doc.bookedSlots} / {doc.publishedSlots}
                      </td>
                      <td className="py-3 pr-4 w-44">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-2 rounded-full overflow-hidden" style={{ backgroundColor: COLORS.bg }}>
                            <div
                              className="h-full rounded-full"
                              style={{ width: `${pct}%`, backgroundColor: COLORS.primary }}
                            />
                          </div>
                          <span className="font-mono text-xs w-9 text-right" style={{ color: COLORS.primary }}>
                            {pct}%
                          </span>
                        </div>
                      </td>
                      <td className="py-3 font-mono text-xs font-semibold" style={{ color: COLORS.text }}>
                        {doc.rating.toFixed(1)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  // ============================================================================
  // VIEW 5: AUDIT LOGS
  // ============================================================================
  const renderAuditLogs = () => {
    const filteredLogs = auditLogs.filter((log) => {
      const matchSearch =
        !auditSearch.trim() ||
        log.actorName.toLowerCase().includes(auditSearch.toLowerCase()) ||
        log.entityId.toLowerCase().includes(auditSearch.toLowerCase()) ||
        log.action.toLowerCase().includes(auditSearch.toLowerCase()) ||
        log.details.toLowerCase().includes(auditSearch.toLowerCase());
      const matchAction = auditActionFilter === 'All' || log.action === auditActionFilter;
      const matchRole = auditRoleFilter === 'All' || log.actorRole === auditRoleFilter;
      return matchSearch && matchAction && matchRole;
    });

    return (
      <div className="space-y-6">
        <div>
          <h1 className="font-heading text-[26px] font-semibold" style={{ color: COLORS.text }}>
            System Audit Logs
          </h1>
          <p className="text-sm mt-1" style={{ color: COLORS.muted }}>
            Immutable trail of logins, doctor provisioning, ID rotations, prescription issuances, and patient vault accesses.
          </p>
        </div>

        {/* Filters */}
        <div
          className="rounded-[16px] p-[20px] border grid grid-cols-1 md:grid-cols-3 gap-3"
          style={{ backgroundColor: COLORS.surface, borderColor: COLORS.border }}
        >
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2" style={{ color: COLORS.muted }} />
            <input
              type="text"
              value={auditSearch}
              onChange={(e) => setAuditSearch(e.target.value)}
              placeholder="Search actor, entity ID, or action..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border text-sm focus:outline-none"
              style={{ backgroundColor: COLORS.bg, borderColor: COLORS.border, color: COLORS.text }}
            />
          </div>

          <select
            value={auditActionFilter}
            onChange={(e) => setAuditActionFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border text-sm focus:outline-none"
            style={{ backgroundColor: COLORS.bg, borderColor: COLORS.border, color: COLORS.text }}
          >
            <option value="All">All Action Types</option>
            <option value="LOGIN">LOGIN</option>
            <option value="DOCTOR_CREATED">DOCTOR_CREATED</option>
            <option value="DOCTOR_ID_REGENERATED">DOCTOR_ID_REGENERATED</option>
            <option value="DOCTOR_STATUS_CHANGED">DOCTOR_STATUS_CHANGED</option>
            <option value="RECORD_VIEWED">RECORD_VIEWED</option>
            <option value="PRESCRIPTION_CREATED">PRESCRIPTION_CREATED</option>
            <option value="CLINIC_CREATED">CLINIC_CREATED</option>
          </select>

          <select
            value={auditRoleFilter}
            onChange={(e) => setAuditRoleFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border text-sm focus:outline-none"
            style={{ backgroundColor: COLORS.bg, borderColor: COLORS.border, color: COLORS.text }}
          >
            <option value="All">All Roles</option>
            <option value="admin">Admin</option>
            <option value="doctor">Doctor</option>
            <option value="patient">Patient</option>
          </select>
        </div>

        {/* Live Audit Table */}
        <div
          className="rounded-[16px] p-[20px] border overflow-hidden"
          style={{ backgroundColor: COLORS.surface, borderColor: COLORS.border }}
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b text-[11px] uppercase tracking-wider" style={{ borderColor: COLORS.border, color: COLORS.muted }}>
                  <th className="py-2.5 pr-4">Timestamp</th>
                  <th className="py-2.5 pr-4">Actor</th>
                  <th className="py-2.5 pr-4">Action</th>
                  <th className="py-2.5 pr-4">Entity & ID</th>
                  <th className="py-2.5">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y text-sm" style={{ borderColor: COLORS.border }}>
                {filteredLogs.map((log) => {
                  const isExpanded = expandedAuditId === log.id;
                  const isAmberAction =
                    log.action === 'DOCTOR_ID_REGENERATED' || log.action === 'DOCTOR_STATUS_CHANGED';

                  return (
                    <React.Fragment key={log.id}>
                      <tr
                        onClick={() => setExpandedAuditId(isExpanded ? null : log.id)}
                        className="cursor-pointer transition-colors hover:bg-[#F4F6F4]/60"
                      >
                        <td className="py-3 pr-4 font-mono text-xs whitespace-nowrap" style={{ color: COLORS.muted }}>
                          {log.timestamp}
                        </td>
                        <td className="py-3 pr-4 whitespace-nowrap">
                          <div className="font-medium text-xs" style={{ color: COLORS.text }}>
                            {log.actorName}
                          </div>
                          <span
                            className="font-mono text-[10px] uppercase"
                            style={{ color: COLORS.sage }}
                          >
                            {log.actorRole}
                          </span>
                        </td>
                        <td className="py-3 pr-4 whitespace-nowrap">
                          <span
                            className="font-mono text-[11px] font-medium px-2 py-0.5 rounded-md"
                            style={{
                              backgroundColor: isAmberAction ? COLORS.amberLight : COLORS.primaryLight,
                              color: isAmberAction ? COLORS.amber : COLORS.primary,
                            }}
                          >
                            {log.action}
                          </span>
                        </td>
                        <td className="py-3 pr-4 font-mono text-xs whitespace-nowrap" style={{ color: COLORS.text }}>
                          {log.entity} · <span style={{ color: COLORS.primary }}>{log.entityId}</span>
                        </td>
                        <td className="py-3 text-xs" style={{ color: COLORS.muted }}>
                          <div className="flex items-center justify-between gap-2">
                            <span>{log.details}</span>
                            {isExpanded ? (
                              <ChevronUp className="w-4 h-4 shrink-0" />
                            ) : (
                              <ChevronDown className="w-4 h-4 shrink-0" />
                            )}
                          </div>
                        </td>
                      </tr>

                      {isExpanded && (
                        <tr>
                          <td colSpan={5} className="pb-4 pt-1">
                            <div
                              className="p-3.5 rounded-xl border space-y-2 text-xs"
                              style={{ backgroundColor: COLORS.bg, borderColor: COLORS.border }}
                            >
                              <div className="flex flex-wrap items-center gap-4 font-mono text-[11px]">
                                <span>
                                  <strong style={{ color: COLORS.muted }}>IP:</strong> {log.ip}
                                </span>
                                <span style={{ color: COLORS.primary }}>
                                  <strong>Verification:</strong> {log.verification}
                                </span>
                              </div>
                              <pre
                                className="p-2.5 rounded-lg border font-mono text-[11px] overflow-x-auto"
                                style={{ backgroundColor: COLORS.surface, borderColor: COLORS.border, color: COLORS.text }}
                              >
                                {JSON.stringify(log.metadata, null, 2)}
                              </pre>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  // ============================================================================
  // VIEW 6: PROFILE & SECURITY POSTURE
  // ============================================================================
  const renderProfile = () => (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-[26px] font-semibold" style={{ color: COLORS.text }}>
          Admin Profile & Security Posture
        </h1>
        <p className="text-sm mt-1" style={{ color: COLORS.muted }}>
          Pre-provisioned system administrator credentials and MediConnect platform security controls.
        </p>
      </div>

      {/* Admin Identity Card */}
      <div
        className="rounded-[16px] p-[20px] border"
        style={{ backgroundColor: COLORS.surface, borderColor: COLORS.border }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b" style={{ borderColor: COLORS.border }}>
          <div className="flex items-center gap-4">
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center text-white font-heading text-xl font-semibold"
              style={{ backgroundColor: COLORS.primaryDeep }}
            >
              MN
            </div>
            <div>
              <h2 className="font-heading text-xl font-semibold" style={{ color: COLORS.text }}>
                {ADMIN_PROFILE.name}
              </h2>
              <p className="text-sm" style={{ color: COLORS.muted }}>
                {ADMIN_PROFILE.role} · {ADMIN_PROFILE.region}
              </p>
            </div>
          </div>
          <span
            className="font-mono text-xs px-3 py-1.5 rounded-full self-start sm:self-center"
            style={{ backgroundColor: COLORS.primaryLight, color: COLORS.primary }}
          >
            {ADMIN_PROFILE.adminId}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-5 text-sm">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: COLORS.muted }}>
              Admin Email
            </div>
            <div className="mt-1 font-medium" style={{ color: COLORS.text }}>
              {ADMIN_PROFILE.email}
            </div>
          </div>
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: COLORS.muted }}>
              Last Login
            </div>
            <div className="mt-1 font-mono text-xs" style={{ color: COLORS.text }}>
              {ADMIN_PROFILE.lastLogin}
            </div>
          </div>
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: COLORS.muted }}>
              Provisioning Model
            </div>
            <div className="mt-1 text-xs font-medium" style={{ color: COLORS.sage }}>
              Pre-provisioned · No Public Signup
            </div>
          </div>
        </div>
      </div>

      {/* Security & Compliance Policy Card */}
      <div
        className="rounded-[16px] p-[20px] border"
        style={{ backgroundColor: COLORS.surface, borderColor: COLORS.border }}
      >
        <h2 className="text-[13px] font-semibold uppercase tracking-wider mb-4" style={{ color: COLORS.muted }}>
          Security & Compliance Policy (Non-Negotiable)
        </h2>
        <div className="divide-y" style={{ borderColor: COLORS.border }}>
          {[
            {
              title: 'Doctor Auth Spec',
              desc: 'unique_doctor_id required on every doctor login (one-time activation path ready)',
              badge: 'Enforced',
            },
            {
              title: 'Rate Limiting on /auth/*',
              desc: 'Brute-force protection active on patient, doctor, and admin login endpoints',
              badge: 'Active',
            },
            {
              title: 'Soft-Delete Policy (deleted_at)',
              desc: 'Enforced on all medical_records and user tables — zero hard deletes permitted',
              badge: 'Enforced',
            },
            {
              title: 'Consent Boundary',
              desc: 'Active/booked appointment verified server-side before any ChromaDB or vault query',
              badge: 'Verified',
            },
            {
              title: 'Encryption Standard',
              desc: 'TLS 1.3 in transit + AES-256 encryption at rest; PII stripped before LLM calls',
              badge: 'Active',
            },
          ].map((item) => (
            <div key={item.title} className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="text-sm font-semibold" style={{ color: COLORS.text }}>
                  {item.title}
                </div>
                <div className="text-xs mt-0.5" style={{ color: COLORS.muted }}>
                  {item.desc}
                </div>
              </div>
              <span
                className="text-[11px] font-medium px-2.5 py-1 rounded-full self-start sm:self-center shrink-0"
                style={{ backgroundColor: COLORS.primaryLight, color: COLORS.primary }}
              >
                {item.badge}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Notification / Audit Alert Preferences */}
      <div
        className="rounded-[16px] p-[20px] border"
        style={{ backgroundColor: COLORS.surface, borderColor: COLORS.border }}
      >
        <div className="flex items-center gap-2 mb-4">
          <Bell className="w-4 h-4" style={{ color: COLORS.primary }} />
          <h2 className="text-[13px] font-semibold uppercase tracking-wider" style={{ color: COLORS.muted }}>
            Audit & Security Alert Preferences
          </h2>
        </div>

        <div className="space-y-3">
          {[
            { key: 'failedLoginAlerts', label: 'Alert on repeated failed doctor/admin login attempts' },
            { key: 'doctorIdRegenAlerts', label: 'Email confirmation whenever a unique Doctor ID is regenerated' },
            { key: 'dailyUtilisationDigest', label: 'Daily clinic slot utilisation & completion digest' },
            { key: 'vaultAnomalyAlerts', label: 'Flag unusual high-volume patient vault queries' },
          ].map((pref) => {
            const on = alertPrefs[pref.key];
            return (
              <div key={pref.key} className="flex items-center justify-between gap-4 py-1">
                <span className="text-sm" style={{ color: COLORS.text }}>
                  {pref.label}
                </span>
                <button
                  type="button"
                  onClick={() => setAlertPrefs((p) => ({ ...p, [pref.key]: !p[pref.key] }))}
                  className="w-11 h-6 rounded-full p-0.5 transition-colors shrink-0"
                  style={{ backgroundColor: on ? COLORS.primary : COLORS.border }}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white transition-transform ${
                      on ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );

  // ============================================================================
  // SHELL & MODALS
  // ============================================================================
  return (
    <div className="min-h-screen flex" style={{ backgroundColor: COLORS.bg, color: COLORS.text }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600&family=IBM+Plex+Mono:wght@400;500;600&family=Inter:wght@400;500;600&display=swap');
        body { font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; }
        .font-heading { font-family: 'Fraunces', Georgia, serif; }
        .font-mono { font-family: 'IBM Plex Mono', ui-monospace, SFMono-Regular, monospace; }
      `}</style>

      {/* Mobile Backdrop */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 bg-black/25 z-40 lg:hidden"
        />
      )}

      {/* Fixed Left Sidebar (232px) */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-[232px] shrink-0 border-r flex flex-col justify-between transition-transform duration-200 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
        style={{ backgroundColor: COLORS.surface, borderColor: COLORS.border }}
      >
        <div>
          <div className="h-16 px-5 flex items-center justify-between border-b" style={{ borderColor: COLORS.border }}>
            <div className="flex items-center gap-2.5">
              <div
                className="w-8 h-8 rounded-xl flex items-center justify-center text-white"
                style={{ backgroundColor: COLORS.primaryDeep }}
              >
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <div className="font-heading text-base font-semibold leading-none" style={{ color: COLORS.text }}>
                  MediConnect
                </div>
                <div className="text-[10px] font-mono uppercase tracking-wider mt-0.5" style={{ color: COLORS.primary }}>
                  Admin Console
                </div>
              </div>
            </div>
            <button onClick={() => setMobileMenuOpen(false)} className="lg:hidden p-1" style={{ color: COLORS.muted }}>
              <X className="w-5 h-5" />
            </button>
          </div>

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

        <div className="p-4 border-t" style={{ borderColor: COLORS.border }}>
          <div className="flex items-center gap-2.5">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center text-xs font-semibold text-white shrink-0"
              style={{ backgroundColor: COLORS.primaryDeep }}
            >
              MN
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs font-semibold truncate" style={{ color: COLORS.text }}>
                  {ADMIN_PROFILE.name}
                </div>
                <button
                  type="button"
                  onClick={onLogout}
                  className="shrink-0 rounded-[10px] border px-3 py-1.5 text-xs font-semibold"
                  style={{
                    minHeight: 32,
                    borderColor: COLORS.border,
                    backgroundColor: COLORS.surface,
                    color: COLORS.primary,
                  }}
                >
                  Sign out
                </button>
              </div>
              <div className="font-mono text-[11px] truncate" style={{ color: COLORS.muted }}>
                {ADMIN_PROFILE.adminId}
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header
          className="lg:hidden sticky top-0 z-30 h-14 px-4 border-b flex items-center justify-between"
          style={{ backgroundColor: COLORS.surface, borderColor: COLORS.border }}
        >
          <button onClick={() => setMobileMenuOpen(true)} className="p-2 -ml-2" style={{ color: COLORS.text }}>
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-heading text-base font-semibold">MediConnect Admin</span>
          <span className="font-mono text-xs" style={{ color: COLORS.primary }}>
            {ADMIN_PROFILE.adminId}
          </span>
        </header>

        <main className="flex-1 w-full max-w-6xl mx-auto p-4 sm:p-6 lg:p-8">
          {activeTab === 'overview' && renderOverview()}
          {activeTab === 'doctors' && renderDoctors()}
          {activeTab === 'clinics' && renderClinicsAndDepts()}
          {activeTab === 'analytics' && renderAnalytics()}
          {activeTab === 'audit' && renderAuditLogs()}
          {activeTab === 'profile' && renderProfile()}
        </main>
      </div>

      {/* ====================================================================
          MODAL 1: PROVISION DOCTOR + ONE-TIME CREDENTIAL REVEAL
         ==================================================================== */}
      {createDocModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div
            className="w-full max-w-lg rounded-[16px] border overflow-hidden"
            style={{ backgroundColor: COLORS.surface, borderColor: COLORS.border }}
          >
            <div className="px-5 py-4 border-b flex items-center justify-between" style={{ borderColor: COLORS.border }}>
              <h3 className="font-heading text-lg font-semibold" style={{ color: COLORS.text }}>
                {createdDoctorReveal ? 'One-Time Credential Reveal' : 'Provision New Doctor'}
              </h3>
              <button onClick={closeCreateDoctorModal} style={{ color: COLORS.muted }}>
                <X className="w-5 h-5" />
              </button>
            </div>

            {!createdDoctorReveal ? (
              <form onSubmit={handleProvisionDoctor} className="p-5 space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: COLORS.muted }}>
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={docForm.fullName}
                      onChange={(e) => setDocForm({ ...docForm, fullName: e.target.value })}
                      placeholder="Dr. Kavita Nautiyal"
                      className="w-full px-3 py-2 rounded-xl border text-sm focus:outline-none"
                      style={{ backgroundColor: COLORS.bg, borderColor: COLORS.border }}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: COLORS.muted }}>
                      Email *
                    </label>
                    <input
                      type="email"
                      required
                      value={docForm.email}
                      onChange={(e) => setDocForm({ ...docForm, email: e.target.value })}
                      placeholder="kavita@doonvalley.in"
                      className="w-full px-3 py-2 rounded-xl border text-sm focus:outline-none"
                      style={{ backgroundColor: COLORS.bg, borderColor: COLORS.border }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: COLORS.muted }}>
                      Phone
                    </label>
                    <input
                      type="text"
                      value={docForm.phone}
                      onChange={(e) => setDocForm({ ...docForm, phone: e.target.value })}
                      placeholder="+91 98370 XXXXX"
                      className="w-full px-3 py-2 rounded-xl border font-mono text-sm focus:outline-none"
                      style={{ backgroundColor: COLORS.bg, borderColor: COLORS.border }}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: COLORS.muted }}>
                      Qualification
                    </label>
                    <input
                      type="text"
                      value={docForm.qualification}
                      onChange={(e) => setDocForm({ ...docForm, qualification: e.target.value })}
                      placeholder="MBBS, MD"
                      className="w-full px-3 py-2 rounded-xl border text-sm focus:outline-none"
                      style={{ backgroundColor: COLORS.bg, borderColor: COLORS.border }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: COLORS.muted }}>
                      Specialization
                    </label>
                    <select
                      value={docForm.specialization}
                      onChange={(e) => setDocForm({ ...docForm, specialization: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border text-sm focus:outline-none"
                      style={{ backgroundColor: COLORS.bg, borderColor: COLORS.border }}
                    >
                      {departments.map((d) => (
                        <option key={d.id} value={d.name}>
                          {d.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1" style={{ color: COLORS.muted }}>
                      Assigned Clinic
                    </label>
                    <select
                      value={docForm.clinicId}
                      onChange={(e) => setDocForm({ ...docForm, clinicId: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border text-sm focus:outline-none"
                      style={{ backgroundColor: COLORS.bg, borderColor: COLORS.border }}
                    >
                      {clinics.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1" style={{ color: COLORS.muted }}>
                    Temporary Password *
                  </label>
                  <input
                    type="password"
                    required
                    value={docForm.tempPassword}
                    onChange={(e) => setDocForm({ ...docForm, tempPassword: e.target.value })}
                    placeholder="Minimum 10 characters"
                    className="w-full px-3 py-2 rounded-xl border text-sm focus:outline-none"
                    style={{ backgroundColor: COLORS.bg, borderColor: COLORS.border }}
                  />
                </div>

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={closeCreateDoctorModal}
                    className="px-4 py-2 rounded-xl text-xs font-medium border"
                    style={{ borderColor: COLORS.border, color: COLORS.muted }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl text-xs font-medium text-white"
                    style={{ backgroundColor: COLORS.primary }}
                  >
                    Create & Generate Unique ID
                  </button>
                </div>
              </form>
            ) : (
              <div className="p-5 space-y-4">
                <p className="text-sm" style={{ color: COLORS.text }}>
                  <strong>{createdDoctorReveal.doctor.fullName}</strong> has been provisioned. Share the unique Doctor
                  ID below through a secure channel.
                </p>

                {/* Dark #0E433D One-Time Reveal Band */}
                <div
                  className="rounded-xl p-4 flex items-center justify-between gap-3 text-white"
                  style={{ backgroundColor: COLORS.primaryDeep }}
                >
                  <div>
                    <div className="text-[10px] font-mono uppercase tracking-wider opacity-75">
                      Unique Doctor ID (Shown Once)
                    </div>
                    <div className="font-mono text-xl font-semibold tracking-wide mt-0.5">
                      {createdDoctorReveal.plainId}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyText(createdDoctorReveal.plainId)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-white/15 hover:bg-white/25"
                  >
                    {copiedIdValue === createdDoctorReveal.plainId ? (
                      <>
                        <Check className="w-3.5 h-3.5" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" /> Copy ID
                      </>
                    )}
                  </button>
                </div>

                {/* Amber Security Notice */}
                <div
                  className="p-3.5 rounded-xl text-xs flex items-start gap-2.5"
                  style={{ backgroundColor: COLORS.amberLight, color: COLORS.amber }}
                >
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    This ID will not be shown again. Doctor requires <strong>email + password + Doctor ID</strong> on
                    every login.
                  </span>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={closeCreateDoctorModal}
                    className="px-4 py-2.5 rounded-xl text-xs font-medium text-white"
                    style={{ backgroundColor: COLORS.primary }}
                  >
                    I have securely shared this ID — Close
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ====================================================================
          MODAL 2: REGENERATE UNIQUE DOCTOR ID
         ==================================================================== */}
      {regenTargetDoc && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div
            className="w-full max-w-md rounded-[16px] border overflow-hidden"
            style={{ backgroundColor: COLORS.surface, borderColor: COLORS.border }}
          >
            <div className="px-5 py-4 border-b flex items-center justify-between" style={{ borderColor: COLORS.border }}>
              <h3 className="font-heading text-lg font-semibold" style={{ color: COLORS.text }}>
                Regenerate Unique Doctor ID
              </h3>
              <button
                onClick={() => {
                  setRegenTargetDoc(null);
                  setRegenRevealedId(null);
                }}
                style={{ color: COLORS.muted }}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {!regenRevealedId ? (
              <div className="p-5 space-y-4">
                <div
                  className="p-3.5 rounded-xl text-xs flex items-start gap-2.5"
                  style={{ backgroundColor: COLORS.amberLight, color: COLORS.amber }}
                >
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    Regenerating the ID for <strong>{regenTargetDoc.fullName}</strong> will immediately invalidate their
                    previous <span className="font-mono">unique_doctor_id</span>.
                  </span>
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    onClick={() => setRegenTargetDoc(null)}
                    className="px-4 py-2 rounded-xl text-xs font-medium border"
                    style={{ borderColor: COLORS.border, color: COLORS.muted }}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleConfirmRegenerateId}
                    className="px-4 py-2 rounded-xl text-xs font-medium text-white"
                    style={{ backgroundColor: COLORS.primary }}
                  >
                    Confirm & Regenerate
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-5 space-y-4">
                <div
                  className="rounded-xl p-4 flex items-center justify-between gap-3 text-white"
                  style={{ backgroundColor: COLORS.primaryDeep }}
                >
                  <div>
                    <div className="text-[10px] font-mono uppercase tracking-wider opacity-75">
                      New Unique Doctor ID (Shown Once)
                    </div>
                    <div className="font-mono text-xl font-semibold mt-0.5">{regenRevealedId}</div>
                  </div>
                  <button
                    onClick={() => handleCopyText(regenRevealedId)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-white/15 hover:bg-white/25"
                  >
                    {copiedIdValue === regenRevealedId ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedIdValue === regenRevealedId ? 'Copied' : 'Copy'}
                  </button>
                </div>

                <div className="flex justify-end">
                  <button
                    onClick={() => {
                      setRegenTargetDoc(null);
                      setRegenRevealedId(null);
                    }}
                    className="px-4 py-2.5 rounded-xl text-xs font-medium text-white"
                    style={{ backgroundColor: COLORS.primary }}
                  >
                    I have securely shared this ID — Close
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ====================================================================
          MODAL 3: EDIT DOCTOR ASSIGNMENT
         ==================================================================== */}
      {editTargetDoc && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div
            className="w-full max-w-md rounded-[16px] border overflow-hidden"
            style={{ backgroundColor: COLORS.surface, borderColor: COLORS.border }}
          >
            <div className="px-5 py-4 border-b flex items-center justify-between" style={{ borderColor: COLORS.border }}>
              <h3 className="font-heading text-lg font-semibold" style={{ color: COLORS.text }}>
                Edit {editTargetDoc.fullName}
              </h3>
              <button onClick={() => setEditTargetDoc(null)} style={{ color: COLORS.muted }}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveDoctorEdit} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-medium mb-1" style={{ color: COLORS.muted }}>
                  Assigned Clinic
                </label>
                <select
                  value={editForm.clinicId}
                  onChange={(e) => setEditForm({ ...editForm, clinicId: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border text-sm"
                  style={{ backgroundColor: COLORS.bg, borderColor: COLORS.border }}
                >
                  {clinics.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1" style={{ color: COLORS.muted }}>
                  Specialization
                </label>
                <select
                  value={editForm.specialization}
                  onChange={(e) => setEditForm({ ...editForm, specialization: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border text-sm"
                  style={{ backgroundColor: COLORS.bg, borderColor: COLORS.border }}
                >
                  {departments.map((d) => (
                    <option key={d.id} value={d.name}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditTargetDoc(null)}
                  className="px-4 py-2 rounded-xl text-xs font-medium border"
                  style={{ borderColor: COLORS.border, color: COLORS.muted }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs font-medium text-white"
                  style={{ backgroundColor: COLORS.primary }}
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ====================================================================
          MODAL 4: ADD CLINIC
         ==================================================================== */}
      {addClinicModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div
            className="w-full max-w-md rounded-[16px] border overflow-hidden"
            style={{ backgroundColor: COLORS.surface, borderColor: COLORS.border }}
          >
            <div className="px-5 py-4 border-b flex items-center justify-between" style={{ borderColor: COLORS.border }}>
              <h3 className="font-heading text-lg font-semibold" style={{ color: COLORS.text }}>
                Add New Clinic
              </h3>
              <button onClick={() => setAddClinicModalOpen(false)} style={{ color: COLORS.muted }}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddClinic} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-medium mb-1" style={{ color: COLORS.muted }}>
                  Clinic Name *
                </label>
                <input
                  type="text"
                  required
                  value={clinicForm.name}
                  onChange={(e) => setClinicForm({ ...clinicForm, name: e.target.value })}
                  placeholder="Sahastradhara Health Hub"
                  className="w-full px-3 py-2 rounded-xl border text-sm"
                  style={{ backgroundColor: COLORS.bg, borderColor: COLORS.border }}
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1" style={{ color: COLORS.muted }}>
                  Address *
                </label>
                <textarea
                  rows={2}
                  required
                  value={clinicForm.address}
                  onChange={(e) => setClinicForm({ ...clinicForm, address: e.target.value })}
                  placeholder="Full clinic address in Dehradun..."
                  className="w-full px-3 py-2 rounded-xl border text-sm"
                  style={{ backgroundColor: COLORS.bg, borderColor: COLORS.border }}
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAddClinicModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-medium border"
                  style={{ borderColor: COLORS.border, color: COLORS.muted }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs font-medium text-white"
                  style={{ backgroundColor: COLORS.primary }}
                >
                  Add Clinic
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}