import { Link, useNavigate } from "react-router-dom";
import NotificationBell from "./NotificationBell";

export default function Navbar() {
  const navigate = useNavigate();

  let user = null;
  try {
    user = JSON.parse(localStorage.getItem("user"));
  } catch {
    user = null;
  }

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <nav className="bg-red-600 text-white px-6 py-3 flex justify-between items-center shadow">
      <h1
        className="font-bold text-lg cursor-pointer"
        onClick={() => navigate("/")}
      >
        🩸 Health Connect
      </h1>

      <div className="flex items-center space-x-6">
        <Link to="/" className="hover:text-gray-200">
          Home
        </Link>

        {!user || user.role !== "donor" ? (
          <Link to="/donors" className="hover:text-gray-200">
            Find Donor
          </Link>
        ) : null}

        {user ? (
          <>
            <Link to="/dashboard" className="hover:text-gray-200">
              Dashboard
            </Link>

            <NotificationBell user={user} />

            <button
              onClick={handleLogout}
              className="hover:text-gray-200 transition"
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="hover:text-gray-200">
              Login
            </Link>
            <Link to="/register" className="hover:text-gray-200">
              Register
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}
