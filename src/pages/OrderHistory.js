import React, { useState, useEffect, useCallback } from "react";
import { toast } from "react-toastify";
import api from "../services/api";

/** Badge colour for each order status */
const statusBadge = {
  PENDING: "secondary",
  PREPARING: "info",
  READY: "primary",
  COMPLETED: "success",
};

/**
 * Order history page (CUSTOMER).
 * Lists all past orders with search by restaurant name and filter by status.
 */
function OrderHistory() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");

  const applyClientFilters = useCallback((allOrders, params = {}) => {
    const searchTerm = (params.search || "").trim().toLowerCase();
    const selectedStatus = (params.status || "").trim().toUpperCase();

    return allOrders.filter((order) => {
      const restaurantName = (order.restaurant?.name || "").toLowerCase();
      const matchesSearch = !searchTerm || restaurantName.includes(searchTerm);
      const matchesStatus = !selectedStatus || order.status === selectedStatus;
      return matchesSearch && matchesStatus;
    });
  }, []);

  const fetchOrders = useCallback(
    async (params = {}) => {
      setLoading(true);
      try {
        const { data } = await api.get("/orders/history", { params });
        setOrders(data);
      } catch (err) {
        try {
          // Fallback path: keep order history usable even if /orders/history is unavailable.
          const { data } = await api.get("/orders");
          setOrders(applyClientFilters(data, params));
        } catch {
          toast.error("Failed to load order history.");
        }
      } finally {
        setLoading(false);
      }
    },
    [applyClientFilters],
  );

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = {};
    if (search.trim()) params.search = search;
    if (status) params.status = status;
    fetchOrders(params);
  };

  const handleClear = () => {
    setSearch("");
    setStatus("");
    fetchOrders();
  };

  if (loading)
    return (
      <div className="text-center mt-5">
        <div className="spinner-border text-warning" />
      </div>
    );

  return (
    <div>
      <h2 className="mb-4">📦 My Orders</h2>

      {/* Search / Filter */}
      <form onSubmit={handleSearch} className="row g-2 mb-4">
        <div className="col-md-5">
          <input
            type="text"
            className="form-control"
            placeholder="Search by restaurant name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="col-md-3">
          <select
            className="form-select"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="PREPARING">Preparing</option>
            <option value="READY">Ready</option>
            <option value="COMPLETED">Completed</option>
          </select>
        </div>
        <div className="col-md-4 d-flex gap-2">
          <button type="submit" className="btn btn-warning flex-fill">
            Search
          </button>
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={handleClear}
          >
            Clear
          </button>
        </div>
      </form>

      {/* Order List */}
      {orders.length === 0 ? (
        <div className="alert alert-info">No orders found.</div>
      ) : (
        orders.map((order) => (
          <div key={order.id} className="card shadow-sm mb-3">
            <div className="card-header d-flex justify-content-between align-items-center">
              <span>
                <strong>Order #{order.id}</strong>
                {" — "}
                {order.restaurant?.name}
              </span>
              <span
                className={`badge bg-${statusBadge[order.status] || "secondary"}`}
              >
                {order.status}
              </span>
            </div>
            <div className="card-body">
              <ul className="list-unstyled mb-2">
                {order.orderItems?.map((item) => (
                  <li key={item.id} className="small text-muted">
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
            </div>
          </div>
        ))
      )}
    </div>
  );
}

export default OrderHistory;
