import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../services/api";

const emptyForm = {
  name: "",
  description: "",
  price: "",
  todaySpecial: false,
  dealOfDay: false,
};

/**
 * Manage Menu page (OWNER).
 * Add, edit, delete menu items and mark items as Today's Special.
 */
function ManageMenu() {
  const { id: restaurantId } = useParams();
  const navigate = useNavigate();
  const [restaurant, setRestaurant] = useState(null);
  const [menu, setMenu] = useState([]);
  const [popular, setPopular] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [rRes, mRes] = await Promise.all([
          api.get(`/restaurants/${restaurantId}`),
          api.get(`/restaurants/${restaurantId}/menu`),
        ]);
        setRestaurant(rRes.data);
        setMenu(mRes.data);

        // Load popular items (may return empty if no orders yet)
        api
          .get(`/restaurants/${restaurantId}/popular`)
          .then(({ data }) => setPopular(data))
          .catch(() => {});
      } catch (err) {
        toast.error("Failed to load menu.");
        navigate("/owner/restaurants");
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, [restaurantId, navigate]);

  const fetchMenu = async () => {
    const { data } = await api.get(`/restaurants/${restaurantId}/menu`);
    setMenu(data);
  };

  const handleChange = (e) => {
    const value =
      e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setForm({ ...form, [e.target.name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, price: parseFloat(form.price) };
      if (editingId) {
        await api.put(`/menu/${editingId}`, payload);
        toast.success("Menu item updated!");
      } else {
        await api.post(`/restaurants/${restaurantId}/menu`, payload);
        toast.success("Menu item added!");
      }
      setForm(emptyForm);
      setEditingId(null);
      fetchMenu();
    } catch (err) {
      toast.error(err.response?.data?.error || "Save failed.");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (item) => {
    setForm({
      name: item.name || "",
      description: item.description || "",
      price: item.price || "",
      todaySpecial: item.todaySpecial || false,
      dealOfDay: item.dealOfDay || false,
    });
    setEditingId(item.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (itemId) => {
    if (!window.confirm("Delete this menu item?")) return;
    try {
      await api.delete(`/menu/${itemId}`);
      toast.success("Item deleted.");
      setMenu((prev) => prev.filter((i) => i.id !== itemId));
    } catch (err) {
      const status = err.response?.status;
      const message = err.response?.data?.error;

      if (status === 404) {
        setMenu((prev) => prev.filter((i) => i.id !== itemId));
        toast.info("Item was already deleted.");
        return;
      }

      if (status === 409) {
        toast.warning(
          message ||
            "This item cannot be deleted because it is used in existing orders.",
        );
        return;
      }

      toast.error(message || "Delete failed.");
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
      <div className="d-flex align-items-center mb-4 gap-3">
        <button
          className="btn btn-outline-secondary btn-sm"
          onClick={() => navigate("/owner/restaurants")}
        >
          ← Back
        </button>
        <h2 className="mb-0">🍽️ {restaurant?.name} — Menu</h2>
      </div>

      {/* Popular Items (analytics) */}
      {popular.length > 0 && (
        <div className="alert alert-warning mb-4">
          <strong>🔥 Mostly Ordered:</strong>{" "}
          {popular
            .slice(0, 3)
            .map((item) => item.name)
            .join(", ")}
        </div>
      )}

      {/* Add / Edit Form */}
      <div className="card shadow-sm mb-5">
        <div className="card-header bg-warning text-dark fw-bold">
          {editingId ? "Edit Menu Item" : "Add Menu Item"}
        </div>
        <div className="card-body">
          <form onSubmit={handleSubmit} className="row g-3">
            <div className="col-md-5">
              <input
                name="name"
                className="form-control"
                placeholder="Item name *"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>
            <div className="col-md-2">
              <input
                name="price"
                type="number"
                step="0.01"
                min="0.01"
                className="form-control"
                placeholder="Price (₹) *"
                value={form.price}
                onChange={handleChange}
                required
              />
            </div>
            <div className="col-md-5">
              <input
                name="description"
                className="form-control"
                placeholder="Description (optional)"
                value={form.description}
                onChange={handleChange}
              />
            </div>
            <div className="col-12 d-flex align-items-center gap-4">
              <div className="form-check">
                <input
                  type="checkbox"
                  name="todaySpecial"
                  id="todaySpecial"
                  className="form-check-input"
                  checked={form.todaySpecial}
                  onChange={handleChange}
                />
                <label htmlFor="todaySpecial" className="form-check-label">
                  ⭐ Today's Special
                </label>
              </div>

              <div className="form-check">
                <input
                  type="checkbox"
                  name="dealOfDay"
                  id="dealOfDay"
                  className="form-check-input"
                  checked={form.dealOfDay}
                  onChange={handleChange}
                />
                <label htmlFor="dealOfDay" className="form-check-label">
                  🔥 Deal of the Day
                </label>
              </div>
              <button
                type="submit"
                className="btn btn-warning fw-bold"
                disabled={saving}
              >
                {saving ? "Saving..." : editingId ? "Update Item" : "Add Item"}
              </button>
              {editingId && (
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => {
                    setForm(emptyForm);
                    setEditingId(null);
                  }}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>
      </div>

      {/* Menu List */}
      <h5 className="mb-3">Menu Items ({menu.length})</h5>
      {menu.length === 0 ? (
        <div className="alert alert-info">
          No items yet. Add your first item above!
        </div>
      ) : (
        <div className="row g-3">
          {menu.map((item) => (
            <div key={item.id} className="col-md-6">
              <div className="card shadow-sm">
                <div className="card-body d-flex justify-content-between align-items-start">
                  <div>
                    <h6 className="mb-1">
                      {item.name}
                      {item.todaySpecial && (
                        <span className="badge bg-warning text-dark ms-2">
                          ⭐ Special
                        </span>
                      )}
                      {item.dealOfDay && (
                        <span className="badge bg-danger text-white ms-2">
                          🔥 Deal
                        </span>
                      )}
                    </h6>
                    {item.description && (
                      <p className="small text-muted mb-1">
                        {item.description}
                      </p>
                    )}
                    <span className="fw-bold text-success">
                      ₹{item.price?.toFixed(2)}
                    </span>
                  </div>
                  <div className="d-flex flex-column gap-1">
                    <button
                      className="btn btn-sm btn-outline-warning"
                      onClick={() => handleEdit(item)}
                    >
                      Edit
                    </button>
                    <button
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => handleDelete(item.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ManageMenu;
