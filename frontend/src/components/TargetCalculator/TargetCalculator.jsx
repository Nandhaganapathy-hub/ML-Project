import { useState } from "react";
import { Target, Calculator, ArrowRight } from "lucide-react";
import { calculateRequiredGPA, getGPALabel } from "../../utils/calculator.js";
import "./TargetCalculator.css";

export default function TargetCalculator({ semesters }) {
  const [targetCGPA, setTargetCGPA] = useState(8.5);
  const [nextCredits, setNextCredits] = useState(24);
  const [showResult, setShowResult] = useState(false);

  const requiredGPA = calculateRequiredGPA(semesters, targetCGPA, nextCredits);
  const isFeasible = requiredGPA >= 0 && requiredGPA <= 10;
  const label = getGPALabel(requiredGPA);

  const handleCalculate = () => {
    setShowResult(true);
  };

  return (
    <div className="target-calculator card animate-fade-in-up" style={{ animationDelay: "0.4s" }}>
      <div className="target-header">
        <h2>
          <Target size={20} />
          Target CGPA Calculator
        </h2>
        <p>Find out the GPA you need in your next semester to hit your target</p>
      </div>

      <div className="target-form">
        <div className="target-field">
          <label htmlFor="target-cgpa">Desired CGPA</label>
          <input
            type="number"
            className="input"
            id="target-cgpa"
            min="0"
            max="10"
            step="0.1"
            value={targetCGPA}
            onChange={(e) => {
              setTargetCGPA(Number(e.target.value));
              setShowResult(false);
            }}
          />
        </div>
        <div className="target-field">
          <label htmlFor="next-credits">Next Semester Credits</label>
          <input
            type="number"
            className="input"
            id="next-credits"
            min="1"
            max="40"
            value={nextCredits}
            onChange={(e) => {
              setNextCredits(Number(e.target.value));
              setShowResult(false);
            }}
          />
        </div>
        <button
          className="btn btn-primary btn-lg target-btn"
          onClick={handleCalculate}
          id="calculate-target"
        >
          <Calculator size={18} />
          Calculate
        </button>
      </div>

      {showResult && (
        <div className={`target-result animate-fade-in ${isFeasible ? "" : "target-result-impossible"}`}>
          <div className="target-result-flow">
            <div className="target-result-item">
              <span className="target-result-label">Target CGPA</span>
              <span className="target-result-value gradient-text">{targetCGPA.toFixed(1)}</span>
            </div>
            <ArrowRight size={20} className="target-arrow" />
            <div className="target-result-item">
              <span className="target-result-label">Required GPA</span>
              <span
                className="target-result-value"
                style={{ color: isFeasible ? label.color : "var(--danger)" }}
              >
                {isFeasible ? requiredGPA.toFixed(2) : "N/A"}
              </span>
            </div>
          </div>
          {isFeasible ? (
            <p className="target-result-note" style={{ color: label.color }}>
              You need a GPA of <strong>{requiredGPA.toFixed(2)}</strong> ({label.text}) in your
              next semester ({nextCredits} credits) to achieve a CGPA of {targetCGPA.toFixed(1)}.
            </p>
          ) : (
            <p className="target-result-note target-impossible-note">
              ⚠️ This target is not achievable with {nextCredits} credits in one semester.
              Consider a more realistic target or plan across multiple semesters.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
