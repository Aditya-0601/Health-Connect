import { Link } from "react-router-dom";

export default function Home() {
  return (
    <div className="px-6 mt-10">

      <section className="text-center mt-10">
        <h1 className="text-5xl font-extrabold text-red-600 drop-shadow mb-3">
          🩸 Health Connect
        </h1>
        <p className="text-gray-700 text-lg max-w-2xl mx-auto">
          A unified emergency network connecting donors, hospitals, and pharmacies to save lives with speed and accuracy.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row justify-center gap-4">
          <Link
            to="/donors"
            className="bg-red-600 text-white px-6 py-3 rounded-lg text-lg font-semibold hover:bg-red-700 transition"
          >
            🔍 Find Blood Donor
          </Link>

          <Link
            to="/register"
            className="bg-gray-900 text-white px-6 py-3 rounded-lg text-lg font-semibold hover:bg-black transition"
          >
            📝 Register Now
          </Link>
        </div>
      </section>

      <section className="mt-20">
        <h2 className="text-2xl font-bold text-center mb-6">
          🚑 Quick Emergency Search
        </h2>

        <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">

          <Link
            to="/donors"
            className="bg-white p-5 rounded-lg shadow hover:shadow-lg transition border border-red-200"
          >
            <h3 className="text-red-600 font-bold text-xl mb-2">🩸 Need Blood?</h3>
            <p className="text-gray-600 text-sm">
              Find real-time donors near your city.
            </p>
          </Link>

          <Link
            to="/search/hospitals"
            className="bg-white p-5 rounded-lg shadow hover:shadow-lg transition border-t-4 border-blue-500"
          >
            <h3 className="text-blue-600 font-bold text-xl mb-2">🏥 Nearby Hospitals</h3>
            <p className="text-gray-600 text-sm">
              Check bed & ICU availability instantly.
            </p>
          </Link>

          <Link
            to="/search/pharmacies"
            className="bg-white p-5 rounded-lg shadow hover:shadow-lg transition border-t-4 border-green-500"
          >
            <h3 className="text-green-600 font-bold text-xl mb-2">💊 Pharmacy Search</h3>
            <p className="text-gray-600 text-sm">
              Find emergency medicines & store inventory.
            </p>
          </Link>

        </div>
      </section>

      <section className="mt-20 max-w-5xl mx-auto">
        <h2 className="text-2xl font-bold text-center mb-10">✨ Platform Features</h2>

        <div className="grid md:grid-cols-3 gap-10">

          <div className="bg-white shadow-md rounded-lg p-6 border-t-4 border-red-500 hover:shadow-xl transition">
            <h3 className="text-xl font-bold mb-2">🩸 Real-Time Donor Network</h3>
            <p className="text-gray-600 text-sm">
              Live availability status & quick emergency response across your city.
            </p>
          </div>

          <div className="bg-white shadow-md rounded-lg p-6 border-t-4 border-blue-500 hover:shadow-xl transition">
            <h3 className="text-xl font-bold mb-2">🏥 Hospital Dashboard</h3>
            <p className="text-gray-600 text-sm">
              Manage blood stock, beds, ICU units and receive emergency booking requests.
            </p>
          </div>

          <div className="bg-white shadow-md rounded-lg p-6 border-t-4 border-green-500 hover:shadow-xl transition">
            <h3 className="text-xl font-bold mb-2">💊 Pharmacy Inventory</h3>
            <p className="text-gray-600 text-sm">
              Maintain medicine stock digitally & accept user bookings instantly.
            </p>
          </div>

        </div>
      </section>

      <footer className="mt-24 text-center text-gray-500 text-sm pb-10">
        © {new Date().getFullYear()} Health Connect • Saving Lives Together
      </footer>
    </div>
  );
}
