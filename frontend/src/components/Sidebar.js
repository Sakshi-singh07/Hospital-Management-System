import React from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const adminLinks = [
  { to: "/admin/dashboard", label: "📊 Dashboard" },
  { to: "/admin/doctors", label: "👨⚕️ Doctors" },
  { to: "/admin/patients", label: "🧑 Patients" },
  { to: "/admin/departments", label: "🏢 Departments" },
  { to: "/admin/appointments", label: "📅 Appointments" },
  { to: "/admin/bills", label: "💳 Bills" },
  { to: "/admin/prescriptions", label: "💊 Prescriptions" },
  { to: "/admin/records", label: "📋 Records" },
  { to: "/admin/reports", label: "📈 Reports" },
];

const doctorLinks = [
  { to: "/doctor/dashboard", label: "📊 Dashboard" },
  { to: "/doctor/profile", label: "👤 My Profile" },
  { to: "/doctor/appointments", label: "📅 Appointments" },
  { to: "/doctor/prescriptions", label: "💊 Prescriptions" },
  { to: "/doctor/patients", label: "🧑 Patient History" },
  { to: "/doctor/availability", label: "🕐 Availability" },
];

const patientLinks = [
  { to: "/patient/dashboard", label: "📊 Dashboard" },
  { to: "/patient/profile", label: "👤 My Profile" },
  { to: "/patient/doctors", label: "🔍 Find Doctors" },
  { to: "/patient/appointments", label: "📅 Appointments" },
  { to: "/patient/prescriptions", label: "💊 Prescriptions" },
  { to: "/patient/bills", label: "💳 My Bills" },
  { to: "/patient/records", label: "📋 Medical Records" },
  { to: "/patient/medicines", label: "💊 My Medicines" },
];

const Sidebar = () => {
  const { user } = useAuth();
  const location = useLocation();

  const links =
    user?.role === "admin" ? adminLinks
    : user?.role === "doctor" ? doctorLinks
    : patientLinks;

  return (
    <aside className="sidebar">
      <div className="sidebar-role">{user?.role?.toUpperCase()}</div>
      {links.map((link) => (
        <Link
          key={link.to}
          to={link.to}
          className={`sidebar-link ${location.pathname === link.to ? "active" : ""}`}
        >
          {link.label}
        </Link>
      ))}
    </aside>
  );
};

export default Sidebar;
