import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import API from "../../api";
import Sidebar from "../../components/Sidebar";
import Modal from "../../components/Modal";
import Loader from "../../components/Loader";

const ManageDepartments = () => {
  const [departments, setDepartments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({ name: "", description: "", headDoctor: "" });

  const fetchData = () => {
    Promise.all([API.get("/departments"), API.get("/admin/doctors")])
      .then(([d, doc]) => { setDepartments(d.data); setDoctors(doc.data); })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, []);

  const openAdd = () => { setForm({ name: "", description: "", headDoctor: "" }); setEditId(null); setModalOpen(true); };
  const openEdit = (d) => { setForm({ name: d.name, description: d.description, headDoctor: d.headDoctor?._id || "" }); setEditId(d._id); setModalOpen(true); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await API.put(`/departments/${editId}`, form);
        toast.success("Department updated");
      } else {
        await API.post("/departments", form);
        toast.success("Department created");
      }
      setModalOpen(false);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || "Error");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this department?")) return;
    try {
      await API.delete(`/departments/${id}`);
      toast.success("Deleted");
      fetchData();
    } catch {
      toast.error("Delete failed");
    }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <h1 className="page-title">Manage Departments</h1>
          <button className="btn btn-primary" onClick={openAdd}>+ Add Department</button>
        </div>
        {loading ? <Loader /> : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead><tr><th>Name</th><th>Description</th><th>Head Doctor</th><th>Created</th><th>Actions</th></tr></thead>
              <tbody>
                {departments.length === 0 ? (
                  <tr><td colSpan="5" className="no-data">No departments found</td></tr>
                ) : departments.map((d) => (
                  <tr key={d._id}>
                    <td><strong>{d.name}</strong></td>
                    <td>{d.description || "—"}</td>
                    <td>{d.headDoctor?.name || "—"}</td>
                    <td>{new Date(d.createdAt).toLocaleDateString()}</td>
                    <td className="action-btns">
                      <button className="btn btn-sm btn-outline" onClick={() => openEdit(d)}>Edit</button>
                      <button className="btn btn-sm btn-danger" onClick={() => handleDelete(d._id)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editId ? "Edit Department" : "Add Department"}>
          <form onSubmit={handleSubmit} className="modal-form">
            <div className="form-group"><label>Department Name</label>
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div className="form-group"><label>Description</label>
              <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows="3" />
            </div>
            <div className="form-group"><label>Head Doctor</label>
              <select value={form.headDoctor} onChange={(e) => setForm({ ...form, headDoctor: e.target.value })}>
                <option value="">Select Head Doctor</option>
                {doctors.map((d) => <option key={d._id} value={d.userId?._id}>{d.userId?.name} — {d.specialization}</option>)}
              </select>
            </div>
            <button type="submit" className="btn btn-primary btn-full">{editId ? "Update" : "Create"}</button>
          </form>
        </Modal>
      </main>
    </div>
  );
};

export default ManageDepartments;
