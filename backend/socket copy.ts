import { Server } from "socket.io";

let io: Server | null = null;

export const setIO = (socketServer: Server) => {
  io = socketServer;
};

export const getIO = () => {
  if (!io) {
    throw new Error("Socket.io not initialized on mobile backend!");
  }
  return io;
};

export const emitOrderUpdate = (order: any) => {
  if (!io) return;

  if (order.locationId) {
    io.to(order.locationId.toString()).emit("orderUpdated", order);
  }

  const customerId = order.customerId || order.userId;
  if (customerId) {
    io.to(customerId.toString()).emit("orderStatusChanged", order);
  }

  io.emit("orderUpdate", order);
};

export const emitNewOrder = (order: any) => {
  if (!io) return;

  if (order.locationId) {
    io.to(order.locationId.toString()).emit("newOrder", order);
  }

  io.emit("orderUpdate", order);
};
