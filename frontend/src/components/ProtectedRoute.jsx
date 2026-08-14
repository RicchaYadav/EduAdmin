import { Navigate } from "react-router-dom";

// Wraps any page that should require login. This is a CLIENT-SIDE check only -
// it controls what the React app shows, but the real security boundary is the
// backend's AuthInterceptor, which rejects API calls without a valid token
// regardless of what the frontend does. This component just makes for a good
// user experience (redirecting to login instead of showing a broken page
// full of failed API calls).
export default function ProtectedRoute({ children }) {
  const token = localStorage.getItem("authToken");

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
