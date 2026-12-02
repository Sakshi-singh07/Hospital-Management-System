import React from "react";
import { Link } from "react-router-dom";

const About = () => (
  <div className="home-page">
    <section className="hero" style={{ padding: "60px 40px" }}>
      <h1>About Us</h1>
      <p>We are committed to delivering world-class healthcare management through technology.</p>
    </section>

    <section className="features">
      <h2>Our Mission</h2>
      <p style={{ maxWidth: 700, margin: "0 auto 40px", color: "#64748b", fontSize: 16, lineHeight: 1.7 }}>
        The Hospital Management System was built to simplify and digitize every aspect of hospital operations —
        from patient registration and appointment booking to billing, prescriptions, and medical records.
        Our goal is to reduce paperwork, improve efficiency, and enhance the patient experience.
      </p>

      <div className="features-grid">
        {[
          { icon: "🏥", title: "Est. 2024", desc: "Founded with a vision to modernize hospital operations using the MERN stack." },
          { icon: "👨⚕️", title: "Expert Doctors", desc: "Our platform supports hundreds of doctors across multiple specializations." },
          { icon: "🧑", title: "Patient First", desc: "Every feature is designed keeping the patient experience at the center." },
          { icon: "🔒", title: "Secure & Private", desc: "JWT authentication, bcrypt hashing and role-based access keep data safe." },
          { icon: "📊", title: "Data Driven", desc: "Real-time dashboards and statistics help admins make informed decisions." },
          { icon: "📱", title: "Responsive", desc: "Works seamlessly on desktop, tablet and mobile devices." },
        ].map((f) => (
          <div key={f.title} className="feature-card">
            <span className="feature-icon">{f.icon}</span>
            <h3>{f.title}</h3>
            <p>{f.desc}</p>
          </div>
        ))}
      </div>
    </section>

    <section className="departments-section">
      <h2>Our Departments</h2>
      <div className="dept-grid">
        {["Cardiology","Neurology","Orthopedics","Pediatrics","Dermatology","Gynecology","ENT","General Medicine","Psychiatry","Oncology"].map((d) => (
          <div key={d} className="dept-badge">{d}</div>
        ))}
      </div>
    </section>

    <section className="features" style={{ background: "#f0f4f8" }}>
      <h2>Our Team</h2>
      <div className="roles-grid" style={{ maxWidth: 900, margin: "0 auto" }}>
        {[
          { icon: "🛡️", name: "Admin Team", role: "System Administrators", desc: "Manage the entire hospital system, doctors, patients and billing." },
          { icon: "👨⚕️", name: "Medical Staff", role: "Doctors & Specialists", desc: "Qualified doctors across all departments providing expert care." },
          { icon: "🧑", name: "Patients", role: "Our Priority", desc: "Every patient gets personalized care, digital prescriptions and easy appointment booking." },
        ].map((t) => (
          <div key={t.name} className="role-card" style={{ textAlign: "center" }}>
            <span className="role-icon" style={{ display: "block", textAlign: "center" }}>{t.icon}</span>
            <h3 style={{ textAlign: "center" }}>{t.name}</h3>
            <p style={{ color: "#2563eb", fontSize: 13, marginBottom: 8 }}>{t.role}</p>
            <p style={{ fontSize: 14, color: "#64748b" }}>{t.desc}</p>
          </div>
        ))}
      </div>
    </section>

    <div style={{ textAlign: "center", padding: "40px" }}>
      <Link to="/register" className="btn btn-primary btn-lg">Join Us Today</Link>
    </div>

    <footer className="footer">
      <p>© 2024 Hospital Management System — Built with MERN Stack</p>
    </footer>
  </div>
);

export default About;
