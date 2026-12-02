import React, { useEffect, useState, useMemo } from "react";
import { toast } from "react-toastify";
import API from "../../api";
import Sidebar from "../../components/Sidebar";
import Loader from "../../components/Loader";

const emptyForm = {
  patient: "", appointment: "", symptoms: "", diagnosis: "", instructions: "",
  medicines: [{ name: "", dosage: "", duration: "" }],
};

/* ── Print helper ── */
const printRx = (p) => {
  const win = window.open("", "_blank");
  win.document.write(`
    <html><head><title>Prescription</title>
    <style>
      *{box-sizing:border-box;margin:0;padding:0}
      body{font-family:'Segoe UI',sans-serif;background:#fff;color:#1e293b;padding:0}
      .page{max-width:700px;margin:0 auto;padding:40px}
      .rx-header{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:3px solid #6366f1;padding-bottom:16px;margin-bottom:24px}
      .rx-hospital{font-size:20px;font-weight:800;color:#6366f1}
      .rx-sub{font-size:12px;color:#64748b;margin-top:4px}
      .rx-date{font-size:12px;color:#64748b;text-align:right}
      .rx-parties{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:20px}
      .rx-party{background:#f8fafc;border-radius:8px;padding:12px}
      .rx-party-label{font-size:10px;font-weight:700;color:#64748b;text-transform:uppercase;letter-spacing:.5px;margin-bottom:4px}
      .rx-party-name{font-size:15px;font-weight:700;color:#1e293b}
      .rx-section{margin-bottom:16px}
      .rx-section-title{font-size:11px;font-weight:700;color:#6366f1;text-transform:uppercase;letter-spacing:.5px;margin-bottom:8px;padding-bottom:4px;border-bottom:1px solid #e2e8f0}
      .rx-value{font-size:14px;color:#374151;line-height:1.6}
      table{width:100%;border-collapse:collapse;margin-top:4px}
      th{background:#f1f5f9;padding:8px 12px;text-align:left;font-size:11px;color:#64748b;text-transform:uppercase}
      td{padding:9px 12px;border-top:1px solid #f1f5f9;font-size:13px}
      .rx-footer{margin-top:40px;display:flex;justify-content:space-between;align-items:flex-end}
      .rx-sig{text-align:right}
      .rx-sig-line{border-top:1px solid #1e293b;width:160px;margin-bottom:4px}
      .rx-sig-name{font-size:13px;font-weight:700}
      .rx-sig-sub{font-size:11px;color:#64748b}
      .rx-disclaimer{font-size:10px;color:#94a3b8;max-width:300px;line-height:1.5}
    </style></head>
    <body><div class="page">
      <div class="rx-header">
        <div><div class="rx-hospital">🏥 Hospital Management System</div><div class="rx-sub">Digital Prescription — Official Document</div></div>
        <div class="rx-date">Date: ${new Date(p.createdAt).toLocaleDateString("en-IN",{day:"numeric",month:"long",year:"numeric"})}<br/>Rx ID: ${p._id?.slice(-8).toUpperCase()}</div>
      </div>
      <div class="rx-parties">
        <div class="rx-party"><div class="rx-party-label">Prescribed By</div><div class="rx-party-name">Dr. ${p.doctor?.name||"—"}</div></div>
        <div class="rx-party"><div class="rx-party-label">Patient</div><div class="rx-party-name">${p.patient?.name||"Patient"}</div></div>
      </div>
      <div class="rx-section"><div class="rx-section-title">Symptoms</div><div class="rx-value">${p.symptoms||"—"}</div></div>
      <div class="rx-section"><div class="rx-section-title">Diagnosis</div><div class="rx-value">${p.diagnosis||"—"}</div></div>
      <div class="rx-section"><div class="rx-section-title">Medicines</div>
        <table><thead><tr><th>#</th><th>Medicine</th><th>Dosage</th><th>Duration</th></tr></thead>
        <tbody>${(p.medicines||[]).map((m,i)=>`<tr><td>${i+1}</td><td>${m.name}</td><td>${m.dosage||"—"}</td><td>${m.duration||"—"}</td></tr>`).join("")||"<tr><td colspan='4'>No medicines</td></tr>"}</tbody></table>
      </div>
      <div class="rx-section"><div class="rx-section-title">Instructions</div><div class="rx-value">${p.instructions||"—"}</div></div>
      <div class="rx-footer">
        <div class="rx-disclaimer">This is a digitally generated prescription. Please follow the doctor's instructions carefully.</div>
        <div class="rx-sig"><div class="rx-sig-line"></div><div class="rx-sig-name">Dr. ${p.doctor?.name||"—"}</div><div class="rx-sig-sub">Digital Signature</div></div>
      </div>
    </div></body></html>
  `);
  win.document.close();
  win.print();
};

/* ── Prescription Card ── */
const DrRxCard = ({ p, expanded, onToggle }) => {
  const isOpen = expanded === p._id;
  const meds = p.medicines || [];
  return (
    <div className={`rx-card ${isOpen ? "rx-card-open" : ""}`}>
      <div className="rx-card-header" onClick={() => onToggle(p._id)}>
        <div className="rx-card-left">
          <div className="rx-card-avatar rx-patient-avatar">🧑</div>
          <div>
            <div className="rx-card-doctor">{p.patient?.name || "Patient"}</div>
            <div className="rx-card-date">
              📅 {new Date(p.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
              &nbsp;·&nbsp; 💊 {meds.length} medicine{meds.length !== 1 ? "s" : ""}
              {p.diagnosis && <>&nbsp;·&nbsp; 🔬 {p.diagnosis.slice(0, 30)}{p.diagnosis.length > 30 ? "…" : ""}</>}
            </div>
          </div>
        </div>
        <div className="rx-card-right">
          <button className="rx-print-btn" onClick={e => { e.stopPropagation(); printRx(p); }} title="Print">🖨️</button>
          <span className="rx-chevron">{isOpen ? "▲" : "▼"}</span>
        </div>
      </div>

      {isOpen && (
        <div className="rx-card-body">
          <div className="rx-info-grid">
            {[
              { icon: "🤒", label: "Symptoms",     val: p.symptoms     || "—" },
              { icon: "🔬", label: "Diagnosis",    val: p.diagnosis    || "—" },
              { icon: "📝", label: "Instructions", val: p.instructions || "—" },
            ].map(({ icon, label, val }) => (
              <div key={label} className="rx-info-item">
                <div className="rx-info-icon">{icon}</div>
                <div><div className="rx-info-label">{label}</div><div className="rx-info-val">{val}</div></div>
              </div>
            ))}
          </div>

          {meds.length > 0 && (
            <div className="rx-meds-section">
              <div className="rx-meds-title">💊 Prescribed Medicines</div>
              <div className="rx-meds-table-wrap">
                <table className="rx-meds-table">
                  <thead><tr><th>#</th><th>Medicine</th><th>Dosage</th><th>Duration</th></tr></thead>
                  <tbody>
                    {meds.map((m, i) => (
                      <tr key={i}>
                        <td><span className="rx-med-num">{i + 1}</span></td>
                        <td><span className="rx-med-name">💊 {m.name}</span></td>
                        <td><span className="rx-med-badge rx-med-dosage">{m.dosage || "—"}</span></td>
                        <td><span className="rx-med-badge rx-med-duration">⏱ {m.duration || "—"}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="rx-footer-bar">
            <span>Rx ID: <strong>{p._id?.slice(-8).toUpperCase()}</strong></span>
            <button className="rx-print-full-btn" onClick={() => printRx(p)}>🖨️ Print</button>
          </div>
        </div>
      )}
    </div>
  );
};

/* ── New Prescription Panel ── */
const NewRxPanel = ({ appointments, onCreated, onClose }) => {
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const setF = (key, val) => setForm(f => ({ ...f, [key]: val }));
  const handleAppt = (e) => {
    const appt = appointments.find(a => a._id === e.target.value);
    setForm(f => ({ ...f, appointment: e.target.value, patient: appt?.patient?._id || "" }));
  };
  const setMed = (i, key, val) => {
    const meds = [...form.medicines]; meds[i][key] = val;
    setForm(f => ({ ...f, medicines: meds }));
  };
  const addMed    = () => setForm(f => ({ ...f, medicines: [...f.medicines, { name: "", dosage: "", duration: "" }] }));
  const removeMed = (i) => setForm(f => ({ ...f, medicines: f.medicines.filter((_, idx) => idx !== i) }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.appointment) { toast.error("Please select an appointment"); return; }
    setSaving(true);
    try {
      await API.post("/doctor/prescriptions", form);
      toast.success("Prescription created successfully!");
      onCreated();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to create prescription");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rx-new-panel">
      <div className="rx-new-header">
        <div className="rx-new-title">✍️ New Prescription</div>
        <button className="rx-new-close" onClick={onClose}>✕</button>
      </div>

      <form onSubmit={handleSubmit} className="rx-new-form">
        {/* Appointment */}
        <div className="rx-new-fg rx-new-full">
          <label className="rx-new-label">📅 Select Appointment</label>
          <select className="rx-new-input" value={form.appointment} onChange={handleAppt} required>
            <option value="">-- Choose appointment --</option>
            {appointments.map(a => (
              <option key={a._id} value={a._id}>{a.patient?.name} — {a.date} at {a.time}</option>
            ))}
          </select>
        </div>

        {/* Symptoms & Diagnosis */}
        <div className="rx-new-grid">
          <div className="rx-new-fg">
            <label className="rx-new-label">🤒 Symptoms</label>
            <textarea className="rx-new-input rx-new-ta" rows={3} placeholder="Describe symptoms..."
              value={form.symptoms} onChange={e => setF("symptoms", e.target.value)} />
          </div>
          <div className="rx-new-fg">
            <label className="rx-new-label">🔬 Diagnosis</label>
            <textarea className="rx-new-input rx-new-ta" rows={3} placeholder="Enter diagnosis..."
              value={form.diagnosis} onChange={e => setF("diagnosis", e.target.value)} />
          </div>
        </div>

        {/* Medicines builder */}
        <div className="rx-new-meds-section">
          <div className="rx-new-meds-header">
            <span className="rx-new-label">💊 Medicines</span>
            <button type="button" className="rx-add-med-btn" onClick={addMed}>+ Add Medicine</button>
          </div>
          <div className="rx-new-meds-list">
            {form.medicines.map((m, i) => (
              <div key={i} className="rx-new-med-row">
                <div className="rx-med-num-badge">{i + 1}</div>
                <input className="rx-new-input rx-med-input" placeholder="Medicine name" value={m.name}
                  onChange={e => setMed(i, "name", e.target.value)} required />
                <input className="rx-new-input rx-med-input" placeholder="Dosage (e.g. 500mg)" value={m.dosage}
                  onChange={e => setMed(i, "dosage", e.target.value)} />
                <input className="rx-new-input rx-med-input" placeholder="Duration (e.g. 5 days)" value={m.duration}
                  onChange={e => setMed(i, "duration", e.target.value)} />
                {form.medicines.length > 1 && (
                  <button type="button" className="rx-remove-med" onClick={() => removeMed(i)}>✕</button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Instructions */}
        <div className="rx-new-fg rx-new-full">
          <label className="rx-new-label">📝 Instructions</label>
          <textarea className="rx-new-input rx-new-ta" rows={2} placeholder="Special instructions for patient..."
            value={form.instructions} onChange={e => setF("instructions", e.target.value)} />
        </div>

        <button type="submit" className="rx-submit-btn" disabled={saving}>
          {saving ? "⏳ Creating..." : "✅ Create Prescription"}
        </button>
      </form>
    </div>
  );
};

/* ── Main Component ── */
const DoctorPrescriptions = () => {
  const [prescriptions, setPrescriptions] = useState([]);
  const [appointments, setAppointments]   = useState([]);
  const [loading, setLoading]             = useState(true);
  const [expanded, setExpanded]           = useState(null);
  const [showNew, setShowNew]             = useState(false);
  const [search, setSearch]               = useState("");

  const load = () =>
    Promise.all([API.get("/doctor/prescriptions"), API.get("/doctor/appointments")])
      .then(([p, a]) => {
        setPrescriptions(p.data);
        setAppointments(a.data.filter(ap => ap.status === "confirmed" || ap.status === "completed"));
      })
      .catch(console.error)
      .finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    if (!search.trim()) return prescriptions;
    const q = search.toLowerCase();
    return prescriptions.filter(p =>
      p.patient?.name?.toLowerCase().includes(q) ||
      p.diagnosis?.toLowerCase().includes(q) ||
      p.symptoms?.toLowerCase().includes(q) ||
      p.medicines?.some(m => m.name?.toLowerCase().includes(q))
    );
  }, [prescriptions, search]);

  const totalMeds = prescriptions.reduce((s, p) => s + (p.medicines?.length || 0), 0);
  const uniquePatients = new Set(prescriptions.map(p => p.patient?._id)).size;

  const onToggle = (id) => setExpanded(e => e === id ? null : id);

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="main-content xdash">

        {/* Header */}
        <div className="xdash-header">
          <div>
            <h1 className="xdash-title">📋 Prescriptions</h1>
            <p className="xdash-sub">Create and manage patient prescriptions</p>
          </div>
          <button className="rx-new-trigger" onClick={() => setShowNew(s => !s)}>
            {showNew ? "✕ Close" : "+ New Prescription"}
          </button>
        </div>

        {/* Stats */}
        <div className="rx-stats-row">
          {[
            { icon: "📋", label: "Total Prescriptions", val: prescriptions.length, color: "#6366f1" },
            { icon: "💊", label: "Total Medicines",      val: totalMeds,            color: "#a855f7" },
            { icon: "🧑",  label: "Unique Patients",     val: uniquePatients,       color: "#06b6d4" },
            { icon: "📅", label: "This Month",           val: prescriptions.filter(p => new Date(p.createdAt).getMonth() === new Date().getMonth()).length, color: "#10b981" },
          ].map(s => (
            <div key={s.label} className="rx-stat" style={{ "--rc": s.color }}>
              <div className="rx-stat-glow" style={{ background: s.color }} />
              <div className="rx-stat-icon">{s.icon}</div>
              <div className="rx-stat-val">{s.val}</div>
              <div className="rx-stat-label">{s.label}</div>
            </div>
          ))}
        </div>

        {/* New Prescription Panel */}
        {showNew && (
          <NewRxPanel
            appointments={appointments}
            onCreated={() => { setLoading(true); load(); }}
            onClose={() => setShowNew(false)}
          />
        )}

        {/* Search */}
        <div className="rx-toolbar">
          <input className="rx-search" placeholder="🔍 Search by patient, diagnosis, medicine..."
            value={search} onChange={e => setSearch(e.target.value)} />
          <span className="rx-count">{filtered.length} prescription{filtered.length !== 1 ? "s" : ""}</span>
        </div>

        {loading ? <Loader /> : filtered.length === 0
          ? <div className="rx-empty"><div className="rx-empty-icon">📋</div><p>No prescriptions yet. Create one above!</p></div>
          : <div className="rx-list">{filtered.map(p => <DrRxCard key={p._id} p={p} expanded={expanded} onToggle={onToggle} />)}</div>
        }
      </main>
    </div>
  );
};

export default DoctorPrescriptions;
