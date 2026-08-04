"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { io } from "socket.io-client";

/**
 * Custom hook for Socket.IO connection
 * @param {Object} options
 * @param {string} options.role - "patient" or "staff"
 * @returns {Object} socket utilities
 */
export function useSocket({ role = "patient" } = {}) {
  const socketRef = useRef(null);
  const [isConnected, setIsConnected] = useState(false);
  const [patientId, setPatientId] = useState(null);

  useEffect(() => {
    // Connect to the Socket.IO server
    const socket = io({
      query: { role },
      transports: ["websocket", "polling"],
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      setIsConnected(true);
      console.log(`[Socket] Connected as ${role}:`, socket.id);
    });

    socket.on("assigned:id", (id) => {
      setPatientId(id);
      console.log("[Socket] Assigned patient ID:", id);
    });

    socket.on("disconnect", () => {
      setIsConnected(false);
      console.log("[Socket] Disconnected");
    });

    socket.on("connect_error", (err) => {
      console.error("[Socket] Connection error:", err.message);
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [role]);

  const emit = useCallback((event, data) => {
    if (socketRef.current?.connected) {
      socketRef.current.emit(event, data);
    }
  }, []);

  const on = useCallback((event, handler) => {
    const socket = socketRef.current;
    if (socket) {
      socket.on(event, handler);
      return () => socket.off(event, handler);
    }
    return () => {};
  }, []);

  const off = useCallback((event, handler) => {
    if (socketRef.current) {
      socketRef.current.off(event, handler);
    }
  }, []);

  return {
    socket: socketRef.current,
    isConnected,
    patientId,
    emit,
    on,
    off,
  };
}
