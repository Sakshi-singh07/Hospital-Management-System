import React, { useEffect, useState, useRef } from "react";
import { toast } from "react-toastify";
import API from "../../api";
import Sidebar from "../../components/Sidebar";
import Loader from "../../components/Loader";
import Modal from "../../components/Modal";
import {
  REMINDER_OPTIONS, saveReminder, removeReminder, getReminderForAppointment,
  scheduleReminder, requestNotificationPermission, calcReminderTime,
} from "../../utils/reminderManager";

const statusColor = {
  pending: "badge-yellow", confirmed: "badge-blue",
  completed: "badge-green", cancelled: "badge-red",
};

const PatientAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reminderModal, setReminderModal] = useState(false);
  const [selectedAppt, setSelectedAppt] = useState(null);
  const [selectedMinutes, setSelectedMinutes] = useState(60);
  const [reminders, setReminders] = useState({});
  const [notifPermission, setNotifPermission] = useState(Notification?.permission || "default");
  const timeoutRefs = useRef({});

  const fetchAppointments = () => {
    API.get("/patient/appointments")
      .then(({ data }) => {
        setAppointments(data);
        // reload saved reminders state
        const saved = {};
        data.forEach((a) => {
          const r = getReminderForAppointment(a._id);
          if (r) saved[a._id] = r;
        });
        setReminders(saved);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  // Re-schedule all saved reminders on mount
  useEffect(() => {
    fetchAppointments();
    return () => {
      // clear all timeouts on unmount
      Object.values(timeoutRefs.current).forEach(clearTimeout);
    };
  }, []); // eslint-disable-line

  const handleCancel = async (id) => {
    if (!window.confirm("Cancel this appointment?")) return;
    try {
      await API.put(`/patient/appointments/${id}/cancel`);
      toast.success("Appointment cancelled");
      removeReminder(id);
      if (timeoutRefs.current[id]) clearTimeout(timeoutRefs.current[id]);
      fetchAppointments();
    } catch {
      toast.error("Cancel failed");
    }
  };

  const openReminderModal = (appt) => {
    setSelectedAppt(appt);
    const existing = getReminderForAppointment(appt._id);
    setSelectedMinutes(existing?.minutesBefore || 60);
    setReminderModal(true);
  };

  const handleSetReminder = async () => {
    // Request permission first
    const granted = await requestNotificationPermission();
    setNotifPermission(Notification.permission);

    if (!granted) {
      toast.error("Please allow notifications in your browser to set reminders.");
      return;
    }

    const fireTime = calcReminderTime(selectedAppt.date, selectedAppt.time, selectedMinutes);
    if (fireTime <= new Date()) {
      toast.error("This reminder time has already passed. Choose a future time.");
      return;
    }

    // Clear old timeout if exists
    if (timeoutRefs.current[selectedAppt._id]) {
      clearTimeout(timeoutRefs.current[selectedAppt._id]);
    }

    // Schedule new reminder
    const timeoutId = scheduleReminder(selectedAppt, selectedMinutes, (appt) => {
      toast.info(`🔔 Reminder: Appointment with Dr. ${appt.doctor?.name} is coming up!`, { autoClose: false });
    });

    timeoutRefs.current[selectedAppt._id] = timeoutId;

    // Save to localStorage
    const reminderData = {
      minutesBefore: selectedMinutes,
      fireTime: fireTime.toISOString(),
      doctorName: selectedAppt.doctor?.name,
      date: selectedAppt.date,
      time: selectedAppt.time,
    };
    saveReminder(selectedAppt._id, reminderData);
    setReminders((prev) => ({ ...prev, [selectedAppt._id]: reminderData }));

    const label = REMINDER_OPTIONS.find((o) => o.value === selectedMinutes)?.label;
    toast.success(`🔔 Reminder set: ${label} for Dr. ${selectedAppt.doctor?.name}`);
    setReminderModal(false);
  };

  const handleRemoveReminder = (apptId) => {
    removeReminder(apptId);
    if (timeoutRefs.current[apptId]) clearTimeout(timeoutRefs.current[apptId]);
    setReminders((prev) => { const n = { ...prev }; delete n[apptId]; return n; });
    toast.info("Reminder removed");
  };

  const formatFireTime = (isoString) => {
    if (!isoString) return "";
    const d = new Date(isoString);
    return d.toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  };

  const isUpcoming = (a) => a.status === "pending" || a.status === "confirmed";

  const upcoming = appointments.filter(isUpcoming);
  const past = appointments.filter((a) => !isUpcoming(a));

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <h1 className="page-title">My Appointments</h1>
          {notifPermission === "denied" && (
            <div className="reminder-notif-warning">
              ⚠️ Notifications blocked. Enable in browser settings to use reminders.
            </div>
          )}
        </div>

        {loading ? <Loader /> : (
          <>
            {/* Upcoming */}
            <h2 className="section-title">📅 Upcoming Appointments ({upcoming.length})</h2>
            {upcoming.length === 0 ? (
              <p className="no-data-text">No upcoming appointments.</p>
            ) : (
              <div className="appt-cards">
                {upcoming.map((a) => {
                  const reminder = reminders[a._id];
                  return (
                    <div key={a._id} className={`appt-card ${reminder ? "appt-card-reminded" : ""}`}>
                      <div className="appt-card-top">
                        <div className="appt-doctor-info">
                          <div className="appt-doctor-avatar">👨‍⚕️</div>
                          <div>
                            <div className="appt-doctor-name">{a.doctor?.name}</div>
                            <div className="appt-dept">{a.department?.name || "General"}</div>
                          </div>
                        </div>
                        <span className={`badge ${statusColor[a.status]}`}>{a.status}</span>
                      </div>

                      <div className="appt-card-details">
                        <div className="appt-detail-item">📅 <strong>{a.date}</strong></div>
                        <div className="appt-detail-item">🕐 <strong>{a.time}</strong></div>
                        <div className="appt-detail-item">💰 ₹{a.consultationFee || 0}</div>
                        {a.reason && <div className="appt-detail-item">📝 {a.reason}</div>}
                      </div>

                      {/* Reminder status */}
                      {reminder && (
                        <div className="appt-reminder-active">
                          <span>🔔 Reminder set: {REMINDER_OPTIONS.find((o) => o.value === reminder.minutesBefore)?.label}</span>
                          <span className="appt-reminder-time">fires at {formatFireTime(reminder.fireTime)}</span>
                        </div>
                      )}

                      <div className="appt-card-actions">
                        <button
                          className={`btn btn-sm ${reminder ? "btn-reminder-active" : "btn-reminder"}`}
                          onClick={() => openReminderModal(a)}
                        >
                          {reminder ? "🔔 Edit Reminder" : "🔕 Set Reminder"}
                        </button>
                        {reminder && (
                          <button className="btn btn-sm btn-outline" onClick={() => handleRemoveReminder(a._id)}>
                            Remove
                          </button>
                        )}
                        <button className="btn btn-sm btn-danger" onClick={() => handleCancel(a._id)}>
                          Cancel
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Past */}
            {past.length > 0 && (
              <>
                <h2 className="section-title" style={{ marginTop: 32 }}>🗂️ Past Appointments ({past.length})</h2>
                <div className="table-wrapper">
                  <table className="data-table">
                    <thead>
                      <tr><th>Doctor</th><th>Department</th><th>Date</th><th>Time</th><th>Reason</th><th>Status</th><th>Fee</th></tr>
                    </thead>
                    <tbody>
                      {past.map((a) => (
                        <tr key={a._id}>
                          <td>{a.doctor?.name}</td>
                          <td>{a.department?.name || "—"}</td>
                          <td>{a.date}</td>
                          <td>{a.time}</td>
                          <td>{a.reason || "—"}</td>
                          <td><span className={`badge ${statusColor[a.status]}`}>{a.status}</span></td>
                          <td>₹{a.consultationFee || 0}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </>
        )}

        {/* Reminder Modal */}
        <Modal
          isOpen={reminderModal}
          onClose={() => setReminderModal(false)}
          title={`🔔 Set Reminder — Dr. ${selectedAppt?.doctor?.name}`}
        >
          <div className="reminder-modal-body">
            <div className="reminder-appt-info">
              <div className="rai-item">📅 Date: <strong>{selectedAppt?.date}</strong></div>
              <div className="rai-item">🕐 Time: <strong>{selectedAppt?.time}</strong></div>
              <div className="rai-item">👨‍⚕️ Doctor: <strong>{selectedAppt?.doctor?.name}</strong></div>
              <div className="rai-item">🏢 Department: <strong>{selectedAppt?.department?.name || "General"}</strong></div>
            </div>

            <div className="form-group" style={{ marginTop: 20 }}>
              <label>⏰ Remind me</label>
              <div className="reminder-options-grid">
                {REMINDER_OPTIONS.map((opt) => {
                  const fireTime = selectedAppt
                    ? calcReminderTime(selectedAppt.date, selectedAppt.time, opt.value)
                    : null;
                  const isPast = fireTime && fireTime <= new Date();
                  return (
                    <label
                      key={opt.value}
                      className={`reminder-option ${selectedMinutes === opt.value ? "selected" : ""} ${isPast ? "disabled" : ""}`}
                    >
                      <input
                        type="radio"
                        name="reminder"
                        value={opt.value}
                        checked={selectedMinutes === opt.value}
                        onChange={() => !isPast && setSelectedMinutes(opt.value)}
                        disabled={isPast}
                        style={{ display: "none" }}
                      />
                      {opt.label}
                      {isPast && <span style={{ fontSize: 10, display: "block", color: "#94a3b8" }}>already passed</span>}
                    </label>
                  );
                })}
              </div>
            </div>

            {selectedAppt && (
              <div className="reminder-fire-preview">
                🔔 Notification will fire at: <strong>
                  {formatFireTime(calcReminderTime(selectedAppt.date, selectedAppt.time, selectedMinutes)?.toISOString())}
                </strong>
              </div>
            )}

            <div className="reminder-notif-note">
              📱 You'll receive a browser notification + sound alert. Keep this tab open for reminders to work.
            </div>

            <button className="btn btn-primary btn-full" style={{ marginTop: 16 }} onClick={handleSetReminder}>
              🔔 Confirm Reminder
            </button>
          </div>
        </Modal>
      </main>
    </div>
  );
};

export default PatientAppointments;
