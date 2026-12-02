import React, { useEffect, useState, useRef } from "react";
import API from "../../api";
import Sidebar from "../../components/Sidebar";
import Loader from "../../components/Loader";
import Modal from "../../components/Modal";

const paymentColor = { paid: "badge-green", unpaid: "badge-red", pending: "badge-yellow" };

const PatientBills = () => {
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBill, setSelectedBill] = useState(null);
  const receiptRef = useRef();

  useEffect(() => {
    API.get("/patient/bills")
      .then(({ data }) => setBills(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handlePrint = () => {
    const content = receiptRef.current.innerHTML;
    const win = window.open("", "_blank");
    win.document.write(`
      <html><head><title>Bill Receipt</title>
      <style>
        body { font-family: 'Segoe UI', sans-serif; padding: 40px; color: #1e293b; }
        h2 { text-align: center; color: #1e3a5f; margin-bottom: 4px; }
        .sub { text-align: center; color: #64748b; font-size: 13px; margin-bottom: 24px; }
        table { width: 100%; border-collapse: collapse; margin: 16px 0; }
        th { background: #f1f5f9; padding: 10px; text-align: left; font-size: 12px; color: #64748b; text-transform: uppercase; }
        td { padding: 10px; border-top: 1px solid #f1f5f9; font-size: 14px; }
        .total-row td { font-weight: 700; font-size: 16px; border-top: 2px solid #1e3a5f; }
        .badge { padding: 3px 10px; border-radius: 20px; font-size: 11px; font-weight: 600; }
        .paid { background: #dcfce7; color: #16a34a; }
        .unpaid { background: #fee2e2; color: #dc2626; }
        .pending { background: #fef9c3; color: #ca8a04; }
        .footer { text-align: center; margin-top: 32px; font-size: 12px; color: #94a3b8; }
      </style></head><body>${content}</body></html>
    `);
    win.document.close();
    win.print();
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="main-content">
        <h1 className="page-title">My Bills</h1>
        {loading ? <Loader /> : (
          bills.length === 0 ? <p className="no-data-text">No bills found.</p> : (
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr><th>Date</th><th>Doctor Fee</th><th>Medicine</th><th>Test</th><th>Room</th><th>Total</th><th>Method</th><th>Status</th><th>Receipt</th></tr>
                </thead>
                <tbody>
                  {bills.map((b) => (
                    <tr key={b._id}>
                      <td>{new Date(b.billDate).toLocaleDateString()}</td>
                      <td>₹{b.doctorFee}</td>
                      <td>₹{b.medicineCharge}</td>
                      <td>₹{b.testCharge}</td>
                      <td>₹{b.roomCharge}</td>
                      <td><strong>₹{b.totalAmount}</strong></td>
                      <td>{b.paymentMethod || "—"}</td>
                      <td><span className={`badge ${paymentColor[b.paymentStatus]}`}>{b.paymentStatus}</span></td>
                      <td>
                        <button className="btn btn-sm btn-outline" onClick={() => setSelectedBill(b)}>🖨 Receipt</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        )}

        {/* Receipt Modal */}
        <Modal isOpen={!!selectedBill} onClose={() => setSelectedBill(null)} title="Bill Receipt">
          <div ref={receiptRef}>
            <h2>🏥 Hospital Management System</h2>
            <p className="sub">Official Bill Receipt</p>
            <table>
              <tbody>
                <tr><td><strong>Bill Date</strong></td><td>{selectedBill && new Date(selectedBill.billDate).toLocaleDateString()}</td></tr>
                <tr><td><strong>Payment Method</strong></td><td>{selectedBill?.paymentMethod || "—"}</td></tr>
                <tr><td><strong>Payment Status</strong></td><td>
                  <span className={`badge ${selectedBill?.paymentStatus}`}>{selectedBill?.paymentStatus}</span>
                </td></tr>
              </tbody>
            </table>
            <table>
              <thead><tr><th>Description</th><th>Amount</th></tr></thead>
              <tbody>
                <tr><td>Doctor Consultation Fee</td><td>₹{selectedBill?.doctorFee || 0}</td></tr>
                <tr><td>Medicine Charges</td><td>₹{selectedBill?.medicineCharge || 0}</td></tr>
                <tr><td>Test / Lab Charges</td><td>₹{selectedBill?.testCharge || 0}</td></tr>
                <tr><td>Room Charges</td><td>₹{selectedBill?.roomCharge || 0}</td></tr>
                <tr className="total-row"><td><strong>Total Amount</strong></td><td><strong>₹{selectedBill?.totalAmount || 0}</strong></td></tr>
              </tbody>
            </table>
            <p className="footer">Thank you for choosing our hospital. Get well soon! 💙</p>
          </div>
          <button className="btn btn-primary btn-full" style={{ marginTop: 16 }} onClick={handlePrint}>🖨 Print Receipt</button>
        </Modal>
      </main>
    </div>
  );
};

export default PatientBills;
