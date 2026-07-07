import React from "react";
import { Link, useNavigate } from "react-router-dom";

/**
 * Top navigation bar.
 * Shows different links depending on whether the user is logged in
 * and what their role is (CUSTOMER vs OWNER).
 */
function Navbar() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const handleLogout = () => {
    // Clear auth and force a full reload to ensure UI resets
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
    // Force reload so any in-memory state is cleared and old interface stops working
    setTimeout(() => {
      window.location.reload();
    }, 100);
  };

  return (
    <nav
      className="navbar navbar-expand-lg navbar-dark"
      style={{ backgroundColor: "#e8572a" }}
    >
      <div className="container">
        {/* Brand */}
        <Link className="navbar-brand fw-bold" to="/">
          🍔 JustEat
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
        >
          <span className="navbar-toggler-icon" />
        </button>

        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav me-auto">
            <li className="nav-item">
              <Link className="nav-link" to="/restaurants">
                Restaurants
              </Link>
            </li>

            {/* Customer links */}
            {user?.role === "CUSTOMER" && (
              <>
                <li className="nav-item">
                  <Link className="nav-link" to="/cart">
                    🛒 Cart
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link" to="/orders">
                    My Orders
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link" to="/profile">
                    Profile
                  </Link>
                </li>
              </>
            )}

            {/* Owner links */}
            {user?.role === "OWNER" && (
              <>
                <li className="nav-item">
                  <Link className="nav-link" to="/owner/dashboard">
                    Dashboard
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link" to="/owner/restaurants">
                    My Restaurants
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link" to="/owner/orders">
                    Orders
                  </Link>
                </li>
              </>
            )}
          </ul>

          {/* Auth buttons */}
          <ul className="navbar-nav">
            {user ? (
              <>
                <li className="nav-item">
                  <span className="nav-link text-white">
                    👤 {user.name} ({user.role})
                  </span>
                </li>
                <li className="nav-item">
                  <button
                    className="btn btn-outline-light btn-sm ms-2 mt-1"
                    onClick={handleLogout}
                  >
                    Logout
                  </button>
                </li>
              </>
            ) : (
              <>
                <li className="nav-item">
                  <Link className="nav-link" to="/login">
                    Login
                  </Link>
                </li>
                <li className="nav-item">
                  <Link
                    className="btn btn-light btn-sm ms-2 mt-1"
                    to="/register"
                  >
                    Register
                  </Link>
                </li>
              </>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
