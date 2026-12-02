import React, { useEffect, useState } from "react";
import API from "../../api";
import Sidebar from "../../components/Sidebar";
import Loader from "../../components/Loader";

const ManagePrescriptions = () => {
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get("/admin/prescriptions")
      .then(({ data }) => setPrescriptions(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="main-content">
        <h1 className="page-title">All Prescriptions</h1>
        {loading ? <Loader /> : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr><th>Patient</th><th>Doctor</th><th>Diagnosis</th><th>Medicines</th><th>Date</th></tr>
              </thead>
              <tbody>
                {prescriptions.length === 0 ? (
                  <tr><td colSpan="5" className="no-data">No prescriptions found</td></tr>
                ) : prescriptions.map((p) => (
                  <tr key={p._id}>
                    <td>{p.patient?.name}</td>
                    <td>{p.doctor?.name}</td>
                    <td>{p.diagnosis || "—"}</td>
                    <td>{p.medicines?.map((m) => m.name).join(", ") || "—"}</td>
                    <td>{new Date(p.createdAt).toLocaleDateString()}</td>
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

export default ManagePrescriptions;
