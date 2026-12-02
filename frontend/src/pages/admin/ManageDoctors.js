import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import API from "../../api";
import Sidebar from "../../components/Sidebar";
import Modal from "../../components/Modal";
import Loader from "../../components/Loader";

const emptyForm = {
  name: "", email: "", password: "", phone: "", specialization: "",
  qualification: "", experience: "", consultationFee: "", gender: "Male", age: "", address: "",
};

const ManageDoctors = () => {
  const [doctors, setDoctors] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [search, setSearch] = useState("");

  const fetchDoctors = () => {
    Promise.all([API.get("/admin/doctors"), API.get("/departments")])
      .then(([d, dept]) => { setDoctors(d.data); setDepartments(dept.data); })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchDoctors(); }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const openAdd = () => { setForm(emptyForm); setEditId(null); setModalOpen(true); };

  const openEdit = (doc) => {
    setEditId(doc._id);
    setForm({
      name: doc.userId?.name || "", email: doc.userId?.email || "", password: "",
      phone: doc.userId?.phone || "", specialization: doc.specialization || "",
      qualification: doc.qualification || "", experience: doc.experience || "",
      consultationFee: doc.consultationFee || "", gender: doc.gender || "Male",
      age: doc.age || "", address: doc.address || "", department: doc.department?._id || "",
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await API.put(`/admin/doctors/${editId}`, form);
        toast.success("Doctor updated");
      } else {
        await API.post("/admin/doctors", form);
        toast.success("Doctor added");
      }
      setModalOpen(false);
      fetchDoctors();
    } catch (err) {
      toast.error(err.response?.data?.message || "Error");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this doctor?")) return;
    try {
      await API.delete(`/admin/doctors/${id}`);
      toast.success("Doctor deleted");
      fetchDoctors();
    } catch {
      toast.error("Delete failed");
    }
  };

  const filtered = doctors.filter((d) =>
    d.userId?.name?.toLowerCase().includes(search.toLowerCase()) ||
    d.specialization?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <h1 className="page-title">Manage Doctors</h1>
          <button className="btn btn-primary" onClick={openAdd}>+ Add Doctor</button>
        </div>

        <div className="search-bar">
          <input placeholder="Search by name or specialization..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>

        {loading ? <Loader /> : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr><th>Name</th><th>Email</th><th>Specialization</th><th>Department</th><th>Exp</th><th>Fee</th><th>Status</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan="8" className="no-data">No doctors found</td></tr>
                ) : filtered.map((doc) => (
                  <tr key={doc._id}>
                    <td>{doc.userId?.name}</td>
                    <td>{doc.userId?.email}</td>
                    <td>{doc.specialization}</td>
                    <td>{doc.department?.name || "—"}</td>
                    <td>{doc.experience} yrs</td>
                    <td>₹{doc.consultationFee}</td>
                    <td><span className={`badge ${doc.status === "active" ? "badge-green" : "badge-red"}`}>{doc.status}</span></td>
                    <td className="action-btns">
                      <button className="btn btn-sm btn-outline" onClick={() => openEdit(doc)}>Edit</button>
                      <button className="btn btn-sm btn-danger" onClick={() => handleDelete(doc._id)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editId ? "Edit Doctor" : "Add Doctor"}>
          <form onSubmit={handleSubmit} className="modal-form">
            <div className="form-row">
              <div className="form-group"><label>Full Name</label><input name="name" value={form.name} onChange={handleChange} required /></div>
              <div className="form-group"><label>Email</label><input type="email" name="email" value={form.email} onChange={handleChange} required={!editId} /></div>
            </div>
            {!editId && (
              <div className="form-group"><label>Password</label><input type="password" name="password" value={form.password} onChange={handleChange} required /></div>
            )}
            <div className="form-row">
              <div className="form-group"><label>Phone</label><input name="phone" value={form.phone} onChange={handleChange} /></div>
              <div className="form-group"><label>Gender</label>
                <select name="gender" value={form.gender} onChange={handleChange}>
                  <option>Male</option><option>Female</option><option>Other</option>
                </select>
              </div>
              <div className="form-group"><label>Age</label><input type="number" name="age" value={form.age} onChange={handleChange} /></div>
            </div>
            <div className="form-row">
              <div className="form-group"><label>Specialization</label><input name="specialization" value={form.specialization} onChange={handleChange} required /></div>
              <div className="form-group"><label>Qualification</label><input name="qualification" value={form.qualification} onChange={handleChange} /></div>
            </div>
            <div className="form-row">
              <div className="form-group"><label>Experience (yrs)</label><input type="number" name="experience" value={form.experience} onChange={handleChange} /></div>
              <div className="form-group"><label>Fee (₹)</label><input type="number" name="consultationFee" value={form.consultationFee} onChange={handleChange} /></div>
            </div>
            <div className="form-group"><label>Department</label>
              <select name="department" value={form.department || ""} onChange={handleChange}>
                <option value="">Select Department</option>
                {departments.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}
              </select>
            </div>
            <div className="form-group"><label>Address</label><input name="address" value={form.address} onChange={handleChange} /></div>
            <button type="submit" className="btn btn-primary btn-full">{editId ? "Update Doctor" : "Add Doctor"}</button>
          </form>
        </Modal>
      </main>
    </div>
  );
};

export default ManageDoctors;
