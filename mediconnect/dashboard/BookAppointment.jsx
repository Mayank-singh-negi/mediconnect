import React, { useEffect, useState } from "react";
import { apiFetch } from "./api";
import {
  Home, CalendarDays, Pill, FolderHeart, Bell, User,
  Search, Stethoscope, MapPin, Check
} from "lucide-react";

// ---- Design tokens (same system as PatientDashboard / HealthRecordsVault) ----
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
  { icon: CalendarDays, label: "Appointments", active: true },
  { icon: Pill, label: "Prescriptions" },
  { icon: FolderHeart, label: "Health records" },
  { icon: Bell, label: "Reminders" },
  { icon: User, label: "Profile" },
];

const specializations = ["All", "Cardiology", "Dermatology", "Orthopedic", "General", "Pediatrics"];

const getDateKey = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};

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

export default function BookAppointment() {
  const [step, setStep] = useState(1); // 1: pick doctor, 2: pick slot, 3: confirmed
  const [specFilter, setSpecFilter] = useState("All");
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [doctorData, setDoctorData] = useState([]);
  const [doctorsLoading, setDoctorsLoading] = useState(true);
  const [doctorsError, setDoctorsError] = useState("");
  const [slots, setSlots] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [slotsError, setSlotsError] = useState("");
  const [bookingStatus, setBookingStatus] = useState("");
  const [mine, setMine] = useState([]);
  const [mineError, setMineError] = useState("");
  const loadMine = async () => {
    try {
      setMine(await apiFetch('/appointments/mine'));
      setMineError("");
    } catch (error) {
      setMineError(error.message);
    }
  };
  useEffect(() => { loadMine(); }, []);
  useEffect(() => {
    let active = true;
    apiFetch('/patients/doctors').then((rows) => {
      if (!Array.isArray(rows)) throw new Error('The doctor list response is invalid.');
      if (active) setDoctorData(rows.map((doctor) => ({
        id: doctor.id,
        name: doctor.name,
        spec: doctor.specialization || 'General',
        clinic: doctor.clinicId || 'MediConnect Clinic',
      })));
    }).catch((error) => {
      if (active) setDoctorsError(error.message);
    }).finally(() => {
      if (active) setDoctorsLoading(false);
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!selectedDoctor?.id) return;
    let active = true;
    setSlots([]);
    setSelectedSlot(null);
    setSelectedDate("");
    setSlotsLoading(true);
    setSlotsError("");
    apiFetch(`/patients/doctors/${selectedDoctor.id}/slots`).then((rows) => {
      if (!Array.isArray(rows)) throw new Error('The available slots response is invalid.');
      if (!active) return;
      setSlots(rows);
      setSelectedDate(getDateKey(rows[0]?.startTime));
    }).catch((error) => {
      if (active) setSlotsError(error.message);
    }).finally(() => {
      if (active) setSlotsLoading(false);
    });
    return () => { active = false; };
  }, [selectedDoctor]);

  const filteredDoctors = specFilter === "All" ? doctorData : doctorData.filter((d) => d.spec === specFilter);
  const availableDates = [...new Set(slots.map((slot) => getDateKey(slot.startTime)).filter(Boolean))].sort();
  const selectedDateSlots = slots.filter((slot) => getDateKey(slot.startTime) === selectedDate);

  const steps = [
    { n: 1, label: "Choose doctor" },
    { n: 2, label: "Pick a slot" },
    { n: 3, label: "Confirm" },
  ];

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
      </div>

      {/* Main content */}
      <div className="patient-dashboard-main" style={{ flex: 1, padding: "32px 40px", minWidth: 0 }}>
        <div style={{ marginBottom: 24 }}>
          <h1 style={{ fontFamily: fontDisplay, fontSize: 28, fontWeight: 600, margin: 0, letterSpacing: -0.3 }}>
            Book an appointment
          </h1>
          <p style={{ margin: "4px 0 0", color: c.textMuted, fontSize: 15.5 }}>
            You can only book from slots your doctor has marked available.
          </p>
        </div>

        {mineError && <p role="alert" style={{ color: c.amber, fontSize: 15 }}>{mineError}</p>}

        {mine.length > 0 && (
          <Card style={{ marginBottom: 22 }}>
            <p style={{ margin: "0 0 12px", fontSize: 15, fontWeight: 600, color: c.textMuted, textTransform: "uppercase" }}>My appointments</p>
            {mine.map((appointment) => (
              <div key={appointment.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderTop: `1px solid ${c.border}` }}>
                <div style={{ flex: 1 }}>
                  <p style={{ margin: 0, fontSize: 15.5, fontWeight: 600 }}>Doctor appointment</p>
                  <p style={{ margin: "2px 0 0", fontSize: 14, color: c.textMuted }}>{appointment.status} · {appointment.reason || "No reason provided"}</p>
                </div>
                {appointment.status !== 'cancelled' && (
                  <button
                    onClick={async () => {
                      try {
                        await apiFetch(`/appointments/${appointment.id}/cancel`, { method: 'PATCH', body: '{}' });
                        await loadMine();
                      } catch (error) {
                        setMineError(error.message);
                      }
                    }}
                    style={{ padding: "7px 12px", borderRadius: 8, border: `1px solid ${c.border}`, background: c.surface, color: c.amber, cursor: "pointer", fontSize: 14 }}
                  >
                    Cancel
                  </button>
                )}
              </div>
            ))}
          </Card>
        )}

        {/* Step indicator */}
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 26 }}>
          {steps.map((s, i) => (
            <React.Fragment key={s.n}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div
                  style={{
                    width: 24, height: 24, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 14, fontWeight: 600,
                    background: step >= s.n ? c.primary : c.border,
                    color: step >= s.n ? "#fff" : c.textMuted,
                  }}
                >
                  {step > s.n ? <Check size={13} /> : s.n}
                </div>
                <span style={{ fontSize: 15, fontWeight: 500, color: step >= s.n ? c.text : c.textMuted }}>{s.label}</span>
              </div>
              {i < steps.length - 1 && <div style={{ width: 32, height: 1, background: c.border, margin: "0 4px" }} />}
            </React.Fragment>
          ))}
        </div>

        {/* Step 1: Choose doctor */}
        {step === 1 && (
          <>
            {doctorsError && <Card style={{ marginBottom: 14 }}><p role="alert" style={{ margin: 0, color: c.amber }}>{doctorsError}</p></Card>}
            {doctorsLoading && <p style={{ color: c.textMuted, fontSize: 15 }}>Loading doctors…</p>}
            <div style={{ display: "flex", gap: 8, marginBottom: 18, flexWrap: "wrap" }}>
              {specializations.map((s) => (
                <button
                  key={s}
                  onClick={() => setSpecFilter(s)}
                  style={{
                    padding: "6px 14px", borderRadius: 999, fontSize: 14.5, fontWeight: 500, cursor: "pointer",
                    border: `1px solid ${specFilter === s ? c.primary : c.border}`,
                    background: specFilter === s ? c.primaryLight : c.surface,
                    color: specFilter === s ? c.primary : c.textMuted,
                  }}
                >
                  {s}
                </button>
              ))}
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              {filteredDoctors.map((doc) => (
                <Card key={doc.name} style={{ cursor: "pointer" }}>
                  <div style={{ display: "flex", gap: 12 }}>
                    <div style={{ width: 44, height: 44, borderRadius: "50%", background: c.primaryLight, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      <Stethoscope size={19} color={c.primary} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <p style={{ margin: 0, fontSize: 16.5, fontWeight: 600 }}>{doc.name}</p>
                      <p style={{ margin: "2px 0 0", fontSize: 14.5, color: c.textMuted }}>{doc.spec}</p>
                      <div style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 4 }}>
                        <MapPin size={11} color={c.textMuted} />
                        <span style={{ fontSize: 13.5, color: c.textMuted }}>{doc.clinic}</span>
                      </div>
                    </div>
                  </div>
                  <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", marginTop: 14 }}>
                    <button
                      onClick={() => { setSelectedDoctor(doc); setStep(2); setBookingStatus(""); }}
                      style={{
                        padding: "7px 16px", background: c.primary, color: "#fff", border: "none",
                        borderRadius: 8, fontSize: 14.5, fontWeight: 600, cursor: "pointer",
                      }}
                    >
                      Select
                    </button>
                  </div>
                </Card>
              ))}
              {!doctorsLoading && !doctorsError && filteredDoctors.length === 0 && (
                <p style={{ gridColumn: "1 / -1", color: c.textMuted, fontSize: 15 }}>
                  No doctors are available for this specialization.
                </p>
              )}
            </div>
          </>
        )}

        {/* Step 2: Pick a slot */}
        {step === 2 && selectedDoctor && (
          <Card>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20, paddingBottom: 18, borderBottom: `1px solid ${c.border}` }}>
              <div style={{ width: 40, height: 40, borderRadius: "50%", background: c.primaryLight, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Stethoscope size={17} color={c.primary} />
              </div>
              <div>
                <p style={{ margin: 0, fontSize: 16.5, fontWeight: 600 }}>{selectedDoctor.name}</p>
                <p style={{ margin: "1px 0 0", fontSize: 14.5, color: c.textMuted }}>{selectedDoctor.spec} · {selectedDoctor.clinic}</p>
              </div>
            </div>

            <p style={{ margin: "0 0 10px", fontSize: 15, fontWeight: 600, color: c.textMuted }}>Select a date</p>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 22 }}>
              {availableDates.map((dateKey) => {
                const date = new Date(`${dateKey}T12:00:00`);
                return (
                <div
                  key={dateKey}
                  role="button"
                  tabIndex={0}
                  onClick={() => { setSelectedDate(dateKey); setSelectedSlot(null); }}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      setSelectedDate(dateKey);
                      setSelectedSlot(null);
                    }
                  }}
                  style={{
                    width: 58, padding: "10px 0", borderRadius: 12, textAlign: "center", cursor: "pointer",
                    border: `1px solid ${selectedDate === dateKey ? c.primary : c.border}`,
                    background: selectedDate === dateKey ? c.primaryLight : c.surface,
                  }}
                >
                  <p style={{ margin: 0, fontSize: 13, color: c.textMuted }}>{date.toLocaleDateString(undefined, { weekday: "short" })}</p>
                  <p style={{ margin: "2px 0 0", fontSize: 17, fontWeight: 600, color: selectedDate === dateKey ? c.primary : c.text }}>{date.getDate()}</p>
                  <p style={{ margin: "2px 0 0", fontSize: 12, color: c.textMuted }}>{date.toLocaleDateString(undefined, { month: "short" })}</p>
                </div>
                );
              })}
            </div>

            <p style={{ margin: "0 0 10px", fontSize: 15, fontWeight: 600, color: c.textMuted }}>Available slots</p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10, marginBottom: 22 }}>
              {selectedDateSlots.map((slot) => {
                const label = new Date(slot.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                const isSelected = selectedSlot?.id === slot.id;
                return (
                  <button
                    key={slot.id}
                    onClick={() => setSelectedSlot(slot)}
                    style={{
                      padding: "10px 0", borderRadius: 10, fontSize: 14.5, fontWeight: 500,
                      fontFamily: fontMono, cursor: "pointer",
                      border: `1px solid ${isSelected ? c.primary : c.border}`,
                      background: isSelected ? c.primaryLight : c.surface,
                      color: isSelected ? c.primary : c.text,
                    }}
                  >
                    {label}
                  </button>
                );
              })}
              {slotsLoading && <p style={{ gridColumn: "1 / -1", margin: 0, fontSize: 15, color: c.textMuted }}>Loading available slots…</p>}
              {slotsError && <p role="alert" style={{ gridColumn: "1 / -1", margin: 0, fontSize: 15, color: c.amber }}>{slotsError}</p>}
              {!slotsLoading && !slotsError && slots.length === 0 && (
                <p style={{ gridColumn: "1 / -1", margin: 0, fontSize: 15, color: c.textMuted }}>No future slots are available from this doctor.</p>
              )}
              {!slotsLoading && !slotsError && slots.length > 0 && selectedDateSlots.length === 0 && (
                <p style={{ gridColumn: "1 / -1", margin: 0, fontSize: 15, color: c.textMuted }}>No slots are available on this date.</p>
              )}
            </div>

            <div style={{ display: "flex", gap: 10 }}>
              <button
                onClick={() => setStep(1)}
                style={{ padding: "10px 18px", borderRadius: 10, border: `1px solid ${c.border}`, background: c.surface, fontSize: 15, fontWeight: 500, cursor: "pointer" }}
              >
                Back
              </button>
              <button
                disabled={!selectedSlot}
                onClick={async () => {
                  setBookingStatus("");
                  try {
                    await apiFetch('/appointments', {
                      method: 'POST',
                      body: JSON.stringify({
                        doctorId: selectedDoctor.id,
                        slotId: selectedSlot.id,
                      }),
                    });
                    await loadMine();
                    setStep(3);
                  } catch (error) {
                    setBookingStatus(error.message);
                  }
                }}
                style={{
                  flex: 1, padding: "10px 18px", borderRadius: 10, border: "none",
                  background: selectedSlot ? c.primary : c.border, color: selectedSlot ? "#fff" : c.textMuted,
                  fontSize: 15, fontWeight: 600, cursor: selectedSlot ? "pointer" : "not-allowed",
                }}
              >
                Continue
              </button>
            </div>
            {bookingStatus && <p style={{ margin: "12px 0 0", color: c.amber, fontSize: 14.5 }}>{bookingStatus}</p>}
          </Card>
        )}

        {/* Step 3: Confirmed */}
        {step === 3 && selectedDoctor && selectedSlot && (
          <Card style={{ textAlign: "center", padding: "40px 32px" }}>
            <div style={{ width: 56, height: 56, borderRadius: "50%", background: c.sageLight, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 18px" }}>
              <Check size={26} color={c.sage} strokeWidth={2.5} />
            </div>
            <h2 style={{ fontFamily: fontDisplay, fontSize: 23, fontWeight: 600, margin: "0 0 6px" }}>Appointment booked</h2>
            <p style={{ margin: "0 0 22px", fontSize: 15.5, color: c.textMuted }}>
              You'll get a reminder before your visit.
            </p>
            <div style={{ background: c.page, borderRadius: 12, padding: 18, textAlign: "left", marginBottom: 22 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                <span style={{ fontSize: 14.5, color: c.textMuted }}>Doctor</span>
                <span style={{ fontSize: 14.5, fontWeight: 600 }}>{selectedDoctor.name}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                <span style={{ fontSize: 14.5, color: c.textMuted }}>Date</span>
                <span style={{ fontSize: 14.5, fontWeight: 600, fontFamily: fontMono }}>
                  {new Date(selectedSlot.startTime).toLocaleDateString()}
                </span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ fontSize: 14.5, color: c.textMuted }}>Time</span>
                <span style={{ fontSize: 14.5, fontWeight: 600, fontFamily: fontMono }}>
                  {new Date(selectedSlot.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>
            <button
              onClick={() => { setStep(1); setSelectedDoctor(null); setSelectedSlot(null); }}
              style={{ padding: "10px 20px", borderRadius: 10, border: "none", background: c.primary, color: "#fff", fontSize: 15, fontWeight: 600, cursor: "pointer" }}
            >
              Back to overview
            </button>
          </Card>
        )}
      </div>
    </div>
  );
}
