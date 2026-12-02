const STORAGE_KEY = "hms_appointment_reminders";

export const getReminders = () => {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}"); }
  catch { return {}; }
};

export const saveReminder = (appointmentId, data) => {
  const r = getReminders();
  r[appointmentId] = data;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(r));
};

export const removeReminder = (appointmentId) => {
  const r = getReminders();
  delete r[appointmentId];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(r));
};

export const getReminderForAppointment = (id) => getReminders()[id] || null;

export const calcReminderTime = (date, time, minutesBefore) => {
  const [y, m, d] = date.split("-").map(Number);
  const [h, min] = time.split(":").map(Number);
  const appt = new Date(y, m - 1, d, h, min, 0);
  return new Date(appt.getTime() - minutesBefore * 60 * 1000);
};

export const requestNotificationPermission = async () => {
  if (!("Notification" in window)) return false;
  if (Notification.permission === "granted") return true;
  const result = await Notification.requestPermission();
  return result === "granted";
};

const playBeep = () => {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.value = 880;
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.5);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 1.5);
  } catch {}
};

export const showNotification = (title, body) => {
  if (Notification.permission === "granted") {
    playBeep();
    return new Notification(title, { body, icon: "/favicon.ico", requireInteraction: true });
  }
};

export const scheduleReminder = (appointment, minutesBefore, onFire) => {
  const fireTime = calcReminderTime(appointment.date, appointment.time, minutesBefore);
  const delay = fireTime.getTime() - Date.now();
  if (delay <= 0) return null;

  return setTimeout(() => {
    const label = minutesBefore >= 1440
      ? `${minutesBefore / 1440} day(s)`
      : minutesBefore >= 60
      ? `${minutesBefore / 60} hour(s)`
      : `${minutesBefore} minute(s)`;

    showNotification(
      "🏥 Appointment Reminder",
      `Dr. ${appointment.doctor?.name} in ${label}!\n${appointment.date} at ${appointment.time}`
    );
    if (onFire) onFire(appointment);
  }, delay);
};

export const REMINDER_OPTIONS = [
  { label: "15 minutes before", value: 15 },
  { label: "30 minutes before", value: 30 },
  { label: "1 hour before", value: 60 },
  { label: "2 hours before", value: 120 },
  { label: "3 hours before", value: 180 },
  { label: "6 hours before", value: 360 },
  { label: "1 day before", value: 1440 },
  { label: "2 days before", value: 2880 },
];
