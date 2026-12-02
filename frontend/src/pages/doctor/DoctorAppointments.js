import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import API from "../../api";
import Sidebar from "../../components/Sidebar";
import Loader from "../../components/Loader";
import Modal from "../../components/Modal";

const statusColor = { pending: "badge-yellow", confirmed: "badge-blue", completed: "badge-green", cancelled: "badge-red" };

const DoctorAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [notesModal, setNotesModal] = useState(false);
  const [selectedAppt, setSelectedAppt] = useState(null);
  const [notes, setNotes] = useState("");

  const fetchAppointments = () => {
    API.get("/doctor/appointments")
      .then(({ data }) => setAppointments(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchAppointments(); }, []);

  const updateStatus = async (id, status) => {
    try {
      await API.put(`/doctor/appointments/${id}/status`, { status });
      toast.success(`Appointment ${status}`);
      fetchAppointments();
    } catch {
      toast.error("Update failed");
    }
  };

  const openNotes = (appt) => {
    setSelectedAppt(appt);
    setNotes(appt.notes || "");
    setNotesModal(true);
  };

  const saveNotes = async (e) => {
    e.preventDefault();
    try {
      await API.put(`/doctor/appointments/${selectedAppt._id}/status`, {
        status: selectedAppt.status,
        notes,
      });
      toast.success("Notes saved");
      setNotesModal(false);
      fetchAppointments();
    } catch {
      toast.error("Failed to save notes");
    }
  };

  const filtered = appointments.filter((a) => {
    if (statusFilter && a.status !== statusFilter) return false;
    if (dateFilter && a.date !== dateFilter) return false;
    return true;
  });

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <h1 className="page-title">My Appointments</h1>
          <div style={{ display: "flex", gap: 10 }}>
            <input type="date" className="filter-select" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} />
            <select className="filter-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="">All Status</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
            {(statusFilter || dateFilter) && (
              <button className="btn btn-outline btn-sm" onClick={() => { setStatusFilter(""); setDateFilter(""); }}>Clear</button>
            )}
          </div>
        </div>

        {loading ? <Loader /> : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr><th>Patient</th><th>Date</th><th>Time</th><th>Reason</th><th>Status</th><th>Fee</th><th>Notes</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan="8" className="no-data">No appointments found</td></tr>
                ) : filtered.map((a) => (
                  <tr key={a._id}>
                    <td><strong>{a.patient?.name}</strong><br /><span style={{ fontSize: 12, color: "#64748b" }}>{a.patient?.phone}</span></td>
                    <td>{a.date}</td>
                    <td>{a.time}</td>
                    <td>{a.reason || "—"}</td>
                    <td><span className={`badge ${statusColor[a.status]}`}>{a.status}</span></td>
                    <td>₹{a.consultationFee || 0}</td>
                    <td>
                      <button className="btn btn-sm btn-outline" onClick={() => openNotes(a)}>
                        {a.notes ? "View Notes" : "+ Notes"}
                      </button>
                    </td>
                    <td className="action-btns">
                      {a.status === "pending" && (
                        <>
                          <button className="btn btn-sm btn-success" onClick={() => updateStatus(a._id, "confirmed")}>Accept</button>
                          <button className="btn btn-sm btn-danger" onClick={() => updateStatus(a._id, "cancelled")}>Reject</button>
                        </>
                      )}
                      {a.status === "confirmed" && (
                        <button className="btn btn-sm btn-success" onClick={() => updateStatus(a._id, "completed")}>Complete</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <Modal isOpen={notesModal} onClose={() => setNotesModal(false)} title={`Notes — ${selectedAppt?.patient?.name}`}>
          <form onSubmit={saveNotes} className="modal-form">
            <div className="form-group">
              <label>Appointment Notes / Diagnosis</label>
              <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows="5" placeholder="Add treatment notes, diagnosis, observations..." />
            </div>
            <button type="submit" className="btn btn-primary btn-full">Save Notes</button>
          </form>
        </Modal>
      </main>
    </div>
  );
};

export default DoctorAppointments;
