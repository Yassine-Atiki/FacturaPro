import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const NotificationContext = createContext(null);
const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

export const NotificationProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [toasts, setToasts] = useState([]);

  const addNotification = useCallback((notif) => {
    const item = { id: Date.now(), ...notif, read: false, date: new Date() };
    setNotifications((prev) => [item, ...prev].slice(0, 50));
    setToasts((prev) => [...prev, { ...item, toastId: item.id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.toastId !== item.id));
    }, 5000);
  }, []);

  useEffect(() => {
    if (!isAuthenticated) return undefined;
    const socket = io(SOCKET_URL, { withCredentials: true });
    const events = ['facture:created', 'facture:validated', 'facture:rejected'];
    events.forEach((event) => {
      socket.on(event, (data) => addNotification({ type: event, ...data }));
    });
    return () => { socket.disconnect(); };
  }, [isAuthenticated, addNotification]);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const markAllRead = () => setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));

  return (
    <NotificationContext.Provider value={{ notifications, toasts, unreadCount, markAllRead, addNotification }}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => useContext(NotificationContext);
