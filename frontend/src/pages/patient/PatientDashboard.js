import React, { useEffect, useState } from "react";
import API from "../../api";
import Sidebar from "../../components/Sidebar";
import Loader from "../../components/Loader";
import { useAuth } from "../../context/AuthContext";
import {
  PieChart, Pie, Cell, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend, LineChart, Line
} from "recharts";

const COLORS = ["#6366f1", "#10b981", "#f59e0b", "#ef4444", "#06b6d4", "#a855f7"];

const StatCard = ({ title, value, icon, color, sub }) => (
  <div className="xstat-card" style={{ "--accent": color }}>
    <div className="xstat-glow" style={{ background: color }} />
    <div className="xstat-icon">{icon}</div>
    <div className="xstat-info">
      <div className="xstat-value">{value}</div>
      <div className="xstat-title">{title}</div>
      {sub && <div className="xstat-sub">{sub}</div>}
    </div>
    <div className="xstat-bar" style={{ background: color }} />
  </div>
);

/* ── Patient Health Journey Flowchart ── */
const PatientFlowChart = () => {
  const steps = [
    { icon: "📝", label: "Register Account", color: "#6366f1" },
    { icon: "🔍", label: "Find a Doctor", color: "#06b6d4" },
    { icon: "📅", label: "Book Appointment", color: "#10b981" },
    { icon: "🏥", label: "Visit Hospital", color: "#f59e0b" },
    { icon: "🩺", label: "Get Consulted", color: "#a855f7" },
    { icon: "💊", label: "Receive Prescription", color: "#ef4444" },
    { icon: "📋", label: "View Medical Record", color: "#06b6d4" },
    { icon: "💳", label: "Pay Bill", color: "#10b981" },
  ];
  return (
    <div className="flowchart-wrap">
      <h2 className="section-title">🔄 Your Health Journey</h2>
      <div className="flowchart">
        {steps.map((s, i) => (
          <React.Fragment key={i}>
            <div className="flow-node" style={{ "--nc": s.color }}>
              <div className="flow-circle">{s.icon}</div>
              <div className="flow-label">{s.label}</div>
            </div>
            {i < steps.length - 1 && (
              <div className="flow-arrow">
                <div className="flow-line" />
                <div className="flow-arrowhead">▶</div>
              </div>
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};

/* ── Health Tips Carousel ── */
const TIPS = [
  { icon: "💧", tip: "Drink at least 8 glasses of water daily to stay hydrated.", color: "#06b6d4" },
  { icon: "🏃", tip: "30 minutes of moderate exercise daily reduces disease risk by 35%.", color: "#10b981" },
  { icon: "😴", tip: "7–9 hours of sleep boosts immunity and mental health.", color: "#6366f1" },
  { icon: "🥗", tip: "Eat a balanced diet rich in fruits, vegetables, and whole grains.", color: "#f59e0b" },
  { icon: "🧘", tip: "Practice mindfulness or meditation to reduce stress levels.", color: "#a855f7" },
];

const HealthTips = () => {
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setIdx(i => (i + 1) % TIPS.length), 4000);
    return () => clearInterval(t);
  }, []);
  const tip = TIPS[idx];
  return (
    <div className="xcard health-tip-card" style={{ "--tc": tip.color }}>
      <div className="xcard-title">💡 Daily Health Tip</div>
      <div className="tip-body">
        <div className="tip-icon">{tip.icon}</div>
        <p className="tip-text">{tip.tip}</p>
      </div>
      <div className="tip-dots">
        {TIPS.map((_, i) => (
          <span key={i} className={`tip-dot ${i === idx ? "active" : ""}`} style={i === idx ? { background: tip.color } : {}} onClick={() => setIdx(i)} />
        ))}
      </div>
    </div>
  );
};

const PatientDashboard = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      API.get("/patient/appointments"),
      API.get("/patient/prescriptions"),
      API.get("/patient/bills"),
    ]).then(([a, p, b]) => {
      setAppointments(a.data);
      setPrescriptions(p.data);
      setBills(b.data);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="dashboard-layout"><Sidebar /><Loader /></div>;

  const upcoming = appointments.filter((a) => a.status === "pending" || a.status === "confirmed");
  const completed = appointments.filter((a) => a.status === "completed");
  const pendingBills = bills.filter((b) => b.paymentStatus !== "paid");
  const paidBills = bills.filter((b) => b.paymentStatus === "paid");

  const pieData = [
    { name: "Upcoming", value: upcoming.length },
    { name: "Completed", value: completed.length },
    { name: "Cancelled", value: appointments.filter(a => a.status === "cancelled").length },
  ].filter(d => d.value > 0);

  const billData = [
    { name: "Paid", value: paidBills.length },
    { name: "Pending", value: pendingBills.length },
  ].filter(d => d.value > 0);

  /* Mock health activity line chart */
  const activityData = ["Week 1", "Week 2", "Week 3", "Week 4", "Week 5", "Week 6"].map((w, i) => ({
    week: w,
    visits: Math.max(0, Math.round(appointments.length / 6 * (0.5 + Math.random()))),
  }));

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="main-content xdash">

        {/* Header */}
        <div className="xdash-header">
          <div>
            <h1 className="xdash-title">👋 Welcome, {user?.name}</h1>
            <p className="xdash-sub">{new Date().toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</p>
          </div>
          <div className="xdash-live" style={{ background: "rgba(16,185,129,0.15)", borderColor: "rgba(16,185,129,0.3)", color: "#10b981" }}>
            <span className="live-dot" style={{ background: "#10b981" }} />Healthy
          </div>
        </div>

        {/* Stat Cards */}
        <div className="xstats-grid">
          <StatCard title="Upcoming Appointments" value={upcoming.length} icon="📅" color="#6366f1" sub="Scheduled" />
          <StatCard title="Completed Visits" value={completed.length} icon="✅" color="#10b981" sub="All time" />
          <StatCard title="Prescriptions" value={prescriptions.length} icon="💊" color="#06b6d4" sub="Issued to you" />
          <StatCard title="Pending Bills" value={pendingBills.length} icon="💳" color="#ef4444" sub="Needs payment" />
          <StatCard title="Paid Bills" value={paidBills.length} icon="🧾" color="#a855f7" sub="Cleared" />
        </div>

        {/* Flowchart */}
        <PatientFlowChart />

        {/* Charts Row */}
        <div className="xchart-grid">
          {/* Appointment Pie */}
          <div className="xcard">
            <div className="xcard-title">📅 Appointment Overview</div>
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={4} dataKey="value">
                    {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: "#1e293b", border: "1px solid #334155", borderRadius: 8, color: "#f1f5f9" }} />
                  <Legend wrapperStyle={{ color: "#94a3b8", fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            ) : <p className="no-data-text">No appointments yet</p>}
          </div>

          {/* Activity Line */}
          <div className="xcard xcard-wide">
            <div className="xcard-title">📈 Visit Activity (6 Weeks)</div>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={activityData}>
                <defs>
                  <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#6366f1" />
                    <stop offset="100%" stopColor="#a855f7" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="week" stroke="#64748b" tick={{ fill: "#94a3b8", fontSize: 12 }} />
                <YAxis stroke="#64748b" tick={{ fill: "#94a3b8", fontSize: 12 }} />
                <Tooltip contentStyle={{ background: "#1e293b", border: "1px solid #334155", borderRadius: 8, color: "#f1f5f9" }} />
                <Line type="monotone" dataKey="visits" stroke="url(#lineGrad)" strokeWidth={3} dot={{ fill: "#6366f1", r: 5 }} name="Visits" />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Bills Bar */}
          <div className="xcard">
            <div className="xcard-title">💳 Billing Status</div>
            {billData.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={billData} barSize={40}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                  <XAxis dataKey="name" stroke="#64748b" tick={{ fill: "#94a3b8", fontSize: 12 }} />
                  <YAxis stroke="#64748b" tick={{ fill: "#94a3b8", fontSize: 12 }} />
                  <Tooltip contentStyle={{ background: "#1e293b", border: "1px solid #334155", borderRadius: 8, color: "#f1f5f9" }} />
                  <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                    {billData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : <p className="no-data-text">No bills yet</p>}
          </div>
        </div>

        {/* Bottom Row */}
        <div className="xbottom-grid">
          {/* Upcoming Appointments */}
          <div className="xcard xcard-wide">
            <div className="xcard-title">🗓️ Upcoming Appointments</div>
            {upcoming.length === 0 ? (
              <p className="no-data-text">No upcoming appointments. <a href="/patient/doctors" style={{ color: "#6366f1" }}>Book one now →</a></p>
            ) : (
              <table className="xtable">
                <thead>
                  <tr><th>Doctor</th><th>Date</th><th>Time</th><th>Status</th></tr>
                </thead>
                <tbody>
                  {upcoming.map((a) => (
                    <tr key={a._id}>
                      <td>{a.doctor?.name || "—"}</td>
                      <td>{a.date}</td>
                      <td>{a.time}</td>
                      <td><span className={`badge ${a.status === "confirmed" ? "badge-blue" : "badge-yellow"}`}>{a.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Health Tips */}
          <HealthTips />
        </div>

      </main>
    </div>
  );
};

export default PatientDashboard;
