import React, { useState, useRef, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const LANGUAGES = [
  { code: "en",    label: "English",    flag: "🇬🇧" },
  { code: "hi",    label: "हिन्दी",      flag: "🇮🇳" },
  { code: "mr",    label: "मराठी",       flag: "🇮🇳" },
  { code: "gu",    label: "ગુજરાતી",     flag: "🇮🇳" },
  { code: "ta",    label: "தமிழ்",       flag: "🇮🇳" },
  { code: "te",    label: "తెలుగు",      flag: "🇮🇳" },
  { code: "kn",    label: "ಕನ್ನಡ",       flag: "🇮🇳" },
  { code: "bn",    label: "বাংলা",       flag: "🇧🇩" },
  { code: "ur",    label: "اردو",        flag: "🇵🇰" },
  { code: "ar",    label: "العربية",     flag: "🇸🇦" },
  { code: "fr",    label: "Français",   flag: "🇫🇷" },
  { code: "de",    label: "Deutsch",    flag: "🇩🇪" },
  { code: "es",    label: "Español",    flag: "🇪🇸" },
  { code: "pt",    label: "Português",  flag: "🇧🇷" },
  { code: "ru",    label: "Русский",    flag: "🇷🇺" },
  { code: "zh-CN", label: "中文(简体)",   flag: "🇨🇳" },
  { code: "ja",    label: "日本語",      flag: "🇯🇵" },
  { code: "ko",    label: "한국어",      flag: "🇰🇷" },
  { code: "it",    label: "Italiano",   flag: "🇮🇹" },
  { code: "tr",    label: "Türkçe",     flag: "🇹🇷" },
  { code: "nl",    label: "Nederlands", flag: "🇳🇱" },
  { code: "vi",    label: "Tiếng Việt", flag: "🇻🇳" },
  { code: "th",    label: "ภาษาไทย",    flag: "🇹🇭" },
  { code: "id",    label: "Indonesia",  flag: "🇮🇩" },
  { code: "fa",    label: "فارسی",      flag: "🇮🇷" },
  { code: "sw",    label: "Kiswahili",  flag: "🇰🇪" },
];

/* Trigger Google Translate programmatically */
const translatePage = (langCode) => {
  // Find the hidden Google Translate select and change its value
  const select = document.querySelector(".goog-te-combo");
  if (select) {
    select.value = langCode;
    select.dispatchEvent(new Event("change"));
    return;
  }
  // Fallback: use cookie method
  const expires = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toUTCString();
  document.cookie = `googtrans=/en/${langCode}; expires=${expires}; path=/`;
  window.location.reload();
};

const LanguagePicker = () => {
  const [open, setOpen]       = useState(false);
  const [current, setCurrent] = useState(LANGUAGES[0]);
  const [search, setSearch]   = useState("");
  const ref                   = useRef();

  /* Close on outside click */
  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  /* Restore saved language on mount */
  useEffect(() => {
    const saved = localStorage.getItem("hms_lang");
    if (saved) {
      const found = LANGUAGES.find(l => l.code === saved);
      if (found) setCurrent(found);
    }
  }, []);

  const select = (lang) => {
    setCurrent(lang);
    setOpen(false);
    setSearch("");
    localStorage.setItem("hms_lang", lang.code);
    // Show the hidden Google Translate combo first
    const el = document.getElementById("google_translate_element");
    if (el) el.style.display = "block";
    setTimeout(() => {
      translatePage(lang.code);
      if (el) el.style.display = "none";
    }, 100);
  };

  const filtered = LANGUAGES.filter(l =>
    l.label.toLowerCase().includes(search.toLowerCase()) ||
    l.code.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="lang-picker" ref={ref}>
      <button className="lang-trigger" onClick={() => setOpen(o => !o)} title="Change language">
        <span className="lang-flag">{current.flag}</span>
        <span className="lang-label">{current.label}</span>
        <span className="lang-chevron">{open ? "▲" : "▼"}</span>
      </button>

      {open && (
        <div className="lang-dropdown">
          <div className="lang-search-wrap">
            <input
              className="lang-search"
              placeholder="🔍 Search language..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              autoFocus
            />
          </div>
          <div className="lang-list">
            {filtered.map(lang => (
              <button
                key={lang.code}
                className={`lang-option ${current.code === lang.code ? "lang-active" : ""}`}
                onClick={() => select(lang)}
              >
                <span className="lang-opt-flag">{lang.flag}</span>
                <span className="lang-opt-label">{lang.label}</span>
                {current.code === lang.code && <span className="lang-opt-check">✓</span>}
              </button>
            ))}
            {filtered.length === 0 && <div className="lang-no-result">No language found</div>}
          </div>
        </div>
      )}
    </div>
  );
};

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate         = useNavigate();
  const location         = useLocation();

  const handleLogout = () => { logout(); navigate("/login"); };

  const dashboardLink =
    user?.role === "admin"  ? "/admin/dashboard"
    : user?.role === "doctor" ? "/doctor/dashboard"
    : "/patient/dashboard";

  const isActive = (path) => location.pathname === path ? "nav-active" : "";

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">🏥 HMS</Link>

      <div className="navbar-links">
        {!user && (
          <>
            <Link to="/"        className={isActive("/")}>Home</Link>
            <Link to="/about"   className={isActive("/about")}>About</Link>
            <Link to="/contact" className={isActive("/contact")}>Contact</Link>
          </>
        )}
        {user ? (
          <>
            <Link to={dashboardLink} className={isActive(dashboardLink)}>Dashboard</Link>
            <span className="navbar-user">👤 {user.name} <span className="role-tag">{user.role}</span></span>
          </>
        ) : (
          <>
            <Link to="/login"    className={isActive("/login")}>Login</Link>
            <Link to="/register" className="btn btn-primary">Register</Link>
          </>
        )}

        {/* 🌐 Language Picker */}
        <LanguagePicker />

        {user && (
          <button onClick={handleLogout} className="btn btn-outline"
            style={{ color: "white", borderColor: "rgba(255,255,255,0.4)" }}>
            Logout
          </button>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
