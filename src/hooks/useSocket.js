"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Pusher from "pusher-js";

// Enable logging in development
if (process.env.NODE_ENV !== "production") {
  Pusher.logToConsole = true;
}

/**
 * Custom hook for real-time sync using Pusher (interchangeable with useSocket)
 * @param {Object} options
 * @param {string} options.role - "patient" or "staff"
 * @returns {Object} real-time utilities
 */
export function useSocket({ role = "patient" } = {}) {
  const [isConnected, setIsConnected] = useState(false);
  const [patientId, setPatientId] = useState(null);
  const pusherRef = useRef(null);
  const channelRef = useRef(null);
  const handlersRef = useRef([]);

  // Generate patientId client-side for Pusher
  useEffect(() => {
    if (role === "patient") {
      const savedId = sessionStorage.getItem("patient_id");
      if (savedId) {
        setPatientId(savedId);
      } else {
        const newId = `PAT-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
        sessionStorage.setItem("patient_id", newId);
        setPatientId(newId);
      }
    }
  }, [role]);

  useEffect(() => {
    const key = process.env.NEXT_PUBLIC_PUSHER_KEY || "188f0f306e588e66c9c7"; // Fallback key
    const cluster = process.env.NEXT_PUBLIC_PUSHER_CLUSTER || "ap1";

    const pusher = new Pusher(key, {
      cluster,
      forceTLS: true,
    });

    pusherRef.current = pusher;

    pusher.connection.bind("connected", () => {
      setIsConnected(true);
      console.log(`[Pusher] Connected as ${role}`);
    });

    pusher.connection.bind("disconnected", () => {
      setIsConnected(false);
      console.log("[Pusher] Disconnected");
    });

    // Subscribe to shared channel
    const channel = pusher.subscribe("patient-channel");
    channelRef.current = channel;

    // Re-bind all existing handlers if pusher reconnects
    handlersRef.current.forEach(({ event, handler }) => {
      channel.bind(event, handler);
    });

    return () => {
      channel.unbind_all();
      pusher.unsubscribe("patient-channel");
      pusher.disconnect();
    };
  }, [role]);

  // Send disconnect event when patient closes tab / navigates away
  useEffect(() => {
    if (role !== "patient") return;

    const sendDisconnect = () => {
      if (!patientId) return;
      const payload = JSON.stringify({
        event: "patient:disconnect",
        patientId,
      });
      // Use Blob with JSON content type so the server can parse it
      const blob = new Blob([payload], { type: "application/json" });
      navigator.sendBeacon("/api/realtime", blob);
    };

    const handleBeforeUnload = () => {
      sendDisconnect();
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [role, patientId]);

  // Fetch initial patient list for staff
  useEffect(() => {
    if (role === "staff") {
      fetch("/api/realtime")
        .then((res) => res.json())
        .then((data) => {
          // Find the handler for 'patients:list' and trigger it
          const listHandler = handlersRef.current.find(
            (h) => h.event === "patients:list"
          );
          if (listHandler) {
            listHandler.handler(data);
          }
        })
        .catch((err) => console.error("[Pusher] Error fetching initial list:", err));
    }
  }, [role, isConnected]);

  // Emit event via HTTP POST to our Next.js API route
  const emit = useCallback(
    async (event, data) => {
      try {
        const payload = {
          event,
          patientId: data.patientId || patientId,
          formData: data.formData,
          completion: data.completion,
          status: data.status,
        };

        // If patientId is not inside data, add it
        if (!payload.patientId && patientId) {
          payload.patientId = patientId;
        }

        await fetch("/api/realtime", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        });
      } catch (err) {
        console.error("[Pusher] Emit failed:", err);
      }
    },
    [patientId]
  );

  // Bind listener to the channel
  const on = useCallback((event, handler) => {
    // Add to local handlers to track
    handlersRef.current.push({ event, handler });

    // Bind to Pusher channel if available
    if (channelRef.current) {
      channelRef.current.bind(event, handler);
    }

    // Return unbind function
    return () => {
      handlersRef.current = handlersRef.current.filter(
        (h) => !(h.event === event && h.handler === handler)
      );
      if (channelRef.current) {
        channelRef.current.unbind(event, handler);
      }
    };
  }, []);

  const off = useCallback((event, handler) => {
    handlersRef.current = handlersRef.current.filter(
      (h) => !(h.event === event && h.handler === handler)
    );
    if (channelRef.current) {
      channelRef.current.unbind(event, handler);
    }
  }, []);

  return {
    isConnected,
    patientId,
    emit,
    on,
    off,
  };
}
