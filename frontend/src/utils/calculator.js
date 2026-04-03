/**
 * Grade-point mapping following Anna University grading system.
 * GPA = Σ(Credit × GradePoint) / Σ(Credits)
 */

export const GRADE_POINTS = {
  O: 10,
  "A+": 9,
  A: 8,
  "B+": 7,
  B: 6,
  C: 5,
  U: 0,
};

export const GRADE_OPTIONS = Object.keys(GRADE_POINTS);

export const CREDIT_OPTIONS = [1, 2, 3, 4, 5];

/**
 * Get a color for a grade (for UI highlighting).
 */
export function getGradeColor(grade) {
  const map = {
    O: "var(--grade-o)",
    "A+": "var(--grade-a-plus)",
    A: "var(--grade-a)",
    "B+": "var(--grade-b-plus)",
    B: "var(--grade-b)",
    C: "var(--grade-c)",
    U: "var(--grade-u)",
  };
  return map[grade] || "var(--text-muted)";
}

/**
 * Calculate GPA from an array of subjects.
 * Each subject = { name, credit, grade }
 */
export function calculateGPA(subjects) {
  if (!subjects || subjects.length === 0) return 0;

  let totalPoints = 0;
  let totalCredits = 0;

  for (const subj of subjects) {
    const gp = GRADE_POINTS[subj.grade] ?? 0;
    const credit = Number(subj.credit) || 0;
    totalPoints += credit * gp;
    totalCredits += credit;
  }

  if (totalCredits === 0) return 0;
  return Math.round((totalPoints / totalCredits) * 100) / 100;
}

/**
 * Calculate CGPA from an array of semester records.
 * Each record = { semester, gpa, totalCredits }
 *
 * CGPA = Σ(semesterGPA × semesterCredits) / Σ(totalCredits)
 * If all credits are equal, falls back to simple average.
 */
export function calculateCGPA(semesters) {
  if (!semesters || semesters.length === 0) return 0;

  const allEqual = semesters.every(
    (s) => s.totalCredits === semesters[0].totalCredits
  );

  if (allEqual) {
    const sum = semesters.reduce((acc, s) => acc + s.gpa, 0);
    return Math.round((sum / semesters.length) * 100) / 100;
  }

  let weightedSum = 0;
  let totalCredits = 0;

  for (const s of semesters) {
    weightedSum += s.gpa * s.totalCredits;
    totalCredits += s.totalCredits;
  }

  if (totalCredits === 0) return 0;
  return Math.round((weightedSum / totalCredits) * 100) / 100;
}

/**
 * Calculate required GPA for a target CGPA.
 * Given existing semesters and a target CGPA, compute what GPA
 * is needed in the next semester (assuming some credit load).
 */
export function calculateRequiredGPA(
  semesters,
  targetCGPA,
  nextSemCredits = 24
) {
  if (!semesters || semesters.length === 0) {
    return targetCGPA; // First semester — just need the target
  }

  let currentWeighted = 0;
  let currentCredits = 0;

  for (const s of semesters) {
    currentWeighted += s.gpa * s.totalCredits;
    currentCredits += s.totalCredits;
  }

  const totalCreditsAfter = currentCredits + nextSemCredits;
  const requiredGPA =
    (targetCGPA * totalCreditsAfter - currentWeighted) / nextSemCredits;

  return Math.round(requiredGPA * 100) / 100;
}

/**
 * Find the subject with the lowest grade point.
 */
export function findLowestGrade(subjects) {
  if (!subjects || subjects.length === 0) return null;

  let lowest = subjects[0];
  let lowestGP = GRADE_POINTS[lowest.grade] ?? 11;

  for (const subj of subjects) {
    const gp = GRADE_POINTS[subj.grade] ?? 11;
    if (gp < lowestGP) {
      lowest = subj;
      lowestGP = gp;
    }
  }

  return lowest;
}

/**
 * Get a performance label for a GPA.
 */
export function getGPALabel(gpa) {
  if (gpa >= 9.0) return { text: "Outstanding", color: "var(--grade-o)" };
  if (gpa >= 8.0) return { text: "Excellent", color: "var(--grade-a)" };
  if (gpa >= 7.0) return { text: "Very Good", color: "var(--grade-b-plus)" };
  if (gpa >= 6.0) return { text: "Good", color: "var(--grade-b)" };
  if (gpa >= 5.0) return { text: "Average", color: "var(--grade-c)" };
  return { text: "Needs Improvement", color: "var(--grade-u)" };
}
