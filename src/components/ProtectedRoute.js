import React from "react";
import { Navigate } from "react-router-dom";

/**
 * Wraps a page component and ensures only authenticated users with the correct role can access it.
 * - If not logged in → redirect to /login
 * - If wrong role → redirect to /
 * - Otherwise → render the page
 */
function ProtectedRoute({ children, requiredRole }) {
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "null");

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && user?.role !== requiredRole) {
    return <Navigate to="/" replace />;
  }

  return children;
}

export default ProtectedRoute;
