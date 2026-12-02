import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import API from "../../api";
import Sidebar from "../../components/Sidebar";
import Loader from "../../components/Loader";

const ManagePatients = () => {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const fetchPatients = () => {
    API.get("/admin/patients")
      .then(({ data }) => setPatients(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchPatients(); }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this patient?")) return;
    try {
      await API.delete(`/admin/patients/${id}`);
      toast.success("Patient deleted");
      fetchPatients();
    } catch {
      toast.error("Delete failed");
    }
  };

  const filtered = patients.filter((p) =>
    p.userId?.name?.toLowerCase().includes(search.toLowerCase()) ||
    p.userId?.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="main-content">
        <h1 className="page-title">Manage Patients</h1>
        <div className="search-bar">
          <input placeholder="Search by name or email..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        {loading ? <Loader /> : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr><th>Name</th><th>Email</th><th>Phone</th><th>Gender</th><th>Age</th><th>Blood Group</th><th>Registered</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan="8" className="no-data">No patients found</td></tr>
                ) : filtered.map((p) => (
                  <tr key={p._id}>
                    <td>{p.userId?.name}</td>
                    <td>{p.userId?.email}</td>
                    <td>{p.userId?.phone || "—"}</td>
                    <td>{p.gender}</td>
                    <td>{p.age || "—"}</td>
                    <td>{p.bloodGroup || "—"}</td>
                    <td>{new Date(p.createdAt).toLocaleDateString()}</td>
                    <td>
                      <button className="btn btn-sm btn-danger" onClick={() => handleDelete(p._id)}>Delete</button>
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

export default ManagePatients;
