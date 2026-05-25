import { Server } from "socket.io";
import { Server as HttpServer } from "http";

let io: Server;

export const initSocket = (server: HttpServer) => {
  io = new Server(server, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    }
  });

  io.on("connection", (socket) => {
    console.log("Client connected:", socket.id);

    socket.on("join-room", (room) => {
      socket.join(room);
      console.log(`Socket ${socket.id} joined room: ${room}`);
    });

    socket.on("disconnect", () => {
      console.log("Client disconnected:", socket.id);
    });
  });

  return io;
};

export const getIO = () => {
  if (!io) {
    throw new Error("Socket.io not initialized!");
  }
  return io;
};

export const emitOrderUpdate = (order: any) => {
  if (!io) return;
  
  // Emit to staff in that location
  if (order.locationId) {
    io.to(`location_${order.locationId}`).emit("order-updated", order);
  }
  
  // Emit to the specific customer
  const customerId = order.customerId || order.userId;
  if (customerId) {
    io.to(`user_${customerId}`).emit("order-status-changed", order);
  }

  // Broad update for general order view if needed
  io.emit("any-order-updated", order);
};

export const emitNewOrder = (order: any) => {
  if (!io) return;

  // Emit to staff in that location
  if (order.locationId) {
    io.to(`location_${order.locationId}`).emit("new-order", order);
  }
};
