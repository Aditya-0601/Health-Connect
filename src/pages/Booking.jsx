import { useState } from "react";
import api from "../api/api";

export default function Booking() {
  const [form, setForm] = useState({
    requesterEmail: "",
    providerEmail: "",
    type: "",
    details: {},
  });

  const [msg, setMsg] = useState("");

  const handleTypeChange = (type) => {
    setForm({ ...form, type, details: {} });
  };

  const submitBooking = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post("/booking/create", form);
      setMsg("Booking created successfully! 🎉");
      setForm({
        requesterEmail: "",
        providerEmail: "",
        type: "",
        details: {},
      });
    } catch {
      setMsg("Booking failed ❌");
    }
  };

  const renderDetailsFields = () => {
    switch (form.type) {
      case "blood":
        return (
          <div className="space-y-2">
            <input
              type="text"
              placeholder="Blood Group (O+)"
              onChange={(e) =>
                setForm({
                  ...form,
                  details: { ...form.details, bloodGroup: e.target.value },
                })
              }
              className="border p-2 rounded w-full"
              required
            />
            <input
              type="number"
              placeholder="Units Required"
              onChange={(e) =>
                setForm({
                  ...form,
                  details: { ...form.details, units: e.target.value },
                })
              }
              className="border p-2 rounded w-full"
              required
            />
          </div>
        );

      case "medicine":
        return (
          <div className="space-y-2">
            <input
              type="text"
              placeholder="Medicine Name"
              onChange={(e) =>
                setForm({
                  ...form,
                  details: { ...form.details, medicineName: e.target.value },
                })
              }
              className="border p-2 rounded w-full"
              required
            />
            <input
              type="number"
              placeholder="Quantity"
              onChange={(e) =>
                setForm({
                  ...form,
                  details: { ...form.details, quantity: e.target.value },
                })
              }
              className="border p-2 rounded w-full"
              required
            />
          </div>
        );

      case "bed":
        return (
          <div className="space-y-2">
            <select
              onChange={(e) =>
                setForm({
                  ...form,
                  details: { ...form.details, bedType: e.target.value },
                })
              }
              className="border p-2 rounded w-full"
            >
              <option value="">Select Bed Type</option>
              <option value="ICU">ICU</option>
              <option value="General">General Bed</option>
            </select>

            <input
              type="number"
              placeholder="Days Required"
              onChange={(e) =>
                setForm({
                  ...form,
                  details: { ...form.details, days: e.target.value },
                })
              }
              className="border p-2 rounded w-full"
            />
          </div>
        );

      case "bloodbank":
        return (
          <div className="space-y-2">
            <input
              type="text"
              placeholder="Blood Group"
              onChange={(e) =>
                setForm({
                  ...form,
                  details: { ...form.details, bloodGroup: e.target.value },
                })
              }
              className="border p-2 rounded w-full"
              required
            />
            <input
              type="number"
              placeholder="Units Needed"
              onChange={(e) =>
                setForm({
                  ...form,
                  details: { ...form.details, units: e.target.value },
                })
              }
              className="border p-2 rounded w-full"
              required
            />
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="max-w-lg mx-auto mt-10 bg-white p-6 rounded shadow">
      <h2 className="text-2xl font-bold text-red-600 mb-4 text-center">
        📦 Create Booking
      </h2>

      <form className="space-y-3" onSubmit={submitBooking}>
        <input
          type="email"
          placeholder="Requester Email"
          value={form.requesterEmail}
          onChange={(e) =>
            setForm({ ...form, requesterEmail: e.target.value })
          }
          className="border p-2 rounded w-full"
          required
        />

        <input
          type="email"
          placeholder="Provider Email"
          value={form.providerEmail}
          onChange={(e) =>
            setForm({ ...form, providerEmail: e.target.value })
          }
          className="border p-2 rounded w-full"
          required
        />

        <select
          value={form.type}
          onChange={(e) => handleTypeChange(e.target.value)}
          className="border p-2 rounded w-full"
          required
        >
          <option value="">Select Booking Type</option>
          <option value="blood">Blood Request</option>
          <option value="medicine">Medicine Request</option>
          <option value="bed">Hospital Bed Request</option>
          <option value="bloodbank">Blood Bank Request</option>
        </select>

        {renderDetailsFields()}

        <button
          type="submit"
          className="w-full bg-red-600 text-white py-2 rounded hover:bg-red-700"
        >
          Create Booking
        </button>
      </form>

      {msg && <p className="text-center mt-4">{msg}</p>}
    </div>
  );
}
