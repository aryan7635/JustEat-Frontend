import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../services/api";

function OrderConfirmation() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api
      .get(`/orders/${id}`)
      .then(({ data }) => setOrder(data))
      .catch(() => toast.error("Failed to load order"))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading)
    return (
      <div className="text-center mt-5">
        <div className="spinner-border text-warning" />
      </div>
    );

  if (!order) return <div className="alert alert-danger">Order not found.</div>;

  return (
    <div className="row justify-content-center">
      <div className="col-md-8">
        <div className="card shadow-sm">
          <div className="card-body">
            <h3 className="mb-3">✅ Order Confirmed</h3>
            <p className="small text-muted">
              Order #{order.id} — {order.restaurant?.name}
            </p>
            <ul className="list-unstyled mb-3">
              {order.orderItems?.map((item) => (
                <li key={item.id} className="mb-1">
                  {item.menuItem?.name} × {item.quantity} — ₹
                  {(item.price * item.quantity).toFixed(2)}
                </li>
              ))}
            </ul>

            <div className="d-flex justify-content-between align-items-center">
              <strong>Total: ₹{order.totalPrice?.toFixed(2)}</strong>
              <small className="text-muted">
                {new Date(order.orderDate).toLocaleString()}
              </small>
            </div>

            <div className="mt-4 d-flex gap-2">
              <button
                className="btn btn-outline-secondary"
                onClick={() => navigate("/restaurants")}
              >
                Continue browsing
              </button>
              <button
                className="btn btn-primary"
                onClick={() => navigate("/orders")}
              >
                View my orders
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default OrderConfirmation;
