import { createContext, useContext, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { getBookings, getMyAssignedBookings } from "@/api/bookingApi";
import { useAuth } from "@/context/AuthContext";
import { playOrderChime, unlockAudio } from "@/lib/sound";

const NotificationContext = createContext(null);

const POLL_INTERVAL_MS = 8000;

export function NotificationProvider({ children }) {
  const { isAuthenticated, user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [soundMuted, setSoundMuted] = useState(
    () => localStorage.getItem("mygarage_sound_muted") === "true"
  );

  const snapshotRef = useRef(null);
  const userId = user?.id || user?._id || null;
  const userRole = user?.role || null;

  useEffect(() => {
    const onFirstInteraction = () => unlockAudio();
    window.addEventListener("pointerdown", onFirstInteraction, { once: true });
    window.addEventListener("keydown", onFirstInteraction, { once: true });
    return () => {
      window.removeEventListener("pointerdown", onFirstInteraction);
      window.removeEventListener("keydown", onFirstInteraction);
    };
  }, []);

  useEffect(() => {
    if (!isAuthenticated || !userRole || !userId) {
      snapshotRef.current = null;
      setNotifications([]);
      return;
    }

    let cancelled = false;

    const pollBookings = async () => {
      try {
        const res =
          userRole === "mechanic"
            ? await getMyAssignedBookings()
            : await getBookings();
        if (cancelled) return;

        const list = res.bookings || [];
        const nextMap = {};
        list.forEach((b) => {
          nextMap[b._id] = {
            status: b.status,
            assignedMechanicId:
              typeof b.assignedMechanic === "object"
                ? b.assignedMechanic?._id || null
                : b.assignedMechanic || null,
            notifCount: Array.isArray(b.customerNotifications)
              ? b.customerNotifications.length
              : 0,
          };
        });

        const prevMap = snapshotRef.current;
        if (!prevMap) {
          snapshotRef.current = nextMap;
          return;
        }

        const newAlerts = [];

        list.forEach((b) => {
          const prev = prevMap[b._id];
          const vehicleLabel = b.vehicle
            ? `${b.vehicle.make} ${b.vehicle.model}`
            : "Vehicle";

          // 1. Newly created / newly assigned booking
          if (!prev) {
            if (userRole === "admin" || userRole === "receptionist") {
              newAlerts.push({
                title: "New booking request",
                description: `${b.customer?.name || "Customer"} requested ${b.serviceType} (${vehicleLabel})`,
                bookingId: b._id,
              });
            } else if (userRole === "mechanic") {
              newAlerts.push({
                title: "New job assigned",
                description: `${b.serviceType} for ${vehicleLabel}`,
                bookingId: b._id,
              });
            }
            return;
          }

          const currentMechId = nextMap[b._id].assignedMechanicId;
          const mechChanged =
            prev.assignedMechanicId !== currentMechId && Boolean(currentMechId);
          const statusChanged = prev.status !== b.status;
          const currentNotifCount = nextMap[b._id].notifCount;
          const hasNewCustomMessage = currentNotifCount > (prev.notifCount || 0);

          // Combine changes on the same booking into a single clean alert
          if (userRole === "customer") {
            if (hasNewCustomMessage) {
              const latestMsg =
                b.customerNotifications[b.customerNotifications.length - 1];
              newAlerts.push({
                title: `Workshop Update (${b.serviceType})`,
                description: latestMsg?.message || "New message from workshop",
                bookingId: b._id,
              });
            } else if (statusChanged) {
              newAlerts.push({
                title: `Booking ${b.status}`,
                description: `Your ${b.serviceType} (${vehicleLabel}) is now ${b.status}`,
                bookingId: b._id,
              });
            } else if (mechChanged) {
              newAlerts.push({
                title: "Mechanic assigned",
                description: `A mechanic was assigned to your ${b.serviceType} booking`,
                bookingId: b._id,
              });
            }
          } else if (userRole === "mechanic") {
            if (mechChanged && currentMechId === userId) {
              newAlerts.push({
                title: "New job assigned",
                description: `${b.serviceType} for ${vehicleLabel}`,
                bookingId: b._id,
              });
            }
          } else if (userRole === "admin" || userRole === "receptionist") {
            if (
              statusChanged &&
              ["in-progress", "completed", "cancelled"].includes(b.status)
            ) {
              newAlerts.push({
                title: `Booking ${b.status}`,
                description: `${b.serviceType} (${vehicleLabel}) is now ${b.status}`,
                bookingId: b._id,
              });
            }
          }
        });

        snapshotRef.current = nextMap;

        if (newAlerts.length > 0) {
          // Play chime at most once per poll cycle
          playOrderChime();

          const stamped = newAlerts.map((a) => ({
            ...a,
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            createdAt: new Date().toISOString(),
            read: false,
          }));
          setNotifications((prev) => [...stamped, ...prev].slice(0, 25));

          // Show only the most recent alert toast if multiple arrived together
          const latest = newAlerts[0];
          toast.info(latest.title, {
            description:
              newAlerts.length > 1
                ? `${latest.description} (+${newAlerts.length - 1} more)`
                : latest.description,
          });
        }
      } catch {
        // Silent retry on next poll
      }
    };

    pollBookings();
    const timer = setInterval(pollBookings, POLL_INTERVAL_MS);

    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [isAuthenticated, userRole, userId]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  const toggleSound = () => {
    setSoundMuted((prev) => {
      const next = !prev;
      localStorage.setItem("mygarage_sound_muted", String(next));
      if (!next) {
        unlockAudio();
        playOrderChime();
      }
      return next;
    });
  };

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        soundMuted,
        markAllRead,
        clearNotifications,
        toggleSound,
        testChime: () => {
          unlockAudio();
          playOrderChime();
        },
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const ctx = useContext(NotificationContext);
  if (!ctx) {
    throw new Error(
      "useNotifications must be used within a NotificationProvider"
    );
  }
  return ctx;
}
