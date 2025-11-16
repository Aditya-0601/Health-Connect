import { useState } from "react";
import api from "../api/api";

export default function SearchPage({ type }) {
  const [location, setLocation] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const search = async () => {
    setError("");
    setResults([]);
    setLoading(true);

    try {
      const res = await api.get(
        `/search/resources?type=${type}&location=${encodeURIComponent(location)}`
      );
      setResults(res.data.results || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to fetch results");
    }

    setLoading(false);
  };

  return (
    <div className="max-w-xl mx-auto mt-10 bg-white p-6 rounded shadow">
      <h2 className="text-2xl font-bold text-center mb-5">
        🔍 Search{" "}
        {type === "hospital"
          ? "Hospitals"
          : type === "pharmacy"
          ? "Pharmacies"
          : "Blood Banks"}
      </h2>

      <div className="space-y-3">
        <input
          type="text"
          placeholder="Enter city (e.g., Delhi)"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className="w-full border p-2 rounded"
        />

        <button
          onClick={search}
          className="bg-red-600 text-white py-2 rounded w-full"
        >
          Search
        </button>
      </div>

      {loading && <p className="text-center mt-4">Searching...</p>}
      {error && <p className="text-center text-red-600 mt-4">{error}</p>}

      <ul className="mt-4 divide-y">
        {results.map((place, i) => (
          <li key={i} className="py-3">
            <h3 className="font-bold">{place.name}</h3>
            <p className="text-gray-600">{place.address}</p>
            <p className="text-xs text-gray-500">
              ⭐ {place.rating} — {place.open_now ? "Open" : "Closed"}
            </p>
          </li>
        ))}
      </ul>

      {results.length === 0 && !loading && !error && (
        <p className="text-gray-500 text-center mt-4">No results</p>
      )}
    </div>
  );
}
