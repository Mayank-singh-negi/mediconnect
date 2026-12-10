import React, { useEffect, useState } from "react";
import { apiFetch } from "./api";
import {
  Home, CalendarDays, Pill, FolderHeart, Bell, User,
  Search, Upload, FileText, FlaskConical, Scan, ClipboardList, X, Filter
} from "lucide-react";

// ---- Design tokens (same system as PatientDashboard) ----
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
  { icon: FolderHeart, label: "Health records", active: true },
  { icon: Bell, label: "Reminders" },
  { icon: User, label: "Profile" },
];

const typeIcons = {
  "Lab report": FlaskConical,
  "Prescription": Pill,
  "Scan": Scan,
  "Discharge summary": ClipboardList,
  "Other": FileText,
};

const conditions = ["All", "Diabetes", "Orthopedic", "Dermatology", "Surgery", "Cardiology", "General"];

const mapRecord = (row) => ({
  title: row.fileUrl?.split('/').pop()?.replace(/^\d+-/, '') || 'Medical record',
  type: row.recordType === 'lab_report' ? 'Lab report'
    : row.recordType === 'discharge_summary' ? 'Discharge summary'
    : row.recordType === 'scan' ? 'Scan'
    : row.recordType === 'prescription' ? 'Prescription' : 'Other',
  condition: row.conditionTag || 'General',
  date: row.visitDate || (row.createdAt ? new Date(row.createdAt).toLocaleDateString() : 'Date unavailable'),
  doctor: row.externalDoctorName || (row.source === 'mediconnect' ? 'MediConnect' : 'External provider'),
  source: row.source === 'mediconnect' ? 'MediConnect' : 'Self-uploaded',
});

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

export default function HealthRecordsVault() {
  const [filter, setFilter] = useState("All");
  const [showUpload, setShowUpload] = useState(false);
  const [recordData, setRecordData] = useState([]);
  const [recordLoadError, setRecordLoadError] = useState("");
  const [uploadFile, setUploadFile] = useState(null);
  const [condition, setCondition] = useState("");
  const [externalDoctor, setExternalDoctor] = useState("");
  const [visitDate, setVisitDate] = useState("");
  const [uploadStatus, setUploadStatus] = useState("");
  useEffect(() => {
    let active = true;
    apiFetch('/records/patient/mine').then((rows) => {
      if (!Array.isArray(rows)) throw new Error('The health records response is invalid.');
      if (active) setRecordData(rows.map(mapRecord));
    }).catch((error) => {
      if (active) setRecordLoadError(error.message);
    });
    return () => { active = false; };
  }, []);

  const filtered = filter === "All" ? recordData : recordData.filter((r) => r.condition === filter);
  const uploadRecord = async () => {
    if (!uploadFile) {
      setUploadStatus('Please select a file.');
      return;
    }
    setUploadStatus('Uploading...');
    const form = new FormData();
    form.append('file', uploadFile);
    form.append('recordType', 'other');
    if (condition) form.append('conditionTag', condition);
    if (externalDoctor) form.append('externalDoctorName', externalDoctor);
    if (visitDate) form.append('visitDate', visitDate);
    try {
      await apiFetch('/records/upload', { method: 'POST', body: form });
      setUploadStatus('Upload complete.');
      setShowUpload(false);
      setUploadFile(null);
      setCondition("");
      setExternalDoctor("");
      setVisitDate("");
      try {
        const rows = await apiFetch('/records/patient/mine');
        if (!Array.isArray(rows)) throw new Error('The health records response is invalid.');
        setRecordData(rows.map(mapRecord));
        setRecordLoadError("");
        setUploadStatus('Upload complete.');
      } catch (error) {
        setRecordLoadError(error.message);
        setUploadStatus('Upload succeeded, but the records list could not be refreshed.');
      }
    } catch (error) {
      setUploadStatus(error.message);
    }
  };

  return (
    <div style={{ display: "flex", minHeight: 760, background: c.page, fontFamily: fontBody, color: c.text }}>
      {/* Sidebar */}
      <div className="patient-dashboard-sidebar" style={{ width: 232, padding: "28px 16px", borderRight: `1px solid ${c.border}`, background: c.surface, display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "0 10px", marginBottom: 32 }}>
          <div style={{ width: 32, height: 32, borderRadius: 9, background: c.primary, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <FolderHeart size={16} color="#fff" strokeWidth={2} />
          </div>
          <span style={{ fontFamily: fontDisplay, fontWeight: 600, fontSize: 21, letterSpacing: -0.3 }}>MediConnect</span>
        </div>
        <div style={{ flex: 1 }}>
          {navItems.map((item) => <NavItem key={item.label} {...item} />)}
        </div>
        <div style={{ marginTop: 20, padding: 14, borderRadius: 12, background: c.sageLight }}>
          <p style={{ margin: 0, fontSize: 14.5, color: c.text, lineHeight: 1.5 }}>
            <strong>{recordData.length}</strong> records across <strong>{new Set(recordData.map((row) => row.condition)).size}</strong> conditions.
          </p>
        </div>
      </div>

      {/* Main content */}
      <div className="patient-dashboard-main" style={{ flex: 1, padding: "32px 40px", minWidth: 0 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24 }}>
          <div>
            <h1 style={{ fontFamily: fontDisplay, fontSize: 28, fontWeight: 600, margin: 0, letterSpacing: -0.3 }}>
              Health records
            </h1>
            <p style={{ margin: "4px 0 0", color: c.textMuted, fontSize: 15.5 }}>
              Every report and prescription, from any doctor, in one timeline.
            </p>
          </div>
          <button
            onClick={() => setShowUpload(true)}
            style={{
              display: "flex", alignItems: "center", gap: 8, padding: "10px 16px",
              background: c.primary, color: "#fff", border: "none", borderRadius: 10,
              fontSize: 15.5, fontWeight: 600, cursor: "pointer", whiteSpace: "nowrap",
            }}
          >
            <Upload size={15} /> Upload report
          </button>
        </div>

        {recordLoadError && <p role="alert" style={{ color: c.amber, fontSize: 15 }}>{recordLoadError}</p>}

        {/* Filter chips */}
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 22, flexWrap: "wrap" }}>
          <Filter size={14} color={c.textMuted} />
          {conditions.map((cond) => (
            <button
              key={cond}
              onClick={() => setFilter(cond)}
              style={{
                padding: "6px 14px", borderRadius: 999, fontSize: 14.5, fontWeight: 500,
                cursor: "pointer", border: `1px solid ${filter === cond ? c.primary : c.border}`,
                background: filter === cond ? c.primaryLight : c.surface,
                color: filter === cond ? c.primary : c.textMuted,
              }}
            >
              {cond}
            </button>
          ))}
        </div>

        {/* Timeline of records */}
        <div style={{ position: "relative", paddingLeft: 28 }}>
          <div style={{ position: "absolute", left: 5, top: 6, bottom: 6, width: 1.5, background: c.border }} />
          {filtered.length === 0 && (
            <Card><p style={{ margin: 0, color: c.textMuted, fontSize: 15.5 }}>No health records are available for this filter.</p></Card>
          )}
          {filtered.map((rec, i) => {
            const Icon = typeIcons[rec.type] || FileText;
            return (
              <div key={i} style={{ position: "relative", marginBottom: 16 }}>
                <div
                  style={{
                    position: "absolute", left: -28, top: 22, width: 11, height: 11, borderRadius: "50%",
                    background: rec.source === "MediConnect" ? c.primary : c.sage,
                    border: `2px solid ${c.surface}`, boxShadow: `0 0 0 1px ${rec.source === "MediConnect" ? c.primary : c.sage}`,
                  }}
                />
                <Card style={{ padding: 16 }}>
                  <div style={{ display: "flex", alignItems: "flex-start", gap: 14 }}>
                    <div style={{ width: 38, height: 38, borderRadius: 10, background: c.amberLight, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      <Icon size={17} color={c.amber} />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
                        <p style={{ margin: 0, fontSize: 16.5, fontWeight: 600 }}>{rec.title}</p>
                        <span style={{ fontSize: 13, fontFamily: fontMono, color: c.textMuted, whiteSpace: "nowrap", marginTop: 2 }}>{rec.date}</span>
                      </div>
                      <p style={{ margin: "4px 0 0", fontSize: 14.5, color: c.textMuted }}>
                        {rec.condition} · {rec.doctor}
                      </p>
                      <span
                        style={{
                          display: "inline-block", marginTop: 8, padding: "3px 10px", borderRadius: 999,
                          fontSize: 13, fontWeight: 500,
                          background: rec.source === "MediConnect" ? c.primaryLight : c.sageLight,
                          color: rec.source === "MediConnect" ? c.primary : c.sage,
                        }}
                      >
                        {rec.source}
                      </span>
                    </div>
                  </div>
                </Card>
              </div>
            );
          })}
        </div>
      </div>

      {/* Upload modal */}
      {showUpload && (
        <div
          style={{
            position: "absolute", inset: 0, background: "rgba(27,36,32,0.45)",
            display: "flex", alignItems: "center", justifyContent: "center", zIndex: 10,
          }}
        >
          <div style={{ background: c.surface, borderRadius: 16, padding: 24, width: 380, border: `1px solid ${c.border}` }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <p style={{ margin: 0, fontFamily: fontDisplay, fontSize: 20, fontWeight: 600 }}>Upload a report</p>
              <X size={18} color={c.textMuted} style={{ cursor: "pointer" }} onClick={() => setShowUpload(false)} />
            </div>
            <div
              style={{
                border: `1.5px dashed ${c.border}`, borderRadius: 12, padding: "28px 16px",
                textAlign: "center", marginBottom: 16, background: c.page,
              }}
            >
              <Upload size={22} color={c.sage} style={{ marginBottom: 8 }} />
              <input type="file" accept=".pdf,image/*" onChange={(event) => setUploadFile(event.target.files?.[0] || null)} />
            </div>
            <p style={{ margin: "0 0 6px", fontSize: 14, fontWeight: 600, color: c.textMuted }}>Condition / disease type</p>
            <input value={condition} onChange={(event) => setCondition(event.target.value)} placeholder="e.g. Diabetes, Skin, Orthopedic" style={{ boxSizing: "border-box", width: "100%", padding: "9px 12px", borderRadius: 10, border: `1px solid ${c.border}`, fontSize: 15, marginBottom: 12 }} />
            <p style={{ margin: "0 0 6px", fontSize: 14, fontWeight: 600, color: c.textMuted }}>Doctor or hospital (optional)</p>
            <input value={externalDoctor} onChange={(event) => setExternalDoctor(event.target.value)} placeholder="If known" style={{ boxSizing: "border-box", width: "100%", padding: "9px 12px", borderRadius: 10, border: `1px solid ${c.border}`, fontSize: 15, marginBottom: 12 }} />
            <p style={{ margin: "0 0 6px", fontSize: 14, fontWeight: 600, color: c.textMuted }}>Visit date</p>
            <input type="date" value={visitDate} onChange={(event) => setVisitDate(event.target.value)} style={{ boxSizing: "border-box", width: "100%", padding: "9px 12px", borderRadius: 10, border: `1px solid ${c.border}`, fontSize: 15, marginBottom: 18 }} />
            <button
              onClick={uploadRecord}
              style={{
                width: "100%", padding: "11px 0", background: c.primary, color: "#fff",
                border: "none", borderRadius: 10, fontSize: 15.5, fontWeight: 600, cursor: "pointer",
              }}
            >
              Save to my records
            </button>
            {uploadStatus && <p style={{ margin: "10px 0 0", fontSize: 14.5, color: c.amber }}>{uploadStatus}</p>}
          </div>
        </div>
      )}
    </div>
  );
}
