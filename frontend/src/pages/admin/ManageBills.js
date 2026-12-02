import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import API from "../../api";
import Sidebar from "../../components/Sidebar";
import Modal from "../../components/Modal";
import Loader from "../../components/Loader";

const paymentColor = { paid: "badge-green", unpaid: "badge-red", pending: "badge-yellow" };

const ManageBills = () => {
  const [bills, setBills] = useState([]);
  const [patients, setPatients] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ patient: "", appointment: "", doctorFee: "", medicineCharge: "", testCharge: "", roomCharge: "", paymentMethod: "Cash" });

  const fetchData = () => {
    Promise.all([
      API.get("/admin/bills"),
      API.get("/admin/patients"),
      API.get("/admin/appointments"),
    ]).then(([b, p, a]) => {
      setBills(b.data);
      setPatients(p.data);
      setAppointments(a.data);
    }).catch(console.error).finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.post("/admin/bills", form);
      toast.success("Bill created");
      setModalOpen(false);
      setForm({ patient: "", appointment: "", doctorFee: "", medicineCharge: "", testCharge: "", roomCharge: "", paymentMethod: "Cash" });
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || "Error");
    }
  };

  const updatePayment = async (id, paymentStatus) => {
    try {
      await API.put(`/admin/bills/${id}`, { paymentStatus });
      toast.success("Payment status updated");
      fetchData();
    } catch {
      toast.error("Update failed");
    }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <h1 className="page-title">Manage Bills</h1>
          <button className="btn btn-primary" onClick={() => setModalOpen(true)}>+ Create Bill</button>
        </div>
        {loading ? <Loader /> : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr><th>Patient</th><th>Doctor Fee</th><th>Medicine</th><th>Test</th><th>Room</th><th>Total</th><th>Method</th><th>Status</th><th>Date</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {bills.length === 0 ? (
                  <tr><td colSpan="10" className="no-data">No bills found</td></tr>
                ) : bills.map((b) => (
                  <tr key={b._id}>
                    <td>{b.patient?.name}</td>
                    <td>₹{b.doctorFee}</td>
                    <td>₹{b.medicineCharge}</td>
                    <td>₹{b.testCharge}</td>
                    <td>₹{b.roomCharge}</td>
                    <td><strong>₹{b.totalAmount}</strong></td>
                    <td>{b.paymentMethod || "—"}</td>
                    <td><span className={`badge ${paymentColor[b.paymentStatus]}`}>{b.paymentStatus}</span></td>
                    <td>{new Date(b.billDate).toLocaleDateString()}</td>
                    <td className="action-btns">
                      {b.paymentStatus !== "paid" && (
                        <button className="btn btn-sm btn-success" onClick={() => updatePayment(b._id, "paid")}>Mark Paid</button>
                      )}
                      {b.paymentStatus === "paid" && (
                        <button className="btn btn-sm btn-outline" onClick={() => updatePayment(b._id, "unpaid")}>Mark Unpaid</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Create Bill">
          <form onSubmit={handleSubmit} className="modal-form">
            <div className="form-group"><label>Patient</label>
              <select value={form.patient} onChange={(e) => setForm({ ...form, patient: e.target.value })} required>
                <option value="">Select Patient</option>
                {patients.map((p) => <option key={p._id} value={p.userId?._id}>{p.userId?.name}</option>)}
              </select>
            </div>
            <div className="form-group"><label>Appointment (optional)</label>
              <select value={form.appointment} onChange={(e) => setForm({ ...form, appointment: e.target.value })}>
                <option value="">Select Appointment</option>
                {appointments.map((a) => <option key={a._id} value={a._id}>{a.patient?.name} — {a.date} {a.time}</option>)}
              </select>
            </div>
            <div className="form-row">
              <div className="form-group"><label>Doctor Fee (₹)</label><input type="number" value={form.doctorFee} onChange={(e) => setForm({ ...form, doctorFee: e.target.value })} /></div>
              <div className="form-group"><label>Medicine (₹)</label><input type="number" value={form.medicineCharge} onChange={(e) => setForm({ ...form, medicineCharge: e.target.value })} /></div>
            </div>
            <div className="form-row">
              <div className="form-group"><label>Test (₹)</label><input type="number" value={form.testCharge} onChange={(e) => setForm({ ...form, testCharge: e.target.value })} /></div>
              <div className="form-group"><label>Room (₹)</label><input type="number" value={form.roomCharge} onChange={(e) => setForm({ ...form, roomCharge: e.target.value })} /></div>
            </div>
            <div className="form-group"><label>Payment Method</label>
              <select value={form.paymentMethod} onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}>
                <option>Cash</option><option>Card</option><option>UPI</option><option>Insurance</option>
              </select>
            </div>
            <button type="submit" className="btn btn-primary btn-full">Create Bill</button>
          </form>
        </Modal>
      </main>
    </div>
  );
};

export default ManageBills;
