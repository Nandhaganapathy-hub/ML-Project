import { useState, useEffect } from "react";
import { Table, Plus, Trash2, AlertTriangle } from "lucide-react";
import {
  GRADE_OPTIONS,
  CREDIT_OPTIONS,
  getGradeColor,
  calculateGPA,
  findLowestGrade,
} from "../../utils/calculator.js";
import "./ResultTable.css";

export default function ResultTable({ subjects, onSubjectsChange, onGPAChange }) {
  const [localSubjects, setLocalSubjects] = useState(subjects || []);
  const lowestGrade = findLowestGrade(localSubjects);

  useEffect(() => {
    if (subjects && subjects.length > 0) {
      setLocalSubjects(subjects);
    }
  }, [subjects]);

  useEffect(() => {
    const gpa = calculateGPA(localSubjects);
    onGPAChange(gpa);
    onSubjectsChange(localSubjects);
  }, [localSubjects]);

  const updateSubject = (index, field, value) => {
    setLocalSubjects((prev) => {
      const updated = [...prev];
      updated[index] = {
        ...updated[index],
        [field]: field === "credit" ? Number(value) : value,
      };
      return updated;
    });
  };

  const addSubject = () => {
    setLocalSubjects((prev) => [
      ...prev,
      { name: `Subject ${prev.length + 1}`, credit: 3, grade: "A" },
    ]);
  };

  const removeSubject = (index) => {
    setLocalSubjects((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="result-table-section card animate-fade-in-up" style={{ animationDelay: "0.1s" }}>
      <div className="result-table-header">
        <h2>
          <Table size={20} />
          {localSubjects.length === 0 ? "Add Subjects Manually" : "Extracted Subjects"}
        </h2>
        <p>
          {localSubjects.length === 0 
            ? "No subjects were extracted. Please add them manually using the button below." 
            : "Review and edit the OCR results below. Click any field to modify."}
        </p>
      </div>

      <div className="table-wrapper">
        <table className="result-table" id="result-table">
          <thead>
            <tr>
              <th className="th-num">#</th>
              <th className="th-name">Subject</th>
              <th className="th-credit">Credits</th>
              <th className="th-grade">Grade</th>
              <th className="th-points">Points</th>
              <th className="th-action"></th>
            </tr>
          </thead>
          <tbody className="stagger">
            {localSubjects.map((subj, idx) => {
              const isLowest =
                lowestGrade &&
                subj.name === lowestGrade.name &&
                subj.grade === lowestGrade.grade;
              return (
                <tr key={idx} className={isLowest ? "row-lowest" : ""}>
                  <td className="td-num">{idx + 1}</td>
                  <td className="td-name">
                    <input
                      type="text"
                      className="inline-input"
                      value={subj.name}
                      onChange={(e) => updateSubject(idx, "name", e.target.value)}
                      id={`subject-name-${idx}`}
                    />
                    {isLowest && (
                      <span className="lowest-badge">
                        <AlertTriangle size={12} /> Lowest
                      </span>
                    )}
                  </td>
                  <td className="td-credit">
                    <select
                      className="inline-select"
                      value={subj.credit}
                      onChange={(e) => updateSubject(idx, "credit", e.target.value)}
                      id={`subject-credit-${idx}`}
                    >
                      {CREDIT_OPTIONS.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </td>
                  <td className="td-grade">
                    <select
                      className="inline-select grade-select"
                      value={subj.grade}
                      onChange={(e) => updateSubject(idx, "grade", e.target.value)}
                      style={{ color: getGradeColor(subj.grade) }}
                      id={`subject-grade-${idx}`}
                    >
                      {GRADE_OPTIONS.map((g) => (
                        <option key={g} value={g}>{g}</option>
                      ))}
                    </select>
                  </td>
                  <td className="td-points" style={{ color: getGradeColor(subj.grade) }}>
                    {subj.credit * (
                      { O: 10, "A+": 9, A: 8, "B+": 7, B: 6, C: 5, U: 0 }[subj.grade] || 0
                    )}
                  </td>
                  <td className="td-action">
                    <button
                      className="btn-icon btn-icon-danger"
                      onClick={() => removeSubject(idx)}
                      aria-label={`Remove ${subj.name}`}
                      id={`remove-subject-${idx}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <button className="btn btn-secondary btn-sm add-subject-btn" onClick={addSubject} id="add-subject">
        <Plus size={16} /> Add Subject
      </button>
    </div>
  );
}
