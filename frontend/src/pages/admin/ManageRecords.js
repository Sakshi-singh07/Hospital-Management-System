import React, { useEffect, useState } from "react";
import API from "../../api";
import Sidebar from "../../components/Sidebar";
import Loader from "../../components/Loader";

const ManageRecords = () => {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get("/admin/records")
      .then(({ data }) => setRecords(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="main-content">
        <h1 className="page-title">All Medical Records</h1>
        {loading ? <Loader /> : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr><th>Patient</th><th>Doctor</th><th>Diagnosis</th><th>Treatment</th><th>Date</th></tr>
              </thead>
              <tbody>
                {records.length === 0 ? (
                  <tr><td colSpan="5" className="no-data">No records found</td></tr>
                ) : records.map((r) => (
                  <tr key={r._id}>
                    <td>{r.patient?.name}</td>
                    <td>{r.doctor?.name || "—"}</td>
                    <td>{r.diagnosis || "—"}</td>
                    <td>{r.treatment || "—"}</td>
                    <td>{new Date(r.recordDate).toLocaleDateString()}</td>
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

export default ManageRecords;
