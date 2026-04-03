import axios from "axios";

// In development, Vite proxy handles /predict → localhost:5000
// In production, set VITE_API_URL env variable
const API_BASE = import.meta.env.VITE_API_URL || "";

const api = axios.create({
  baseURL: API_BASE,
  timeout: 30000, // 30s for OCR processing
});

/**
 * Upload a result image and get OCR-extracted subjects + GPA.
 * @param {File} imageFile
 * @returns {Promise<{ subjects: Array, gpa: number, total_credits: number }>}
 */
export async function uploadImage(imageFile) {
  const formData = new FormData();
  formData.append("image", imageFile);

  const response = await api.post("/predict", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

  return response.data;
}

/**
 * Recalculate GPA from manually edited subjects.
 * @param {Array} subjects
 * @returns {Promise<{ gpa: number, total_credits: number }>}
 */
export async function recalculateGPA(subjects) {
  const response = await api.post("/calculate", { subjects });
  return response.data;
}

/**
 * Health check.
 */
export async function healthCheck() {
  const response = await api.get("/health");
  return response.data;
}
