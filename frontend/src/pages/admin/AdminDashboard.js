import React, { useEffect, useState } from "react";
import API from "../../api";
import Loader from "../../components/Loader";
import Sidebar from "../../components/Sidebar";
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from "recharts";

const COLORS = ["#6366f1", "#06b6d4", "#10b981", "#f59e0b", "#ef4444", "#a855f7"];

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

/* ── Appointment Journey Flowchart ── */
const FlowChart = () => {
  const steps = [
    { icon: "🧑", label: "Patient Registers", color: "#6366f1" },
    { icon: "🔍", label: "Finds Doctor", color: "#06b6d4" },
    { icon: "📅", label: "Books Appointment", color: "#10b981" },
    { icon: "✅", label: "Admin Confirms", color: "#f59e0b" },
    { icon: "🩺", label: "Doctor Consults", color: "#a855f7" },
    { icon: "💊", label: "Prescription Issued", color: "#ef4444" },
    { icon: "📋", label: "Record Saved", color: "#06b6d4" },
    { icon: "💳", label: "Bill Generated", color: "#10b981" },
  ];
  return (
    <div className="flowchart-wrap">
      <h2 className="section-title">🔄 Patient Journey Flowchart</h2>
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

/* ── System Health Indicators ── */
const SystemHealth = ({ stats }) => {
  const items = [
    { label: "Doctor Utilization", value: Math.min(100, Math.round(((stats?.appointments || 0) / Math.max(stats?.doctors || 1, 1)) * 10)), color: "#6366f1" },
    { label: "Appointment Completion", value: stats?.appointments ? Math.round((stats.completed / stats.appointments) * 100) : 0, color: "#10b981" },
    { label: "Revenue Health", value: Math.min(100, Math.round((stats?.revenue || 0) / 500)), color: "#f59e0b" },
    { label: "Patient Load", value: Math.min(100, Math.round(((stats?.patients || 0) / Math.max(stats?.doctors || 1, 1)) * 5)), color: "#a855f7" },
  ];
  return (
    <div className="xcard">
      <div className="xcard-title">⚡ System Health</div>
      <div className="health-list">
        {items.map((item) => (
          <div key={item.label} className="health-item">
            <div className="health-row">
              <span className="health-label">{item.label}</span>
              <span className="health-pct" style={{ color: item.color }}>{item.value}%</span>
            </div>
            <div className="health-track">
              <div className="health-fill" style={{ width: `${item.value}%`, background: item.color }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [recentAppointments, setRecentAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([API.get("/admin/dashboard"), API.get("/admin/appointments")])
      .then(([s, a]) => {
        setStats(s.data);
        setRecentAppointments(a.data.slice(0, 6));
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="dashboard-layout"><Sidebar /><Loader /></div>;

  /* Build chart data from real stats */
  const pieData = [
    { name: "Completed", value: stats?.completed || 0 },
    { name: "Pending", value: stats?.pending || 0 },
    { name: "Confirmed", value: Math.max(0, (stats?.appointments || 0) - (stats?.completed || 0) - (stats?.pending || 0)) },
  ].filter(d => d.value > 0);

  const barData = [
    { name: "Doctors", count: stats?.doctors || 0 },
    { name: "Patients", count: stats?.patients || 0 },
    { name: "Depts", count: stats?.departments || 0 },
    { name: "Appts", count: stats?.appointments || 0 },
  ];

  const areaData = [
    { month: "Jan", revenue: 12000, appointments: 45 },
    { month: "Feb", revenue: 18000, appointments: 62 },
    { month: "Mar", revenue: 15000, appointments: 55 },
    { month: "Apr", revenue: 22000, appointments: 78 },
    { month: "May", revenue: 28000, appointments: 91 },
    { month: "Jun", revenue: stats?.revenue || 32000, appointments: stats?.appointments || 104 },
  ];

  const statusColor = (s) =>
    s === "completed" ? "badge-green" : s === "confirmed" ? "badge-blue" : s === "cancelled" ? "badge-red" : "badge-yellow";

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="main-content xdash">

        {/* Header */}
        <div className="xdash-header">
          <div>
            <h1 className="xdash-title">🛡️ Admin Dashboard</h1>
            <p className="xdash-sub">Hospital overview — {new Date().toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</p>
          </div>
          <div className="xdash-live"><span className="live-dot" />Live</div>
        </div>

        {/* Stat Cards */}
        <div className="xstats-grid">
          <StatCard title="Total Doctors" value={stats?.doctors ?? 0} icon="👨‍⚕️" color="#6366f1" sub="Active staff" />
          <StatCard title="Total Patients" value={stats?.patients ?? 0} icon="🧑" color="#06b6d4" sub="Registered" />
          <StatCard title="Appointments" value={stats?.appointments ?? 0} icon="📅" color="#10b981" sub="All time" />
          <StatCard title="Departments" value={stats?.departments ?? 0} icon="🏢" color="#f59e0b" sub="Active" />
          <StatCard title="Revenue" value={`₹${(stats?.revenue ?? 0).toLocaleString()}`} icon="💰" color="#a855f7" sub="Total collected" />
          <StatCard title="Pending" value={stats?.pending ?? 0} icon="⏳" color="#ef4444" sub="Needs action" />
          <StatCard title="Completed" value={stats?.completed ?? 0} icon="✅" color="#10b981" sub="Successful" />
        </div>

        {/* Flowchart */}
        <FlowChart />

        {/* Charts Row */}
        <div className="xchart-grid">
          {/* Area Chart */}
          <div className="xcard xcard-wide">
            <div className="xcard-title">📈 Revenue & Appointments Trend</div>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={areaData}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="apptGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="month" stroke="#64748b" tick={{ fill: "#94a3b8", fontSize: 12 }} />
                <YAxis stroke="#64748b" tick={{ fill: "#94a3b8", fontSize: 12 }} />
                <Tooltip contentStyle={{ background: "#1e293b", border: "1px solid #334155", borderRadius: 8, color: "#f1f5f9" }} />
                <Legend wrapperStyle={{ color: "#94a3b8" }} />
                <Area type="monotone" dataKey="revenue" stroke="#6366f1" fill="url(#revGrad)" strokeWidth={2} name="Revenue (₹)" />
                <Area type="monotone" dataKey="appointments" stroke="#10b981" fill="url(#apptGrad)" strokeWidth={2} name="Appointments" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Pie Chart */}
          <div className="xcard">
            <div className="xcard-title">🍩 Appointment Status</div>
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={4} dataKey="value">
                    {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: "#1e293b", border: "1px solid #334155", borderRadius: 8, color: "#f1f5f9" }} />
                  <Legend wrapperStyle={{ color: "#94a3b8", fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            ) : <p className="no-data-text">No appointment data yet</p>}
          </div>

          {/* Bar Chart */}
          <div className="xcard">
            <div className="xcard-title">📊 System Overview</div>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={barData} barSize={28}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="name" stroke="#64748b" tick={{ fill: "#94a3b8", fontSize: 12 }} />
                <YAxis stroke="#64748b" tick={{ fill: "#94a3b8", fontSize: 12 }} />
                <Tooltip contentStyle={{ background: "#1e293b", border: "1px solid #334155", borderRadius: 8, color: "#f1f5f9" }} />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {barData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Bottom Row */}
        <div className="xbottom-grid">
          {/* Recent Appointments */}
          <div className="xcard xcard-wide">
            <div className="xcard-title">🕐 Recent Appointments</div>
            <table className="xtable">
              <thead>
                <tr><th>Patient</th><th>Doctor</th><th>Date</th><th>Time</th><th>Status</th></tr>
              </thead>
              <tbody>
                {recentAppointments.length === 0 ? (
                  <tr><td colSpan="5" className="no-data">No appointments yet</td></tr>
                ) : recentAppointments.map((a) => (
                  <tr key={a._id}>
                    <td>{a.patient?.name || "—"}</td>
                    <td>{a.doctor?.name || "—"}</td>
                    <td>{a.date}</td>
                    <td>{a.time}</td>
                    <td><span className={`badge ${statusColor(a.status)}`}>{a.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* System Health */}
          <SystemHealth stats={stats} />
        </div>

      </main>
    </div>
  );
};

export default AdminDashboard;
