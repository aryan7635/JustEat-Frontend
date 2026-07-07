import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../services/api";

const emptyForm = {
  name: "",
  location: "",
  address: "",
  cuisine: "",
  rating: "",
  imageUrl: "",
};

/**
 * Manage Restaurants page (OWNER).
 * Allows creating, editing, and deleting restaurants.
 */
function ManageRestaurant() {
  const [restaurants, setRestaurants] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchRestaurants();
  }, []);

  const fetchRestaurants = async () => {
    try {
      const { data } = await api.get("/restaurants/my");
      setRestaurants(data);
    } catch (err) {
      toast.error("Failed to load restaurants.");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        rating: form.rating ? parseFloat(form.rating) : null,
      };
      if (editingId) {
        await api.put(`/restaurants/${editingId}`, payload);
        toast.success("Restaurant updated!");
      } else {
        await api.post("/restaurants", payload);
        toast.success("Restaurant created!");
      }
      setForm(emptyForm);
      setEditingId(null);
      fetchRestaurants();
    } catch (err) {
      toast.error(err.response?.data?.error || "Save failed.");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (r) => {
    setForm({
      name: r.name || "",
      location: r.location || "",
      address: r.address || "",
      cuisine: r.cuisine || "",
      rating: r.rating || "",
      imageUrl: r.imageUrl || "",
    });
    setEditingId(r.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this restaurant? This cannot be undone."))
      return;
    try {
      await api.delete(`/restaurants/${id}`);
      toast.success("Restaurant deleted.");
      setRestaurants((prev) => prev.filter((r) => r.id !== id));
    } catch (err) {
      const status = err.response?.status;
      const message = err.response?.data?.error;

      if (status === 404) {
        setRestaurants((prev) => prev.filter((r) => r.id !== id));
        toast.info("Restaurant was already deleted.");
        return;
      }

      if (status === 409) {
        toast.warning(
          message ||
            "This restaurant cannot be deleted because it has related orders or menu data.",
        );
        return;
      }

      toast.error(message || "Delete failed.");
    }
  };

  const handleCancel = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  if (loading)
    return (
      <div className="text-center mt-5">
        <div className="spinner-border text-warning" />
      </div>
    );

  return (
    <div>
      <h2 className="mb-4">🏪 Manage Restaurants</h2>

      {/* Create / Edit Form */}
      <div className="card shadow-sm mb-5">
        <div className="card-header bg-warning text-dark fw-bold">
          {editingId ? "Edit Restaurant" : "Add New Restaurant"}
        </div>
        <div className="card-body">
          <form onSubmit={handleSubmit} className="row g-3">
            <div className="col-md-6">
              <input
                name="name"
                className="form-control"
                placeholder="Restaurant name *"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>
            <div className="col-md-6">
              <input
                name="cuisine"
                className="form-control"
                placeholder="Cuisine (e.g. Italian)"
                value={form.cuisine}
                onChange={handleChange}
              />
            </div>
            <div className="col-md-6">
              <input
                name="location"
                className="form-control"
                placeholder="City / Location"
                value={form.location}
                onChange={handleChange}
              />
            </div>
            <div className="col-md-4">
              <input
                name="address"
                className="form-control"
                placeholder="Full address"
                value={form.address}
                onChange={handleChange}
              />
            </div>
            <div className="col-md-2">
              <input
                name="rating"
                type="number"
                step="0.1"
                min="0"
                max="5"
                className="form-control"
                placeholder="Rating (0-5)"
                value={form.rating}
                onChange={handleChange}
              />
            </div>
            <div className="col-12">
              <input
                name="imageUrl"
                className="form-control"
                placeholder="Image URL (optional) — photo shown on the customer page"
                value={form.imageUrl}
                onChange={handleChange}
              />
            </div>
            <div className="col-12 d-flex gap-2">
              <button
                type="submit"
                className="btn btn-warning fw-bold"
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Update Restaurant"
                    : "Add Restaurant"}
              </button>
              {editingId && (
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={handleCancel}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>
      </div>

      {/* Restaurant List */}
      <h4 className="mb-3">Your Restaurants ({restaurants.length})</h4>
      {restaurants.length === 0 ? (
        <div className="alert alert-info">
          No restaurants yet. Add your first one above!
        </div>
      ) : (
        <div className="row g-3">
          {restaurants.map((r) => (
            <div key={r.id} className="col-md-6">
              <div className="card shadow-sm">
                <div className="card-body">
                  <div className="d-flex justify-content-between">
                    <div>
                      <h6 className="mb-1">{r.name}</h6>
                      <p className="small text-muted mb-1">
                        <span className="badge bg-warning text-dark me-1">
                          {r.cuisine}
                        </span>
                        📍 {r.location}
                      </p>
                      {r.rating && (
                        <small className="text-warning">⭐ {r.rating}</small>
                      )}
                    </div>
                    <div className="d-flex flex-column gap-1">
                      <Link
                        to={`/owner/restaurants/${r.id}/menu`}
                        className="btn btn-sm btn-outline-primary"
                      >
                        Menu
                      </Link>
                      <button
                        className="btn btn-sm btn-outline-warning"
                        onClick={() => handleEdit(r)}
                      >
                        Edit
                      </button>
                      <button
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => handleDelete(r.id)}
                      >
                        Delete
                      </button>
                    </div>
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

export default ManageRestaurant;
