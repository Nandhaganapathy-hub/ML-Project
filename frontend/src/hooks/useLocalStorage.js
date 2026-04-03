import { useState, useEffect } from "react";

const STORAGE_KEY = "au_gpa_history";

/**
 * Custom hook for managing semester GPA history in localStorage.
 * Returns [semesters, addSemester, removeSemester, clearAll]
 */
export function useLocalStorage() {
  const [semesters, setSemesters] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  // Sync to localStorage whenever semesters change
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(semesters));
  }, [semesters]);

  /**
   * Add a new semester record.
   * record = { semester: string, gpa: number, totalCredits: number, subjects: [...] }
   */
  const addSemester = (record) => {
    setSemesters((prev) => {
      // Check if semester already exists and replace it
      const existing = prev.findIndex((s) => s.semester === record.semester);
      if (existing >= 0) {
        const updated = [...prev];
        updated[existing] = { ...record, savedAt: new Date().toISOString() };
        return updated;
      }
      return [...prev, { ...record, savedAt: new Date().toISOString() }];
    });
  };

  /**
   * Remove a semester by its label.
   */
  const removeSemester = (semesterLabel) => {
    setSemesters((prev) => prev.filter((s) => s.semester !== semesterLabel));
  };

  /**
   * Clear all history.
   */
  const clearAll = () => {
    setSemesters([]);
    localStorage.removeItem(STORAGE_KEY);
  };

  return { semesters, addSemester, removeSemester, clearAll };
}
