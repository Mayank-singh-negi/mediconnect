import React, { useState } from "react";
import { useEffect } from "react";
import { apiFetch } from "./api";
import {
  Home, CalendarDays, Pill, FolderHeart, Bell, User,
  Stethoscope, Phone, Droplet, Cake, Users, Eye, Mail, MessageSquare,
  ShieldCheck, LogOut, Edit2
} from "lucide-react";

// ---- Design tokens (same system across all MediConnect screens) ----
const c = {
  page: "#F4F6F4",
  surface: "#FFFFFF",
  primary: "#145C54",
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
  { icon: Home, label: "Overview" },
  { icon: CalendarDays, label: "Appointments" },
  { icon: Pill, label: "Prescriptions" },
  { icon: FolderHeart, label: "Health records" },
  { icon: Bell, label: "Reminders" },
  { icon: User, label: "Profile", active: true },
];

const personalInfo = [
  { icon: Cake, label: "Date of birth", value: "14 Mar 1998" },
  { icon: Droplet, label: "Blood group", value: "O+" },
  { icon: Phone, label: "Phone", value: "+91 98765 43210" },
  { icon: Users, label: "Emergency contact", value: "+91 91234 56780" },
];

const notifPrefs = [
  { icon: Mail, label: "Email notifications", desc: "Appointment confirmations and receipts", on: true },
  { icon: MessageSquare, label: "SMS reminders", desc: "Medicine and follow-up alerts", on: true },
  { icon: Bell, label: "Push notifications", desc: "Real-time updates in the app", on: false },
];

const accessLog = [
  { doctor: "Dr. Ananya Sharma", action: "Viewed your health records", time: "2 days ago" },
  { doctor: "Dr. Priya Verma", action: "Viewed your prescription history", time: "3 months ago" },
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
        display: "flex", alignItems: "center", gap: 12,
        padding: "10px 14px", borderRadius: 10, cursor: "pointer",
        background: active ? c.primaryLight : "transparent",
        color: active ? c.primary : c.textMuted,
        fontWeight: active ? 600 : 500, fontSize: 16, marginBottom: 4,
      }}
    >
      <Icon size={18} strokeWidth={1.8} />
      <span>{label}</span>
    </div>
  );
}

function Card({ children, style }) {
  return (
    <div style={{ background: c.surface, border: `1px solid ${c.border}`, borderRadius: 16, padding: 20, ...style }}>
      {children}
    </div>
  );
}

function Toggle({ on, onChange }) {
  const [checked, setChecked] = useState(on);
  useEffect(() => setChecked(on), [on]);
  const toggle = () => {
    const next = !checked;
    setChecked(next);
    onChange?.(next);
  };
  return (
    <div
      onClick={toggle}
      style={{
        width: 40, height: 23, borderRadius: 999, cursor: "pointer", padding: 2,
        background: checked ? c.primary : c.border, display: "flex",
        justifyContent: checked ? "flex-end" : "flex-start", transition: "background 0.15s",
      }}
    >
      <div style={{ width: 19, height: 19, borderRadius: "50%", background: "#fff" }} />
    </div>
  );
}

export default function Profile({ user, onLogout }) {
  const [profile, setProfile] = useState(user || {});
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");
  const [draft, setDraft] = useState({});
  const [accessLog, setAccessLog] = useState([]);
  const [accessLogError, setAccessLogError] = useState("");
  useEffect(() => {
    let active = true;
    apiFetch('/auth/me').then((value) => {
      if (!active) return;
      setProfile(value);
      setDraft(value);
    }).catch((error) => {
      if (active) setStatus(error.message);
    });
    apiFetch('/records/patient/mine/access-log').then((rows) => {
      if (!Array.isArray(rows)) throw new Error('The record access log response is invalid.');
      if (active) setAccessLog(rows);
    }).catch((error) => {
      if (active) setAccessLogError(error.message);
    });
    return () => { active = false; };
  }, []);
  const saveProfile = async () => {
    setSaving(true);
    setStatus("");
    try {
      const value = await apiFetch('/auth/me', {
        method: 'PATCH',
        body: JSON.stringify(draft),
      });
      setProfile(value);
      setEditing(false);
    } catch (error) {
      setStatus(error.message);
    } finally {
      setSaving(false);
    }
  };
  const fullName = profile?.fullName || profile?.email?.split("@")[0] || "Patient";
  const profileInitial = String(fullName).trim().charAt(0).toUpperCase();
  const info = personalInfo.map((item) => {
    if (item.label === "Date of birth") return { ...item, value: profile?.dob || "Not provided" };
    if (item.label === "Phone") return { ...item, value: profile?.phone || "Not provided" };
    if (item.label === "Blood group") return { ...item, value: profile?.bloodGroup || "Not provided" };
    if (item.label === "Emergency contact") return { ...item, value: profile?.emergencyContact || "Not provided" };
    return item;
  });

  return (
    <div style={{ display: "flex", minHeight: 780, background: c.page, fontFamily: fontBody, color: c.text }}>
      {/* Sidebar */}
      <div className="patient-dashboard-sidebar" style={{ width: 232, padding: "28px 16px", borderRight: `1px solid ${c.border}`, background: c.surface, display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "0 10px", marginBottom: 32 }}>
          <div style={{ width: 32, height: 32, borderRadius: 9, background: c.primary, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Stethoscope size={17} color="#fff" strokeWidth={2} />
          </div>
          <span style={{ fontFamily: fontDisplay, fontWeight: 600, fontSize: 21, letterSpacing: -0.3 }}>MediConnect</span>
        </div>
        <div style={{ flex: 1 }}>
          {navItems.map((item) => <NavItem key={item.label} {...item} />)}
        </div>
        <div
          role="button"
          tabIndex={0}
          onClick={onLogout}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              onLogout?.();
            }
          }}
          style={{
            display: "flex", alignItems: "center", gap: 10, padding: "10px 14px",
            borderRadius: 10, cursor: "pointer", color: c.amber,
          }}
        >
          <LogOut size={17} strokeWidth={1.8} />
          <span style={{ fontSize: 15.5, fontWeight: 500 }}>Log out</span>
        </div>
      </div>

      {/* Main content */}
      <div className="patient-dashboard-main" style={{ flex: 1, padding: "32px 40px", minWidth: 0 }}>
        <div style={{ marginBottom: 24 }}>
          <h1 style={{ fontFamily: fontDisplay, fontSize: 28, fontWeight: 600, margin: 0, letterSpacing: -0.3 }}>
            Profile
          </h1>
          <p style={{ margin: "4px 0 0", color: c.textMuted, fontSize: 15.5 }}>
            Your personal details, notification preferences, and privacy.
          </p>
        </div>

        {/* Identity card */}
        <Card style={{ marginBottom: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div
              style={{
                width: 64, height: 64, borderRadius: "50%", background: c.primary, color: "#fff",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontFamily: fontDisplay, fontWeight: 600, fontSize: 26, flexShrink: 0,
              }}
            >
              {profileInitial}
            </div>
            <div style={{ flex: 1 }}>
              <p style={{ margin: 0, fontSize: 20, fontWeight: 600, fontFamily: fontDisplay }}>{fullName}</p>
              <p style={{ margin: "2px 0 0", fontSize: 15, color: c.textMuted }}>{profile?.email || user?.email || ""}</p>
            </div>
            <button
              onClick={() => {
                setDraft(profile);
                setEditing(true);
              }}
              style={{
                display: "flex", alignItems: "center", gap: 6, padding: "8px 14px",
                borderRadius: 9, border: `1px solid ${c.border}`, background: c.surface,
                fontSize: 14.5, fontWeight: 500, cursor: "pointer", color: c.text,
              }}
            >
              <Edit2 size={13} /> {editing ? "Editing" : "Edit"}
            </button>
          </div>
        </Card>

        {/* Personal info */}
        <p style={{ margin: "0 0 12px", fontSize: 15, fontWeight: 600, color: c.textMuted, textTransform: "uppercase", letterSpacing: 0.6 }}>
          Personal information
        </p>
        <Card style={{ marginBottom: 20 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            {info.map((item, i) => {
              const Icon = item.icon;
              const field = item.label === "Date of birth" ? "dob"
                : item.label === "Phone" ? "phone"
                : item.label === "Blood group" ? "bloodGroup"
                : "emergencyContact";
              return (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{ width: 34, height: 34, borderRadius: 9, background: c.sageLight, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <Icon size={15} color={c.sage} />
                  </div>
                  <div>
                    <p style={{ margin: 0, fontSize: 13.5, color: c.textMuted }}>{item.label}</p>
                    {editing ? (
                      <input
                        value={draft[field] || ""}
                        onChange={(event) => setDraft((prev) => ({ ...prev, [field]: event.target.value }))}
                        style={{ marginTop: 2, padding: "5px 8px", border: `1px solid ${c.border}`, borderRadius: 8, fontSize: 14.5, width: 180 }}
                      />
                    ) : (
                      <p style={{ margin: "1px 0 0", fontSize: 15.5, fontWeight: 500, fontFamily: fontMono }}>{item.value}</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          {editing && (
            <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
              <button onClick={() => setEditing(false)} style={{ padding: "8px 14px", borderRadius: 9, border: `1px solid ${c.border}`, background: c.surface, cursor: "pointer" }}>Cancel</button>
              <button onClick={saveProfile} disabled={saving} style={{ padding: "8px 14px", borderRadius: 9, border: "none", background: c.primary, color: "#fff", cursor: "pointer" }}>{saving ? "Saving..." : "Save"}</button>
            </div>
          )}
          {status && <p style={{ margin: "12px 0 0", color: c.amber, fontSize: 14.5 }}>{status}</p>}
        </Card>

        {/* Notification preferences */}
        <p style={{ margin: "0 0 12px", fontSize: 15, fontWeight: 600, color: c.textMuted, textTransform: "uppercase", letterSpacing: 0.6 }}>
          Notification preferences
        </p>
        <Card style={{ marginBottom: 20 }}>
          {notifPrefs.map((n, i) => {
            const Icon = n.icon;
            const key = i === 0 ? "email" : i === 1 ? "sms" : "push";
            const on = profile.notificationPreferences?.[key] ?? n.on;
            const savePreference = (next) => {
              const notificationPreferences = {
                ...(profile.notificationPreferences || {}),
                [key]: next,
              };
              apiFetch('/auth/me', {
                method: 'PATCH',
                body: JSON.stringify({ notificationPreferences }),
              }).then(setProfile).catch((error) => setStatus(error.message));
            };
            return (
              <div
                key={i}
                style={{
                  display: "flex", alignItems: "center", gap: 12, padding: "11px 0",
                  borderTop: i > 0 ? `1px solid ${c.border}` : "none",
                }}
              >
                <div style={{ width: 34, height: 34, borderRadius: 9, background: c.primaryLight, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <Icon size={15} color={c.primary} />
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ margin: 0, fontSize: 15.5, fontWeight: 500 }}>{n.label}</p>
                  <p style={{ margin: "1px 0 0", fontSize: 13.5, color: c.textMuted }}>{n.desc}</p>
                </div>
                <Toggle on={on} onChange={savePreference} />
              </div>
            );
          })}
        </Card>

        {/* Access log (privacy/consent) */}
        <div style={{ display: "flex", alignItems: "center", gap: 8, margin: "0 0 12px" }}>
          <ShieldCheck size={14} color={c.textMuted} />
          <p style={{ margin: 0, fontSize: 15, fontWeight: 600, color: c.textMuted, textTransform: "uppercase", letterSpacing: 0.6 }}>
            Who viewed your records
          </p>
        </div>
        <Card>
          {accessLogError && <p role="alert" style={{ margin: 0, padding: "10px 0", fontSize: 14.5, color: c.amber }}>{accessLogError}</p>}
          {!accessLogError && accessLog.length === 0 && (
            <p style={{ margin: 0, padding: "10px 0", fontSize: 14.5, color: c.textMuted }}>No record access has been logged.</p>
          )}
          {accessLog.map((log, i) => (
            <div
              key={i}
              style={{
                display: "flex", alignItems: "center", gap: 12, padding: "10px 0",
                borderTop: i > 0 ? `1px solid ${c.border}` : "none",
              }}
            >
              <div style={{ width: 32, height: 32, borderRadius: "50%", background: c.amberLight, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <Eye size={14} color={c.amber} />
              </div>
              <div style={{ flex: 1 }}>
                <p style={{ margin: 0, fontSize: 15, fontWeight: 500 }}>Doctor access</p>
                <p style={{ margin: "1px 0 0", fontSize: 13.5, color: c.textMuted }}>{log.accessReason || "Viewed health record"}</p>
              </div>
              <span style={{ fontSize: 13.5, color: c.textMuted, fontFamily: fontMono }}>
                {log.accessedAt ? new Date(log.accessedAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : ""}
              </span>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}
