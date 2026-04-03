import { useState } from "react";
import Navbar from "./components/Navbar/Navbar.jsx";
import UploadSection from "./components/UploadSection/UploadSection.jsx";
import ResultTable from "./components/ResultTable/ResultTable.jsx";
import GPASummary from "./components/GPASummary/GPASummary.jsx";
import CGPADashboard from "./components/CGPADashboard/CGPADashboard.jsx";
import TargetCalculator from "./components/TargetCalculator/TargetCalculator.jsx";
import { useLocalStorage } from "./hooks/useLocalStorage.js";
import { calculateGPA } from "./utils/calculator.js";
import "./App.css";

export default function App() {
  const [subjects, setSubjects] = useState([]);
  const [gpa, setGPA] = useState(0);
  const [totalCredits, setTotalCredits] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const { semesters, addSemester, removeSemester, clearAll } = useLocalStorage();

  // Called when OCR result comes back from backend
  const handleOCRResult = (result) => {
    setSubjects(result.subjects || []);
    setGPA(result.gpa || 0);
    setTotalCredits(result.total_credits || 0);
  };

  // Called when user edits subjects in the table
  const handleSubjectsChange = (updatedSubjects) => {
    setSubjects(updatedSubjects);
    const newCredits = updatedSubjects.reduce((sum, s) => sum + (Number(s.credit) || 0), 0);
    setTotalCredits(newCredits);
  };

  // Called when GPA changes due to edits
  const handleGPAChange = (newGPA) => {
    setGPA(newGPA);
  };

  // Called when user saves a semester
  const handleSave = (record) => {
    addSemester(record);
  };

  return (
    <div className="app">
      <Navbar />

      <main className="main-content">
        <div className="container">
          {/* Hero Section */}
          <section className="hero animate-fade-in-up">
            <h1 className="hero-title">
              Calculate Your <span className="gradient-text">GPA & CGPA</span> Instantly
            </h1>
            <p className="hero-subtitle">
              Upload your Anna University result sheet and let AI-powered OCR extract your grades automatically.
              Edit, save, and track your academic journey — all in one place.
            </p>
          </section>

          {/* --- SECTION 1: CURRENT SEMESTER GPA --- */}
          <div className="dashboard-section animate-fade-in">
            <h2 className="section-title">Step 1: Calculate Current GPA</h2>
            <p className="section-desc">Upload your result sheet or enter grades manually to calculate your GPA for a single semester.</p>
          </div>

          <UploadSection
            onResult={handleOCRResult}
            isLoading={isLoading}
            setIsLoading={setIsLoading}
          />

          <ResultTable
            subjects={subjects}
            onSubjectsChange={handleSubjectsChange}
            onGPAChange={handleGPAChange}
          />

          <GPASummary
            gpa={gpa}
            totalCredits={totalCredits}
            subjects={subjects}
            onSave={handleSave}
          />

          {/* --- SECTION 2: TRACK CGPA --- */}
          <div className="dashboard-section animate-fade-in" style={{ marginTop: "72px" }}>
            <h2 className="section-title">Step 2: Track Cumulative CGPA</h2>
            <p className="section-desc">Save your semester results to automatically generate your overall CGPA and track progression.</p>
          </div>

          <CGPADashboard
            semesters={semesters}
            onRemove={removeSemester}
            onClear={clearAll}
          />

          <TargetCalculator semesters={semesters} />
        </div>
      </main>

      <footer className="footer">
        <div className="container">
          <p className="footer-text">
            Built for <strong>Anna University</strong> students •
            GPA & CGPA calculated using official AU formula
          </p>
          <p className="footer-disclaimer">
            This tool is for reference only. Always verify with official records.
          </p>
        </div>
      </footer>
    </div>
  );
}
