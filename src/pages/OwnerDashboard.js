import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../services/api";

/**
 * Owner dashboard.
 * Shows a summary of the owner's restaurants and quick navigation links.
 */
function OwnerDashboard() {
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/restaurants/my")
      .then(({ data }) => setRestaurants(data))
      .catch(() => toast.error("Failed to load your restaurants."))
      .finally(() => setLoading(false));
  }, []);

  if (loading)
    return (
      <div className="text-center mt-5">
        <div className="spinner-border text-warning" />
      </div>
    );

  return (
    <div>
      <h2 className="mb-1">🏪 Owner Dashboard</h2>
      <p className="text-muted mb-4">Welcome back, {user.name}!</p>

      {/* Quick Actions */}
      <div className="row g-3 mb-5">
        <div className="col-md-4">
          <Link
            to="/owner/restaurants"
            className="card text-decoration-none shadow-sm h-100"
          >
            <div className="card-body text-center p-4">
              <div className="fs-1">🏪</div>
              <h5 className="mt-2">Manage Restaurants</h5>
              <p className="text-muted small">
                Create, edit or delete your restaurants
              </p>
            </div>
          </Link>
        </div>
        <div className="col-md-4">
          <Link
            to="/owner/orders"
            className="card text-decoration-none shadow-sm h-100"
          >
            <div className="card-body text-center p-4">
              <div className="fs-1">📋</div>
              <h5 className="mt-2">Manage Orders</h5>
              <p className="text-muted small">
                View and update incoming orders
              </p>
            </div>
          </Link>
        </div>
        <div className="col-md-4">
          <Link
            to="/owner/restaurants"
            className="card text-decoration-none shadow-sm h-100"
          >
            <div className="card-body text-center p-4">
              <div className="fs-1">🍽️</div>
              <h5 className="mt-2">Manage Menus</h5>
              <p className="text-muted small">Add and update your menu items</p>
            </div>
          </Link>
        </div>
      </div>

      {/* My Restaurants */}
      <h4 className="mb-3">My Restaurants ({restaurants.length})</h4>
      {restaurants.length === 0 ? (
        <div className="alert alert-info">
          You haven't added any restaurants yet.{" "}
          <Link to="/owner/restaurants">Add your first restaurant →</Link>
        </div>
      ) : (
        <div className="row g-3">
          {restaurants.map((r) => (
            <div key={r.id} className="col-md-4">
              <div className="card shadow-sm">
                <div className="card-body">
                  <h6 className="card-title">{r.name}</h6>
                  <p className="small text-muted mb-2">
                    <span className="badge bg-warning text-dark me-1">
                      {r.cuisine}
                    </span>
                    📍 {r.location}
                  </p>
                  <Link
                    to={`/owner/restaurants/${r.id}/menu`}
                    className="btn btn-sm btn-outline-warning"
                  >
                    Manage Menu
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default OwnerDashboard;
