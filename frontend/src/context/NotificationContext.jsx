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

  // Map of bookingId -> { status, assignedMechanicId }
  const snapshotRef = useRef(null);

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
    if (!isAuthenticated || !user?.role) {
      snapshotRef.current = null;
      setNotifications([]);
      return;
    }

    let cancelled = false;

    const pushAlert = (title, description, bookingId) => {
      const item = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        title,
        description,
        bookingId,
        createdAt: new Date().toISOString(),
        read: false,
      };
      setNotifications((prev) => [item, ...prev].slice(0, 25));
      playOrderChime();
      toast.info(title, { description });
    };

    const pollBookings = async () => {
      try {
        const res =
          user.role === "mechanic"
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
          };
        });

        const prevMap = snapshotRef.current;
        if (!prevMap) {
          snapshotRef.current = nextMap;
          return;
        }

        // Compare against previous snapshot
        list.forEach((b) => {
          const prev = prevMap[b._id];
          const vehicleLabel = b.vehicle
            ? `${b.vehicle.make} ${b.vehicle.model}`
            : "Vehicle";

          if (!prev) {
            if (user.role === "admin" || user.role === "receptionist") {
              pushAlert(
                "New booking request",
                `${b.customer?.name || "Customer"} requested ${b.serviceType} (${vehicleLabel})`,
                b._id
              );
            } else if (user.role === "mechanic") {
              pushAlert(
                "New job assigned",
                `${b.serviceType} for ${vehicleLabel}`,
                b._id
              );
            }
            return;
          }

          const currentMechId = nextMap[b._id].assignedMechanicId;
          if (prev.assignedMechanicId !== currentMechId && currentMechId) {
            if (user.role === "customer") {
              pushAlert(
                "Mechanic assigned",
                `A mechanic was assigned to your ${b.serviceType} booking`,
                b._id
              );
            } else if (
              user.role === "mechanic" &&
              currentMechId === (user.id || user._id)
            ) {
              pushAlert(
                "New job assigned",
                `${b.serviceType} for ${vehicleLabel}`,
                b._id
              );
            }
          }

          if (prev.status !== b.status) {
            if (user.role === "customer") {
              pushAlert(
                `Booking ${b.status}`,
                `Your ${b.serviceType} (${vehicleLabel}) is now ${b.status}`,
                b._id
              );
            } else if (
              (user.role === "admin" || user.role === "receptionist") &&
              ["in-progress", "completed", "cancelled"].includes(b.status)
            ) {
              pushAlert(
                `Booking ${b.status}`,
                `${b.serviceType} (${vehicleLabel}) is now ${b.status}`,
                b._id
              );
            }
          }
        });

        snapshotRef.current = nextMap;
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
  }, [isAuthenticated, user?.role, user?.id, user?._id]);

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
