import React, { useState } from "react";
import { toast } from "react-toastify";

const Contact = () => {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      toast.success("Message sent! We'll get back to you soon.");
      setForm({ name: "", email: "", subject: "", message: "" });
      setLoading(false);
    }, 1000);
  };

  return (
    <div className="home-page">
      <section className="hero" style={{ padding: "60px 40px" }}>
        <h1>Contact Us</h1>
        <p>Have questions? We're here to help. Reach out to our team anytime.</p>
      </section>

      <section style={{ padding: "60px 40px", background: "white" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 40, maxWidth: 1000, margin: "0 auto" }}>

          {/* Contact Info */}
          <div>
            <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 24 }}>Get In Touch</h2>
            <div className="contact-info-list">
              {[
                { icon: "📍", label: "Address", value: "123 Hospital Road, Medical District, City - 400001" },
                { icon: "📞", label: "Phone", value: "+91 98765 43210" },
                { icon: "📧", label: "Email", value: "support@hms.com" },
                { icon: "🕐", label: "Working Hours", value: "Mon - Sat: 8:00 AM - 8:00 PM" },
                { icon: "🚨", label: "Emergency", value: "24/7 Emergency Services Available" },
              ].map((item) => (
                <div key={item.label} className="contact-info-item">
                  <span className="contact-icon">{item.icon}</span>
                  <div>
                    <p className="contact-label">{item.label}</p>
                    <p className="contact-value">{item.value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Contact Form */}
          <div>
            <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 24 }}>Send a Message</h2>
            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 0 }}>
              <div className="form-group">
                <label>Full Name</label>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your full name" required />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="your@email.com" required />
              </div>
              <div className="form-group">
                <label>Subject</label>
                <input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="How can we help?" required />
              </div>
              <div className="form-group">
                <label>Message</label>
                <textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} rows="5" placeholder="Write your message here..." required />
              </div>
              <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
                {loading ? "Sending..." : "Send Message"}
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Departments quick info */}
      <section className="departments-section">
        <h2>Emergency Departments</h2>
        <div className="dept-grid">
          {["Cardiology","Neurology","Orthopedics","Pediatrics","General Medicine","ENT"].map((d) => (
            <div key={d} className="dept-badge">{d}</div>
          ))}
        </div>
      </section>

      <footer className="footer">
        <p>© 2024 Hospital Management System — Built with MERN Stack</p>
      </footer>
    </div>
  );
};

export default Contact;
