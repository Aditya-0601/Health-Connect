import { useEffect, useState } from "react";
import PharmacyPanel from "../components/PharmacyPanel";
import HospitalPanel from "../components/HospitalPanel";
import DonorPanel from "../components/DonorPanel";
import api from "../api/api";

export default function Dashboard() {
  const user = JSON.parse(localStorage.getItem("user"));
  const [data, setData] = useState({
    pending: [],
    accepted: [],
    rejected: [],
    completed: [],
  });

  const [loading, setLoading] = useState(true);
  const [dashError, setDashError] = useState("");

  useEffect(() => {
    if (!user) return;

    const fetchData = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/booking/dashboard/${user.email}`);

        setData({
          pending: res.data.pending || [],
          accepted: res.data.accepted || [],
          rejected: res.data.rejected || [],
          completed: res.data.completed || [],
        });
      } catch (err) {
        setDashError("Failed to load booking dashboard");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  if (!user)
    return <div className="p-5 text-center text-red-600">Please log in.</div>;

  return (
    <div className="p-4 max-w-4xl mx-auto">
      <div className="bg-white shadow p-4 rounded mb-6">
        <h2 className="text-2xl font-semibold">
          Welcome, <span className="text-red-600">{user.name}</span>
        </h2>
        <p className="text-gray-600 text-sm mt-1">
          Role: <strong className="capitalize">{user.role}</strong>
        </p>
      </div>

      {user.role === "pharmacy" && <PharmacyPanel email={user.email} />}
      {user.role === "hospital" && <HospitalPanel email={user.email} />}
      {user.role === "donor" && <DonorPanel email={user.email} />}

      <div className="mt-8 bg-white p-5 rounded shadow">
        <h3 className="text-xl font-bold mb-4">📊 Your Booking Overview</h3>

        {loading && <p className="text-gray-500 text-sm">Loading dashboard…</p>}

        {dashError && (
          <p className="text-red-600 text-sm">{dashError}</p>
        )}

        {!loading && !dashError && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center mt-4">
            <div className="bg-yellow-100 text-yellow-800 p-3 rounded shadow-sm">
              <p className="font-bold text-lg">{data.pending.length}</p>
              <p className="text-sm">Pending</p>
            </div>

            <div className="bg-green-100 text-green-800 p-3 rounded shadow-sm">
              <p className="font-bold text-lg">{data.accepted.length}</p>
              <p className="text-sm">Accepted</p>
            </div>

            <div className="bg-red-100 text-red-800 p-3 rounded shadow-sm">
              <p className="font-bold text-lg">{data.rejected.length}</p>
              <p className="text-sm">Rejected</p>
            </div>

            <div className="bg-blue-100 text-blue-800 p-3 rounded shadow-sm">
              <p className="font-bold text-lg">{data.completed.length}</p>
              <p className="text-sm">Completed</p>
            </div>
          </div>
        )}
      </div>

      <div className="mt-8 bg-white p-5 rounded shadow">
        <h3 className="text-lg font-semibold mb-3">📁 Recent Bookings</h3>

        {loading && <p className="text-gray-500 text-sm">Loading…</p>}

        {!loading && [...data.pending, ...data.accepted].length === 0 && (
          <p className="text-gray-500 text-sm">No recent bookings</p>
        )}

        {!loading && (
          <ul className="divide-y">
            {[...data.pending, ...data.accepted].map((b) => (
              <li key={b._id} className="py-2 flex justify-between items-center">
                <div>
                  <p className="font-medium capitalize">{b.type} request</p>
                  <p className="text-xs text-gray-500">
                    From: {b.requester?.email} → To: {b.provider?.email}
                  </p>
                </div>

                <span
                  className={`text-xs px-3 py-1 rounded-full ${
                    b.status === "pending"
                      ? "bg-yellow-200 text-yellow-800"
                      : "bg-green-200 text-green-800"
                  }`}
                >
                  {b.status}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
