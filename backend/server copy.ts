import express from "express";
import http from "http";
import { Server } from "socket.io";
import cors from "cors";
import dotenv from "dotenv";
import {
  connectMobileDB,
  MobileAppSetting,
  MobileSupportMessage,
  MobileUser,
} from "./models/index.js";
import authRoutes from "./routes/authRoutes.js";
import settingsRoutes from "./routes/settingsRoutes.js";
import shopRoutes from "./routes/shopRoutes.js";
import operationsRoutes from "./routes/operationsRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";
import { setIO } from "./socket.js";

dotenv.config();

const app = express();
const server = http.createServer(app);

// Enable JSON parsing & CORS safely with increased limit for base64 profile pictures
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));
app.use(cors());

// Configure standard local environment Fallbacks
const PORT = Number(process.env.PORT || 4000);
const MONGODB_URI =
  process.env.MONGODB_URI ||
  "mongodb+srv://dketkhut_db_user:rwiB9lwGAHv4nC1c@cafedevmobileapps.xtrjcun.mongodb.net/cafedevmobileapps?retryWrites=true&w=majority";

// Real-Time WebSockets setup
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

// Attach Socket.io instance to the Express app namespace so controllers can access it
app.set("io", io);
setIO(io);

io.on("connection", (socket) => {
  console.log("Mobile WebSocket Client connected:", socket.id);

  socket.on("joinLocation", (locationId) => {
    socket.join(locationId);
    console.log(`Socket ${socket.id} joined location ${locationId}`);
  });

  socket.on("disconnect", () => {
    console.log("Mobile WebSocket Client disconnected:", socket.id);
  });
});

// ==========================================
// MOUNTING MODULAR ROUTES
// ==========================================
app.use("/api/auth", authRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api", shopRoutes);
app.use("/api", operationsRoutes);
app.use("/api/ai", aiRoutes);

// Standalone server lifecycle initialization
const startServer = async () => {
  await connectMobileDB(MONGODB_URI);

  // Seed dynamic settings if absent
  const defaultSettings = [
    {
      key: "shopTax",
      value: 10,
      description: "Shop tax percentage (applied at checkout)",
    },
    {
      key: "maintenanceMode",
      value: false,
      description: "Puts the store online checkouts on hold",
    },
    {
      key: "welcomeBanner",
      value:
        "☕ Welcome to CafeDev! Enjoy 20% off on your first order with code WELCOME20! 🎉",
      description: "Welcome banner text shown in client menu/app main screen",
    },
    {
      key: "allowDineIn",
      value: true,
      description: "Allows customers to complete Dine-In table orders",
    },
    {
      key: "supportHotline",
      value: "+855 12 345 678",
      description: "Direct contact support phone/hotline",
    },
    {
      key: "allowQrPayments",
      value: true,
      description: "Enable KHQR self-scan payment method",
    },
    {
      key: "twilioAccountSid",
      value: "",
      description: "Twilio API Account SID for SMS integration",
    },
    {
      key: "twilioAuthToken",
      value: "",
      description: "Twilio API Auth Token for SMS integration",
    },
    {
      key: "twilioFromNumber",
      value: "",
      description: "Twilio purchased or active phone number for sending SMS",
    },
    {
      key: "telegramBotToken",
      value: "",
      description: "Telegram Bot API Token created via @BotFather",
    },
    {
      key: "telegramDefaultChatId",
      value: "",
      description: "Fallback Telegram Chat/Group/Channel ID",
    },
  ];

  for (const s of defaultSettings) {
    const exists = await MobileAppSetting.findOne({ key: s.key });
    if (!exists) {
      await new MobileAppSetting(s).save();
    }
  }

  // Seed a friendly support agent welcome message for any registered Customers
  try {
    const anyMsg = await MobileSupportMessage.findOne();
    if (!anyMsg) {
      let agent = await MobileUser.findOne({ role: "admin" });
      if (!agent) {
        agent = await MobileUser.findOne({ role: "manager" });
      }

      const adminId = agent ? agent._id : "6441b8976b9ee0e72ae96b2c";
      const adminName = agent ? agent.name : "CafeDev Live Host";

      const customers = await MobileUser.find({ role: "customer" });
      for (const cust of customers) {
        await new MobileSupportMessage({
          senderId: adminId,
          senderName: adminName,
          senderRole: "admin",
          message: `Sawbatdee ${cust.name}! Welcome to CafeDev Support Helpdesk. Please write your query here. We answer any questions about orders, payments, promotions, or table reservations in real-time. ☕`,
          customerId: cust._id,
        }).save();
      }
    }
  } catch (e) {
    console.log("Welcome support message seed skipped or user empty:", e);
  }

  server.listen(PORT, "0.0.0.0", () => {
    console.log(
      `CafeDev Mobile API server running on http://localhost:${PORT}`,
    );
  });
};

startServer();
