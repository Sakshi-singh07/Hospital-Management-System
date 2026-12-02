import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import API from "../../api";
import Sidebar from "../../components/Sidebar";
import Modal from "../../components/Modal";
import Loader from "../../components/Loader";

const PatientHistory = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [patientData, setPatientData] = useState({ prescriptions: [], records: [] });
  const [modalOpen, setModalOpen] = useState(false);
  const [recordForm, setRecordForm] = useState({ diagnosis: "", treatment: "", notes: "", reports: "" });
  const [recordModalOpen, setRecordModalOpen] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState(null);

  useEffect(() => {
    API.get("/doctor/appointments")
      .then(({ data }) => setAppointments(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  // Get unique patients from appointments
  const uniquePatients = appointments.reduce((acc, a) => {
    if (a.patient && !acc.find((p) => p._id === a.patient._id)) {
      acc.push(a.patient);
    }
    return acc;
  }, []);

  const viewHistory = async (patient) => {
    setSelectedPatient(patient);
    try {
      const [p, r] = await Promise.all([
        API.get(`/prescriptions/patient/${patient._id}`),
        API.get(`/records/patient/${patient._id}`),
      ]);
      setPatientData({ prescriptions: p.data, records: r.data });
    } catch {
      setPatientData({ prescriptions: [], records: [] });
    }
    setModalOpen(true);
  };

  const openRecordModal = (appointment) => {
    setSelectedAppointment(appointment);
    setRecordForm({ diagnosis: "", treatment: "", notes: "", reports: "" });
    setRecordModalOpen(true);
  };

  const handleAddRecord = async (e) => {
    e.preventDefault();
    try {
      await API.post("/doctor/records", {
        ...recordForm,
        patient: selectedAppointment.patient._id,
        appointment: selectedAppointment._id,
      });
      toast.success("Medical record added");
      setRecordModalOpen(false);
    } catch {
      toast.error("Failed to add record");
    }
  };

  const patientAppointments = selectedPatient
    ? appointments.filter((a) => a.patient?._id === selectedPatient._id)
    : [];

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="main-content">
        <h1 className="page-title">Patient History</h1>

        {loading ? <Loader /> : (
          <>
            {/* Add Medical Record section */}
            <h2 className="section-title">Add Medical Record</h2>
            <div className="table-wrapper" style={{ marginBottom: 28 }}>
              <table className="data-table">
                <thead>
                  <tr><th>Patient</th><th>Date</th><th>Time</th><th>Reason</th><th>Status</th><th>Action</th></tr>
                </thead>
                <tbody>
                  {appointments.filter((a) => a.status === "completed" || a.status === "confirmed").length === 0 ? (
                    <tr><td colSpan="6" className="no-data">No confirmed/completed appointments</td></tr>
                  ) : appointments.filter((a) => a.status === "completed" || a.status === "confirmed").map((a) => (
                    <tr key={a._id}>
                      <td>{a.patient?.name}</td>
                      <td>{a.date}</td>
                      <td>{a.time}</td>
                      <td>{a.reason || "—"}</td>
                      <td><span className={`badge ${a.status === "completed" ? "badge-green" : "badge-blue"}`}>{a.status}</span></td>
                      <td>
                        <button className="btn btn-sm btn-primary" onClick={() => openRecordModal(a)}>+ Add Record</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Patient list */}
            <h2 className="section-title">View Patient History</h2>
            {uniquePatients.length === 0 ? (
              <p className="no-data-text">No patients yet.</p>
            ) : (
              <div className="doctors-grid">
                {uniquePatients.map((p) => (
                  <div key={p._id} className="doctor-card">
                    <div className="doctor-avatar">🧑</div>
                    <h3>{p.name}</h3>
                    <p style={{ fontSize: 13, color: "#64748b" }}>{p.email}</p>
                    <p style={{ fontSize: 13, color: "#64748b" }}>{p.phone || "—"}</p>
                    <p style={{ fontSize: 13, marginBottom: 12 }}>
                      {appointments.filter((a) => a.patient?._id === p._id).length} appointment(s)
                    </p>
                    <button className="btn btn-primary btn-full" onClick={() => viewHistory(p)}>View History</button>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* Patient History Modal */}
        <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={`History — ${selectedPatient?.name}`}>
          <div>
            <p className="section-title">Appointments ({patientAppointments.length})</p>
            {patientAppointments.map((a) => (
              <div key={a._id} className="history-item">
                <span>{a.date} {a.time}</span>
                <span className={`badge badge-${a.status === "completed" ? "green" : a.status === "confirmed" ? "blue" : "yellow"}`}>{a.status}</span>
                <span style={{ fontSize: 13, color: "#64748b" }}>{a.reason || "—"}</span>
              </div>
            ))}

            <p className="section-title" style={{ marginTop: 16 }}>Prescriptions ({patientData.prescriptions.length})</p>
            {patientData.prescriptions.length === 0 ? (
              <p style={{ fontSize: 13, color: "#94a3b8" }}>No prescriptions</p>
            ) : patientData.prescriptions.map((p) => (
              <div key={p._id} className="history-item">
                <span>{new Date(p.createdAt).toLocaleDateString()}</span>
                <span style={{ fontSize: 13 }}>{p.diagnosis || "—"}</span>
                <span style={{ fontSize: 12, color: "#64748b" }}>{p.medicines?.map((m) => m.name).join(", ")}</span>
              </div>
            ))}

            <p className="section-title" style={{ marginTop: 16 }}>Medical Records ({patientData.records.length})</p>
            {patientData.records.length === 0 ? (
              <p style={{ fontSize: 13, color: "#94a3b8" }}>No records</p>
            ) : patientData.records.map((r) => (
              <div key={r._id} className="history-item">
                <span>{new Date(r.recordDate).toLocaleDateString()}</span>
                <span style={{ fontSize: 13 }}>{r.diagnosis || "—"}</span>
                <span style={{ fontSize: 12, color: "#64748b" }}>{r.treatment || "—"}</span>
              </div>
            ))}
          </div>
        </Modal>

        {/* Add Record Modal */}
        <Modal isOpen={recordModalOpen} onClose={() => setRecordModalOpen(false)} title={`Add Record — ${selectedAppointment?.patient?.name}`}>
          <form onSubmit={handleAddRecord} className="modal-form">
            <div className="form-group"><label>Diagnosis</label>
              <textarea value={recordForm.diagnosis} onChange={(e) => setRecordForm({ ...recordForm, diagnosis: e.target.value })} rows="2" required />
            </div>
            <div className="form-group"><label>Treatment</label>
              <textarea value={recordForm.treatment} onChange={(e) => setRecordForm({ ...recordForm, treatment: e.target.value })} rows="2" />
            </div>
            <div className="form-group"><label>Notes</label>
              <textarea value={recordForm.notes} onChange={(e) => setRecordForm({ ...recordForm, notes: e.target.value })} rows="2" />
            </div>
            <div className="form-group"><label>Reports / Lab Results</label>
              <input value={recordForm.reports} onChange={(e) => setRecordForm({ ...recordForm, reports: e.target.value })} placeholder="e.g. Blood test normal, X-ray clear" />
            </div>
            <button type="submit" className="btn btn-primary btn-full">Save Record</button>
          </form>
        </Modal>
      </main>
    </div>
  );
};

export default PatientHistory;
