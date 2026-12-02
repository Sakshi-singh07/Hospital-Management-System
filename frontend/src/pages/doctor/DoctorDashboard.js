import React, { useEffect, useState } from "react";
import API from "../../api";
import Sidebar from "../../components/Sidebar";
import Loader from "../../components/Loader";
import { useAuth } from "../../context/AuthContext";
import {
  RadialBarChart, RadialBar, PieChart, Pie, Cell,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend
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

/* ── Doctor Workflow Flowchart ── */
const DoctorFlowChart = () => {
  const steps = [
    { icon: "📅", label: "Appointment Booked", color: "#6366f1" },
    { icon: "🔔", label: "Doctor Notified", color: "#06b6d4" },
    { icon: "✅", label: "Confirm Slot", color: "#10b981" },
    { icon: "🧑", label: "Patient Arrives", color: "#f59e0b" },
    { icon: "🩺", label: "Consultation", color: "#a855f7" },
    { icon: "💊", label: "Write Prescription", color: "#ef4444" },
    { icon: "📋", label: "Add Medical Record", color: "#06b6d4" },
    { icon: "🏁", label: "Mark Completed", color: "#10b981" },
  ];
  return (
    <div className="flowchart-wrap">
      <h2 className="section-title">🔄 Doctor Consultation Workflow</h2>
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

/* ── Today's Schedule Timeline ── */
const Timeline = ({ appointments }) => {
  if (!appointments.length) return (
    <div className="xcard">
      <div className="xcard-title">🕐 Today's Schedule</div>
      <p className="no-data-text">No appointments today — enjoy your day! 🎉</p>
    </div>
  );
  return (
    <div className="xcard">
      <div className="xcard-title">🕐 Today's Schedule</div>
      <div className="timeline">
        {appointments.map((a, i) => (
          <div key={a._id} className="timeline-item">
            <div className="timeline-dot" style={{ background: COLORS[i % COLORS.length] }} />
            <div className="timeline-line" />
            <div className="timeline-content">
              <div className="timeline-time">{a.time}</div>
              <div className="timeline-name">{a.patient?.name || "Patient"}</div>
              <div className="timeline-reason">{a.reason || "General Consultation"}</div>
              <span className={`badge ${a.status === "confirmed" ? "badge-blue" : "badge-yellow"}`}>{a.status}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const DoctorDashboard = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get("/doctor/appointments")
      .then(({ data }) => setAppointments(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="dashboard-layout"><Sidebar /><Loader /></div>;

  const today = new Date().toISOString().split("T")[0];
  const todayAppts = appointments.filter((a) => a.date === today);
  const pending = appointments.filter((a) => a.status === "pending");
  const completed = appointments.filter((a) => a.status === "completed");
  const confirmed = appointments.filter((a) => a.status === "confirmed");

  const pieData = [
    { name: "Completed", value: completed.length },
    { name: "Pending", value: pending.length },
    { name: "Confirmed", value: confirmed.length },
  ].filter(d => d.value > 0);

  const radialData = [
    { name: "Completion Rate", value: appointments.length ? Math.round((completed.length / appointments.length) * 100) : 0, fill: "#10b981" },
  ];

  /* Weekly mock data based on real total */
  const total = appointments.length;
  const weekData = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day, i) => ({
    day,
    patients: Math.max(1, Math.round((total / 6) * (0.6 + Math.random() * 0.8))),
  }));

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="main-content xdash">

        {/* Header */}
        <div className="xdash-header">
          <div>
            <h1 className="xdash-title">👨‍⚕️ Dr. {user?.name}</h1>
            <p className="xdash-sub">{new Date().toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</p>
          </div>
          <div className="xdash-live"><span className="live-dot" />On Duty</div>
        </div>

        {/* Stat Cards */}
        <div className="xstats-grid">
          <StatCard title="Today's Appointments" value={todayAppts.length} icon="📅" color="#6366f1" sub="Scheduled today" />
          <StatCard title="Pending" value={pending.length} icon="⏳" color="#f59e0b" sub="Awaiting action" />
          <StatCard title="Confirmed" value={confirmed.length} icon="✅" color="#06b6d4" sub="Ready to see" />
          <StatCard title="Completed" value={completed.length} icon="🏁" color="#10b981" sub="All time" />
          <StatCard title="Total Patients" value={appointments.length} icon="🧑‍🤝‍🧑" color="#a855f7" sub="Seen overall" />
        </div>

        {/* Flowchart */}
        <DoctorFlowChart />

        {/* Charts Row */}
        <div className="xchart-grid">
          {/* Radial completion */}
          <div className="xcard">
            <div className="xcard-title">🎯 Completion Rate</div>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: 220 }}>
              <ResponsiveContainer width="100%" height={180}>
                <RadialBarChart cx="50%" cy="50%" innerRadius="55%" outerRadius="85%" data={radialData} startAngle={90} endAngle={-270}>
                  <RadialBar dataKey="value" cornerRadius={10} background={{ fill: "rgba(255,255,255,0.05)" }} />
                </RadialBarChart>
              </ResponsiveContainer>
              <div style={{ marginTop: -60, textAlign: "center" }}>
                <div style={{ fontSize: 28, fontWeight: 800, color: "#10b981" }}>{radialData[0].value}%</div>
                <div style={{ fontSize: 12, color: "#64748b" }}>Completed</div>
              </div>
            </div>
          </div>

          {/* Weekly bar */}
          <div className="xcard xcard-wide">
            <div className="xcard-title">📊 Weekly Patient Load</div>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={weekData} barSize={32}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="day" stroke="#64748b" tick={{ fill: "#94a3b8", fontSize: 12 }} />
                <YAxis stroke="#64748b" tick={{ fill: "#94a3b8", fontSize: 12 }} />
                <Tooltip contentStyle={{ background: "#1e293b", border: "1px solid #334155", borderRadius: 8, color: "#f1f5f9" }} />
                <Bar dataKey="patients" radius={[6, 6, 0, 0]} name="Patients">
                  {weekData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Pie */}
          <div className="xcard">
            <div className="xcard-title">🍩 Status Breakdown</div>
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
            ) : <p className="no-data-text">No data yet</p>}
          </div>
        </div>

        {/* Timeline */}
        <Timeline appointments={todayAppts} />

      </main>
    </div>
  );
};

export default DoctorDashboard;
