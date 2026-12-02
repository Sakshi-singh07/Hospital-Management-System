import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import API from "../../api";
import Sidebar from "../../components/Sidebar";
import Loader from "../../components/Loader";

const statusColor = { pending: "badge-yellow", confirmed: "badge-blue", completed: "badge-green", cancelled: "badge-red" };

const ManageAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [search, setSearch] = useState("");

  const fetchAppointments = () => {
    const params = new URLSearchParams();
    if (statusFilter) params.append("status", statusFilter);
    API.get(`/admin/appointments?${params.toString()}`)
      .then(({ data }) => setAppointments(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchAppointments(); }, [statusFilter]); // eslint-disable-line

  const updateStatus = async (id, status) => {
    try {
      await API.put(`/admin/appointments/${id}/status`, { status });
      toast.success(`Status updated to ${status}`);
      fetchAppointments();
    } catch {
      toast.error("Update failed");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this appointment?")) return;
    try {
      await API.delete(`/appointments/${id}`);
      toast.success("Appointment deleted");
      fetchAppointments();
    } catch {
      toast.error("Delete failed");
    }
  };

  const filtered = appointments.filter((a) => {
    if (dateFilter && a.date !== dateFilter) return false;
    if (search && !a.patient?.name?.toLowerCase().includes(search.toLowerCase()) &&
        !a.doctor?.name?.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <h1 className="page-title">Manage Appointments</h1>
        </div>

        <div className="search-bar">
          <input placeholder="Search patient or doctor..." value={search} onChange={(e) => setSearch(e.target.value)} />
          <input type="date" className="filter-select" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} />
          <select className="filter-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
          {(statusFilter || dateFilter || search) && (
            <button className="btn btn-outline btn-sm" onClick={() => { setStatusFilter(""); setDateFilter(""); setSearch(""); }}>Clear</button>
          )}
        </div>

        {loading ? <Loader /> : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr><th>Patient</th><th>Doctor</th><th>Department</th><th>Date</th><th>Time</th><th>Reason</th><th>Status</th><th>Fee</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan="9" className="no-data">No appointments found</td></tr>
                ) : filtered.map((a) => (
                  <tr key={a._id}>
                    <td>{a.patient?.name}</td>
                    <td>{a.doctor?.name}</td>
                    <td>{a.department?.name || "—"}</td>
                    <td>{a.date}</td>
                    <td>{a.time}</td>
                    <td>{a.reason || "—"}</td>
                    <td><span className={`badge ${statusColor[a.status]}`}>{a.status}</span></td>
                    <td>₹{a.consultationFee || 0}</td>
                    <td className="action-btns">
                      {a.status === "pending" && (
                        <>
                          <button className="btn btn-sm btn-success" onClick={() => updateStatus(a._id, "confirmed")}>Confirm</button>
                          <button className="btn btn-sm btn-danger" onClick={() => updateStatus(a._id, "cancelled")}>Cancel</button>
                        </>
                      )}
                      {a.status === "confirmed" && (
                        <button className="btn btn-sm btn-success" onClick={() => updateStatus(a._id, "completed")}>Complete</button>
                      )}
                      <button className="btn btn-sm btn-danger" onClick={() => handleDelete(a._id)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
};

export default ManageAppointments;
