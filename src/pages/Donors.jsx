import { useState } from "react";
import api from "../api/api";

export default function Donors() {
  const [bloodGroup, setBloodGroup] = useState("");
  const [location, setLocation] = useState("");
  const [donors, setDonors] = useState([]);
  const [error, setError] = useState("");

  const handleSearch = async () => {
    setError("");
    setDonors([]);

    try {
      const res = await api.get(
        `/donor/search/find?bloodGroup=${encodeURIComponent(
          bloodGroup
        )}&location=${encodeURIComponent(location)}`
      );

      const list = res.data.donors || [];
      setDonors(list);

      if (list.length === 0) {
        setError("No donors found for this criteria.");
      }
    } catch (err) {
      setError("No donors found or server error.");
    }
  };

  return (
    <div className="max-w-xl mx-auto mt-10">
      <h2 className="text-2xl font-semibold text-red-600 mb-4 text-center">
        🔍 Find Blood Donor
      </h2>

      <div className="flex gap-2 mb-4">
        <input
          type="text"
          placeholder="Blood Group (e.g., O+)"
          value={bloodGroup}
          onChange={(e) => setBloodGroup(e.target.value)}
          className="flex-1 border p-2 rounded"
        />

        <input
          type="text"
          placeholder="City / Location"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className="flex-1 border p-2 rounded"
        />

        <button
          onClick={handleSearch}
          className="bg-red-600 text-white px-4 rounded"
        >
          Search
        </button>
      </div>

      {error && (
        <p className="text-red-600 text-center mb-3 text-sm">{error}</p>
      )}

      {donors.length > 0 ? (
        <ul className="divide-y divide-gray-300">
          {donors.map((d) => (
            <li key={d._id} className="p-3">
              <h3 className="font-semibold">{d.name}</h3>
              <p>
                {d.bloodGroup} — {d.location}
              </p>
              <p className="text-sm text-gray-600">{d.phone}</p>

              <span
                className={`text-xs font-semibold px-2 py-1 rounded inline-block mt-2 ${
                  d.available
                    ? "bg-green-200 text-green-700"
                    : "bg-gray-300 text-gray-700"
                }`}
              >
                {d.available ? "Available" : "Not Available"}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        !error && <p className="text-gray-500 text-center">No donors to display</p>
      )}
    </div>
  );
}
