import React, { useEffect, useState } from "react";
import { apiFetch } from "./api";
import {
  Home, CalendarDays, Pill, FolderHeart, Bell, User,
  Stethoscope, Sunrise, Sun, Moon, Check, CalendarClock, BellRing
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
  { icon: Bell, label: "Reminders", active: true },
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

export default function Reminders() {
  const [blocks, setBlocks] = useState([]);
  const [followUps, setFollowUps] = useState([]);
  const [checked, setChecked] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");
  useEffect(() => {
    let active = true;
    apiFetch('/reminders/mine').then((rows) => {
      if (!Array.isArray(rows)) throw new Error('The reminders response is invalid.');
      const medicineRows = rows.filter((row) => row.type === 'medicine');
      const payload = { Morning: [], Afternoon: [], Night: [] };
      medicineRows.forEach((row) => {
        const hour = new Date(row.scheduledTime).getHours();
        const label = hour < 12 ? 'Morning' : hour < 17 ? 'Afternoon' : 'Night';
        payload[label].push({
          name: row.sourceId ? 'Medicine reminder' : 'Medicine',
          dosage: '',
          food: 'As advised',
          time: new Date(row.scheduledTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          reminderId: row.id,
          status: row.status,
        });
      });
      const nextBlocks = [
        { label: 'Morning', icon: Sunrise, items: payload.Morning },
        { label: 'Afternoon', icon: Sun, items: payload.Afternoon },
        { label: 'Night', icon: Moon, items: payload.Night },
      ];
      const nextChecks = {};
      nextBlocks.forEach((block, bi) => block.items.forEach((item, ii) => {
        nextChecks[`${bi}-${ii}`] = item.status === 'acknowledged';
      }));
      const nextFollowUps = rows.filter((row) => row.type === 'follow_up').map((row) => {
        const scheduledTime = new Date(row.scheduledTime);
        const daysLeft = Math.ceil((scheduledTime.getTime() - Date.now()) / 86_400_000);
        return {
          doctor: 'Doctor follow-up',
          spec: 'Follow-up',
          date: scheduledTime.toLocaleDateString(),
          daysLeft: Math.max(0, daysLeft),
          past: daysLeft < 0,
        };
      });
      if (active) {
        setBlocks(nextBlocks);
        setChecked(nextChecks);
        setFollowUps(nextFollowUps);
      }
    }).catch((error) => {
      if (active) setLoadError(error.message);
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, []);

  const toggle = async (key, item) => {
    if (checked[key]) return;
    setActionError("");
    if (item?.reminderId) {
      try {
        await apiFetch(`/reminders/${item.reminderId}/acknowledge`, { method: 'PATCH', body: '{}' });
      } catch (error) {
        setActionError(error.message);
        return;
      }
    }
    setChecked((prev) => ({ ...prev, [key]: true }));
  };

  const totalItems = blocks.reduce((sum, b) => sum + b.items.length, 0);
  const doneItems = Object.values(checked).filter(Boolean).length;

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
            <strong>{doneItems}/{totalItems}</strong> doses taken today.
          </p>
        </div>
      </div>

      {/* Main content */}
      <div className="patient-dashboard-main" style={{ flex: 1, padding: "32px 40px", minWidth: 0 }}>
        <div style={{ marginBottom: 24 }}>
          <h1 style={{ fontFamily: fontDisplay, fontSize: 28, fontWeight: 600, margin: 0, letterSpacing: -0.3 }}>
            Reminders
          </h1>
          <p style={{ margin: "4px 0 0", color: c.textMuted, fontSize: 15.5 }}>
            Today's medicines and your upcoming follow-ups.
          </p>
        </div>

        {loadError && <p role="alert" style={{ color: c.amber, fontSize: 15 }}>{loadError}</p>}
        {actionError && <p role="alert" style={{ color: c.amber, fontSize: 15 }}>{actionError}</p>}

        {/* Progress bar */}
        <Card style={{ marginBottom: 22, padding: "16px 20px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <BellRing size={16} color={c.primary} />
              <span style={{ fontSize: 15.5, fontWeight: 600 }}>Today's progress</span>
            </div>
            <span style={{ fontSize: 14.5, fontFamily: fontMono, color: c.textMuted }}>{doneItems} of {totalItems}</span>
          </div>
          <div style={{ height: 6, borderRadius: 999, background: c.border, overflow: "hidden" }}>
            <div style={{ height: "100%", width: `${totalItems ? (doneItems / totalItems) * 100 : 0}%`, background: c.sage, borderRadius: 999 }} />
          </div>
        </Card>

        {/* Medicine reminders by time block */}
        <p style={{ margin: "0 0 12px", fontSize: 15, fontWeight: 600, color: c.textMuted, textTransform: "uppercase", letterSpacing: 0.6 }}>
          Medicines
        </p>
        {loading && <p style={{ color: c.textMuted, fontSize: 15 }}>Loading reminders…</p>}
        {!loading && !loadError && totalItems === 0 && (
          <Card><p style={{ margin: 0, color: c.textMuted, fontSize: 15.5 }}>No medicine reminders are available.</p></Card>
        )}
        {blocks.map((block, bi) => {
          const BIcon = block.icon;
          return (
            <Card key={block.label} style={{ marginBottom: 14 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                <div style={{ width: 32, height: 32, borderRadius: 9, background: c.amberLight, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <BIcon size={15} color={c.amber} />
                </div>
                <span style={{ fontSize: 15.5, fontWeight: 600 }}>{block.label}</span>
                <span style={{ fontSize: 14, color: c.textMuted, fontFamily: fontMono, marginLeft: "auto" }}>{block.items.length}</span>
              </div>
              {block.items.map((item, ii) => {
                const key = `${bi}-${ii}`;
                const isChecked = checked[key];
                return (
                  <div
                    key={key}
                    onClick={() => toggle(key, block.items[ii])}
                    style={{
                      display: "flex", alignItems: "center", gap: 12, padding: "9px 0", cursor: "pointer",
                      borderTop: ii > 0 ? `1px solid ${c.border}` : "none",
                    }}
                  >
                    <div
                      style={{
                        width: 20, height: 20, borderRadius: 6, flexShrink: 0,
                        border: `1.5px solid ${isChecked ? c.sage : c.border}`,
                        background: isChecked ? c.sage : "transparent",
                        display: "flex", alignItems: "center", justifyContent: "center",
                      }}
                    >
                      {isChecked && <Check size={13} color="#fff" strokeWidth={3} />}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
                        <span style={{ fontSize: 15.5, fontWeight: 500, textDecoration: isChecked ? "line-through" : "none", color: isChecked ? c.textMuted : c.text }}>
                          {item.name}
                        </span>
                        <span style={{ fontSize: 13.5, color: c.textMuted, fontFamily: fontMono }}>{item.dosage}</span>
                        <span style={{ fontSize: 13.5, color: c.textMuted, fontFamily: fontMono }}>{item.time}</span>
                      </div>
                      <span style={{ fontSize: 13.5, color: c.textMuted }}>{item.food}</span>
                    </div>
                  </div>
                );
              })}
            </Card>
          );
        })}

        {/* Follow-up reminders */}
        <p style={{ margin: "22px 0 12px", fontSize: 15, fontWeight: 600, color: c.textMuted, textTransform: "uppercase", letterSpacing: 0.6 }}>
          Follow-ups
        </p>
        {!loading && !loadError && followUps.length === 0 && (
          <Card><p style={{ margin: 0, color: c.textMuted, fontSize: 15.5 }}>No follow-up reminders are available.</p></Card>
        )}
        {followUps.map((f, i) => (
          <Card key={i} style={{ marginBottom: 10, opacity: f.past ? 0.55 : 1 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <div style={{ width: 38, height: 38, borderRadius: 10, background: c.primaryLight, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <CalendarClock size={17} color={c.primary} />
              </div>
              <div style={{ flex: 1 }}>
                <p style={{ margin: 0, fontSize: 15.5, fontWeight: 600 }}>{f.doctor}</p>
                <p style={{ margin: "1px 0 0", fontSize: 14, color: c.textMuted }}>{f.spec} · {f.date}</p>
              </div>
              {!f.past && (
                <span style={{ fontSize: 13.5, fontWeight: 600, color: c.primary, background: c.primaryLight, padding: "4px 10px", borderRadius: 999 }}>
                  In {f.daysLeft} days
                </span>
              )}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
