import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import api from "../services/api";

/**
 * Customer profile page.
 * Shows user info and allows updating food preferences
 * (favourite cuisine, favourite restaurant, dietary restrictions).
 */
function Profile() {
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const [prefs, setPrefs] = useState({
    favoriteCuisine: "",
    favoriteRestaurant: "",
    dietaryRestriction: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api
      .get("/preferences")
      .then(({ data }) => {
        setPrefs({
          favoriteCuisine: data.favoriteCuisine || "",
          favoriteRestaurant: data.favoriteRestaurant || "",
          dietaryRestriction: data.dietaryRestriction || "",
        });
      })
      .catch(() => toast.error("Failed to load preferences."))
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (e) => {
    setPrefs({ ...prefs, [e.target.name]: e.target.value });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put("/preferences", prefs);
      toast.success("Preferences saved! ✅");
    } catch (err) {
      toast.error("Failed to save preferences.");
    } finally {
      setSaving(false);
    }
  };

  if (loading)
    return (
      <div className="text-center mt-5">
        <div className="spinner-border text-warning" />
      </div>
    );

  return (
    <div className="row justify-content-center">
      <div className="col-md-6">
        <h2 className="mb-4">👤 My Profile</h2>

        {/* User Info Card */}
        <div className="card shadow-sm mb-4">
          <div className="card-body">
            <h5 className="card-title">Account Details</h5>
            <p className="mb-1">
              <strong>Name:</strong> {user.name}
            </p>
            <p className="mb-1">
              <strong>Email:</strong> {user.email}
            </p>
            <p className="mb-0">
              <strong>Role:</strong> {user.role}
            </p>
          </div>
        </div>

        {/* Preferences Form */}
        <div className="card shadow-sm">
          <div className="card-body">
            <h5 className="card-title mb-3">🍽️ Food Preferences</h5>
            <form onSubmit={handleSave}>
              <div className="mb-3">
                <label className="form-label">Favourite Cuisine</label>
                <input
                  type="text"
                  name="favoriteCuisine"
                  className="form-control"
                  placeholder="e.g. Italian, Chinese, Indian..."
                  value={prefs.favoriteCuisine}
                  onChange={handleChange}
                />
              </div>

              <div className="mb-3">
                <label className="form-label">Favourite Restaurant</label>
                <input
                  type="text"
                  name="favoriteRestaurant"
                  className="form-control"
                  placeholder="e.g. Pizza Palace"
                  value={prefs.favoriteRestaurant}
                  onChange={handleChange}
                />
              </div>

              <div className="mb-3">
                <label className="form-label">Dietary Restrictions</label>
                <input
                  type="text"
                  name="dietaryRestriction"
                  className="form-control"
                  placeholder="e.g. Vegetarian, Vegan, Gluten-Free"
                  value={prefs.dietaryRestriction}
                  onChange={handleChange}
                />
              </div>

              <button
                type="submit"
                className="btn btn-warning w-100 fw-bold"
                disabled={saving}
              >
                {saving ? "Saving..." : "Save Preferences"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile;
