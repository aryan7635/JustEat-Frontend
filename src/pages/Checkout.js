import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../services/api";

/**
 * Checkout page.
 * Shows an order summary from the cart and places the order on confirmation.
 */
function Checkout() {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [placing, setPlacing] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    api
      .get("/cart")
      .then(({ data }) => setCart(data))
      .catch(() => toast.error("Failed to load cart."))
      .finally(() => setLoading(false));
  }, []);

  const calculateTotal = () => {
    if (!cart?.items) return "0.00";
    return cart.items
      .reduce((sum, item) => sum + item.menuItem.price * item.quantity, 0)
      .toFixed(2);
  };

  const handlePlaceOrder = async () => {
    setPlacing(true);
    try {
      const { data } = await api.post("/orders");
      toast.success("🎉 Order placed successfully!");
      // Navigate to order confirmation page with new order id
      navigate(`/orders/confirmation/${data.id}`);
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to place order.");
    } finally {
      setPlacing(false);
    }
  };

  if (loading)
    return (
      <div className="text-center mt-5">
        <div className="spinner-border text-warning" />
      </div>
    );

  const items = cart?.items || [];

  return (
    <div className="row justify-content-center">
      <div className="col-md-6">
        <h2 className="mb-4">📋 Order Summary</h2>

        {items.length === 0 ? (
          <div className="alert alert-warning">
            Your cart is empty.{" "}
            <button
              className="btn btn-link p-0"
              onClick={() => navigate("/restaurants")}
            >
              Browse restaurants
            </button>
          </div>
        ) : (
          <>
            <div className="card shadow-sm mb-4">
              <div className="card-header bg-warning text-dark fw-bold">
                Items in your order
              </div>
              <ul className="list-group list-group-flush">
                {items.map((item) => (
                  <li
                    key={item.id}
                    className="list-group-item d-flex justify-content-between"
                  >
                    <div>
                      <span>{item.menuItem.name}</span>
                      <span className="text-muted ms-2">× {item.quantity}</span>
                    </div>
                    <span className="fw-bold">
                      ₹{(item.menuItem.price * item.quantity).toFixed(2)}
                    </span>
                  </li>
                ))}
                <li className="list-group-item d-flex justify-content-between bg-light">
                  <strong>Total</strong>
                  <strong className="text-success">₹{calculateTotal()}</strong>
                </li>
              </ul>
            </div>

            <div className="d-flex gap-3">
              <button
                className="btn btn-outline-secondary flex-fill"
                onClick={() => navigate("/cart")}
              >
                ← Back to Cart
              </button>
              <button
                className="btn btn-warning flex-fill fw-bold"
                onClick={handlePlaceOrder}
                disabled={placing}
              >
                {placing ? "Placing order..." : "✅ Confirm & Place Order"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default Checkout;
