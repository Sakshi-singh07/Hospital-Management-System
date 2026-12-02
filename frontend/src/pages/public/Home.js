import React, { useEffect, useRef, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import API from "../../api";
import { useAuth } from "../../context/AuthContext";

const useInView = (threshold = 0.2) => {
  const ref = useRef();
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [threshold]);
  return [ref, visible];
};

const AnimSection = ({ children, className = "", delay = 0 }) => {
  const [ref, visible] = useInView(0.15);
  return (
    <div ref={ref} className={`anim-section ${visible ? "anim-in" : ""} ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
};

const features = [
  { icon: "👨‍⚕️", title: "Doctor Management", desc: "Add, update and manage doctor profiles, specializations, qualifications and schedules with ease.", color: "#4f46e5" },
  { icon: "🧑", title: "Patient Records", desc: "Complete patient history, allergies, blood group, medical records all in one secure place.", color: "#0891b2" },
  { icon: "📅", title: "Smart Appointments", desc: "Book, confirm, complete and cancel appointments. Get reminders so you never miss one.", color: "#16a34a" },
  { icon: "💊", title: "Digital Prescriptions", desc: "Doctors write digital prescriptions. Patients verify medicines and view them anytime.", color: "#d97706" },
  { icon: "💳", title: "Billing & Payments", desc: "Generate bills, track payment status, print receipts and manage hospital revenue.", color: "#dc2626" },
  { icon: "📋", title: "Medical Records", desc: "Full treatment history, diagnoses, lab reports and doctor notes stored securely.", color: "#7c3aed" },
  { icon: "🏢", title: "Departments", desc: "Manage 20+ hospital departments, assign head doctors and track department activity.", color: "#0284c7" },
  { icon: "🤖", title: "AI Health Assistant", desc: "Ask Dr. AI about symptoms, diseases, medicines and get instant health guidance.", color: "#059669" },
];

const DEPT_INFO = {
  Cardiology:       { icon:"❤️",  color:"#ef4444", tagline:"Heart & Cardiovascular Care",       about:"Cardiology deals with disorders of the heart and cardiovascular system. Our cardiologists diagnose and treat conditions like heart attacks, arrhythmias, heart failure, and hypertension.",       treats:["Heart Attack","Arrhythmia","Heart Failure","Hypertension","Coronary Artery Disease"], when:"Chest pain, shortness of breath, palpitations, high blood pressure or dizziness." },
  Neurology:        { icon:"🧠",  color:"#8b5cf6", tagline:"Brain, Spine & Nervous System",       about:"Neurology focuses on disorders of the nervous system including the brain, spinal cord and peripheral nerves. We treat everything from migraines to complex neurological conditions.",              treats:["Migraine","Epilepsy","Stroke","Parkinson's Disease","Multiple Sclerosis"],          when:"Severe headaches, seizures, memory loss, numbness, weakness or balance problems." },
  Orthopedics:      { icon:"🦴",  color:"#f59e0b", tagline:"Bones, Joints & Muscles",             about:"Orthopedics covers the musculoskeletal system — bones, joints, ligaments, tendons and muscles. Our specialists handle fractures, joint replacements and sports injuries.",                  treats:["Fractures","Arthritis","Joint Replacement","Sports Injuries","Spine Disorders"],    when:"Joint pain, fractures, back pain, sports injuries or difficulty moving limbs." },
  Pediatrics:       { icon:"👶",  color:"#06b6d4", tagline:"Healthcare for Children",              about:"Pediatrics is dedicated to the health of infants, children and adolescents. Our pediatricians provide preventive care, vaccinations and treatment for childhood illnesses.",               treats:["Fever & Infections","Asthma","Malnutrition","Developmental Disorders","Vaccinations"], when:"Any health concern for children from birth through adolescence." },
  Dermatology:      { icon:"🌿",  color:"#10b981", tagline:"Skin, Hair & Nail Disorders",         about:"Dermatology addresses conditions affecting the skin, hair and nails. From acne and eczema to skin cancer screening, our dermatologists provide comprehensive skin care.",                   treats:["Acne","Eczema","Psoriasis","Skin Cancer","Hair Loss"],                              when:"Rashes, persistent acne, unusual moles, hair loss or nail disorders." },
  Gynecology:       { icon:"🌸",  color:"#ec4899", tagline:"Women's Reproductive Health",         about:"Gynecology focuses on the female reproductive system. Our gynecologists provide care for menstrual disorders, pregnancy, fertility issues and menopause management.",                      treats:["PCOS","Endometriosis","Fibroids","Infertility","Menopause"],                         when:"Irregular periods, pelvic pain, pregnancy care, fertility concerns or menopause symptoms." },
  ENT:              { icon:"👂",  color:"#f97316", tagline:"Ear, Nose & Throat",                  about:"ENT (Otolaryngology) deals with disorders of the ear, nose, throat and related structures. We treat hearing loss, sinusitis, tonsillitis and voice disorders.",                           treats:["Sinusitis","Hearing Loss","Tonsillitis","Sleep Apnea","Voice Disorders"],           when:"Ear pain, hearing problems, chronic sinus issues, sore throat or voice changes." },
  "General Medicine":{ icon:"🩺", color:"#6366f1", tagline:"Primary & Internal Medicine",         about:"General Medicine is your first point of contact for most health concerns. Our physicians diagnose and manage a wide range of acute and chronic conditions.",                               treats:["Fever & Flu","Diabetes","Hypertension","Infections","Preventive Care"],             when:"Any general health concern, routine check-ups, fever, fatigue or chronic disease management." },
  Psychiatry:       { icon:"🧘",  color:"#a855f7", tagline:"Mental Health & Wellbeing",           about:"Psychiatry addresses mental, emotional and behavioral disorders. Our psychiatrists provide compassionate care for depression, anxiety, bipolar disorder and more.",                        treats:["Depression","Anxiety","Bipolar Disorder","Schizophrenia","PTSD"],                   when:"Persistent sadness, anxiety, mood swings, hallucinations or difficulty functioning daily." },
  Oncology:         { icon:"🔬",  color:"#dc2626", tagline:"Cancer Diagnosis & Treatment",        about:"Oncology specializes in the prevention, diagnosis and treatment of cancer. Our oncologists use the latest therapies including chemotherapy, immunotherapy and targeted treatments.",       treats:["Breast Cancer","Lung Cancer","Blood Cancer","Colon Cancer","Skin Cancer"],          when:"Unexplained weight loss, lumps, persistent fatigue, unusual bleeding or abnormal test results." },
  Ophthalmology:    { icon:"👁️", color:"#0ea5e9", tagline:"Eye Care & Vision",                   about:"Ophthalmology covers all aspects of eye health and vision care. From glasses prescriptions to complex eye surgeries, our ophthalmologists protect your sight.",                           treats:["Cataracts","Glaucoma","Diabetic Retinopathy","Dry Eyes","Refractive Errors"],       when:"Blurred vision, eye pain, redness, floaters, sudden vision changes or eye injuries." },
  Nephrology:       { icon:"💧",  color:"#3b82f6", tagline:"Kidney Health & Dialysis",            about:"Nephrology focuses on kidney diseases and their treatment. Our nephrologists manage chronic kidney disease, kidney stones, dialysis and hypertension related to kidney function.",        treats:["Chronic Kidney Disease","Kidney Stones","Dialysis","Glomerulonephritis","Hypertension"], when:"Swelling in legs, changes in urination, back pain near kidneys or abnormal kidney function tests." },
  Pulmonology:      { icon:"🫁",  color:"#14b8a6", tagline:"Lungs & Respiratory System",         about:"Pulmonology deals with diseases of the respiratory tract and lungs. Our pulmonologists treat asthma, COPD, pneumonia and sleep-related breathing disorders.",                            treats:["Asthma","COPD","Pneumonia","Sleep Apnea","Pulmonary Fibrosis"],                     when:"Chronic cough, shortness of breath, wheezing, chest tightness or recurring respiratory infections." },
  Endocrinology:    { icon:"🍬",  color:"#f59e0b", tagline:"Hormones & Metabolism",               about:"Endocrinology addresses disorders of the endocrine system — glands that produce hormones. We treat diabetes, thyroid disorders, hormonal imbalances and metabolic conditions.",           treats:["Diabetes","Thyroid Disorders","Obesity","Hormonal Imbalance","Osteoporosis"],       when:"Unexplained weight changes, fatigue, excessive thirst, hair loss or hormonal symptoms." },
};

const departments = Object.entries(DEPT_INFO).map(([name, d]) => ({ name, icon: d.icon, color: d.color }));

const stats = [
  { value: "32+", label: "Expert Doctors", icon: "👨‍⚕️" },
  { value: "20+", label: "Departments", icon: "🏢" },
  { value: "500+", label: "Patients Served", icon: "🧑" },
  { value: "24/7", label: "AI Support", icon: "🤖" },
];

const roles = [
  {
    icon: "🛡️", title: "Admin", color: "#4f46e5",
    features: ["Full system control & reports", "Manage doctors & patients", "View revenue & analytics", "Manage departments & bills", "All prescriptions & records"],
  },
  {
    icon: "👨‍⚕️", title: "Doctor", color: "#0891b2",
    features: ["View & manage appointments", "Write digital prescriptions", "Add medical records", "Set availability schedule", "View patient history"],
  },
  {
    icon: "🧑", title: "Patient", color: "#16a34a",
    features: ["Search & book doctors", "Set appointment reminders", "View prescriptions & bills", "Verify medicines", "Access medical records"],
  },
];

const steps = [
  { step: "01", icon: "📝", title: "Register", desc: "Create your account as a patient or doctor in under a minute." },
  { step: "02", icon: "🔍", title: "Find Doctor", desc: "Search doctors by specialization, department or availability." },
  { step: "03", icon: "📅", title: "Book Appointment", desc: "Pick a date and time. Set a reminder so you never forget." },
  { step: "04", icon: "💊", title: "Get Treatment", desc: "Receive digital prescriptions, medical records and bills online." },
];

/* ── Department Detail Modal ── */
const DeptModal = ({ dept, onClose }) => {
  const info = DEPT_INFO[dept.name];
  const [doctors, setDoctors] = useState([]);
  const [loadingDocs, setLoadingDocs] = useState(true);

  useEffect(() => {
    // Close on Escape
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => {
    setLoadingDocs(true);
    API.get(`/patient/doctors?specialization=${encodeURIComponent(dept.name)}`)
      .then(({ data }) => setDoctors(data))
      .catch(() => setDoctors([]))
      .finally(() => setLoadingDocs(false));
  }, [dept.name]);

  if (!info) return null;

  return (
    <div className="dm-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="dm-modal" style={{ "--dc": info.color }}>

        {/* Header */}
        <div className="dm-header" style={{ background: `linear-gradient(135deg, ${info.color}22, ${info.color}08)`, borderBottom: `1px solid ${info.color}30` }}>
          <div className="dm-header-left">
            <div className="dm-big-icon" style={{ background: `${info.color}20`, border: `2px solid ${info.color}40` }}>{info.icon}</div>
            <div>
              <div className="dm-name">{dept.name}</div>
              <div className="dm-tagline" style={{ color: info.color }}>{info.tagline}</div>
            </div>
          </div>
          <button className="dm-close" onClick={onClose}>✕</button>
        </div>

        <div className="dm-body">
          {/* About */}
          <div className="dm-section">
            <div className="dm-section-title">📖 About</div>
            <p className="dm-about">{info.about}</p>
          </div>

          {/* Treats */}
          <div className="dm-section">
            <div className="dm-section-title">🩺 Conditions We Treat</div>
            <div className="dm-treats">
              {info.treats.map(t => (
                <span key={t} className="dm-treat-tag" style={{ background: `${info.color}15`, color: info.color, border: `1px solid ${info.color}30` }}>{t}</span>
              ))}
            </div>
          </div>

          {/* When to visit */}
          <div className="dm-section">
            <div className="dm-when-box" style={{ borderLeft: `3px solid ${info.color}`, background: `${info.color}08` }}>
              <div className="dm-when-title">⚡ When to Visit</div>
              <p className="dm-when-text">{info.when}</p>
            </div>
          </div>

          {/* Doctors */}
          <div className="dm-section">
            <div className="dm-section-title">👨⚕️ Our Doctors</div>
            {loadingDocs ? (
              <div className="dm-loading">Loading doctors...</div>
            ) : doctors.length === 0 ? (
              <div className="dm-no-docs">No doctors currently listed for this department.</div>
            ) : (
              <div className="dm-doctors-grid">
                {doctors.map(doc => (
                  <div key={doc._id} className="dm-doc-card">
                    <div className="dm-doc-avatar" style={{ background: `${info.color}20` }}>👨⚕️</div>
                    <div className="dm-doc-info">
                      <div className="dm-doc-name">{doc.userId?.name}</div>
                      <div className="dm-doc-spec" style={{ color: info.color }}>{doc.specialization}</div>
                      <div className="dm-doc-meta">
                        <span>⭐ {doc.experience} yrs</span>
                        <span>💰 ₹{doc.consultationFee}</span>
                      </div>
                      <div className="dm-doc-days">
                        {doc.availability?.days?.slice(0,4).map(d => (
                          <span key={d} className="dm-doc-day" style={{ background: `${info.color}15`, color: info.color }}>{d.slice(0,3)}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer CTA */}
        <div className="dm-footer">
          <Link to="/patient/doctors" className="dm-book-btn" style={{ background: info.color }} onClick={onClose}>
            📅 Book Appointment →
          </Link>
          <button className="dm-close-btn" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
};

const Home = () => {
  const { user } = useAuth();
  const dashboardLink =
    user?.role === "admin" ? "/admin/dashboard"
    : user?.role === "doctor" ? "/doctor/dashboard"
    : "/patient/dashboard";

  const [scrollY, setScrollY] = useState(0);
  const [activeDept, setActiveDept] = useState(null);
  const openDept = useCallback((dept) => setActiveDept(dept), []);
  const closeDept = useCallback(() => setActiveDept(null), []);

  useEffect(() => {
    const onScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="home-v2">

      {/* ===== HERO SECTION ===== */}
      <section className="hero-v2">
        {/* Floating blobs */}
        <div className="hero-blob blob-1" style={{ transform: `translateY(${scrollY * 0.2}px)` }} />
        <div className="hero-blob blob-2" style={{ transform: `translateY(${scrollY * 0.1}px)` }} />
        <div className="hero-blob blob-3" style={{ transform: `translateY(${scrollY * 0.15}px)` }} />

        {/* Floating icons */}
        <div className="hero-float-icons">
          {["💊", "🩺", "❤️", "🧬", "🏥", "💉", "🔬", "🩻"].map((icon, i) => (
            <span key={i} className="float-icon" style={{ animationDelay: `${i * 0.4}s`, left: `${8 + i * 11}%` }}>{icon}</span>
          ))}
        </div>

        <div className="hero-v2-content">
          <div className="hero-badge">🏥 Hospital Management System</div>
          <h1 className="hero-v2-title">
            Your Health,<br />
            <span className="hero-gradient-text">Our Priority</span>
          </h1>
          <p className="hero-v2-sub">
            A complete digital healthcare platform — book appointments, manage prescriptions,
            track bills, and get AI-powered health guidance all in one place.
          </p>
          <div className="hero-v2-actions">
            {user ? (
              <Link to={dashboardLink} className="btn-hero-primary">Go to Dashboard →</Link>
            ) : (
              <>
                <Link to="/register" className="btn-hero-primary">Get Started Free →</Link>
                <Link to="/login" className="btn-hero-outline">Login</Link>
              </>
            )}
          </div>
          <div className="hero-v2-stats">
            {stats.map((s) => (
              <div key={s.label} className="hero-stat">
                <span className="hero-stat-icon">{s.icon}</span>
                <span className="hero-stat-value">{s.value}</span>
                <span className="hero-stat-label">{s.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="hero-scroll-hint">
          <span>Scroll to explore</span>
          <div className="scroll-arrow">↓</div>
        </div>
      </section>

      {/* ===== HOW IT WORKS ===== */}
      <section className="section-v2 section-light">
        <AnimSection>
          <div className="section-label">Simple Process</div>
          <h2 className="section-v2-title">How It Works</h2>
          <p className="section-v2-sub">Get started in 4 simple steps</p>
        </AnimSection>
        <div className="steps-grid">
          {steps.map((s, i) => (
            <AnimSection key={s.step} delay={i * 100}>
              <div className="step-card">
                <div className="step-number">{s.step}</div>
                <div className="step-icon">{s.icon}</div>
                <h3 className="step-title">{s.title}</h3>
                <p className="step-desc">{s.desc}</p>
                {i < steps.length - 1 && <div className="step-arrow">→</div>}
              </div>
            </AnimSection>
          ))}
        </div>
      </section>

      {/* ===== FEATURES ===== */}
      <section className="section-v2 section-dark">
        <AnimSection>
          <div className="section-label" style={{ color: "#818cf8" }}>Everything Included</div>
          <h2 className="section-v2-title" style={{ color: "white" }}>Powerful Features</h2>
          <p className="section-v2-sub" style={{ color: "#94a3b8" }}>Built for doctors, patients and administrators</p>
        </AnimSection>
        <div className="features-v2-grid">
          {features.map((f, i) => (
            <AnimSection key={f.title} delay={i * 60}>
              <div className="feature-v2-card">
                <div className="feature-v2-icon" style={{ background: f.color + "20", color: f.color }}>{f.icon}</div>
                <h3 className="feature-v2-title">{f.title}</h3>
                <p className="feature-v2-desc">{f.desc}</p>
              </div>
            </AnimSection>
          ))}
        </div>
      </section>

      {/* ===== DEPARTMENTS ===== */}
      <section className="section-v2 section-light">
        <AnimSection>
          <div className="section-label">Specializations</div>
          <h2 className="section-v2-title">Our Departments</h2>
          <p className="section-v2-sub">Expert care across 20+ medical specializations</p>
        </AnimSection>
        <div className="dept-v2-grid">
          {departments.map((d, i) => (
            <AnimSection key={d.name} delay={i * 50}>
              <div className="dept-v2-card dept-v2-clickable" onClick={() => openDept(d)}
                style={{ "--dcolor": d.color }} title={`Learn about ${d.name}`}>
                <span className="dept-v2-icon">{d.icon}</span>
                <span className="dept-v2-name">{d.name}</span>
                <span className="dept-v2-arrow">→</span>
              </div>
            </AnimSection>
          ))}
        </div>
        {activeDept && <DeptModal dept={activeDept} onClose={closeDept} />}
      </section>

      {/* ===== ROLES ===== */}
      <section className="section-v2 section-gradient">
        <AnimSection>
          <div className="section-label" style={{ color: "#bfdbfe" }}>Role-Based Access</div>
          <h2 className="section-v2-title" style={{ color: "white" }}>Built For Everyone</h2>
          <p className="section-v2-sub" style={{ color: "#bfdbfe" }}>Tailored experience for each user type</p>
        </AnimSection>
        <div className="roles-v2-grid">
          {roles.map((r, i) => (
            <AnimSection key={r.title} delay={i * 120}>
              <div className="role-v2-card">
                <div className="role-v2-icon" style={{ background: r.color }}>{r.icon}</div>
                <h3 className="role-v2-title">{r.title}</h3>
                <ul className="role-v2-list">
                  {r.features.map((f) => (
                    <li key={f}><span className="role-check" style={{ color: r.color }}>✓</span> {f}</li>
                  ))}
                </ul>
                {!user && (
                  <Link to="/register" className="role-v2-btn" style={{ background: r.color }}>
                    Get Started →
                  </Link>
                )}
              </div>
            </AnimSection>
          ))}
        </div>
      </section>

      {/* ===== CTA ===== */}
      <section className="section-v2 section-light cta-section">
        <AnimSection>
          <div className="cta-box">
            <div className="cta-icon">🏥</div>
            <h2 className="cta-title">Ready to Get Started?</h2>
            <p className="cta-sub">Join thousands of patients and doctors using our platform for better healthcare.</p>
            {user ? (
              <Link to={dashboardLink} className="btn-hero-primary">Go to Dashboard →</Link>
            ) : (
              <div className="hero-v2-actions">
                <Link to="/register" className="btn-hero-primary">Create Free Account →</Link>
                <Link to="/login" className="btn-hero-outline" style={{ color: "#1e293b", borderColor: "#1e293b" }}>Login</Link>
              </div>
            )}
          </div>
        </AnimSection>
      </section>

      {/* ===== FOOTER ===== */}
      <footer className="footer-v2">
        <div className="footer-v2-inner">
          <div className="footer-brand">🏥 Hospital Management System</div>
          <div className="footer-links">
            <Link to="/about">About</Link>
            <Link to="/contact">Contact</Link>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </div>
          <div className="footer-copy">© 2024 HMS — Built with MERN Stack ❤️</div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
