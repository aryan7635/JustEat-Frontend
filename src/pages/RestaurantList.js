import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../services/api";

/**
 * Restaurant list page.
 * Shows all restaurants with search by name, cuisine, and location.
 * For logged-in customers with saved preferences, a "Recommended for You"
 * section is shown above the full list.
 */
function RestaurantList() {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [recommended, setRecommended] = useState([]);
  const [prefLabel, setPrefLabel] = useState(""); // e.g. "Italian cuisine"
  const [filters, setFilters] = useState({
    name: "",
    cuisine: "",
    location: "",
  });
  const [searched, setSearched] = useState(false); // true after first explicit search

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user") || "null");

    if (user?.role === "CUSTOMER") {
      // Fetch preferences first, then load restaurants
      api
        .get("/preferences")
        .then(({ data }) => {
          const hasCuisine =
            data.favoriteCuisine && data.favoriteCuisine.trim() !== "";
          const hasRestaurant =
            data.favoriteRestaurant && data.favoriteRestaurant.trim() !== "";

          if (!hasCuisine && !hasRestaurant) {
            // No preferences saved — skip recommendation fetch
            return Promise.resolve([]);
          }

          // Build labels for the section header
          const labels = [];
          if (hasCuisine) labels.push(`${data.favoriteCuisine} cuisine`);
          if (hasRestaurant) labels.push(`"${data.favoriteRestaurant}"`);
          setPrefLabel(labels.join(" & "));

          // Fetch by cuisine and/or restaurant name in parallel, then merge + dedupe
          const requests = [];
          if (hasCuisine)
            requests.push(
              api.get("/restaurants", {
                params: { cuisine: data.favoriteCuisine },
              }),
            );
          if (hasRestaurant)
            requests.push(
              api.get("/restaurants", {
                params: { name: data.favoriteRestaurant },
              }),
            );

          return Promise.all(requests).then((results) => {
            const merged = results.flatMap((r) => r.data);
            // deduplicate by id
            const seen = new Set();
            return merged.filter((r) => {
              if (seen.has(r.id)) return false;
              seen.add(r.id);
              return true;
            });
          });
        })
        .then((recs) => {
          setRecommended(recs);
        })
        .catch(() => setRecommended([]))
        .finally(() => fetchAllRestaurants());
    } else {
      fetchAllRestaurants();
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const fetchAllRestaurants = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/restaurants");
      setRestaurants(data);
    } catch {
      toast.error("Failed to load restaurants.");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    const params = Object.fromEntries(
      Object.entries(filters).filter(([, v]) => v.trim() !== ""),
    );
    setLoading(true);
    setSearched(true);
    try {
      const { data } = await api.get("/restaurants", { params });
      setRestaurants(data);
    } catch {
      toast.error("Search failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const handleClearSearch = () => {
    setFilters({ name: "", cuisine: "", location: "" });
    setSearched(false);
    fetchAllRestaurants();
  };

  // IDs of recommended restaurants so we can exclude them from the main list
  // (only when there's no active search — don't exclude during search results)
  const recommendedIds = new Set(recommended.map((r) => r.id));
  const mainList = searched
    ? restaurants // show raw search results
    : restaurants.filter((r) => !recommendedIds.has(r.id)); // exclude recs from "all"

  if (loading)
    return (
      <div className="text-center mt-5">
        <div className="spinner-border text-warning" />
      </div>
    );

  return (
    <div>
      <h2 className="mb-4">🍽️ Browse Restaurants</h2>

      {/* ── Search Form ─────────────────────────────────────────────────────── */}
      <form onSubmit={handleSearch} className="row g-2 mb-4">
        <div className="col-md-3">
          <input
            type="text"
            name="name"
            className="form-control"
            placeholder="Search by name..."
            value={filters.name}
            onChange={handleFilterChange}
          />
        </div>
        <div className="col-md-3">
          <input
            type="text"
            name="cuisine"
            className="form-control"
            placeholder="Cuisine (e.g. Italian)"
            value={filters.cuisine}
            onChange={handleFilterChange}
          />
        </div>
        <div className="col-md-3">
          <input
            type="text"
            name="location"
            className="form-control"
            placeholder="Location (e.g. London)"
            value={filters.location}
            onChange={handleFilterChange}
          />
        </div>
        <div className="col-md-3 d-flex gap-2">
          <button type="submit" className="btn btn-warning flex-fill">
            Search
          </button>
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={handleClearSearch}
          >
            Clear
          </button>
        </div>
      </form>

      {/* ── Recommended for You (only when no active search & prefs exist) ─── */}
      {!searched && recommended.length > 0 && (
        <div className="mb-5">
          <div className="d-flex align-items-center gap-2 mb-3">
            <h5 className="mb-0">⭐ Recommended for You</h5>
            <span className="badge bg-warning text-dark fw-normal">
              Based on your preference for {prefLabel}
            </span>
          </div>
          <div className="row g-3">
            {recommended.map((r) => (
              <div key={r.id} className="col-md-4">
                <div
                  className="card h-100 shadow-sm"
                  style={{ borderTop: "3px solid #e8572a" }}
                >
                  <div
                    className="card-img-top d-flex align-items-center justify-content-center"
                    style={{
                      height: "80px",
                      background: "#e8572a",
                      fontSize: "2rem",
                      overflow: "hidden",
                      position: "relative",
                    }}
                  >
                    <span style={{ color: "white" }}>🍽️</span>
                    {r.imageUrl && (
                      <img
                        src={r.imageUrl}
                        alt={r.name}
                        style={{
                          position: "absolute",
                          top: 0,
                          left: 0,
                          width: "100%",
                          height: "80px",
                          objectFit: "cover",
                          objectPosition: "center",
                        }}
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    )}
                  </div>
                  <div className="card-body">
                    <h6 className="card-title mb-1">{r.name}</h6>
                    <p className="small text-muted mb-2">
                      <span className="badge bg-warning text-dark me-1">
                        {r.cuisine}
                      </span>
                      📍 {r.location}
                    </p>
                    {r.rating && (
                      <p className="text-warning small mb-2">
                        ⭐ {r.rating} / 5.0
                      </p>
                    )}
                    <Link
                      to={`/restaurants/${r.id}`}
                      className="btn btn-sm btn-warning w-100"
                    >
                      View Menu
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <hr className="mt-4" />
        </div>
      )}

      {/* ── Main list / Search results ───────────────────────────────────── */}
      {searched && (
        <p className="text-muted small mb-3">
          {mainList.length} result{mainList.length !== 1 ? "s" : ""} found
          {filters.name ? ` for name "${filters.name}"` : ""}
          {filters.cuisine ? ` · cuisine "${filters.cuisine}"` : ""}
          {filters.location ? ` · location "${filters.location}"` : ""}
        </p>
      )}

      {!searched && mainList.length > 0 && (
        <h5 className="mb-3">🍽️ All Restaurants</h5>
      )}

      {mainList.length === 0 ? (
        <div className="alert alert-info">
          {searched
            ? "No restaurants match your search. Try different keywords."
            : "No other restaurants available."}
        </div>
      ) : (
        <div className="row g-4">
          {mainList.map((r) => (
            <div key={r.id} className="col-md-4">
              <div className="card h-100 shadow-sm">
                <div
                  className="card-img-top d-flex align-items-center justify-content-center"
                  style={{
                    height: "120px",
                    background: "#e8572a",
                    fontSize: "3rem",
                    overflow: "hidden",
                    position: "relative",
                  }}
                >
                  <span style={{ color: "white" }}>🍽️</span>
                  {r.imageUrl && (
                    <img
                      src={r.imageUrl}
                      alt={r.name}
                      style={{
                        position: "absolute",
                        top: 0,
                        left: 0,
                        width: "100%",
                        height: "120px",
                        objectFit: "cover",
                        objectPosition: "center",
                      }}
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  )}
                </div>
                <div className="card-body">
                  <h5 className="card-title">{r.name}</h5>
                  <p className="card-text text-muted small">
                    <span className="badge bg-warning text-dark me-2">
                      {r.cuisine}
                    </span>
                    📍 {r.location}
                  </p>
                  {r.rating && (
                    <p className="text-warning mb-2">⭐ {r.rating} / 5.0</p>
                  )}
                </div>
                <div className="card-footer bg-white border-0">
                  <Link
                    to={`/restaurants/${r.id}`}
                    className="btn btn-warning w-100"
                  >
                    View Menu
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default RestaurantList;
