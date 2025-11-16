import { useEffect, useState } from "react";
import api from "../api/api";
import { socket } from "../socket";

export default function HospitalPanel({ email }) {
  const [hospital, setHospital] = useState(null);
  const [stocks, setStocks] = useState([]);

  useEffect(() => {
    if (!email) return;

    loadHospital();

    socket.on("hospitalUpdated", (payload) => {
      if (payload.email === email) loadHospital();
    });

    return () => socket.off("hospitalUpdated");
  }, [email]);

  const loadHospital = async () => {
    try {
      const res = await api.get(`/hospital/info/${encodeURIComponent(email)}`);
      setHospital(res.data.hospital);
      setStocks(res.data.hospital.bloodStock || []);
    } catch (err) {
      console.error(err);
    }
  };

  const addStock = async (group, units) => {
    try {
      await api.post(`/hospital/update-stock`, {
        email,
        group,
        units,
      });
      loadHospital();
    } catch (err) {
      console.error(err);
    }
  };

  const editStock = async (group, units) => {
    try {
      await api.patch(
        `/hospital/stock/${encodeURIComponent(email)}/${encodeURIComponent(
          group
        )}`,
        { units }
      );
      loadHospital();
    } catch (err) {
      console.error(err);
    }
  };

  const deleteStock = async (group) => {
    try {
      await api.delete(
        `/hospital/stock/${encodeURIComponent(email)}/${encodeURIComponent(
          group
        )}`
      );
      loadHospital();
    } catch (err) {
      console.error(err);
    }
  };

  if (!hospital) return <div>Loading...</div>;

  return (
    <div className="bg-white p-4 rounded shadow mt-6">
      <h2 className="text-xl font-bold text-red-600">🏥 Hospital Panel</h2>

      <div className="mt-3">
        <p>
          <strong>Name:</strong> {hospital.name}
        </p>
        <p>
          <strong>Location:</strong> {hospital.location}
        </p>
        <p>
          <strong>Beds Available:</strong> {hospital.bedsAvailable}
        </p>
      </div>

      <h3 className="mt-5 text-lg font-semibold">🩸 Blood Stock</h3>

      <ul className="mt-2">
        {Array.isArray(stocks) && stocks.length > 0 ? (
          stocks.map((s, i) => (
            <li key={i} className="py-1">
              {s.group} — {s.units} units
            </li>
          ))
        ) : (
          <p className="text-gray-500 text-sm">No stock data available</p>
        )}
      </ul>
    </div>
  );
}
