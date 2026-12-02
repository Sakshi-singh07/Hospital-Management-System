import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import API from "../../api";
import Sidebar from "../../components/Sidebar";
import Loader from "../../components/Loader";

const FIELDS = [
  { key: "specialization",  label: "Specialization",       type: "text"   },
  { key: "qualification",   label: "Qualification",         type: "text"   },
  { key: "experience",      label: "Experience (yrs)",      type: "number" },
  { key: "consultationFee", label: "Consultation Fee (₹)",  type: "number" },
  { key: "age",             label: "Age",                   type: "number" },
  { key: "gender",          label: "Gender",                type: "select", options: ["Male","Female","Other"] },
  { key: "address",         label: "Address",               type: "text"   },
];

const DoctorProfile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [form, setForm]       = useState({});
  const [saving, setSaving]   = useState(false);

  useEffect(() => {
    API.get("/doctor/profile")
      .then(({ data }) => { setProfile(data); setForm(data); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await API.put("/doctor/profile", form);
      toast.success("Profile updated successfully!");
      setEditing(false);
      setProfile({ ...profile, ...form });
    } catch {
      toast.error("Update failed. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }));

  if (loading) return <div className="dashboard-layout"><Sidebar /><Loader /></div>;

  const name     = profile?.userId?.name || "Doctor";
  const initials = name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="pp-main">

        {/* ── Page Header ── */}
        <div className="pp-header">
          <div>
            <h1 className="pp-title">My Profile</h1>
            <p className="pp-sub">Manage your professional information</p>
          </div>
          <button
            className={`pp-edit-btn ${editing ? "pp-edit-cancel" : ""}`}
            onClick={() => { setEditing(!editing); if (editing) setForm(profile); }}
          >
            {editing ? "✕ Cancel" : "✏️ Edit Profile"}
          </button>
        </div>

        <div className="pp-layout">

          {/* ── Left: Avatar Card ── */}
          <div className="pp-avatar-card">
            <div className="pp-avatar-ring">
              <div className="pp-avatar-wrap">
                <div className="pp-avatar-initials" style={{ fontSize: 36 }}>👨‍⚕️</div>
              </div>
            </div>

            <div className="pp-avatar-name">{name}</div>
            <div className="pp-avatar-role">Doctor</div>
            <div className="pp-avatar-spec">{profile?.specialization || "Specialist"}</div>

            {/* Quick stats */}
            <div className="pp-quick-stats">
              <div className="pp-qs-item">
                <span className="pp-qs-val">{profile?.experience || "—"}</span>
                <span className="pp-qs-label">Yrs Exp</span>
              </div>
              <div className="pp-qs-divider" />
              <div className="pp-qs-item">
                <span className="pp-qs-val">₹{profile?.consultationFee || "—"}</span>
                <span className="pp-qs-label">Fee</span>
              </div>
              <div className="pp-qs-divider" />
              <div className="pp-qs-item">
                <span className={`pp-status-dot ${profile?.status === "active" ? "active" : "inactive"}`} />
                <span className="pp-qs-label">{profile?.status || "active"}</span>
              </div>
            </div>
          </div>

          {/* ── Right: Info / Edit ── */}
          <div className="pp-right">
            {editing ? (
              <form onSubmit={handleSubmit} className="pp-form">
                <div className="pp-form-title">✏️ Edit Information</div>
                <div className="pp-form-grid">
                  {FIELDS.map(({ key, label, type, options }) => (
                    <div key={key} className="pp-fg">
                      <label className="pp-label">{label}</label>
                      {type === "select" ? (
                        <select className="pp-input" value={form[key] || ""} onChange={e => set(key, e.target.value)}>
                          {options.map(o => <option key={o}>{o}</option>)}
                        </select>
                      ) : (
                        <input className="pp-input" type={type} value={form[key] || ""} onChange={e => set(key, e.target.value)} />
                      )}
                    </div>
                  ))}
                </div>
                <button type="submit" className="pp-save-btn" disabled={saving}>
                  {saving ? "⏳ Saving..." : "💾 Save Changes"}
                </button>
              </form>
            ) : (
              <div className="pp-info-card">
                <div className="pp-form-title">👨‍⚕️ Professional Information</div>
                <div className="pp-info-grid">
                  {[
                    { label: "Full Name",         val: profile?.userId?.name,              icon: "👤" },
                    { label: "Email",              val: profile?.userId?.email,             icon: "📧" },
                    { label: "Phone",              val: profile?.userId?.phone || "—",      icon: "📱" },
                    { label: "Specialization",     val: profile?.specialization,            icon: "🩺" },
                    { label: "Qualification",      val: profile?.qualification || "—",      icon: "🎓" },
                    { label: "Experience",         val: `${profile?.experience || "—"} yrs`, icon: "⏱️" },
                    { label: "Consultation Fee",   val: `₹${profile?.consultationFee || "—"}`, icon: "💰" },
                    { label: "Department",         val: profile?.department?.name || "—",   icon: "🏢" },
                    { label: "Gender",             val: profile?.gender,                    icon: "⚧"  },
                    { label: "Age",                val: profile?.age || "—",                icon: "🎂" },
                    { label: "Address",            val: profile?.address || "—",            icon: "📍", full: true },
                  ].map(({ label, val, icon, full }) => (
                    <div key={label} className={`pp-info-item ${full ? "pp-info-full" : ""}`}>
                      <div className="pp-info-icon">{icon}</div>
                      <div>
                        <div className="pp-info-label">{label}</div>
                        <div className="pp-info-val">{val}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default DoctorProfile;
