import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../services/api";

/**
 * Restaurant details page.
 * Shows restaurant info, full menu, and "Today's Special" badges.
 * Customers can add items to their cart from this page.
 */
function RestaurantDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [restaurant, setRestaurant] = useState(null);
  const [menu, setMenu] = useState([]);
  const [loading, setLoading] = useState(true);

  const user = JSON.parse(localStorage.getItem("user") || "null");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [restaurantRes, menuRes] = await Promise.all([
          api.get(`/restaurants/${id}`),
          api.get(`/restaurants/${id}/menu`),
        ]);
        setRestaurant(restaurantRes.data);
        setMenu(menuRes.data);
      } catch (err) {
        toast.error("Failed to load restaurant details.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const handleAddToCart = async (menuItemId) => {
    if (!user) {
      toast.info("Please login to add items to your cart.");
      navigate("/login");
      return;
    }
    if (user.role !== "CUSTOMER") {
      toast.warning("Only customers can add items to the cart.");
      return;
    }
    try {
      await api.post("/cart/add", { menuItemId, quantity: 1 });
      toast.success("Item added to cart! 🛒");
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to add item.");
    }
  };

  if (loading)
    return (
      <div className="text-center mt-5">
        <div className="spinner-border text-warning" />
      </div>
    );
  if (!restaurant)
    return <div className="alert alert-danger">Restaurant not found.</div>;

  return (
    <div>
      {/* Restaurant Header */}
      <div
        className="p-4 rounded-3 mb-4 text-white"
        style={{ background: "#e8572a" }}
      >
        <h2>{restaurant.name}</h2>
        <p className="mb-1">
          <span className="badge bg-light text-dark me-2">
            {restaurant.cuisine}
          </span>
          📍 {restaurant.location} — {restaurant.address}
        </p>
        {restaurant.rating && (
          <p className="mb-0">⭐ {restaurant.rating} / 5.0</p>
        )}
      </div>

      {/* Menu */}
      <h4 className="mb-3">Menu</h4>
      {menu.length === 0 ? (
        <div className="alert alert-info">No menu items available yet.</div>
      ) : (
        <div className="row g-3">
          {menu.map((item) => (
            <div key={item.id} className="col-md-6">
              <div className="card shadow-sm h-100">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-start">
                    <h6 className="card-title mb-1">{item.name}</h6>
                    <div>
                      {item.todaySpecial && (
                        <span className="badge bg-warning text-dark me-2">
                          ⭐ Today's Special
                        </span>
                      )}
                      {item.dealOfDay && (
                        <span className="badge bg-danger text-white">
                          🔥 Deal of the Day
                        </span>
                      )}
                    </div>
                  </div>
                  {item.description && (
                    <p className="card-text text-muted small">
                      {item.description}
                    </p>
                  )}
                  <div className="d-flex justify-content-between align-items-center mt-2">
                    <span className="fw-bold text-success">
                      ₹{item.price?.toFixed(2)}
                    </span>
                    {user?.role === "CUSTOMER" && (
                      <button
                        className="btn btn-sm btn-warning"
                        onClick={() => handleAddToCart(item.id)}
                      >
                        + Add to Cart
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {user?.role === "CUSTOMER" && (
        <div className="mt-4">
          <button className="btn btn-warning" onClick={() => navigate("/cart")}>
            🛒 Go to Cart
          </button>
        </div>
      )}
    </div>
  );
}

export default RestaurantDetails;
