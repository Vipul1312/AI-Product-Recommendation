import { useEffect, useState } from "react";
import ProductCard from "./components/ProductCard";
import "./index.css";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

function App() {
  const [products, setProducts] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [preference, setPreference] = useState(
    "I want a phone under $500 with good battery life"
  );
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch(`${API_BASE}/api/products`);
        const data = await response.json();
        setProducts(data);
      } catch (err) {
        setError("Could not load products");
      }
    };

    fetchProducts();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setReason("");

    try {
      const response = await fetch(`${API_BASE}/api/recommend`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ preference })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Something went wrong");
      }

      setRecommendations(data.recommendedProducts || []);
      setReason(data.reason || "");
    } catch (err) {
      setError(err.message);
      setRecommendations([]);
    } finally {
      setLoading(false);
    }
  };

  const recommendedIds = new Set(recommendations.map((item) => item.id));

  return (
    <div className="page">
      <header className="hero">
        <h1>AI Product Recommendation System</h1>
        <p>
          Enter your preference and get AI-powered product suggestions from the
          existing product list.
        </p>
      </header>

      <section className="panel">
        <form onSubmit={handleSubmit} className="form">
          <label htmlFor="preference">Your Preference</label>
          <input
            id="preference"
            type="text"
            value={preference}
            onChange={(e) => setPreference(e.target.value)}
            placeholder='Example: "I want a phone under $500"'
          />
          <button type="submit" disabled={loading}>
            {loading ? "Getting Recommendations..." : "Get Recommendations"}
          </button>
        </form>

        {error && <p className="error">{error}</p>}

        {reason && (
          <div className="reasonBox">
            <h2>Why these products?</h2>
            <p>{reason}</p>
          </div>
        )}
      </section>

      {recommendations.length > 0 && (
        <section>
          <h2>Recommended Products</h2>
          <div className="grid">
            {recommendations.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                highlighted={true}
              />
            ))}
          </div>
        </section>
      )}

      <section>
        <h2>All Products</h2>
        <div className="grid">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              highlighted={recommendedIds.has(product.id)}
            />
          ))}
        </div>
      </section>
    </div>
  );
}

export default App;
