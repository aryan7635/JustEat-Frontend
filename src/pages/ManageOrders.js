import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import api from "../services/api";

const STATUS_OPTIONS = ["PENDING", "PREPARING", "READY", "COMPLETED"];

const statusBadge = {
  PENDING: "secondary",
  PREPARING: "info",
  READY: "primary",
  COMPLETED: "success",
};

/**
 * Manage Orders page (OWNER).
 * Displays all incoming orders for the owner's restaurants.
 * Allows updating order status through the workflow stages.
 */
function ManageOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const { data } = await api.get("/orders");
      setOrders(data);
    } catch (err) {
      toast.error("Failed to load orders.");
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      const { data } = await api.put(`/orders/${orderId}/status`, {
        status: newStatus,
      });
      // Update local state immediately without refetching
      setOrders(orders.map((o) => (o.id === orderId ? data : o)));
      toast.success(`Order #${orderId} updated to ${newStatus}`);
    } catch (err) {
      toast.error(err.response?.data?.error || "Status update failed.");
    }
  };

  if (loading)
    return (
      <div className="text-center mt-5">
        <div className="spinner-border text-warning" />
      </div>
    );

  return (
    <div>
      <h2 className="mb-4">📋 Manage Orders</h2>

      {orders.length === 0 ? (
        <div className="alert alert-info">
          No orders yet. They'll appear here once customers start ordering!
        </div>
      ) : (
        orders.map((order) => (
          <div key={order.id} className="card shadow-sm mb-3">
            <div className="card-header d-flex justify-content-between align-items-center">
              <div>
                <strong>Order #{order.id}</strong>
                <span className="text-muted ms-2">
                  — {order.restaurant?.name} — Customer:{" "}
                  {order.customer?.name || order.customer?.email}
                </span>
              </div>
              <span
                className={`badge bg-${statusBadge[order.status] || "secondary"} fs-6`}
              >
                {order.status}
              </span>
            </div>

            <div className="card-body">
              {/* Order items */}
              <ul className="list-unstyled mb-3">
                {order.orderItems?.map((item) => (
                  <li key={item.id} className="small">
                    🍽️ {item.menuItem?.name} × {item.quantity} — ₹
                    {(item.price * item.quantity).toFixed(2)}
                  </li>
                ))}
              </ul>

              <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
                <div>
                  <strong>Total: ₹{order.totalPrice?.toFixed(2)}</strong>
                  <span className="text-muted ms-3 small">
                    {new Date(order.orderDate).toLocaleString()}
                  </span>
                </div>

                {/* Status update buttons */}
                <div className="d-flex gap-2 flex-wrap">
                  {STATUS_OPTIONS.map((s) => (
                    <button
                      key={s}
                      className={`btn btn-sm ${order.status === s ? "btn-warning" : "btn-outline-secondary"}`}
                      onClick={() =>
                        order.status !== s && handleStatusChange(order.id, s)
                      }
                      disabled={order.status === s}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

export default ManageOrders;
