import { useEffect, useState } from "react";
import { socket } from "../socket";
import { useNotifications } from "../context/NotificationContext";

export default function NotificationBell({ user }) {
  const { notifications, addNotification } = useNotifications();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!user) return;

    socket.on("bookingCreated", ({ booking }) => {
      if (
        booking.requester.email === user.email ||
        booking.provider.email === user.email
      ) {
        addNotification({
          message: `New ${booking.type} request from ${booking.requester.name}`,
          type: "created",
          bookingId: booking._id,
        });
      }
    });

    socket.on("bookingUpdated", ({ booking }) => {
      if (
        booking.requester.email === user.email ||
        booking.provider.email === user.email
      ) {
        addNotification({
          message: `Booking ${booking.status}`,
          type: booking.status,
          bookingId: booking._id,
        });
      }
    });

    socket.on("bookingCompleted", (payload) => {
      if (
        payload.requester === user.email ||
        payload.provider === user.email
      ) {
        addNotification({
          message: `Booking completed successfully`,
          type: "completed",
          bookingId: payload.id,
        });
      }
    });

    return () => {
      socket.off("bookingCreated");
      socket.off("bookingUpdated");
      socket.off("bookingCompleted");
    };
  }, [user, addNotification]);

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="relative text-white focus:outline-none"
      >
        <span className="text-2xl">🔔</span>
        {notifications.length > 0 && (
          <span className="absolute -top-1 -right-2 bg-yellow-400 text-black text-xs font-bold rounded-full px-1">
            {notifications.length}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-64 bg-white text-black rounded shadow-lg z-50 max-h-72 overflow-y-auto">
          <div className="p-2 border-b font-semibold bg-gray-100 text-center">
            Notifications
          </div>

          {notifications.length === 0 ? (
            <div className="p-3 text-gray-500 text-sm text-center">
              No notifications yet
            </div>
          ) : (
            notifications.map((n, i) => (
              <div
                key={i}
                className="p-2 border-b hover:bg-gray-100 cursor-pointer text-sm"
              >
                {n.message}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
