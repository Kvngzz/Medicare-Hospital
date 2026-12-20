import { Navigate } from "react-router-dom";
import { getToken } from "../utils/api";

// <ProtectedRoute role="patient"><PatientDashboard /></ProtectedRoute>
export function ProtectedRoute({ role, children }) {
  if (!getToken(role)) {
    return <Navigate to={role === "doctor" ? "/Staff/signin" : "/Book-Appointment"} replace />;
  }
  return children;
}
