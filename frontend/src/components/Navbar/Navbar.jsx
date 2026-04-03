import { useState, useEffect } from "react";
import { Sun, Moon, GraduationCap } from "lucide-react";
import "./Navbar.css";

export default function Navbar() {
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("au_theme") || "dark";
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("au_theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner container">
        <div className="navbar-brand">
          <div className="navbar-logo">
            <GraduationCap size={28} />
          </div>
          <div className="navbar-title">
            <h1>AU Smart GPA</h1>
            <span className="navbar-subtitle">Anna University Calculator</span>
          </div>
        </div>

        <div className="navbar-actions">
          <button
            id="theme-toggle"
            className="theme-toggle"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
          >
            <div className="theme-toggle-track">
              <Sun size={14} className="theme-icon sun-icon" />
              <Moon size={14} className="theme-icon moon-icon" />
              <div
                className={`theme-toggle-thumb ${theme === "dark" ? "dark" : ""}`}
              />
            </div>
          </button>
        </div>
      </div>
    </nav>
  );
}
