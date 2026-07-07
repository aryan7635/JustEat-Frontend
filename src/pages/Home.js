import React from "react";
import { Link } from "react-router-dom";

/**
 * Home / Landing page.
 * Displays a welcome banner and quick action buttons.
 */
function Home() {
  const user = JSON.parse(localStorage.getItem("user") || "null");

  return (
    <div>
      {/* Hero Banner */}
      <div
        className="rounded-3 p-5 mb-4 text-white text-center"
        style={{ background: "linear-gradient(135deg, #e8572a, #ff9a56)" }}
      >
        <h1 className="display-5 fw-bold">🍔 Welcome to JustEat</h1>
        <p className="lead">
          Order your favourite food from local restaurants — fast and easy.
        </p>
        {!user && (
          <div className="mt-3">
            <Link to="/register" className="btn btn-light btn-lg me-3 fw-bold">
              Get Started
            </Link>
            <Link to="/login" className="btn btn-outline-light btn-lg">
              Login
            </Link>
          </div>
        )}
        {user && (
          <Link to="/restaurants" className="btn btn-light btn-lg fw-bold mt-3">
            Browse Restaurants 🍽️
          </Link>
        )}
      </div>

      {/* Feature Cards */}
      <div className="row g-4">
        <div className="col-md-4">
          <div className="card h-100 border-0 shadow-sm text-center p-3">
            <div className="fs-1">🍕</div>
            <h5 className="card-title mt-2">Browse Restaurants</h5>
            <p className="card-text text-muted">
              Explore hundreds of restaurants. Filter by cuisine, location, or
              name.
            </p>
            <Link to="/restaurants" className="btn btn-outline-warning mt-auto">
              Explore
            </Link>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card h-100 border-0 shadow-sm text-center p-3">
            <div className="fs-1">🛒</div>
            <h5 className="card-title mt-2">Easy Ordering</h5>
            <p className="card-text text-muted">
              Add items to your cart and place an order in just a few clicks.
            </p>
            <Link
              to={user ? "/restaurants" : "/register"}
              className="btn btn-outline-warning mt-auto"
            >
              Order Now
            </Link>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card h-100 border-0 shadow-sm text-center p-3">
            <div className="fs-1">📦</div>
            <h5 className="card-title mt-2">Track Orders</h5>
            <p className="card-text text-muted">
              Follow your order from the kitchen to your door in real time.
            </p>
            <Link
              to={user?.role === "CUSTOMER" ? "/orders" : "/register"}
              className="btn btn-outline-warning mt-auto"
            >
              Track
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Home;
