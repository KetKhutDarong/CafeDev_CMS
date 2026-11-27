import { io, Socket } from "socket.io-client";

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || window.location.origin;

let socket: Socket | null = null;

export const initiateSocketConnection = (room?: string) => {
	// Avoid infinite reconnect loops on serverless hosts (e.g. Vercel) where WebSockets aren't persistent
	const isVercelHost = window.location.hostname.endsWith(".vercel.app") && !import.meta.env.VITE_SOCKET_URL;
	if (isVercelHost) {
		return null;
	}
	socket = io(SOCKET_URL, {
		reconnectionAttempts: 3,
		timeout: 5000,
	});
	console.log(`Connecting socket...`);
	if (room && socket) socket.emit("join-room", room);
    return socket;
};

export const disconnectSocket = () => {
	console.log("Disconnecting socket...");
	if (socket) socket.disconnect();
};

export const subscribeToNewOrders = (cb: (order: any) => void) => {
	if (!socket) return;
	socket.on("new-order", (order) => {
		console.log("Socket received new order:", order);
		return cb(order);
	});
};

export const subscribeToOrderUpdates = (cb: (order: any) => void) => {
	if (!socket) return;
	socket.on("order-updated", (order) => {
		console.log("Socket received order update:", order);
		return cb(order);
	});
};

export const subscribeToOrderStatus = (cb: (order: any) => void) => {
	if (!socket) return;
	socket.on("order-status-changed", (order) => {
		console.log("Socket received order status change:", order);
		return cb(order);
	});
};

export const joinRoom = (room: string) => {
    if (socket) socket.emit("join-room", room);
};
