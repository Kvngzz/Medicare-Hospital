export const API_URL =
  import.meta.env.VITE_API_URL ?? (import.meta.env.DEV ? "http://localhost:5000" : "");

const TOKEN_KEYS = {
  patient: "medicare_patient_token",
  doctor: "medicare_doctor_token",
};

export const getToken = (role) => localStorage.getItem(TOKEN_KEYS[role]);
export const setToken = (role, token) => localStorage.setItem(TOKEN_KEYS[role], token);
export const clearToken = (role) => localStorage.removeItem(TOKEN_KEYS[role]);

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

/**
 * request("/path", { role: "patient" | "doctor", method, body, form })
 * - body is sent as JSON, form as multipart (FormData)
 * - throws ApiError (status 401 means the session is no longer valid)
 */
export async function request(path, { role, method = "GET", body, form } = {}) {
  const headers = {};
  const token = role ? getToken(role) : null;
  if (token) headers.Authorization = `Bearer ${token}`;

  let payload;
  if (form) {
    payload = form;
  } else if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, { method, headers, body: payload });
  } catch {
    throw new ApiError("Unable to connect to the server.", 0);
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new ApiError(data.message || "Something went wrong. Please try again.", response.status);
  }
  return data;
}

/** Opens an uploaded test result in a new tab (the file needs the sign-in token). */
export async function openRecordFile(recordId, role) {
  const popup = window.open("", "_blank");
  try {
    const response = await fetch(`${API_URL}/records/${recordId}/file`, {
      headers: { Authorization: `Bearer ${getToken(role)}` },
    });
    if (!response.ok) throw new ApiError("Unable to open this file.", response.status);

    const url = URL.createObjectURL(await response.blob());
    if (popup) {
      popup.location.href = url;
    } else {
      const link = document.createElement("a");
      link.href = url;
      link.download = "";
      link.click();
    }
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  } catch (error) {
    if (popup) popup.close();
    throw error instanceof ApiError ? error : new ApiError("Unable to open this file.", 0);
  }
}

// ---------------------------------------------------------------- dates

const toISO = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export const todayISO = () => toISO(new Date());

export const addDaysISO = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return toISO(d);
};

/** "2026-12-20" or a full ISO timestamp -> "20 Dec 2026" */
export function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value.length === 10 ? `${value}T00:00:00` : value);
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

/** "2026-12-20" -> "Sunday, 20 December 2026" */
export function formatDateLong(value) {
  return new Date(`${value}T00:00:00`).toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

/** "14:30" -> "2:30 PM" */
export function formatTime(hhmm) {
  const [hours, minutes] = hhmm.split(":").map(Number);
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  return date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

export const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
