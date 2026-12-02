import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import API from "../../api";
import Sidebar from "../../components/Sidebar";
import Loader from "../../components/Loader";

/* ── Payment methods ── */
const PAYMENT_METHODS = [
  {
    id: "card",
    label: "Credit / Debit Card",
    icon: "💳",
    desc: "Visa, Mastercard, RuPay",
    fields: [
      { key: "cardNumber",  label: "Card Number",       placeholder: "1234 5678 9012 3456", maxLen: 19 },
      { key: "cardName",    label: "Name on Card",      placeholder: "Sakshi Singh" },
      { key: "expiry",      label: "Expiry (MM/YY)",    placeholder: "MM/YY", maxLen: 5 },
      { key: "cvv",         label: "CVV",               placeholder: "•••",   maxLen: 3, type: "password" },
    ],
  },
  {
    id: "upi",
    label: "UPI",
    icon: "📲",
    desc: "GPay, PhonePe, Paytm, BHIM",
    fields: [
      { key: "upiId", label: "UPI ID", placeholder: "yourname@upi" },
    ],
  },
  {
    id: "netbanking",
    label: "Net Banking",
    icon: "🏦",
    desc: "All major banks supported",
    fields: [
      { key: "bank", label: "Select Bank", placeholder: "", type: "select",
        options: ["SBI","HDFC","ICICI","Axis","Kotak","PNB","Bank of Baroda","Canara Bank","Union Bank","Yes Bank"] },
    ],
  },
  {
    id: "cash",
    label: "Pay at Hospital",
    icon: "🏥",
    desc: "Pay cash when you arrive",
    fields: [],
  },
];

/* ── Format card number with spaces ── */
const fmtCard = (v) =>
  v.replace(/\D/g, "").slice(0, 16).replace(/(.{4})/g, "$1 ").trim();

/* ── Format expiry MM/YY ── */
const fmtExpiry = (v) => {
  const d = v.replace(/\D/g, "").slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
};

/* ─────────────────────────────────────────
   STEP 1 — Appointment Details
───────────────────────────────────────── */
const StepDetails = ({ doctor, form, setForm, onNext, onClose }) => (
  <div className="pay-step">
    <div className="pay-doctor-banner">
      <div className="pay-doc-avatar">👨⚕️</div>
      <div>
        <div className="pay-doc-name">{doctor?.userId?.name}</div>
        <div className="pay-doc-spec">{doctor?.specialization} · {doctor?.department?.name}</div>
        <div className="pay-doc-fee">Consultation Fee: <strong>₹{doctor?.consultationFee}</strong></div>
      </div>
    </div>

    <div className="pay-form-grid">
      <div className="pay-fg">
        <label className="pay-label">📅 Date</label>
        <input className="pay-input" type="date"
          min={new Date().toISOString().split("T")[0]}
          value={form.date}
          onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
          required
        />
      </div>
      <div className="pay-fg">
        <label className="pay-label">🕐 Time</label>
        <input className="pay-input" type="time"
          value={form.time}
          onChange={e => setForm(f => ({ ...f, time: e.target.value }))}
          required
        />
      </div>
      <div className="pay-fg pay-fg-full">
        <label className="pay-label">📝 Reason for Visit</label>
        <textarea className="pay-input pay-textarea" rows={3}
          placeholder="Describe your symptoms or reason..."
          value={form.reason}
          onChange={e => setForm(f => ({ ...f, reason: e.target.value }))}
        />
      </div>
    </div>

    <div className="pay-summary-box">
      <div className="pay-summary-row"><span>Consultation Fee</span><span>₹{doctor?.consultationFee}</span></div>
      <div className="pay-summary-row pay-summary-total"><span>Total Payable</span><span>₹{doctor?.consultationFee}</span></div>
    </div>

    <div className="pay-actions">
      <button className="pay-btn-ghost" onClick={onClose}>Cancel</button>
      <button className="pay-btn-primary"
        disabled={!form.date || !form.time}
        onClick={onNext}
      >
        Continue to Payment →
      </button>
    </div>
  </div>
);

/* ─────────────────────────────────────────
   STEP 2 — Payment Method
───────────────────────────────────────── */
const StepPayment = ({ doctor, form, setForm, onBack, onPay, paying }) => {
  const [method, setMethod] = useState(form.paymentMethod || "card");
  const [fields, setFields] = useState({});
  const selected = PAYMENT_METHODS.find(m => m.id === method);

  const handleField = (key, raw) => {
    let val = raw;
    if (key === "cardNumber") val = fmtCard(raw);
    if (key === "expiry")     val = fmtExpiry(raw);
    if (key === "cvv")        val = raw.replace(/\D/g, "").slice(0, 3);
    setFields(f => ({ ...f, [key]: val }));
  };

  const handlePay = () => {
    if (method !== "cash") {
      for (const f of selected.fields) {
        if (!fields[f.key]?.trim()) { toast.error(`Please fill in ${f.label}`); return; }
      }
    }
    setForm(f => ({ ...f, paymentMethod: method }));
    onPay(method);
  };

  return (
    <div className="pay-step">
      {/* Order summary */}
      <div className="pay-order-summary">
        <div className="pay-os-title">Order Summary</div>
        <div className="pay-os-row"><span>Dr. {doctor?.userId?.name}</span><span>₹{doctor?.consultationFee}</span></div>
        <div className="pay-os-row"><span>{form.date} at {form.time}</span></div>
        <div className="pay-os-divider" />
        <div className="pay-os-row pay-os-total"><span>Total</span><span>₹{doctor?.consultationFee}</span></div>
      </div>

      {/* Method selector */}
      <div className="pay-methods-label">Choose Payment Method</div>
      <div className="pay-methods">
        {PAYMENT_METHODS.map(m => (
          <button key={m.id}
            className={`pay-method-btn ${method === m.id ? "active" : ""}`}
            onClick={() => { setMethod(m.id); setFields({}); }}
          >
            <span className="pay-method-icon">{m.icon}</span>
            <div>
              <div className="pay-method-label">{m.label}</div>
              <div className="pay-method-desc">{m.desc}</div>
            </div>
            {method === m.id && <span className="pay-method-check">✓</span>}
          </button>
        ))}
      </div>

      {/* Dynamic fields */}
      {selected.fields.length > 0 && (
        <div className="pay-method-fields">
          {selected.fields.map(f => (
            <div key={f.key} className="pay-fg">
              <label className="pay-label">{f.label}</label>
              {f.type === "select" ? (
                <select className="pay-input"
                  value={fields[f.key] || ""}
                  onChange={e => handleField(f.key, e.target.value)}
                >
                  <option value="">-- Select Bank --</option>
                  {f.options.map(o => <option key={o}>{o}</option>)}
                </select>
              ) : (
                <input className="pay-input"
                  type={f.type || "text"}
                  placeholder={f.placeholder}
                  maxLength={f.maxLen}
                  value={fields[f.key] || ""}
                  onChange={e => handleField(f.key, e.target.value)}
                />
              )}
            </div>
          ))}
        </div>
      )}

      {method === "cash" && (
        <div className="pay-cash-note">
          🏥 You can pay <strong>₹{doctor?.consultationFee}</strong> at the hospital reception on the day of your appointment.
        </div>
      )}

      <div className="pay-secure-badge">🔒 Secured by 256-bit SSL encryption</div>

      <div className="pay-actions">
        <button className="pay-btn-ghost" onClick={onBack}>← Back</button>
        <button className="pay-btn-pay" onClick={handlePay} disabled={paying}>
          {paying ? "⏳ Processing..." : `Pay ₹${doctor?.consultationFee}`}
        </button>
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────
   STEP 3 — Success
───────────────────────────────────────── */
const StepSuccess = ({ doctor, form, onClose }) => {
  const methodLabel = PAYMENT_METHODS.find(m => m.id === form.paymentMethod)?.label || form.paymentMethod;
  return (
    <div className="pay-step pay-success">
      <div className="pay-success-icon">✅</div>
      <h2 className="pay-success-title">Booking Confirmed!</h2>
      <p className="pay-success-sub">Your appointment has been booked and payment recorded.</p>

      <div className="pay-receipt">
        <div className="pay-receipt-title">🧾 Booking Receipt</div>
        {[
          ["Doctor",   `Dr. ${doctor?.userId?.name}`],
          ["Date",     form.date],
          ["Time",     form.time],
          ["Reason",   form.reason || "—"],
          ["Amount Paid", `₹${doctor?.consultationFee}`],
          ["Payment",  methodLabel],
          ["Status",   "✅ Confirmed & Paid"],
        ].map(([k, v]) => (
          <div key={k} className="pay-receipt-row">
            <span className="pay-receipt-key">{k}</span>
            <span className="pay-receipt-val">{v}</span>
          </div>
        ))}
      </div>

      <button className="pay-btn-primary" style={{ width: "100%", marginTop: 8 }} onClick={onClose}>
        Done 🎉
      </button>
    </div>
  );
};

/* ─────────────────────────────────────────
   MAIN COMPONENT
───────────────────────────────────────── */
const FindDoctors = () => {
  const [doctors, setDoctors]           = useState([]);
  const [departments, setDepartments]   = useState([]);
  const [loading, setLoading]           = useState(true);
  const [search, setSearch]             = useState("");
  const [deptFilter, setDeptFilter]     = useState("");
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [step, setStep]                 = useState(1);   // 1 | 2 | 3
  const [form, setForm]                 = useState({ date: "", time: "", reason: "", paymentMethod: "card" });
  const [paying, setPaying]             = useState(false);

  useEffect(() => {
    Promise.all([API.get("/patient/doctors"), API.get("/departments")])
      .then(([d, dept]) => { setDoctors(d.data); setDepartments(dept.data); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (search)     params.append("specialization", search);
    if (deptFilter) params.append("department", deptFilter);
    API.get(`/patient/doctors?${params}`).then(({ data }) => setDoctors(data)).catch(console.error);
  };

  const openModal = (doc) => {
    setSelectedDoctor(doc);
    setStep(1);
    setForm({ date: "", time: "", reason: "", paymentMethod: "card" });
  };

  const closeModal = () => { setSelectedDoctor(null); setStep(1); };

  const handlePay = async (method) => {
    setPaying(true);
    try {
      await API.post("/patient/appointments/pay", {
        doctor:          selectedDoctor.userId?._id,
        department:      selectedDoctor.department?._id,
        consultationFee: selectedDoctor.consultationFee,
        date:            form.date,
        time:            form.time,
        reason:          form.reason,
        paymentMethod:   method,
      });
      setForm(f => ({ ...f, paymentMethod: method }));
      setStep(3);
    } catch (err) {
      toast.error(err.response?.data?.message || "Payment failed. Please try again.");
    } finally {
      setPaying(false);
    }
  };

  const STEP_LABELS = ["Appointment Details", "Payment", "Confirmation"];

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="main-content xdash">

        {/* Header */}
        <div className="xdash-header">
          <div>
            <h1 className="xdash-title">🔍 Find Doctors</h1>
            <p className="xdash-sub">Search and book appointments with our specialists</p>
          </div>
        </div>

        {/* Search bar */}
        <div className="pay-search-bar">
          <input className="pay-search-input" placeholder="🔍 Search by specialization..." value={search} onChange={e => setSearch(e.target.value)} onKeyDown={e => e.key === "Enter" && handleSearch()} />
          <select className="pay-search-select" value={deptFilter} onChange={e => setDeptFilter(e.target.value)}>
            <option value="">All Departments</option>
            {departments.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
          </select>
          <button className="pay-search-btn" onClick={handleSearch}>Search</button>
        </div>

        {loading ? <Loader /> : (
          <div className="pay-doctors-grid">
            {doctors.length === 0
              ? <p className="xdash no-data-text">No doctors found.</p>
              : doctors.map(doc => (
                <div key={doc._id} className="pay-doctor-card">
                  <div className="pay-dc-top">
                    <div className="pay-dc-avatar">👨⚕️</div>
                    <div className="pay-dc-badge">{doc.status === "active" ? "🟢 Available" : "🔴 Unavailable"}</div>
                  </div>
                  <h3 className="pay-dc-name">{doc.userId?.name}</h3>
                  <div className="pay-dc-spec">{doc.specialization}</div>
                  <div className="pay-dc-dept">🏢 {doc.department?.name || "General"}</div>
                  <div className="pay-dc-meta">
                    <span>⭐ {doc.experience} yrs</span>
                    <span>💰 ₹{doc.consultationFee}</span>
                  </div>
                  <div className="pay-dc-days">
                    {doc.availability?.days?.map(d => <span key={d} className="pay-dc-day">{d.slice(0, 3)}</span>)}
                  </div>
                  <button className="pay-book-btn" onClick={() => openModal(doc)}>
                    📅 Book Appointment
                  </button>
                </div>
              ))
            }
          </div>
        )}

        {/* ── Payment Modal ── */}
        {selectedDoctor && (
          <div className="pay-overlay" onClick={e => e.target === e.currentTarget && closeModal()}>
            <div className="pay-modal">

              {/* Modal Header */}
              <div className="pay-modal-header">
                <div className="pay-modal-title">
                  {step === 3 ? "🎉 Booking Confirmed" : "📅 Book Appointment"}
                </div>
                <button className="pay-modal-close" onClick={closeModal}>✕</button>
              </div>

              {/* Step indicator */}
              {step < 3 && (
                <div className="pay-steps">
                  {STEP_LABELS.map((label, i) => (
                    <React.Fragment key={label}>
                      <div className={`pay-step-item ${step === i + 1 ? "active" : step > i + 1 ? "done" : ""}`}>
                        <div className="pay-step-circle">{step > i + 1 ? "✓" : i + 1}</div>
                        <div className="pay-step-label">{label}</div>
                      </div>
                      {i < STEP_LABELS.length - 1 && <div className={`pay-step-line ${step > i + 1 ? "done" : ""}`} />}
                    </React.Fragment>
                  ))}
                </div>
              )}

              {/* Step content */}
              <div className="pay-modal-body">
                {step === 1 && <StepDetails doctor={selectedDoctor} form={form} setForm={setForm} onNext={() => setStep(2)} onClose={closeModal} />}
                {step === 2 && <StepPayment doctor={selectedDoctor} form={form} setForm={setForm} onBack={() => setStep(1)} onPay={handlePay} paying={paying} />}
                {step === 3 && <StepSuccess doctor={selectedDoctor} form={form} onClose={closeModal} />}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default FindDoctors;
