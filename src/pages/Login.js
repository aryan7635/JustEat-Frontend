import React, { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../services/api";

/**
 * Login page.
 * Sends credentials to /api/auth/login, stores the token and user info in localStorage.
 */
function Login() {
  const navigate = useNavigate();
  const params = useParams();
  const requestedRole = params.role ? params.role.toUpperCase() : null; // 'CUSTOMER' or 'OWNER'
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);

  // Forgot-password flow: step 1 = enter email, 2 = enter OTP, 3 = set new password
  const [resetStep, setResetStep] = useState(0); // 0 = hidden
  const [resetEmail, setResetEmail] = useState("");
  const [resetOtp, setResetOtp] = useState("");
  const [resetPassword, setResetPassword] = useState({
    newPassword: "",
    confirm: "",
  });
  const [resetLoading, setResetLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post("/auth/login", form);
      // Enforce role when logging in via role-specific entry
      if (requestedRole && data.role !== requestedRole) {
        toast.error(`This login form is for ${requestedRole} accounts only.`);
        setLoading(false);
        return;
      }

      // Store token and user info so other pages can access them
      localStorage.setItem("token", data.token);
      localStorage.setItem(
        "user",
        JSON.stringify({
          id: data.userId,
          name: data.name,
          email: data.email,
          role: data.role,
        }),
      );
      toast.success(`Welcome back, ${data.name}!`);
      // Redirect based on role
      navigate(data.role === "OWNER" ? "/owner/dashboard" : "/restaurants");
    } catch (err) {
      toast.error(
        err.response?.data?.error || "Login failed. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const validatePasswordComplexity = (pw) => {
    // min 8, 1 upper, 1 lower, 1 digit, 1 special
    const re =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]).{8,}$/;
    return re.test(pw);
  };

  // â”€â”€ Step 1: send OTP â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const handleSendOtp = async (e) => {
    e.preventDefault();
    setResetLoading(true);
    try {
      await api.post("/auth/request-reset", { email: resetEmail });
      toast.success("OTP sent! Check your email inbox.");
      setResetStep(2);
    } catch (err) {
      toast.error(
        err.response?.data?.error || "Failed to send OTP. Try again.",
      );
    } finally {
      setResetLoading(false);
    }
  };

  // â”€â”€ Step 2: verify OTP â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setResetLoading(true);
    try {
      await api.post("/auth/verify-otp", { email: resetEmail, otp: resetOtp });
      toast.success("OTP verified! Now set your new password.");
      setResetStep(3);
    } catch (err) {
      toast.error(err.response?.data?.error || "Invalid or expired OTP.");
    } finally {
      setResetLoading(false);
    }
  };

  // â”€â”€ Step 3: reset password â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (resetPassword.newPassword !== resetPassword.confirm) {
      toast.error("Passwords do not match.");
      return;
    }
    if (!validatePasswordComplexity(resetPassword.newPassword)) {
      toast.error(
        "Password must be at least 8 characters and include upper, lower, number and special char.",
      );
      return;
    }
    setResetLoading(true);
    try {
      await api.post("/auth/reset", {
        email: resetEmail,
        otp: resetOtp,
        newPassword: resetPassword.newPassword,
      });
      toast.success("Password updated! You can now log in.");
      setResetStep(0);
      setResetEmail("");
      setResetOtp("");
      setResetPassword({ newPassword: "", confirm: "" });
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to reset password.");
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <div className="row justify-content-center mt-5">
      <div className="col-md-5">
        <div className="card shadow-sm">
          <div className="card-body p-4">
            <h3
              className="card-title text-center mb-4"
              style={{ color: "#e8572a" }}
            >
              Sign In to JustEat
            </h3>

            {/* No immediate quick buttons here; the default /login selector below shows only two large buttons */}

            {/* If no role requested, show selector buttons only */}
            {!requestedRole ? (
              <div className="d-flex gap-2 justify-content-center mb-3">
                <button
                  type="button"
                  className="btn btn-lg btn-primary"
                  onClick={() => navigate("/login/customer")}
                >
                  Log in as Customer
                </button>
                <button
                  type="button"
                  className="btn btn-lg btn-secondary"
                  onClick={() => navigate("/login/owner")}
                >
                  Log in as Owner
                </button>
              </div>
            ) : (
              <>
                <form onSubmit={handleSubmit}>
                  <div className="mb-3">
                    <label className="form-label">Email</label>
                    <input
                      type="email"
                      name="email"
                      className="form-control"
                      value={form.email}
                      onChange={handleChange}
                      placeholder="you@example.com"
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Password</label>
                    <input
                      type="password"
                      name="password"
                      className="form-control"
                      value={form.password}
                      onChange={handleChange}
                      placeholder="Enter your password"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    className="btn btn-warning w-100 fw-bold"
                    disabled={loading}
                  >
                    {loading ? "Signing in..." : "Login"}
                  </button>
                </form>

                {/* Forgot password toggle */}
                <div className="text-center mt-3">
                  <button
                    className="btn btn-link p-0"
                    onClick={() => setResetStep(resetStep === 0 ? 1 : 0)}
                  >
                    {resetStep === 0 ? "Forgot password?" : "Cancel"}
                  </button>
                </div>

                {/* â”€â”€ Step 1: Enter email â”€â”€ */}
                {resetStep === 1 && (
                  <form
                    className="mt-3 border rounded p-3"
                    onSubmit={handleSendOtp}
                  >
                    <p className="fw-bold mb-2">Reset Password Step 1 of 3</p>
                    <p className="text-muted small mb-2">
                      Enter your registered email. We'll send a 6-digit OTP.
                    </p>
                    <div className="mb-2">
                      <label className="form-label">Email</label>
                      <input
                        type="email"
                        className="form-control"
                        value={resetEmail}
                        onChange={(e) => setResetEmail(e.target.value)}
                        placeholder="you@example.com"
                        required
                      />
                    </div>
                    <button
                      className="btn btn-primary w-100"
                      disabled={resetLoading}
                    >
                      {resetLoading ? "Sending..." : "Send OTP"}
                    </button>
                  </form>
                )}

                {/* â”€â”€ Step 2: Enter OTP â”€â”€ */}
                {resetStep === 2 && (
                  <form
                    className="mt-3 border rounded p-3"
                    onSubmit={handleVerifyOtp}
                  >
                    <p className="fw-bold mb-2">Reset Password Step 2 of 3</p>
                    <p className="text-muted small mb-2">
                      Enter the 6-digit OTP sent to{" "}
                      <strong>{resetEmail}</strong>.
                    </p>
                    <div className="mb-2">
                      <label className="form-label">OTP</label>
                      <input
                        type="text"
                        className="form-control"
                        value={resetOtp}
                        onChange={(e) =>
                          setResetOtp(
                            e.target.value.replace(/\D/g, "").slice(0, 6),
                          )
                        }
                        placeholder="6-digit code"
                        maxLength={6}
                        required
                      />
                    </div>
                    <button
                      className="btn btn-primary w-100 mb-2"
                      disabled={resetLoading || resetOtp.length !== 6}
                    >
                      {resetLoading ? "Verifying..." : "Verify OTP"}
                    </button>
                    <button
                      type="button"
                      className="btn btn-link p-0 small"
                      onClick={() => setResetStep(1)}
                    >
                      Didn't get the email? Resend OTP
                    </button>
                  </form>
                )}

                {/* â”€â”€ Step 3: Set new password â”€â”€ */}
                {resetStep === 3 && (
                  <form
                    className="mt-3 border rounded p-3"
                    onSubmit={handleResetPassword}
                  >
                    <p className="fw-bold mb-2">Reset Password Step 3 of 3</p>
                    <p className="text-muted small mb-2">
                      OTP verified! Choose a strong new password.
                    </p>
                    <div className="mb-2">
                      <label className="form-label">New Password</label>
                      <input
                        type="password"
                        className="form-control"
                        value={resetPassword.newPassword}
                        onChange={(e) =>
                          setResetPassword({
                            ...resetPassword,
                            newPassword: e.target.value,
                          })
                        }
                        placeholder="Min 8 chars, upper, lower, number, special"
                        required
                      />
                    </div>
                    <div className="mb-2">
                      <label className="form-label">Confirm Password</label>
                      <input
                        type="password"
                        className="form-control"
                        value={resetPassword.confirm}
                        onChange={(e) =>
                          setResetPassword({
                            ...resetPassword,
                            confirm: e.target.value,
                          })
                        }
                        placeholder="Repeat new password"
                        required
                      />
                    </div>
                    <button
                      className="btn btn-success w-100"
                      disabled={resetLoading}
                    >
                      {resetLoading ? "Updating..." : "Update Password"}
                    </button>
                  </form>
                )}
              </>
            )}

            <p className="text-center mt-3">
              Don't have an account? <Link to="/register">Register here</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
