import { createContext, useState, useEffect, useContext } from "react";
import { socket } from "../socket";

const NotificationContext = createContext();

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    socket.on("bookingCreated", ({ id, requester, provider, type }) => {
      setNotifications((prev) => [
        {
          id: Date.now(),
          type: "created",
          message: `New ${type} booking from ${requester}`,
          time: new Date().toLocaleTimeString(),
          bookingId: id,
        },
        ...prev,
      ]);
    });

    socket.on("bookingUpdated", ({ booking }) => {
      setNotifications((prev) => [
        {
          id: Date.now(),
          type: booking.status,
          message: `Booking ${booking.status.toUpperCase()} by ${booking.provider.email}`,
          time: new Date().toLocaleTimeString(),
          bookingId: booking._id,
        },
        ...prev,
      ]);
    });

    socket.on("bookingCompleted", ({ id, requester, provider }) => {
      setNotifications((prev) => [
        {
          id: Date.now(),
          type: "completed",
          message: `Booking completed between ${requester} and ${provider}`,
          time: new Date().toLocaleTimeString(),
          bookingId: id,
        },
        ...prev,
      ]);
    });

    return () => {
      socket.off("bookingCreated");
      socket.off("bookingUpdated");
      socket.off("bookingCompleted");
    };
  }, []);

  const addNotification = (notification) =>
    setNotifications((prev) => [notification, ...prev]);

  const clearNotifications = () => setNotifications([]);

  return (
    <NotificationContext.Provider
      value={{ notifications, addNotification, clearNotifications }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => useContext(NotificationContext);
