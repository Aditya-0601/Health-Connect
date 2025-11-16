import { useState } from "react";
import api from "../api/api";
import { useNavigate } from "react-router-dom";

export default function Register() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    role: "donor",
    location: "",
    bloodGroup: "",
    bedsAvailable: "",
  });

  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    let payload = {
      name: formData.name.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      password: formData.password.trim(),
      role: formData.role.trim(),
      location: formData.location.trim(),
    };

    if (formData.role === "donor") {
      payload.bloodGroup = formData.bloodGroup.trim();
    }

    if (formData.role === "hospital") {
      payload.bedsAvailable = Number(formData.bedsAvailable || 0);
    }

    try {
      const res = await api.post("/auth/register", payload);
      setMessage(res.data.message);
      setTimeout(() => navigate("/login"), 1200);
    } catch (err) {
      setMessage(err.response?.data?.message || "Registration failed");
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10 bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-2xl font-bold text-red-600 mb-4 text-center">📝 Register</h2>

      <form onSubmit={handleSubmit} className="space-y-3">
        <input
          type="text"
          name="name"
          placeholder="Full Name"
          value={formData.name}
          onChange={handleChange}
          className="w-full border p-2 rounded"
          required
        />

        <input
          type="email"
          name="email"
          placeholder="Email"
          value={formData.email}
          onChange={handleChange}
          className="w-full border p-2 rounded"
          required
        />

        <input
          type="tel"
          name="phone"
          placeholder="Phone Number"
          value={formData.phone}
          onChange={handleChange}
          className="w-full border p-2 rounded"
          required
        />

        <input
          type="password"
          name="password"
          placeholder="Password"
          value={formData.password}
          onChange={handleChange}
          className="w-full border p-2 rounded"
          required
        />

        <input
          type="text"
          name="location"
          placeholder="City / Location"
          value={formData.location}
          onChange={handleChange}
          className="w-full border p-2 rounded"
          required
        />

        {/* ROLE SELECT */}
        <select
          name="role"
          value={formData.role}
          onChange={handleChange}
          className="w-full border p-2 rounded"
        >
          <option value="donor">Donor 🩸</option>
          <option value="pharmacy">Pharmacy 💊</option>
          <option value="hospital">Hospital 🏥</option>
        </select>

        {/* DONOR EXTRA FIELD */}
        {formData.role === "donor" && (
          <select
            name="bloodGroup"
            value={formData.bloodGroup}
            onChange={handleChange}
            className="w-full border p-2 rounded"
            required
          >
            <option value="">Select Blood Group</option>
            <option value="A+">A+</option>
            <option value="A-">A-</option>
            <option value="B+">B+</option>
            <option value="B-">B-</option>
            <option value="AB+">AB+</option>
            <option value="AB-">AB-</option>
            <option value="O+">O+</option>
            <option value="O-">O-</option>
          </select>
        )}

        {/* HOSPITAL EXTRA FIELD */}
        {formData.role === "hospital" && (
          <input
            type="number"
            name="bedsAvailable"
            placeholder="Available Beds"
            value={formData.bedsAvailable}
            onChange={handleChange}
            className="w-full border p-2 rounded"
            required
          />
        )}

        <button
          type="submit"
          className="w-full bg-red-600 text-white py-2 rounded hover:bg-red-700"
        >
          Register
        </button>
      </form>

      {message && (
        <p className="text-center text-sm mt-4 text-gray-700">{message}</p>
      )}

      <p className="text-center text-sm mt-4">
        Already have an account?{" "}
        <a href="/login" className="text-red-600 font-semibold hover:underline">
          Login
        </a>
      </p>
    </div>
  );
}
