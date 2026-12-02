import React, { useEffect, useState } from "react";
import API from "../../api";
import Sidebar from "../../components/Sidebar";
import Loader from "../../components/Loader";

const MedicalRecords = () => {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get("/patient/records")
      .then(({ data }) => setRecords(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="main-content">
        <h1 className="page-title">Medical Records</h1>
        {loading ? <Loader /> : (
          records.length === 0 ? <p className="no-data-text">No medical records found.</p> : (
            <div className="records-list">
              {records.map((r) => (
                <div key={r._id} className="record-card">
                  <div className="record-header">
                    <span>📋 {new Date(r.recordDate).toLocaleDateString()}</span>
                    <span>Dr. {r.doctor?.name || "—"}</span>
                  </div>
                  <p><strong>Diagnosis:</strong> {r.diagnosis || "—"}</p>
                  <p><strong>Treatment:</strong> {r.treatment || "—"}</p>
                  <p><strong>Notes:</strong> {r.notes || "—"}</p>
                  {r.reports && <p><strong>Reports:</strong> {r.reports}</p>}
                </div>
              ))}
            </div>
          )
        )}
      </main>
    </div>
  );
};

export default MedicalRecords;
