import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../services/api";

/**
 * Shopping cart page.
 * Shows all items in the customer's cart with quantity controls and a checkout button.
 */
function Cart() {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchCart();
  }, []);

  const fetchCart = async () => {
    try {
      const { data } = await api.get("/cart");
      setCart(data);
    } catch (err) {
      toast.error("Failed to load cart.");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateQuantity = async (cartItemId, newQuantity) => {
    if (newQuantity < 1) return;

    // Optimistically update the UI so the change is visible immediately
    setCart((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        item.id === cartItemId ? { ...item, quantity: newQuantity } : item,
      ),
    }));

    try {
      const { data } = await api.put("/cart/update", {
        cartItemId,
        quantity: newQuantity,
      });
      setCart(data);
    } catch (err) {
      const status = err.response?.status;
      if (status >= 400 && status < 500) {
        // Genuine client error (e.g. item not found) — show message and revert
        toast.error(err.response?.data?.error || "Failed to update quantity.");
        fetchCart();
      } else {
        // Server-side error but the DB update likely succeeded — silently re-fetch
        fetchCart();
      }
    }
  };

  const handleRemove = async (cartItemId) => {
    try {
      const { data } = await api.delete(`/cart/remove/${cartItemId}`);
      setCart(data);
      toast.success("Item removed from cart.");
    } catch (err) {
      toast.error("Failed to remove item.");
    }
  };

  const calculateTotal = () => {
    if (!cart?.items) return 0;
    return cart.items
      .reduce((sum, item) => sum + item.menuItem.price * item.quantity, 0)
      .toFixed(2);
  };

  if (loading)
    return (
      <div className="text-center mt-5">
        <div className="spinner-border text-warning" />
      </div>
    );

  const items = cart?.items || [];

  return (
    <div>
      <h2 className="mb-4">🛒 Your Cart</h2>

      {items.length === 0 ? (
        <div className="text-center py-5">
          <div className="fs-1">🛒</div>
          <h5 className="mt-3 text-muted">Your cart is empty</h5>
          <button
            className="btn btn-warning mt-3"
            onClick={() => navigate("/restaurants")}
          >
            Browse Restaurants
          </button>
        </div>
      ) : (
        <>
          {/* Cart Items */}
          <div className="card shadow-sm mb-4">
            <ul className="list-group list-group-flush">
              {items.map((item) => (
                <li
                  key={item.id}
                  className="list-group-item d-flex align-items-center justify-content-between"
                >
                  <div>
                    <h6 className="mb-0">{item.menuItem.name}</h6>
                    <small className="text-muted">
                      ₹{item.menuItem.price?.toFixed(2)} each
                    </small>
                  </div>

                  {/* Quantity Controls */}
                  <div className="d-flex align-items-center gap-2">
                    <button
                      className="btn btn-outline-secondary btn-sm"
                      onClick={() =>
                        handleUpdateQuantity(item.id, item.quantity - 1)
                      }
                      disabled={item.quantity <= 1}
                    >
                      −
                    </button>
                    <span className="fw-bold">{item.quantity}</span>
                    <button
                      className="btn btn-outline-secondary btn-sm"
                      onClick={() =>
                        handleUpdateQuantity(item.id, item.quantity + 1)
                      }
                    >
                      +
                    </button>

                    <span className="ms-3 fw-bold text-success">
                      ₹{(item.menuItem.price * item.quantity).toFixed(2)}
                    </span>

                    <button
                      className="btn btn-outline-danger btn-sm ms-2"
                      onClick={() => handleRemove(item.id)}
                    >
                      ✕
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Total & Checkout */}
          <div className="card shadow-sm">
            <div className="card-body d-flex justify-content-between align-items-center">
              <h5 className="mb-0">
                Total:{" "}
                <span className="text-success fw-bold">
                  ₹{calculateTotal()}
                </span>
              </h5>
              <button
                className="btn btn-warning btn-lg fw-bold"
                onClick={() => navigate("/checkout")}
              >
                Proceed to Checkout →
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default Cart;
