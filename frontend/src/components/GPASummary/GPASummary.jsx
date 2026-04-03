import { useState } from "react";
import { Trophy, Save, BookOpen } from "lucide-react";
import { getGPALabel } from "../../utils/calculator.js";
import "./GPASummary.css";

const SEMESTER_OPTIONS = [
  "Semester 1", "Semester 2", "Semester 3", "Semester 4",
  "Semester 5", "Semester 6", "Semester 7", "Semester 8",
];

export default function GPASummary({ gpa, totalCredits, subjects, onSave }) {
  const [semester, setSemester] = useState("Semester 1");
  const [saved, setSaved] = useState(false);
  const label = getGPALabel(gpa);

  const handleSave = () => {
    onSave({
      semester,
      gpa,
      totalCredits,
      subjects,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="gpa-summary card animate-fade-in-up" style={{ animationDelay: "0.2s" }}>
      <div className="gpa-summary-header">
        <h2>
          <Trophy size={20} />
          GPA Result
        </h2>
      </div>

      <div className="gpa-display">
        <div className="gpa-circle" style={{ "--gpa-color": label.color }}>
          <span className="gpa-value">{gpa.toFixed(2)}</span>
          <span className="gpa-max">/ 10</span>
        </div>
        <div className="gpa-details">
          <span className="gpa-label" style={{ color: label.color }}>{label.text}</span>
          <div className="gpa-stats">
            <div className="gpa-stat">
              <BookOpen size={14} />
              <span>{subjects?.length || 0} Subjects</span>
            </div>
            <div className="gpa-stat">
              <span>{totalCredits || 0} Total Credits</span>
            </div>
          </div>
        </div>
      </div>

      <div className="gpa-save-section">
        <select
          className="select"
          value={semester}
          onChange={(e) => setSemester(e.target.value)}
          id="semester-select"
        >
          {SEMESTER_OPTIONS.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <button
          className={`btn ${saved ? "btn-saved" : "btn-primary"}`}
          onClick={handleSave}
          disabled={saved}
          id="save-gpa"
        >
          <Save size={16} />
          {saved ? "Saved!" : "Save to History"}
        </button>
      </div>
    </div>
  );
}
