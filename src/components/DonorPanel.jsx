import { useEffect, useState } from "react";
import api from "../api/api";
import { socket } from "../socket";

export default function DonorPanel({ email }) {
  const [donor, setDonor] = useState(null);
  const [bookings, setBookings] = useState([]);

  useEffect(() => {
    if (!email) return;

    loadDonor();
    loadBookings();

    socket.on("donorUpdated", (payload) => {
      if (payload.email === email) loadDonor();
    });

    return () => socket.off("donorUpdated");
  }, [email]);

  const loadDonor = async () => {
    try {
      const res = await api.get(`/donor/${encodeURIComponent(email)}`);
      setDonor(res.data.donor);
    } catch (err) {
      console.error("Error loading donor:", err);
    }
  };

  const loadBookings = async () => {
    try {
      const res = await api.get(`/donor/bookings/${encodeURIComponent(email)}`);
      setBookings(res.data.bookings || []);
    } catch (err) {
      console.error("Error loading donor bookings:", err);
    }
  };

  const toggleAvailability = async () => {
    try {
      const res = await api.patch(`/donor/toggle/${encodeURIComponent(email)}`);
      setDonor((prev) => ({ ...prev, available: res.data.donor.available }));
    } catch (err) {
      console.error("Error toggling availability:", err);
    }
  };

  const updateInfo = async () => {
    const bloodGroup = prompt("New blood group:", donor.bloodGroup);
    const location = prompt("New location:", donor.location);
    const phone = prompt("New phone:", donor.phone);

    try {
      await api.patch(`/donor/update/${encodeURIComponent(email)}`, {
        bloodGroup,
        location,
        phone,
      });
      loadDonor();
    } catch (err) {
      console.error("Error updating donor:", err);
    }
  };

  if (!donor) return <div>Loading donor...</div>;

  return (
    <div className="bg-white p-4 rounded shadow mt-6">
      <h3 className="text-xl font-bold text-red-600 mb-4">🩸 Donor Dashboard</h3>

      <div className="flex justify-between items-center mb-4">
        <div>
          <p><strong>Name:</strong> {donor.name}</p>
          <p><strong>Blood Group:</strong> {donor.bloodGroup}</p>
          <p><strong>Location:</strong> {donor.location}</p>
          <p><strong>Phone:</strong> {donor.phone}</p>
          <p>
            <strong>Status:</strong>{" "}
            <span
              className={`font-semibold ${
                donor.available ? "text-green-600" : "text-gray-500"
              }`}
            >
              {donor.available ? "Available" : "Unavailable"}
            </span>
          </p>
        </div>

        <div className="space-y-2">
          <button
            onClick={toggleAvailability}
            className={`${
              donor.available ? "bg-gray-500" : "bg-green-600"
            } text-white px-3 py-1 rounded`}
          >
            {donor.available ? "Mark Unavailable" : "Mark Available"}
          </button>

          <button
            onClick={updateInfo}
            className="bg-yellow-500 text-white px-3 py-1 rounded"
          >
            Update Info
          </button>
        </div>
      </div>

      <h4 className="text-lg font-semibold mb-2">📋 Donation Requests</h4>

      <ul className="divide-y">
        {bookings.length === 0 ? (
          <p className="text-gray-500 text-sm">No donation requests yet</p>
        ) : (
          bookings.map((b, i) => (
            <li key={i} className="py-2 flex justify-between">
              <span>
                {b.type} — <strong>{b.status.toUpperCase()}</strong>
              </span>
              <span className="text-xs text-gray-500">{b.details?.item}</span>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}
