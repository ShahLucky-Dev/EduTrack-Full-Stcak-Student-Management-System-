import axios from "axios";

// Uses relative /api by default so single-project Vercel & Vite dev proxy work automatically.
const rawBase = import.meta.env.VITE_API_URL || "/api";
export const API_BASE_URL = rawBase.replace(/\/+$/, "");

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

export async function checkApiHealth() {
  const response = await apiClient.get("/health");
  return response.data;
}

export async function fetchStudents(params = {}) {
  const response = await apiClient.get("/students", { params });
  return response.data;
}

export async function fetchStudentStats() {
  const response = await apiClient.get("/students/stats");
  return response.data;
}

export async function createStudent(payload) {
  const response = await apiClient.post("/students", payload);
  return response.data;
}

export async function updateStudent(id, payload) {
  const response = await apiClient.put(`/students/${id}`, payload);
  return response.data;
}

export async function deleteStudent(id) {
  const response = await apiClient.delete(`/students/${id}`);
  return response.data;
}

export function getExportCsvUrl(params = {}) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value && value !== "All") {
      query.set(key, String(value));
    }
  });
  const qs = query.toString();
  return `${API_BASE_URL}/students/export${qs ? `?${qs}` : ""}`;
}

export default apiClient;
