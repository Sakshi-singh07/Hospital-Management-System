import React, { useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import API from "../../api";
import Sidebar from "../../components/Sidebar";
import Loader from "../../components/Loader";

const FIELDS = [
  { key: "gender",           label: "Gender",           type: "select", options: ["Male","Female","Other"] },
  { key: "age",              label: "Age",               type: "number" },
  { key: "bloodGroup",       label: "Blood Group",       type: "text"   },
  { key: "address",          label: "Address",           type: "text"   },
  { key: "emergencyContact", label: "Emergency Contact", type: "text"   },
  { key: "allergies",        label: "Allergies",         type: "text"   },
  { key: "medicalHistory",   label: "Medical History",   type: "textarea"},
];

const INFO_ICONS = {
  name: "👤", email: "📧", phone: "📱",
  gender: "⚧", age: "🎂", bloodGroup: "🩸",
  address: "📍", emergencyContact: "🚨",
  allergies: "⚠️", medicalHistory: "📋",
};

const PatientProfile = () => {
  const [profile, setProfile]   = useState(null);
  const [loading, setLoading]   = useState(true);
  const [editing, setEditing]   = useState(false);
  const [form, setForm]         = useState({});
  const [photo, setPhoto]       = useState(null);   // base64 preview
  const [saving, setSaving]     = useState(false);
  const fileRef                 = useRef();

  useEffect(() => {
    API.get("/patient/profile")
      .then(({ data }) => {
        setProfile(data);
        setForm(data);
        if (data.image) setPhoto(data.image);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  /* Convert selected file → base64 */
  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { toast.error("Image must be under 2 MB"); return; }
    const reader = new FileReader();
    reader.onload = () => {
      setPhoto(reader.result);
      setForm(f => ({ ...f, image: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await API.put("/patient/profile", form);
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

  const displayPhoto = photo || profile?.image;
  const name         = profile?.userId?.name || "Patient";
  const initials     = name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="pp-main">

        {/* ── Page Header ── */}
        <div className="pp-header">
          <div>
            <h1 className="pp-title">My Profile</h1>
            <p className="pp-sub">Manage your personal & medical information</p>
          </div>
          <button
            className={`pp-edit-btn ${editing ? "pp-edit-cancel" : ""}`}
            onClick={() => { setEditing(!editing); if (editing) { setForm(profile); setPhoto(profile?.image || null); } }}
          >
            {editing ? "✕ Cancel" : "✏️ Edit Profile"}
          </button>
        </div>

        <div className="pp-layout">

          {/* ── Left: Avatar Card ── */}
          <div className="pp-avatar-card">
            {/* Glow ring */}
            <div className="pp-avatar-ring">
              <div className="pp-avatar-wrap">
                {displayPhoto
                  ? <img src={displayPhoto} alt="profile" className="pp-avatar-img" />
                  : <div className="pp-avatar-initials">{initials}</div>
                }
                {editing && (
                  <button className="pp-photo-btn" onClick={() => fileRef.current.click()} title="Change photo">
                    📷
                  </button>
                )}
              </div>
            </div>
            <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={handlePhotoChange} />

            <div className="pp-avatar-name">{name}</div>
            <div className="pp-avatar-role">Patient</div>

            {/* Quick stats */}
            <div className="pp-quick-stats">
              <div className="pp-qs-item">
                <span className="pp-qs-val">{profile?.bloodGroup || "—"}</span>
                <span className="pp-qs-label">Blood Group</span>
              </div>
              <div className="pp-qs-divider" />
              <div className="pp-qs-item">
                <span className="pp-qs-val">{profile?.age || "—"}</span>
                <span className="pp-qs-label">Age</span>
              </div>
              <div className="pp-qs-divider" />
              <div className="pp-qs-item">
                <span className="pp-qs-val">{profile?.gender?.[0] || "—"}</span>
                <span className="pp-qs-label">Gender</span>
              </div>
            </div>

            {editing && (
              <p className="pp-photo-hint">Click the 📷 icon to upload a photo<br />(max 2 MB)</p>
            )}
          </div>

          {/* ── Right: Info / Edit ── */}
          <div className="pp-right">
            {editing ? (
              <form onSubmit={handleSubmit} className="pp-form">
                <div className="pp-form-title">✏️ Edit Information</div>

                <div className="pp-form-grid">
                  {FIELDS.map(({ key, label, type, options }) => (
                    <div key={key} className={`pp-fg ${type === "textarea" ? "pp-fg-full" : ""}`}>
                      <label className="pp-label">{label}</label>
                      {type === "select" ? (
                        <select className="pp-input" value={form[key] || ""} onChange={e => set(key, e.target.value)}>
                          {options.map(o => <option key={o}>{o}</option>)}
                        </select>
                      ) : type === "textarea" ? (
                        <textarea className="pp-input pp-textarea" rows={3} value={form[key] || ""} onChange={e => set(key, e.target.value)} />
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
                <div className="pp-form-title">👤 Personal Information</div>
                <div className="pp-info-grid">
                  {[
                    { label: "Full Name",          val: profile?.userId?.name,         icon: "👤" },
                    { label: "Email",               val: profile?.userId?.email,        icon: "📧" },
                    { label: "Phone",               val: profile?.userId?.phone || "—", icon: "📱" },
                    { label: "Gender",              val: profile?.gender,               icon: "⚧"  },
                    { label: "Age",                 val: profile?.age || "—",           icon: "🎂" },
                    { label: "Blood Group",         val: profile?.bloodGroup || "—",    icon: "🩸" },
                    { label: "Address",             val: profile?.address || "—",       icon: "📍" },
                    { label: "Emergency Contact",   val: profile?.emergencyContact || "—", icon: "🚨" },
                    { label: "Allergies",           val: profile?.allergies || "—",     icon: "⚠️" },
                    { label: "Medical History",     val: profile?.medicalHistory || "—", icon: "📋", full: true },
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

export default PatientProfile;
