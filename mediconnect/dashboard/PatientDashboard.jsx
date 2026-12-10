import React, { useEffect, useState } from "react";
import { apiFetch } from "./api";
import {
  Home, CalendarDays, Pill, FolderHeart, Bell, User,
  Search, Plus, Upload, ChevronRight, Check, Stethoscope, Clock
} from "lucide-react";

// ---- Design tokens ----
const c = {
  page: "#F4F6F4",
  surface: "#FFFFFF",
  primary: "#145C54",      // clinical teal
  primaryLight: "#E1F0EC",
  sage: "#6E9C87",
  sageLight: "#EAF2ED",
  amber: "#C97D2E",
  amberLight: "#FBEEE0",
  text: "#1B2420",
  textMuted: "#6B7770",
  border: "#E4E9E5",
};

const fontDisplay = "'Fraunces', Georgia, serif";
const fontBody = "'Inter', system-ui, sans-serif";
const fontMono = "'IBM Plex Mono', monospace";

const navItems = [
  { icon: Home, label: "Overview", active: true },
  { icon: CalendarDays, label: "Appointments" },
  { icon: Pill, label: "Prescriptions" },
  { icon: FolderHeart, label: "Health records" },
  { icon: Bell, label: "Reminders" },
  { icon: User, label: "Profile" },
];

function NavItem({ icon: Icon, label, active }) {
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => window.dispatchEvent(new CustomEvent("mediconnect:dashboard-nav", { detail: label }))}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          window.dispatchEvent(new CustomEvent("mediconnect:dashboard-nav", { detail: label }));
        }
      }}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "10px 14px",
        borderRadius: 10,
        cursor: "pointer",
        background: active ? c.primaryLight : "transparent",
        color: active ? c.primary : c.textMuted,
        fontWeight: active ? 600 : 500,
        fontSize: 16,
        marginBottom: 4,
      }}
    >
      <Icon size={18} strokeWidth={1.8} />
      <span>{label}</span>
    </div>
  );
}

function Card({ children, style }) {
  return (
    <div
      style={{
        background: c.surface,
        border: `1px solid ${c.border}`,
        borderRadius: 16,
        padding: 20,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

export default function PatientDashboard({ user }) {
  const [appointmentData, setAppointmentData] = useState([]);
  const [recordData, setRecordData] = useState([]);
  const [reminderData, setReminderData] = useState([]);
  const [todayEvents, setTodayEvents] = useState([]);
  const [loadError, setLoadError] = useState("");
  const profileName = user?.fullName || user?.email?.split("@")[0] || "Patient";
  const profileInitial = String(profileName).trim().charAt(0).toUpperCase();
  const upcomingAppointment = appointmentData.find((row) => row.status === 'confirmed');
  const currentDate = new Intl.DateTimeFormat("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());
  useEffect(() => {
    let active = true;
    Promise.all([
      apiFetch('/appointments/mine'),
      apiFetch('/reminders/mine'),
      apiFetch('/records/patient/mine'),
    ]).then(([appointments, reminderRows, recordRows]) => {
      if (!Array.isArray(appointments) || !Array.isArray(reminderRows) || !Array.isArray(recordRows)) {
        throw new Error('The dashboard response is invalid.');
      }
      if (!active) return;
      setAppointmentData(appointments);
      setReminderData(reminderRows.filter((row) => row.type === 'medicine').slice(0, 3).map((row) => ({
        name: 'Medicine reminder',
        detail: `${new Date(row.scheduledTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} · ${row.status === 'acknowledged' ? 'Acknowledged' : 'Scheduled'}`,
        done: row.status === 'acknowledged',
      })));
      const today = new Date();
      setTodayEvents(reminderRows.filter((row) => new Date(row.scheduledTime).toDateString() === today.toDateString()).map((row) => ({
        time: new Date(row.scheduledTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        label: row.type === 'medicine' ? 'Medicine reminder' : 'Doctor follow-up',
        type: row.type,
      })));
      setRecordData(recordRows.slice(0, 3).map((row) => ({
        title: row.fileUrl?.split('/').pop()?.replace(/^\d+-/, '') || 'Medical record',
        tag: row.conditionTag || 'General',
        date: row.visitDate || (row.createdAt ? new Date(row.createdAt).toLocaleDateString() : ''),
        source: row.source === 'mediconnect' ? 'MediConnect' : 'Self-uploaded',
      })));
    }).catch((error) => {
      if (active) setLoadError(error.message);
    });
    return () => { active = false; };
  }, []);

  return (
    <div
      style={{
        display: "flex",
        minHeight: 720,
        background: c.page,
        fontFamily: fontBody,
        color: c.text,
      }}
    >
      {/* Sidebar */}
      <div
        className="patient-dashboard-sidebar"
        style={{
          width: 232,
          padding: "28px 16px",
          borderRight: `1px solid ${c.border}`,
          background: c.surface,
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "0 10px", marginBottom: 32 }}>
          <div
            style={{
              width: 32, height: 32, borderRadius: 9,
              background: c.primary, display: "flex", alignItems: "center", justifyContent: "center",
            }}
          >
            <Stethoscope size={17} color="#fff" strokeWidth={2} />
          </div>
          <span style={{ fontFamily: fontDisplay, fontWeight: 600, fontSize: 19, letterSpacing: -0.3 }}>
            MediConnect
          </span>
        </div>

        <div style={{ flex: 1 }}>
          {navItems.map((item) => (
            <NavItem key={item.label} {...item} />
          ))}
        </div>

        <div
          style={{
            marginTop: 20,
            padding: 14,
            borderRadius: 12,
            background: c.sageLight,
          }}
        >
          <p style={{ margin: 0, fontSize: 14.5, color: c.text, lineHeight: 1.5 }}>
            Your health records and appointments stay organized here.
          </p>
        </div>
      </div>

      {/* Main content */}
      <div className="patient-dashboard-main" style={{ flex: 1, padding: "32px 40px", minWidth: 0 }}>
        {loadError && <p role="alert" style={{ color: c.amber, fontSize: 13 }}>{loadError}</p>}
        {/* Top bar */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 28 }}>
          <div>
            <h1 style={{ fontFamily: fontDisplay, fontSize: 32, fontWeight: 600, margin: 0, letterSpacing: -0.3 }}>
              Namaste, {profileName}
            </h1>
            <p style={{ margin: "4px 0 0", color: c.textMuted, fontSize: 16 }}>{currentDate}</p>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div
              style={{
                display: "flex", alignItems: "center", gap: 8,
                border: `1px solid ${c.border}`, borderRadius: 10,
                padding: "8px 12px", background: c.surface, width: 220,
              }}
            >
              <Search size={15} color={c.textMuted} />
              <span style={{ fontSize: 15, color: c.textMuted }}>Search doctors, records...</span>
            </div>
            <div
              style={{
                width: 38, height: 38, borderRadius: "50%",
                background: c.primary, color: "#fff", display: "flex",
                alignItems: "center", justifyContent: "center",
                fontFamily: fontDisplay, fontWeight: 600, fontSize: 15,
              }}
            >
              {profileInitial}
            </div>
          </div>
        </div>

        {/* Signature element: Today ribbon */}
        <Card style={{ marginBottom: 20, padding: "20px 24px" }}>
          <p style={{ margin: "0 0 18px", fontSize: 15, fontWeight: 600, color: c.textMuted, textTransform: "uppercase", letterSpacing: 0.6 }}>
            Today's timeline
          </p>
          <div style={{ display: "flex", alignItems: "flex-start", position: "relative" }}>
            <div style={{ position: "absolute", top: 6, left: 6, right: 6, height: 1.5, background: c.border }} />
            {todayEvents.length === 0 && <p style={{ margin: 0, color: c.textMuted, fontSize: 15 }}>No reminders scheduled for today.</p>}
            {todayEvents.map((ev, i) => (
              <div key={i} style={{ flex: 1, position: "relative", paddingRight: 8 }}>
                <div
                  style={{
                    width: 13, height: 13, borderRadius: "50%",
                    background: ev.type === "appointment" ? c.primary : c.sage,
                    border: "3px solid " + c.surface,
                    boxShadow: `0 0 0 1px ${ev.type === "appointment" ? c.primary : c.sage}`,
                    marginBottom: 12, position: "relative", zIndex: 1,
                  }}
                />
                <p style={{ margin: 0, fontSize: 13, fontFamily: fontMono, color: c.textMuted }}>{ev.time}</p>
                <p style={{ margin: "3px 0 0", fontSize: 15, fontWeight: 500, lineHeight: 1.3 }}>{ev.label}</p>
              </div>
            ))}
          </div>
        </Card>

        <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 20, marginBottom: 20 }}>
          {/* Upcoming appointment */}
          <Card>
            <p style={{ margin: "0 0 14px", fontSize: 15, fontWeight: 600, color: c.textMuted, textTransform: "uppercase", letterSpacing: 0.6 }}>
              Upcoming appointment
            </p>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <div style={{ width: 46, height: 46, borderRadius: "50%", background: c.primaryLight, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Stethoscope size={20} color={c.primary} />
              </div>
              <div style={{ flex: 1 }}>
                <p style={{ margin: 0, fontSize: 17.5, fontWeight: 600 }}>
                  {upcomingAppointment ? 'Your booked appointment' : 'No upcoming appointments'}
                </p>
                <p style={{ margin: "2px 0 0", fontSize: 15, color: c.textMuted }}>
                  {upcomingAppointment?.reason || 'Book an appointment when you are ready.'}
                </p>
              </div>
              <div style={{ textAlign: "right" }}>
                <p style={{ margin: 0, fontSize: 15, fontWeight: 600, color: c.primary }}>{upcomingAppointment ? 'Booked' : ''}</p>
                <p style={{ margin: "2px 0 0", fontSize: 14, color: c.textMuted }}>
                  {upcomingAppointment?.status || ''}
                </p>
              </div>
            </div>
            <button
              onClick={() => window.dispatchEvent(new CustomEvent("mediconnect:dashboard-nav", { detail: "Appointments" }))}
              style={{
                marginTop: 16, width: "100%", padding: "10px 0",
                background: c.primary, color: "#fff", border: "none",
                borderRadius: 10, fontSize: 15.5, fontWeight: 600, cursor: "pointer",
              }}
            >
              View details
            </button>
          </Card>

          {/* Quick actions */}
          <Card style={{ display: "flex", flexDirection: "column", gap: 10, justifyContent: "center" }}>
            <button
              onClick={() => window.dispatchEvent(new CustomEvent("mediconnect:dashboard-nav", { detail: "Appointments" }))}
              style={{
                display: "flex", alignItems: "center", gap: 10,
                padding: "12px 14px", borderRadius: 10, border: `1px solid ${c.border}`,
                background: c.page, cursor: "pointer", fontSize: 15.5, fontWeight: 500, color: c.text,
              }}
            >
              <Plus size={16} color={c.primary} /> Book appointment
            </button>
            <button
              onClick={() => window.dispatchEvent(new CustomEvent("mediconnect:dashboard-nav", { detail: "Health records" }))}
              style={{
                display: "flex", alignItems: "center", gap: 10,
                padding: "12px 14px", borderRadius: 10, border: `1px solid ${c.border}`,
                background: c.page, cursor: "pointer", fontSize: 15.5, fontWeight: 500, color: c.text,
              }}
            >
              <Upload size={16} color={c.sage} /> Upload report
            </button>
          </Card>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
          {/* Medicine reminders */}
          <Card>
            <p style={{ margin: "0 0 14px", fontSize: 15, fontWeight: 600, color: c.textMuted, textTransform: "uppercase", letterSpacing: 0.6 }}>
              Today's medicines
            </p>
            {reminderData.map((r, i) => (
              <div
                key={i}
                style={{
                  display: "flex", alignItems: "center", gap: 12,
                  padding: "10px 0", borderBottom: i < reminderData.length - 1 ? `1px solid ${c.border}` : "none",
                }}
              >
                <div
                  style={{
                    width: 20, height: 20, borderRadius: 6,
                    border: `1.5px solid ${r.done ? c.sage : c.border}`,
                    background: r.done ? c.sage : "transparent",
                    display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                  }}
                >
                  {r.done && <Check size={13} color="#fff" strokeWidth={3} />}
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ margin: 0, fontSize: 15.5, fontWeight: 500, textDecoration: r.done ? "line-through" : "none", color: r.done ? c.textMuted : c.text }}>
                    {r.name}
                  </p>
                  <p style={{ margin: "1px 0 0", fontSize: 14, color: c.textMuted, fontFamily: fontMono }}>{r.detail}</p>
                </div>
              </div>
            ))}
            {reminderData.length === 0 && <p style={{ margin: 0, color: c.textMuted, fontSize: 15 }}>No medicine reminders are available.</p>}
          </Card>

          {/* Recent health records */}
          <Card>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <p style={{ margin: 0, fontSize: 15, fontWeight: 600, color: c.textMuted, textTransform: "uppercase", letterSpacing: 0.6 }}>
                Recent records
              </p>
              <ChevronRight size={15} color={c.textMuted} />
            </div>
            {recordData.map((rec, i) => (
              <div
                key={i}
                style={{
                  display: "flex", alignItems: "center", gap: 12,
                  padding: "9px 0", borderBottom: i < recordData.length - 1 ? `1px solid ${c.border}` : "none",
                }}
              >
                <div style={{ width: 34, height: 34, borderRadius: 8, background: c.amberLight, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <FolderHeart size={15} color={c.amber} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ margin: 0, fontSize: 15, fontWeight: 500, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {rec.title}
                  </p>
                  <p style={{ margin: "1px 0 0", fontSize: 13, color: c.textMuted }}>{rec.tag} · {rec.date}</p>
                </div>
              </div>
            ))}
            {recordData.length === 0 && <p style={{ margin: 0, color: c.textMuted, fontSize: 15 }}>No health records are available.</p>}
          </Card>
        </div>
      </div>
    </div>
  );
}
