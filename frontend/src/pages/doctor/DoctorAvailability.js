import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import API from "../../api";
import Sidebar from "../../components/Sidebar";
import Loader from "../../components/Loader";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const DoctorAvailability = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [availability, setAvailability] = useState({ days: [], startTime: "09:00", endTime: "17:00" });

  useEffect(() => {
    API.get("/doctor/profile")
      .then(({ data }) => {
        if (data.availability) setAvailability(data.availability);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const toggleDay = (day) => {
    const days = availability.days.includes(day)
      ? availability.days.filter((d) => d !== day)
      : [...availability.days, day];
    setAvailability({ ...availability, days });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await API.put("/doctor/availability", { availability });
      toast.success("Availability updated!");
    } catch {
      toast.error("Update failed");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="dashboard-layout"><Sidebar /><Loader /></div>;

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="main-content">
        <h1 className="page-title">Manage Availability</h1>
        <form onSubmit={handleSubmit} className="profile-form">
          <p className="section-title">Select Available Days</p>
          <div className="days-grid">
            {DAYS.map((day) => (
              <label key={day} className={`day-toggle ${availability.days.includes(day) ? "selected" : ""}`}>
                <input
                  type="checkbox"
                  checked={availability.days.includes(day)}
                  onChange={() => toggleDay(day)}
                  style={{ display: "none" }}
                />
                {day}
              </label>
            ))}
          </div>
          <div className="form-row" style={{ marginTop: "20px" }}>
            <div className="form-group">
              <label>Start Time</label>
              <input
                type="time"
                value={availability.startTime}
                onChange={(e) => setAvailability({ ...availability, startTime: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>End Time</label>
              <input
                type="time"
                value={availability.endTime}
                onChange={(e) => setAvailability({ ...availability, endTime: e.target.value })}
              />
            </div>
          </div>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? "Saving..." : "Save Availability"}
          </button>
        </form>
      </main>
    </div>
  );
};

export default DoctorAvailability;
