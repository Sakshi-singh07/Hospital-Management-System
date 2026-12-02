import React, { useEffect, useState } from "react";
import API from "../../api";
import Sidebar from "../../components/Sidebar";
import Loader from "../../components/Loader";
import StatCard from "../../components/StatCard";

const Reports = () => {
  const [stats, setStats] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [bills, setBills] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      API.get("/admin/dashboard"),
      API.get("/admin/appointments"),
      API.get("/admin/bills"),
      API.get("/admin/doctors"),
    ]).then(([s, a, b, d]) => {
      setStats(s.data);
      setAppointments(a.data);
      setBills(b.data);
      setDoctors(d.data);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="dashboard-layout"><Sidebar /><Loader /></div>;

  // Appointment counts by status
  const statusCounts = ["pending", "confirmed", "completed", "cancelled"].map((s) => ({
    status: s,
    count: appointments.filter((a) => a.status === s).length,
  }));

  // Revenue by payment method
  const methodRevenue = {};
  bills.filter((b) => b.paymentStatus === "paid").forEach((b) => {
    const m = b.paymentMethod || "Other";
    methodRevenue[m] = (methodRevenue[m] || 0) + b.totalAmount;
  });

  // Top doctors by appointment count
  const doctorApptCount = {};
  appointments.forEach((a) => {
    const name = a.doctor?.name || "Unknown";
    doctorApptCount[name] = (doctorApptCount[name] || 0) + 1;
  });
  const topDoctors = Object.entries(doctorApptCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  // Monthly appointments (last 6 months)
  const monthlyData = {};
  appointments.forEach((a) => {
    const month = new Date(a.createdAt).toLocaleString("default", { month: "short", year: "2-digit" });
    monthlyData[month] = (monthlyData[month] || 0) + 1;
  });
  const monthlyEntries = Object.entries(monthlyData).slice(-6);
  const maxMonthly = Math.max(...monthlyEntries.map(([, v]) => v), 1);

  // Bill status breakdown
  const paidBills = bills.filter((b) => b.paymentStatus === "paid").length;
  const unpaidBills = bills.filter((b) => b.paymentStatus !== "paid").length;
  const totalRevenue = bills.filter((b) => b.paymentStatus === "paid").reduce((s, b) => s + b.totalAmount, 0);
  const pendingRevenue = bills.filter((b) => b.paymentStatus !== "paid").reduce((s, b) => s + b.totalAmount, 0);

  const statusColors = { pending: "#f59e0b", confirmed: "#3b82f6", completed: "#16a34a", cancelled: "#dc2626" };
  const maxStatus = Math.max(...statusCounts.map((s) => s.count), 1);

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="main-content">
        <h1 className="page-title">Reports & Statistics</h1>

        {/* Summary Cards */}
        <div className="stats-grid">
          <StatCard title="Total Doctors" value={stats?.doctors ?? 0} icon="👨⚕️" color="#4f46e5" />
          <StatCard title="Total Patients" value={stats?.patients ?? 0} icon="🧑" color="#0891b2" />
          <StatCard title="Total Appointments" value={stats?.appointments ?? 0} icon="📅" color="#059669" />
          <StatCard title="Total Revenue" value={`₹${totalRevenue}`} icon="💰" color="#7c3aed" />
          <StatCard title="Pending Revenue" value={`₹${pendingRevenue}`} icon="⏳" color="#dc2626" />
          <StatCard title="Total Bills" value={bills.length} icon="💳" color="#d97706" />
        </div>

        <div className="reports-grid">
          {/* Appointment Status Chart */}
          <div className="report-card">
            <h3 className="report-title">Appointments by Status</h3>
            <div className="bar-chart">
              {statusCounts.map(({ status, count }) => (
                <div key={status} className="bar-item">
                  <div className="bar-label">{status}</div>
                  <div className="bar-track">
                    <div
                      className="bar-fill"
                      style={{ width: `${(count / maxStatus) * 100}%`, background: statusColors[status] }}
                    />
                  </div>
                  <div className="bar-value">{count}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Monthly Appointments */}
          <div className="report-card">
            <h3 className="report-title">Monthly Appointments</h3>
            {monthlyEntries.length === 0 ? (
              <p className="no-data-text">No data yet</p>
            ) : (
              <div className="bar-chart">
                {monthlyEntries.map(([month, count]) => (
                  <div key={month} className="bar-item">
                    <div className="bar-label">{month}</div>
                    <div className="bar-track">
                      <div className="bar-fill" style={{ width: `${(count / maxMonthly) * 100}%`, background: "#2563eb" }} />
                    </div>
                    <div className="bar-value">{count}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Top Doctors */}
          <div className="report-card">
            <h3 className="report-title">Top Doctors by Appointments</h3>
            {topDoctors.length === 0 ? (
              <p className="no-data-text">No data yet</p>
            ) : (
              <div className="top-list">
                {topDoctors.map(([name, count], i) => (
                  <div key={name} className="top-item">
                    <span className="top-rank">#{i + 1}</span>
                    <span className="top-name">{name}</span>
                    <span className="top-count badge badge-blue">{count} appts</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Revenue by Payment Method */}
          <div className="report-card">
            <h3 className="report-title">Revenue by Payment Method</h3>
            {Object.keys(methodRevenue).length === 0 ? (
              <p className="no-data-text">No paid bills yet</p>
            ) : (
              <div className="top-list">
                {Object.entries(methodRevenue).map(([method, amount]) => (
                  <div key={method} className="top-item">
                    <span className="top-name">{method}</span>
                    <span className="top-count badge badge-green">₹{amount}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Bill Summary */}
          <div className="report-card">
            <h3 className="report-title">Billing Summary</h3>
            <div className="summary-list">
              <div className="summary-item"><span>Total Bills</span><strong>{bills.length}</strong></div>
              <div className="summary-item"><span>Paid Bills</span><strong style={{ color: "#16a34a" }}>{paidBills}</strong></div>
              <div className="summary-item"><span>Unpaid / Pending</span><strong style={{ color: "#dc2626" }}>{unpaidBills}</strong></div>
              <div className="summary-item"><span>Total Revenue Collected</span><strong style={{ color: "#7c3aed" }}>₹{totalRevenue}</strong></div>
              <div className="summary-item"><span>Pending Revenue</span><strong style={{ color: "#d97706" }}>₹{pendingRevenue}</strong></div>
            </div>
          </div>

          {/* Doctor Summary */}
          <div className="report-card">
            <h3 className="report-title">Doctor Summary</h3>
            <div className="summary-list">
              <div className="summary-item"><span>Total Doctors</span><strong>{stats?.doctors}</strong></div>
              <div className="summary-item"><span>Active Doctors</span><strong style={{ color: "#16a34a" }}>{doctors.filter((d) => d.status === "active").length}</strong></div>
              <div className="summary-item"><span>Inactive Doctors</span><strong style={{ color: "#dc2626" }}>{doctors.filter((d) => d.status === "inactive").length}</strong></div>
              <div className="summary-item"><span>Total Patients</span><strong>{stats?.patients}</strong></div>
              <div className="summary-item"><span>Departments</span><strong>{stats?.departments}</strong></div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Reports;
