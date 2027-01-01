import { useEffect, useState } from "react";

export default function useLiveData() {
  const [data, setData] = useState(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    let socket;
    let reconnectTimer;
    let active = true;

    function connect() {
      if (!active) return;

      socket = new WebSocket(
        "ws://127.0.0.1:8000/ws/live"
      );

      socket.onopen = () => {
        if (active) {
          setConnected(true);
          console.log("Sentinel AI connected");
        }
      };

      socket.onmessage = (event) => {
        if (!active) return;

        try {
          const payload = JSON.parse(event.data);
          setData(payload);
        } catch (error) {
          console.error("Invalid data:", error);
        }
      };

      socket.onerror = () => {
        socket.close();
      };

      socket.onclose = () => {
        if (!active) return;

        setConnected(false);

        reconnectTimer = setTimeout(connect, 3000);
      };
    }

    connect();

    return () => {
      active = false;
      clearTimeout(reconnectTimer);

      if (socket) {
        socket.close();
      }
    };
  }, []);

  return { data, connected };
}