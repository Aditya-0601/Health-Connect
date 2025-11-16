import { useEffect, useState } from "react";
import api from "../api/api";
import { socket } from "../socket";

export default function PharmacyPanel({ email }) {
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newMed, setNewMed] = useState({ name: "", price: "", stock: "" });

  useEffect(() => {
    loadMedicines();

    socket.on("pharmacyUpdated", (payload) => {
      if (payload.email === email) {
        setMedicines(payload.medicines || []);
      }
    });

    return () => socket.off("pharmacyUpdated");
  }, [email]);

  const loadMedicines = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/pharmacy/inventory/${email}`);
      setMedicines(res.data.medicines || []);
    } catch (err) {
      console.error("Failed to load medicines:", err);
    }
    setLoading(false);
  };

  const addMedicine = async () => {
    const { name, price, stock } = newMed;

    if (!name || !price) {
      return alert("Name and Price are required");
    }
    if (price < 0 || stock < 0) {
      return alert("Price and stock cannot be negative");
    }

    try {
      const res = await api.post(`/pharmacy/add`, {
        email,
        name,
        price,
        stock: stock || 0,
      });

      setMedicines(res.data.medicines || []);
      setNewMed({ name: "", price: "", stock: "" });
    } catch (err) {
      console.error("Add medicine failed:", err);
      alert("Unable to add medicine");
    }
  };

  const editMedicine = async (m) => {
    const price = prompt("New price:", m.price);
    const stock = prompt("New stock:", m.stock);

    if (price === null || stock === null) return;

    if (price < 0 || stock < 0) {
      return alert("Values cannot be negative");
    }

    try {
      const res = await api.patch(
        `/pharmacy/update/${email}/${encodeURIComponent(m.name)}`,
        { price, stock }
      );

      setMedicines(res.data.medicines || []);
    } catch (err) {
      console.error("Edit medicine failed:", err);
      alert("Unable to update medicine");
    }
  };

  const deleteMedicine = async (name) => {
    if (!confirm(`Delete ${name}?`)) return;

    try {
      const res = await api.delete(
        `/pharmacy/delete/${email}/${encodeURIComponent(name)}`
      );

      setMedicines(res.data.medicines || []);
    } catch (err) {
      console.error("Delete medicine failed:", err);
      alert("Unable to delete medicine");
    }
  };

  return (
    <div className="bg-white p-4 rounded shadow">
      <h3 className="text-xl font-bold text-green-600 mb-4">
        💊 Pharmacy Inventory
      </h3>

      <div className="flex gap-2 mb-4">
        <input
          type="text"
          placeholder="Medicine"
          value={newMed.name}
          onChange={(e) => setNewMed({ ...newMed, name: e.target.value })}
          className="border p-2 rounded flex-1"
        />

        <input
          type="number"
          placeholder="Price"
          value={newMed.price}
          onChange={(e) => setNewMed({ ...newMed, price: e.target.value })}
          className="border p-2 rounded w-24"
        />

        <input
          type="number"
          placeholder="Stock"
          value={newMed.stock}
          onChange={(e) => setNewMed({ ...newMed, stock: e.target.value })}
          className="border p-2 rounded w-24"
        />

        <button onClick={addMedicine} className="bg-green-600 text-white px-3 rounded">
          Add
        </button>
      </div>

      {loading ? (
        <p className="text-gray-500">Loading medicines...</p>
      ) : medicines.length === 0 ? (
        <p className="text-gray-500">No medicines added yet</p>
      ) : (
        <ul>
          {medicines.map((m, i) => (
            <li key={i} className="flex justify-between py-2 border-b">
              <span>
                {m.name} — ₹{m.price} ({m.stock})
              </span>

              <div className="space-x-2">
                <button
                  onClick={() => editMedicine(m)}
                  className="bg-yellow-400 px-2 py-1 rounded"
                >
                  Edit
                </button>

                <button
                  onClick={() => deleteMedicine(m.name)}
                  className="bg-red-600 text-white px-2 py-1 rounded"
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
