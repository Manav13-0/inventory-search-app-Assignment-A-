import { useState, useEffect, useCallback } from "react";
import "./App.css";

const API = "http://localhost:4000";

export default function App() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [results, setResults] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    fetch(`${API}/categories`)
      .then((r) => r.json())
      .then(setCategories)
      .catch(() => {});
  }, []);

  const handleSearch = useCallback(async (e) => {
    e?.preventDefault();
    if (minPrice && maxPrice && parseFloat(minPrice) > parseFloat(maxPrice)) {
      setError("Min price cannot be greater than max price.");
      return;
    }
    setError("");
    setLoading(true);
    setSearched(true);

    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (category) params.set("category", category);
    if (minPrice) params.set("minPrice", minPrice);
    if (maxPrice) params.set("maxPrice", maxPrice);

    try {
      const res = await fetch(`${API}/search?${params}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Request failed");
      setResults(data.results);
    } catch (err) {
      setError(err.message);
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, [query, category, minPrice, maxPrice]);

  const handleReset = () => {
    setQuery(""); setCategory(""); setMinPrice(""); setMaxPrice("");
    setResults([]); setError(""); setSearched(false);
  };

  return (
    <div className="app">
      <header className="header">
        <div className="header-inner">
          <div className="logo">
            <span className="logo-z">Z</span>EEROSTOCK
            <span className="logo-tag">SURPLUS INVENTORY</span>
          </div>
          <p className="header-sub">Search across multiple suppliers</p>
        </div>
        <div className="header-stripe" />
      </header>

      <main className="main">
        <form className="search-panel" onSubmit={handleSearch}>
          <div className="search-row">
            <div className="field field--grow">
              <label className="label">PRODUCT NAME</label>
              <input className="input" type="text" placeholder="e.g. drill, safety, steel..."
                value={query} onChange={(e) => setQuery(e.target.value)} />
            </div>
            <div className="field">
              <label className="label">CATEGORY</label>
              <select className="input select" value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="">All Categories</option>
                {categories.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>

          <div className="search-row">
            <div className="field">
              <label className="label">MIN PRICE ($)</label>
              <input className="input" type="number" min="0" step="0.01" placeholder="0.00"
                value={minPrice} onChange={(e) => setMinPrice(e.target.value)} />
            </div>
            <div className="field">
              <label className="label">MAX PRICE ($)</label>
              <input className="input" type="number" min="0" step="0.01" placeholder="999.99"
                value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} />
            </div>
            <div className="field field--actions">
              <button type="submit" className="btn btn--primary">
                {loading ? <span className="spinner" /> : "SEARCH"}
              </button>
              <button type="button" className="btn btn--ghost" onClick={handleReset}>RESET</button>
            </div>
          </div>

          {error && <div className="error-banner">⚠ {error}</div>}
        </form>

        <section className="results-section">
          {searched && !loading && (
            <div className="results-header">
              <span className="results-count">{results.length} RESULT{results.length !== 1 ? "S" : ""} FOUND</span>
              <div className="results-line" />
            </div>
          )}

          {loading && (
            <div className="state-box">
              <div className="big-spinner" />
              <p>Searching inventory...</p>
            </div>
          )}

          {!loading && searched && results.length === 0 && (
            <div className="state-box">
              <div className="empty-icon">◎</div>
              <p className="empty-title">No Results Found</p>
              <p className="empty-sub">Try adjusting your search filters</p>
            </div>
          )}

          {!loading && results.length > 0 && (
            <div className="table-wrap">
              <table className="results-table">
                <thead>
                  <tr><th>#</th><th>PRODUCT NAME</th><th>CATEGORY</th><th>PRICE</th><th>STOCK</th></tr>
                </thead>
                <tbody>
                  {results.map((item, i) => (
                    <tr key={item.id} style={{ animationDelay: `${i * 40}ms` }}>
                      <td className="id-cell">{String(item.id).padStart(3, "0")}</td>
                      <td className="name-cell">{item.name}</td>
                      <td><span className="badge">{item.category}</span></td>
                      <td className="price-cell">${item.price.toFixed(2)}</td>
                      <td className={`stock-cell ${item.stock < 100 ? "low" : ""}`}>
                        {item.stock.toLocaleString()}
                        {item.stock < 100 && <span className="low-tag">LOW</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}