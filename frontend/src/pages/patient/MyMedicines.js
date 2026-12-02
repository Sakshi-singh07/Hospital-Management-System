import React, { useEffect, useState } from "react";
import API from "../../api";
import Sidebar from "../../components/Sidebar";
import Loader from "../../components/Loader";

const categoryColors = {
  "Antibiotic": "#dc2626", "NSAID/Anti-inflammatory": "#d97706",
  "Analgesic/Antipyretic": "#2563eb", "Proton Pump Inhibitor": "#7c3aed",
  "Antihistamine": "#0891b2", "Antidiabetic/Biguanide": "#16a34a",
  "Bronchodilator": "#0284c7", "Statin/Cholesterol Lowering": "#9333ea",
  "Calcium Channel Blocker": "#e11d48", "Beta Blocker": "#b45309",
  "Vitamin/Supplement": "#15803d", "Corticosteroid": "#c2410c",
  "SSRI/Antidepressant": "#6d28d9", "Antiemetic": "#0369a1",
};

const getCategoryColor = (cat) => categoryColors[cat] || "#475569";

const MedCard = ({ med, highlight }) => (
  <div className={`med-card ${highlight ? "med-card-highlight" : ""}`}>
    <div className="med-card-header">
      <div>
        <div className="med-card-name">{med.name}</div>
        {med.genericName && med.genericName !== med.name && (
          <div className="med-card-generic">Generic: {med.genericName}</div>
        )}
      </div>
      <span className="med-category-badge" style={{ background: getCategoryColor(med.category) + "20", color: getCategoryColor(med.category), border: `1px solid ${getCategoryColor(med.category)}40` }}>
        {med.category}
      </span>
    </div>
    <div className="med-card-body">
      <div className="med-info-row"><span className="med-info-label">💊 Use</span><span>{med.use}</span></div>
      <div className="med-info-row"><span className="med-info-label">📋 Dosage</span><span>{med.dosageInfo}</span></div>
      <div className="med-info-row"><span className="med-info-label">⚠️ Side Effects</span><span>{med.sideEffects}</span></div>
      <div className="med-info-row"><span className="med-info-label">🛡️ Precautions</span><span>{med.precautions}</span></div>
      <div className="med-info-row"><span className="med-info-label">🏷️ Available As</span><span>{med.availableAs}</span></div>
    </div>
  </div>
);

const MyMedicines = () => {
  const [tab, setTab] = useState("verify"); // verify | browse
  const [prescriptions, setPrescriptions] = useState([]);
  const [selectedPrescription, setSelectedPrescription] = useState(null);
  const [verifyResults, setVerifyResults] = useState([]);
  const [verifying, setVerifying] = useState(false);
  const [allMedicines, setAllMedicines] = useState([]);
  const [search, setSearch] = useState("");
  const [filtered, setFiltered] = useState([]);
  const [selectedMed, setSelectedMed] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      API.get("/patient/prescriptions"),
      API.get("/medicines"),
    ]).then(([p, m]) => {
      setPrescriptions(p.data);
      setAllMedicines(m.data);
      setFiltered(m.data);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  const handleSearch = (val) => {
    setSearch(val);
    setFiltered(allMedicines.filter((m) =>
      m.name.toLowerCase().includes(val.toLowerCase()) ||
      m.genericName?.toLowerCase().includes(val.toLowerCase()) ||
      m.category?.toLowerCase().includes(val.toLowerCase()) ||
      m.use?.toLowerCase().includes(val.toLowerCase())
    ));
  };

  const verifyPrescription = async (prescription) => {
    setSelectedPrescription(prescription);
    setVerifying(true);
    setVerifyResults([]);
    try {
      const names = prescription.medicines.map((m) => m.name);
      const { data } = await API.post("/medicines/verify", { names });
      setVerifyResults(data);
    } catch {
      setVerifyResults([]);
    } finally {
      setVerifying(false);
    }
  };

  if (loading) return <div className="dashboard-layout"><Sidebar /><Loader /></div>;

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <h1 className="page-title">💊 My Medicines</h1>
        </div>

        {/* Tabs */}
        <div className="med-tabs">
          <button className={`med-tab ${tab === "verify" ? "active" : ""}`} onClick={() => setTab("verify")}>
            ✅ Verify Prescription Medicines
          </button>
          <button className={`med-tab ${tab === "browse" ? "active" : ""}`} onClick={() => setTab("browse")}>
            🔍 Browse All Medicines
          </button>
        </div>

        {/* ===== VERIFY TAB ===== */}
        {tab === "verify" && (
          <div>
            <p style={{ color: "#64748b", marginBottom: 20, fontSize: 14 }}>
              Select a prescription to verify your medicines — check what each medicine is for, its dosage, side effects and precautions.
            </p>

            {prescriptions.length === 0 ? (
              <p className="no-data-text">No prescriptions found. Book an appointment first.</p>
            ) : (
              <div className="prescription-select-list">
                {prescriptions.map((p) => (
                  <div
                    key={p._id}
                    className={`prescription-select-card ${selectedPrescription?._id === p._id ? "selected" : ""}`}
                    onClick={() => verifyPrescription(p)}
                  >
                    <div className="psc-left">
                      <div className="psc-doctor">👨‍⚕️ Dr. {p.doctor?.name}</div>
                      <div className="psc-date">{new Date(p.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</div>
                      <div className="psc-diagnosis">{p.diagnosis || "General Prescription"}</div>
                    </div>
                    <div className="psc-right">
                      <div className="psc-count">{p.medicines?.length} medicine{p.medicines?.length !== 1 ? "s" : ""}</div>
                      <div className="psc-meds">{p.medicines?.map((m) => m.name).join(", ")}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Verify Results */}
            {verifying && <Loader />}
            {verifyResults.length > 0 && (
              <div style={{ marginTop: 28 }}>
                <h2 className="section-title">
                  Verification Results — Dr. {selectedPrescription?.doctor?.name} &nbsp;
                  <span style={{ fontSize: 13, color: "#64748b", fontWeight: 400 }}>
                    {new Date(selectedPrescription?.createdAt).toLocaleDateString()}
                  </span>
                </h2>

                {/* Summary bar */}
                <div className="verify-summary">
                  <div className="verify-summary-item green">
                    <span className="vs-num">{verifyResults.filter((r) => r.found).length}</span>
                    <span>✅ Verified</span>
                  </div>
                  <div className="verify-summary-item red">
                    <span className="vs-num">{verifyResults.filter((r) => !r.found).length}</span>
                    <span>❓ Not in database</span>
                  </div>
                  <div className="verify-summary-item blue">
                    <span className="vs-num">{verifyResults.length}</span>
                    <span>💊 Total</span>
                  </div>
                </div>

                {/* Prescription medicines with dosage from doctor */}
                <div className="verify-prescription-box">
                  <div className="vpb-title">📋 As Prescribed by Doctor</div>
                  <div className="vpb-meds">
                    {selectedPrescription?.medicines?.map((m, i) => (
                      <div key={i} className="vpb-med-row">
                        <span className="vpb-med-name">💊 {m.name}</span>
                        {m.dosage && <span className="vpb-med-detail">Dosage: {m.dosage}</span>}
                        {m.duration && <span className="vpb-med-detail">Duration: {m.duration}</span>}
                      </div>
                    ))}
                  </div>
                  {selectedPrescription?.instructions && (
                    <div className="vpb-instructions">📝 Instructions: {selectedPrescription.instructions}</div>
                  )}
                </div>

                {/* Detailed medicine info */}
                <div style={{ marginTop: 20 }}>
                  {verifyResults.map((result, i) => (
                    <div key={i}>
                      {result.found ? (
                        <MedCard med={result.details} highlight={true} />
                      ) : (
                        <div className="med-not-found">
                          <span>❓ <strong>{result.name}</strong></span>
                          <span style={{ fontSize: 13, color: "#64748b" }}>
                            Not found in our database. Please ask your doctor or pharmacist for details.
                          </span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ===== BROWSE TAB ===== */}
        {tab === "browse" && (
          <div>
            <div className="search-bar" style={{ marginBottom: 20 }}>
              <input
                placeholder="🔍 Search by medicine name, use, category..."
                value={search}
                onChange={(e) => handleSearch(e.target.value)}
                style={{ flex: 1 }}
              />
              {search && (
                <button className="btn btn-outline btn-sm" onClick={() => handleSearch("")}>Clear</button>
              )}
            </div>

            <div style={{ fontSize: 13, color: "#64748b", marginBottom: 16 }}>
              Showing {filtered.length} of {allMedicines.length} medicines
            </div>

            {filtered.length === 0 ? (
              <p className="no-data-text">No medicines found for "{search}"</p>
            ) : (
              <div className="med-grid">
                {filtered.map((med) => (
                  <div
                    key={med._id}
                    className="med-browse-card"
                    onClick={() => setSelectedMed(selectedMed?._id === med._id ? null : med)}
                  >
                    <div className="mbc-header">
                      <div>
                        <div className="mbc-name">{med.name}</div>
                        {med.genericName !== med.name && (
                          <div className="mbc-generic">{med.genericName}</div>
                        )}
                      </div>
                      <span className="med-category-badge" style={{ background: getCategoryColor(med.category) + "20", color: getCategoryColor(med.category), border: `1px solid ${getCategoryColor(med.category)}40` }}>
                        {med.category}
                      </span>
                    </div>
                    <div className="mbc-use">{med.use?.substring(0, 80)}...</div>
                    <div className="mbc-available">{med.availableAs}</div>

                    {selectedMed?._id === med._id && (
                      <div className="mbc-expanded">
                        <div className="med-info-row"><span className="med-info-label">📋 Dosage</span><span>{med.dosageInfo}</span></div>
                        <div className="med-info-row"><span className="med-info-label">⚠️ Side Effects</span><span>{med.sideEffects}</span></div>
                        <div className="med-info-row"><span className="med-info-label">🛡️ Precautions</span><span>{med.precautions}</span></div>
                      </div>
                    )}
                    <div className="mbc-expand-hint">{selectedMed?._id === med._id ? "▲ Less" : "▼ More details"}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default MyMedicines;
