import { io } from "socket.io-client";

console.log("Connecting to http://127.0.0.1:8000...");
const socket = io("http://127.0.0.1:8000", {
  transports: ["websocket", "polling"],
});

socket.on("connect", () => {
  console.log("✅ Successfully connected to socket! Socket ID:", socket.id);

  // Test subscribing
  socket.emit("subscribe:logs", { orgId: "test", service: "test-service" });
  console.log("Emitted subscribe:logs");

  setTimeout(() => {
    socket.disconnect();
    process.exit(0);
  }, 2000);
});

socket.on("connect_error", (err) => {
  console.error("❌ Connection failed:", err.message);
  process.exit(1);
});
