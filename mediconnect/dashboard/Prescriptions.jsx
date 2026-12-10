import React, { useEffect, useState } from "react";
import { apiFetch } from "./api";
import {
  Home, CalendarDays, Pill, FolderHeart, Bell, User,
  Stethoscope, Clock, Sun, Moon, Sunrise, Utensils, ChevronDown, ChevronUp, CalendarClock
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
  { icon: Pill, label: "Prescriptions", active: true },
  { icon: FolderHeart, label: "Health records" },
  { icon: Bell, label: "Reminders" },
  { icon: User, label: "Profile" },
];

const timingIcon = { Morning: Sunrise, Afternoon: Sun, Night: Moon };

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

function PrescriptionCard({ p, defaultOpen }) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <Card style={{ marginBottom: 16 }}>
      <div
        onClick={() => setOpen(!open)}
        style={{ display: "flex", justifyContent: "space-between", alignItems: "center", cursor: "pointer" }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 40, height: 40, borderRadius: "50%", background: c.primaryLight, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <Stethoscope size={17} color={c.primary} />
          </div>
          <div>
            <p style={{ margin: 0, fontSize: 16.5, fontWeight: 600 }}>{p.doctor}</p>
            <p style={{ margin: "2px 0 0", fontSize: 14.5, color: c.textMuted }}>{p.spec} · {p.date}</p>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <span style={{ fontSize: 14, color: c.textMuted, fontFamily: fontMono }}>{p.medicines.length} medicines</span>
          {open ? <ChevronUp size={16} color={c.textMuted} /> : <ChevronDown size={16} color={c.textMuted} />}
        </div>
      </div>

      {open && (
        <div style={{ marginTop: 18, paddingTop: 18, borderTop: `1px solid ${c.border}` }}>
          {p.medicines.map((m, i) => (
            <div
              key={i}
              style={{
                display: "flex", alignItems: "center", gap: 14,
                padding: "12px 14px", borderRadius: 12, background: c.page,
                marginBottom: i < p.medicines.length - 1 ? 10 : 0,
              }}
            >
              <div style={{ width: 34, height: 34, borderRadius: 9, background: c.sageLight, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <Pill size={15} color={c.sage} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
                  <p style={{ margin: 0, fontSize: 15.5, fontWeight: 600 }}>{m.name}</p>
                  <span style={{ fontSize: 14, color: c.textMuted, fontFamily: fontMono }}>{m.dosage}</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 5, flexWrap: "wrap" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                    {m.timing.map((t) => {
                      const TIcon = timingIcon[t];
                      return <TIcon key={t} size={13} color={c.amber} />;
                    })}
                    <span style={{ fontSize: 13.5, color: c.textMuted, marginLeft: 2 }}>{m.timing.join(", ")}</span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                    <Utensils size={12} color={c.textMuted} />
                    <span style={{ fontSize: 13.5, color: c.textMuted }}>{m.food}</span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                    <Clock size={12} color={c.textMuted} />
                    <span style={{ fontSize: 13.5, color: c.textMuted }}>{m.duration}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}

          <div style={{ marginTop: 14, padding: "12px 14px", borderRadius: 12, background: c.amberLight }}>
            <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: c.amber, marginBottom: 3 }}>Doctor's notes</p>
            <p style={{ margin: 0, fontSize: 14.5, color: c.text, lineHeight: 1.5 }}>{p.notes}</p>
          </div>

          {p.followUp && (
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 12 }}>
              <CalendarClock size={14} color={c.primary} />
              <span style={{ fontSize: 14.5, color: c.text }}>
                Follow-up on <strong style={{ fontFamily: fontMono, fontWeight: 600 }}>{p.followUp}</strong>
              </span>
            </div>
          )}
        </div>
      )}
    </Card>
  );
}

export default function Prescriptions() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  useEffect(() => {
    let active = true;
    Promise.all([
      apiFetch('/prescriptions/patient/mine'),
      apiFetch('/patients/doctors'),
    ]).then(([rows, doctors]) => {
      if (!Array.isArray(rows) || !Array.isArray(doctors)) {
        throw new Error('The prescriptions response is invalid.');
      }
      const doctorById = Object.fromEntries(doctors.map((doctor) => [doctor.id, doctor]));
      if (active) setData(rows.map((row) => {
        const doctor = doctorById[row.doctorId];
        return {
          doctor: doctor?.name || 'Doctor',
          spec: doctor?.specialization || 'MediConnect',
          date: row.createdAt ? new Date(row.createdAt).toLocaleDateString() : 'Date unavailable',
          followUp: row.followUpDate ? new Date(row.followUpDate).toLocaleDateString() : null,
          notes: row.notes || 'No notes provided.',
          medicines: (row.items || []).map((item) => ({
            name: item.medicineName,
            dosage: item.dosage || '',
            timing: item.timing || [],
            food: item.foodInstruction || 'As advised',
            duration: item.durationDays ? `${item.durationDays} days` : 'Duration not specified',
          })),
        };
      }));
    }).catch((error) => {
      if (active) setLoadError(error.message);
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, []);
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
        <div style={{ marginTop: 20, padding: 14, borderRadius: 12, background: c.sageLight }}>
          <p style={{ margin: 0, fontSize: 14.5, color: c.text, lineHeight: 1.5 }}>
            Next follow-up: <strong>17 Aug 2026</strong>
          </p>
        </div>
      </div>

      {/* Main content */}
      <div className="patient-dashboard-main" style={{ flex: 1, padding: "32px 40px", minWidth: 0 }}>
        <div style={{ marginBottom: 24 }}>
          <h1 style={{ fontFamily: fontDisplay, fontSize: 28, fontWeight: 600, margin: 0, letterSpacing: -0.3 }}>
            Prescriptions
          </h1>
          <p style={{ margin: "4px 0 0", color: c.textMuted, fontSize: 15.5 }}>
            Structured records from every doctor you've visited on MediConnect.
          </p>
        </div>

        {loadError && <Card style={{ marginBottom: 16 }}><p role="alert" style={{ margin: 0, color: c.amber }}>{loadError}</p></Card>}
        {loading && <p style={{ color: c.textMuted, fontSize: 15 }}>Loading prescriptions…</p>}
        {!loading && !loadError && data.length === 0 && (
          <Card><p style={{ margin: 0, color: c.textMuted, fontSize: 15.5 }}>No prescriptions are available for your account.</p></Card>
        )}
        {data.map((p, i) => (
          <PrescriptionCard key={i} p={p} defaultOpen={i === 0} />
        ))}
      </div>
    </div>
  );
}
