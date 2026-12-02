import React, { useEffect, useState, useMemo } from "react";
import API from "../../api";
import Sidebar from "../../components/Sidebar";
import Loader from "../../components/Loader";

/* ── Pill tracker stored in localStorage ── */
const getTracked = () => {
  try { return JSON.parse(localStorage.getItem("rxTracker") || "{}"); } catch { return {}; }
};
const saveTracked = (data) => localStorage.setItem("rxTracker", JSON.stringify(data));

/* ── Print a prescription ── */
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
      .rx-stamp{background:#6366f1;color:white;border-radius:50%;width:60px;height:60px;display:flex;align-items:center;justify-content:center;font-size:24px}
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
        <div class="rx-disclaimer">This is a digitally generated prescription. Please follow the doctor's instructions carefully. Contact your doctor if you experience any side effects.</div>
        <div class="rx-sig"><div class="rx-sig-line"></div><div class="rx-sig-name">Dr. ${p.doctor?.name||"—"}</div><div class="rx-sig-sub">Digital Signature</div></div>
      </div>
    </div></body></html>
  `);
  win.document.close();
  win.print();
};

/* ── Medicine Pill Tracker ── */
const PillTracker = ({ rxId, medicines }) => {
  const [tracked, setTracked] = useState(getTracked);
  const today = new Date().toDateString();

  const toggle = (rxId, medName) => {
    const key = `${rxId}_${medName}_${today}`;
    const next = { ...tracked, [key]: !tracked[key] };
    setTracked(next);
    saveTracked(next);
  };

  const doneCount = medicines.filter(m => tracked[`${rxId}_${m.name}_${today}`]).length;
  const pct = medicines.length ? Math.round((doneCount / medicines.length) * 100) : 0;

  return (
    <div className="rx-tracker">
      <div className="rx-tracker-header">
        <span className="rx-tracker-title">💊 Today's Pill Tracker</span>
        <span className="rx-tracker-pct" style={{ color: pct === 100 ? "#10b981" : "#f59e0b" }}>
          {doneCount}/{medicines.length} taken
        </span>
      </div>
      <div className="rx-tracker-bar-wrap">
        <div className="rx-tracker-bar" style={{ width: `${pct}%`, background: pct === 100 ? "#10b981" : "linear-gradient(90deg,#6366f1,#a855f7)" }} />
      </div>
      <div className="rx-tracker-pills">
        {medicines.map((m) => {
          const key = `${rxId}_${m.name}_${today}`;
          const done = !!tracked[key];
          return (
            <button key={m.name} className={`rx-pill-btn ${done ? "done" : ""}`} onClick={() => toggle(rxId, m.name)}>
              <span className="rx-pill-check">{done ? "✓" : "○"}</span>
              <div>
                <div className="rx-pill-name">{m.name}</div>
                <div className="rx-pill-dose">{m.dosage} · {m.duration}</div>
              </div>
            </button>
          );
        })}
      </div>
      {pct === 100 && <div className="rx-tracker-done">🎉 All medicines taken today! Great job!</div>}
    </div>
  );
};

/* ── Single Prescription Card ── */
const RxCard = ({ p, expanded, onToggle }) => {
  const isOpen = expanded === p._id;
  const meds = p.medicines || [];
  const tracked = getTracked();
  const today = new Date().toDateString();
  const takenToday = meds.filter(m => tracked[`${p._id}_${m.name}_${today}`]).length;

  return (
    <div className={`rx-card ${isOpen ? "rx-card-open" : ""}`}>
      {/* Card Header */}
      <div className="rx-card-header" onClick={() => onToggle(p._id)}>
        <div className="rx-card-left">
          <div className="rx-card-avatar">👨‍⚕️</div>
          <div>
            <div className="rx-card-doctor">Dr. {p.doctor?.name || "—"}</div>
            <div className="rx-card-date">
              📅 {new Date(p.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
              &nbsp;·&nbsp; 💊 {meds.length} medicine{meds.length !== 1 ? "s" : ""}
            </div>
          </div>
        </div>
        <div className="rx-card-right">
          {meds.length > 0 && (
            <div className="rx-card-progress" title={`${takenToday}/${meds.length} taken today`}>
              <svg width="36" height="36" viewBox="0 0 36 36">
                <circle cx="18" cy="18" r="14" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="3" />
                <circle cx="18" cy="18" r="14" fill="none"
                  stroke={takenToday === meds.length ? "#10b981" : "#6366f1"}
                  strokeWidth="3" strokeDasharray={`${(takenToday / meds.length) * 88} 88`}
                  strokeLinecap="round" transform="rotate(-90 18 18)" />
                <text x="18" y="22" textAnchor="middle" fontSize="9" fill="#94a3b8" fontWeight="700">
                  {takenToday}/{meds.length}
                </text>
              </svg>
            </div>
          )}
          <button className="rx-print-btn" onClick={e => { e.stopPropagation(); printRx(p); }} title="Print prescription">
            🖨️
          </button>
          <span className="rx-chevron">{isOpen ? "▲" : "▼"}</span>
        </div>
      </div>

      {/* Expanded Body */}
      {isOpen && (
        <div className="rx-card-body">
          {/* Info grid */}
          <div className="rx-info-grid">
            {[
              { icon: "🤒", label: "Symptoms",    val: p.symptoms    || "—" },
              { icon: "🔬", label: "Diagnosis",   val: p.diagnosis   || "—" },
              { icon: "📝", label: "Instructions",val: p.instructions|| "—" },
            ].map(({ icon, label, val }) => (
              <div key={label} className="rx-info-item">
                <div className="rx-info-icon">{icon}</div>
                <div>
                  <div className="rx-info-label">{label}</div>
                  <div className="rx-info-val">{val}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Medicines table */}
          {meds.length > 0 && (
            <div className="rx-meds-section">
              <div className="rx-meds-title">💊 Prescribed Medicines</div>
              <div className="rx-meds-table-wrap">
                <table className="rx-meds-table">
                  <thead>
                    <tr><th>#</th><th>Medicine</th><th>Dosage</th><th>Duration</th></tr>
                  </thead>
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

          {/* Pill Tracker */}
          {meds.length > 0 && <PillTracker rxId={p._id} medicines={meds} />}

          {/* Rx ID footer */}
          <div className="rx-footer-bar">
            <span>Rx ID: <strong>{p._id?.slice(-8).toUpperCase()}</strong></span>
            <button className="rx-print-full-btn" onClick={() => printRx(p)}>🖨️ Print Prescription</button>
          </div>
        </div>
      )}
    </div>
  );
};

/* ── Main Component ── */
const PatientPrescriptions = () => {
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading]             = useState(true);
  const [expanded, setExpanded]           = useState(null);
  const [search, setSearch]               = useState("");
  const [sortOrder, setSortOrder]         = useState("newest");

  useEffect(() => {
    API.get("/patient/prescriptions")
      .then(({ data }) => setPrescriptions(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    let list = [...prescriptions];
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(p =>
        p.doctor?.name?.toLowerCase().includes(q) ||
        p.diagnosis?.toLowerCase().includes(q) ||
        p.symptoms?.toLowerCase().includes(q) ||
        p.medicines?.some(m => m.name?.toLowerCase().includes(q))
      );
    }
    list.sort((a, b) => sortOrder === "newest"
      ? new Date(b.createdAt) - new Date(a.createdAt)
      : new Date(a.createdAt) - new Date(b.createdAt)
    );
    return list;
  }, [prescriptions, search, sortOrder]);

  const totalMeds = prescriptions.reduce((s, p) => s + (p.medicines?.length || 0), 0);
  const tracked   = getTracked();
  const today     = new Date().toDateString();
  const takenToday = prescriptions.reduce((s, p) =>
    s + (p.medicines || []).filter(m => tracked[`${p._id}_${m.name}_${today}`]).length, 0);

  const onToggle = (id) => setExpanded(e => e === id ? null : id);

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="main-content xdash">

        {/* Header */}
        <div className="xdash-header">
          <div>
            <h1 className="xdash-title">💊 My Prescriptions</h1>
            <p className="xdash-sub">Track your medicines and view prescriptions from your doctors</p>
          </div>
        </div>

        {/* Stats row */}
        <div className="rx-stats-row">
          {[
            { icon: "📋", label: "Total Prescriptions", val: prescriptions.length, color: "#6366f1" },
            { icon: "💊", label: "Total Medicines",      val: totalMeds,            color: "#a855f7" },
            { icon: "✅", label: "Taken Today",          val: takenToday,           color: "#10b981" },
            { icon: "👨‍⚕️", label: "Doctors",           val: new Set(prescriptions.map(p => p.doctor?._id)).size, color: "#06b6d4" },
          ].map(s => (
            <div key={s.label} className="rx-stat" style={{ "--rc": s.color }}>
              <div className="rx-stat-glow" style={{ background: s.color }} />
              <div className="rx-stat-icon">{s.icon}</div>
              <div className="rx-stat-val">{s.val}</div>
              <div className="rx-stat-label">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Search & Sort */}
        <div className="rx-toolbar">
          <input className="rx-search" placeholder="🔍 Search by doctor, diagnosis, medicine..."
            value={search} onChange={e => setSearch(e.target.value)} />
          <select className="rx-sort" value={sortOrder} onChange={e => setSortOrder(e.target.value)}>
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
          </select>
        </div>

        {loading ? <Loader /> : filtered.length === 0
          ? <div className="rx-empty"><div className="rx-empty-icon">💊</div><p>No prescriptions found.</p></div>
          : <div className="rx-list">{filtered.map(p => <RxCard key={p._id} p={p} expanded={expanded} onToggle={onToggle} />)}</div>
        }
      </main>
    </div>
  );
};

export default PatientPrescriptions;
