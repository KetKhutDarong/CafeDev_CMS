var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// backend/app.ts
var app_exports = {};
__export(app_exports, {
  app: () => app,
  createApp: () => createApp,
  default: () => app_default
});
module.exports = __toCommonJS(app_exports);
var import_dotenv2 = __toESM(require("dotenv"), 1);
var import_express19 = __toESM(require("express"), 1);
var import_path = __toESM(require("path"), 1);
var import_fs = __toESM(require("fs"), 1);
var import_cors = __toESM(require("cors"), 1);

// backend/routes/authRoutes.ts
var import_express = __toESM(require("express"), 1);

// backend/config.ts
var import_dotenv = __toESM(require("dotenv"), 1);
import_dotenv.default.config();
var JWT_SECRET = process.env.JWT_SECRET || "default_secret";
var MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/cafe-management";
var PORT = process.env.PORT || 3e3;

// backend/controllers/AuthController.ts
var import_jsonwebtoken = __toESM(require("jsonwebtoken"), 1);
var import_bcryptjs = __toESM(require("bcryptjs"), 1);
var import_google_auth_library = require("google-auth-library");
var import_axios = __toESM(require("axios"), 1);

// backend/db.ts
var import_dns = __toESM(require("dns"), 1);
var import_mongoose = __toESM(require("mongoose"), 1);
var connectPromise = null;
var connectDB = async () => {
  if (import_mongoose.default.connection.readyState === 1) {
    return import_mongoose.default;
  }
  if (connectPromise) {
    return connectPromise;
  }
  try {
    if (!process.env.VERCEL && MONGODB_URI.startsWith("mongodb+srv://")) {
      import_dns.default.setServers(["8.8.8.8", "1.1.1.1"]);
    }
    connectPromise = import_mongoose.default.connect(MONGODB_URI);
    await connectPromise;
    console.log("MongoDB Connected Successfully");
    return import_mongoose.default;
  } catch (error) {
    connectPromise = null;
    console.error("MongoDB Connection Error:", error);
    if (!process.env.VERCEL) {
      process.exit(1);
    }
    throw error;
  }
};
var locationSchema = new import_mongoose.default.Schema({
  name: { type: String, required: true },
  address: { type: String, required: true },
  addressUrl: String,
  phone: String,
  hours: String,
  image: String,
  status: { type: String, enum: ["Active", "Inactive"], default: "Active" }
}, { timestamps: true });
var userSchema = new import_mongoose.default.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ["admin", "manager", "cashier", "barista", "customer"], default: "customer" },
  locationId: { type: import_mongoose.default.Schema.Types.ObjectId, ref: "Location" },
  image: String,
  phone: String,
  bio: String,
  status: { type: String, enum: ["Active", "On Break", "Inactive"], default: "Active" },
  hourlyRate: { type: Number, default: 0 },
  totalHours: { type: Number, default: 0 },
  schedule: [{
    day: { type: String, enum: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] },
    startTime: String,
    endTime: String,
    enabled: { type: Boolean, default: false }
  }],
  permissions: {
    manageOrders: { type: Boolean },
    manageInventory: { type: Boolean },
    manageEmployees: { type: Boolean },
    viewReports: { type: Boolean },
    manageMenu: { type: Boolean },
    manageTables: { type: Boolean },
    manageSupport: { type: Boolean }
  },
  locationIds: [{ type: import_mongoose.default.Schema.Types.ObjectId, ref: "Location" }],
  points: { type: Number, default: 0 },
  totalSpent: { type: Number, default: 0 },
  lastVisit: Date,
  membershipLevel: { type: String, enum: ["Bronze", "Silver", "Gold", "Platinum"], default: "Bronze" },
  isPhoneVerified: { type: Boolean, default: false },
  isEmailVerified: { type: Boolean, default: false },
  twoFactorEnabled: { type: Boolean, default: false },
  twoFactorSecret: { type: String },
  backupCodes: [{ type: String }],
  notificationPreferences: {
    orderAlerts: { type: Boolean, default: true },
    inventoryAlerts: { type: Boolean, default: true },
    staffMessages: { type: Boolean, default: false },
    dailyReports: { type: Boolean, default: true }
  }
}, { timestamps: true });
var categorySchema = new import_mongoose.default.Schema({
  name: { type: String, required: true },
  icon: String
}, { timestamps: true });
var menuItemSchema = new import_mongoose.default.Schema({
  name: { type: String, required: true },
  nameKm: String,
  description: String,
  descriptionKm: String,
  price: { type: Number, required: true },
  category: String,
  image: String,
  locationId: { type: import_mongoose.default.Schema.Types.ObjectId, ref: "Location" },
  // Optional: if menu items are location-specific
  status: { type: String, enum: ["Active", "Sold Out"], default: "Active" },
  variants: [{ name: String, price: Number }],
  modifiers: [{ name: String, price: Number }],
  ingredients: [{
    inventoryId: { type: import_mongoose.default.Schema.Types.ObjectId, ref: "Inventory" },
    name: String,
    quantity: Number
  }],
  isPromotion: { type: Boolean, default: false },
  promotionPrice: Number,
  promotionLabel: String
}, { timestamps: true });
var orderSchema = new import_mongoose.default.Schema({
  orderNumber: { type: String, required: true, unique: true },
  customerId: { type: import_mongoose.default.Schema.Types.ObjectId, ref: "User" },
  locationId: { type: import_mongoose.default.Schema.Types.ObjectId, ref: "Location" },
  customerName: String,
  items: [{
    menuItem: { type: import_mongoose.default.Schema.Types.ObjectId, ref: "MenuItem" },
    name: String,
    nameKm: String,
    quantity: Number,
    price: Number,
    category: String,
    image: String,
    selectedVariant: { name: String, price: Number },
    selectedModifiers: [{ name: String, price: Number }],
    customizations: Map
  }],
  subtotal: Number,
  tax: Number,
  discount: { type: Number, default: 0 },
  promoCode: String,
  total: Number,
  status: { type: String, enum: ["Pending", "Preparing", "Ready", "Completed", "Cancelled"], default: "Pending" },
  paymentStatus: { type: String, enum: ["Pending", "Paid", "Failed", "Refunded"], default: "Pending" },
  paymentMethod: { type: String, enum: ["Cash", "Card", "KHQR", "Gift Card"], default: "Cash" },
  type: { type: String, enum: ["Dine-in", "Takeaway"], default: "Dine-in" },
  table: String,
  cashierId: { type: import_mongoose.default.Schema.Types.ObjectId, ref: "User" },
  baristaId: { type: import_mongoose.default.Schema.Types.ObjectId, ref: "User" },
  inventoryDeducted: { type: Boolean, default: false }
}, { timestamps: true });
var inventorySchema = new import_mongoose.default.Schema({
  name: { type: String, required: true },
  quantity: { type: Number, required: true },
  unit: String,
  locationId: { type: import_mongoose.default.Schema.Types.ObjectId, ref: "Location" },
  threshold: { type: Number, default: 10 },
  maxQuantity: { type: Number, default: 100 },
  sku: String,
  status: { type: String, enum: ["In Stock", "Low Stock", "Out of Stock"], default: "In Stock" },
  category: String,
  lastRestocked: Date,
  supplier: String
}, { timestamps: true });
var inventoryLogSchema = new import_mongoose.default.Schema({
  inventoryId: { type: import_mongoose.default.Schema.Types.ObjectId, ref: "Inventory" },
  itemName: String,
  amount: Number,
  previousQuantity: Number,
  newQuantity: Number,
  type: { type: String, enum: ["in", "out"] },
  reason: String,
  locationId: { type: import_mongoose.default.Schema.Types.ObjectId, ref: "Location" },
  orderId: { type: import_mongoose.default.Schema.Types.ObjectId, ref: "Order" },
  userId: { type: import_mongoose.default.Schema.Types.ObjectId, ref: "User" },
  userName: String
}, { timestamps: true });
var customerSchema = new import_mongoose.default.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phone: String,
  locationId: { type: import_mongoose.default.Schema.Types.ObjectId, ref: "Location" },
  locationIds: [{ type: import_mongoose.default.Schema.Types.ObjectId, ref: "Location" }],
  points: { type: Number, default: 0 },
  totalSpent: { type: Number, default: 0 },
  lastVisit: Date,
  membershipLevel: { type: String, enum: ["Bronze", "Silver", "Gold", "Platinum"], default: "Bronze" }
}, { timestamps: true });
var tableSchema = new import_mongoose.default.Schema({
  number: { type: String, required: true },
  locationId: { type: import_mongoose.default.Schema.Types.ObjectId, ref: "Location" },
  capacity: { type: Number, required: true },
  status: { type: String, enum: ["Available", "Occupied", "Reserved", "Cleaning"], default: "Available" },
  currentOrderId: { type: import_mongoose.default.Schema.Types.ObjectId, ref: "Order" }
}, { timestamps: true });
tableSchema.index({ number: 1, locationId: 1 }, { unique: true });
var settingsSchema = new import_mongoose.default.Schema({
  key: { type: String, required: true, unique: true },
  value: { type: import_mongoose.default.Schema.Types.Mixed, required: true }
}, { timestamps: true });
var redemptionSchema = new import_mongoose.default.Schema({
  userId: { type: import_mongoose.default.Schema.Types.ObjectId, ref: "User", required: true },
  userName: String,
  locationId: { type: import_mongoose.default.Schema.Types.ObjectId, ref: "Location" },
  rewardName: { type: String, required: true },
  cost: { type: Number, required: true },
  status: { type: String, enum: ["Pending", "Claimed", "Cancelled"], default: "Pending" },
  redeemedAt: { type: Date, default: Date.now },
  claimedAt: Date
}, { timestamps: true });
var notificationSchema = new import_mongoose.default.Schema({
  userId: { type: import_mongoose.default.Schema.Types.ObjectId, ref: "User" },
  locationId: { type: import_mongoose.default.Schema.Types.ObjectId, ref: "Location" },
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: { type: String, enum: ["info", "success", "warning", "error"], default: "info" },
  category: { type: String, enum: ["order", "inventory", "message", "report", "system"], default: "system" },
  read: { type: Boolean, default: false },
  link: String
}, { timestamps: true });
var giftCardSchema = new import_mongoose.default.Schema({
  cardNumber: { type: String, required: true, unique: true },
  pin: { type: String, required: true },
  balance: { type: Number, required: true, default: 0 },
  status: { type: String, enum: ["Active", "Inactive", "Expired"], default: "Active" },
  expiryDate: Date,
  userId: { type: import_mongoose.default.Schema.Types.ObjectId, ref: "User" }
  // Optional: link to a user
}, { timestamps: true });
var supportRequestSchema = new import_mongoose.default.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  subject: { type: String, required: true },
  message: { type: String, required: true },
  category: { type: String, default: "order" },
  status: { type: String, enum: ["Open", "Pending", "Resolved", "Closed"], default: "Open" },
  userId: { type: import_mongoose.default.Schema.Types.ObjectId, ref: "User" }
}, { timestamps: true });
var feedbackSchema = new import_mongoose.default.Schema({
  orderId: { type: import_mongoose.default.Schema.Types.ObjectId, ref: "Order" },
  orderNumber: String,
  customerId: { type: import_mongoose.default.Schema.Types.ObjectId, ref: "User" },
  customerName: String,
  locationId: { type: import_mongoose.default.Schema.Types.ObjectId, ref: "Location" },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: String,
  status: { type: String, enum: ["New", "Reviewed", "Archived"], default: "New" }
}, { timestamps: true });
var stockTransferSchema = new import_mongoose.default.Schema({
  fromLocationId: { type: import_mongoose.default.Schema.Types.ObjectId, ref: "Location", required: true },
  toLocationId: { type: import_mongoose.default.Schema.Types.ObjectId, ref: "Location", required: true },
  items: [{
    itemId: { type: import_mongoose.default.Schema.Types.ObjectId, ref: "Inventory", required: true },
    name: String,
    quantity: { type: Number, required: true },
    unit: String
  }],
  status: { type: String, enum: ["Requested", "Pending", "In Transit", "Completed", "Cancelled"], default: "Requested" },
  requestedBy: { type: import_mongoose.default.Schema.Types.ObjectId, ref: "User" },
  approvedBy: { type: import_mongoose.default.Schema.Types.ObjectId, ref: "User" },
  shippedAt: Date,
  receivedAt: Date,
  reason: String,
  notes: String
}, { timestamps: true });
var promotionSchema = new import_mongoose.default.Schema({
  name: { type: String, required: true },
  nameKm: String,
  description: String,
  descriptionKm: String,
  type: { type: String, enum: ["percentage", "fixed", "bogo"], required: true },
  value: { type: Number, default: 0 },
  targetType: { type: String, enum: ["category", "item", "all"], required: true },
  targetIds: [String],
  daysOfWeek: [Number],
  // 0-6 (Sunday-Saturday)
  startTime: String,
  // "HH:mm" format
  endTime: String,
  // "HH:mm" format
  isActive: { type: Boolean, default: true },
  locationId: { type: import_mongoose.default.Schema.Types.ObjectId, ref: "Location" }
}, { timestamps: true });
var couponSchema = new import_mongoose.default.Schema({
  code: { type: String, required: true, unique: true },
  description: String,
  type: { type: String, enum: ["percentage", "fixed", "bogo", "first_order"], required: true },
  value: { type: Number, default: 0 },
  // percentage or fixed amount
  minOrderAmount: { type: Number, default: 0 },
  maxDiscount: Number,
  startDate: Date,
  endDate: Date,
  active: { type: Boolean, default: true },
  usageLimit: Number,
  usageCount: { type: Number, default: 0 },
  locationId: { type: import_mongoose.default.Schema.Types.ObjectId, ref: "Location" }
}, { timestamps: true });
var verificationSchema = new import_mongoose.default.Schema({
  userId: { type: import_mongoose.default.Schema.Types.ObjectId, ref: "User" },
  email: { type: String },
  phone: { type: String },
  otp: { type: String, required: true },
  type: { type: String, enum: ["email", "phone", "password-reset"], default: "email" },
  expiry: { type: Date, required: true },
  verified: { type: Boolean, default: false }
}, { timestamps: true });
var Location = import_mongoose.default.model("Location", locationSchema);
var User = import_mongoose.default.model("User", userSchema);
var Category = import_mongoose.default.model("Category", categorySchema);
var MenuItem = import_mongoose.default.model("MenuItem", menuItemSchema);
var Order = import_mongoose.default.model("Order", orderSchema);
var Inventory = import_mongoose.default.model("Inventory", inventorySchema);
var InventoryLog = import_mongoose.default.model("InventoryLog", inventoryLogSchema);
var Customer = import_mongoose.default.model("Customer", customerSchema);
var Table = import_mongoose.default.model("Table", tableSchema);
var Settings = import_mongoose.default.model("Settings", settingsSchema);
var Redemption = import_mongoose.default.model("Redemption", redemptionSchema);
var Notification = import_mongoose.default.model("Notification", notificationSchema);
var GiftCard = import_mongoose.default.model("GiftCard", giftCardSchema);
var SupportRequest = import_mongoose.default.model("SupportRequest", supportRequestSchema);
var Feedback = import_mongoose.default.model("Feedback", feedbackSchema);
var StockTransfer = import_mongoose.default.model("StockTransfer", stockTransferSchema);
var Promotion = import_mongoose.default.model("Promotion", promotionSchema);
var Coupon = import_mongoose.default.model("Coupon", couponSchema);
var Verification = import_mongoose.default.model("Verification", verificationSchema);
var Database = class {
  async getCollection(name) {
    const model = this.getModel(name);
    const items = await model.find().lean();
    return items.map((item) => ({ ...item, id: item._id.toString() }));
  }
  async setCollection(name, collection) {
    const model = this.getModel(name);
    await model.deleteMany({});
    await model.insertMany(collection);
  }
  async find(name, query) {
    const model = this.getModel(name);
    const items = await model.find(query).lean();
    return items.map((item) => ({ ...item, id: item._id.toString() }));
  }
  async findOne(name, query) {
    const model = this.getModel(name);
    const item = await model.findOne(query).lean();
    if (!item) return null;
    return { ...item, id: item._id.toString() };
  }
  async findById(name, id) {
    const model = this.getModel(name);
    const searchId = import_mongoose.default.Types.ObjectId.isValid(id) ? id : null;
    if (!searchId) return null;
    const item = await model.findById(searchId).lean();
    if (!item) return null;
    return { ...item, id: item._id.toString() };
  }
  async insert(name, item) {
    const model = this.getModel(name);
    const newItem = new model(item);
    await newItem.save();
    const result = newItem.toObject();
    return { ...result, id: result._id.toString() };
  }
  async update(name, id, update) {
    const model = this.getModel(name);
    const searchId = import_mongoose.default.Types.ObjectId.isValid(id) ? id : null;
    if (!searchId) return null;
    const item = await model.findByIdAndUpdate(searchId, update, { new: true }).lean();
    if (!item) return null;
    return { ...item, id: item._id.toString() };
  }
  async delete(name, id) {
    const model = this.getModel(name);
    if (!import_mongoose.default.Types.ObjectId.isValid(id)) return false;
    const result = await model.findByIdAndDelete(id);
    return !!result;
  }
  getModel(name) {
    switch (name) {
      case "locations":
        return Location;
      case "users":
        return User;
      case "categories":
        return Category;
      case "menuItems":
        return MenuItem;
      case "orders":
        return Order;
      case "inventory":
        return Inventory;
      case "inventoryLogs":
        return InventoryLog;
      case "customers":
        return Customer;
      case "tables":
        return Table;
      case "settings":
        return Settings;
      case "redemptions":
        return Redemption;
      case "notifications":
        return Notification;
      case "giftCards":
        return GiftCard;
      case "supportRequests":
        return SupportRequest;
      case "feedback":
        return Feedback;
      case "stockTransfers":
        return StockTransfer;
      case "promotions":
        return Promotion;
      case "coupons":
        return Coupon;
      case "verifications":
        return Verification;
      default:
        throw new Error(`Unknown collection: ${name}`);
    }
  }
};
var db = new Database();

// backend/controllers/NotificationController.ts
var getNotifications = async (req, res) => {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ error: "Unauthorized" });
    const userId = user.id;
    const userLocationId = user.locationId;
    const queryLocationId = req.query.locationId;
    const activeLocationId = queryLocationId || userLocationId;
    const query = {
      $or: [
        { userId },
        // Directly addressed to user
        {
          userId: null,
          $or: [
            { locationId: activeLocationId },
            // Addressed to specific location
            { locationId: null }
            // Global
          ]
        }
      ]
    };
    let notifications = await Notification.find(query).sort({ createdAt: -1 }).limit(100);
    if (user.notificationPreferences) {
      notifications = notifications.filter((notif) => {
        const category = notif.category || "system";
        if (category === "order" && user.notificationPreferences.orderAlerts === false) return false;
        if (category === "inventory" && user.notificationPreferences.inventoryAlerts === false) return false;
        if (category === "message" && user.notificationPreferences.staffMessages === false) return false;
        if (category === "report" && user.notificationPreferences.dailyReports === false) return false;
        return true;
      });
    }
    res.json(notifications.slice(0, 50));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
var markAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    const notification = await Notification.findByIdAndUpdate(id, { read: true }, { new: true });
    if (!notification) return res.status(404).json({ error: "Notification not found" });
    res.json(notification);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
var markAllAsRead = async (req, res) => {
  try {
    const userId = req.user?.id;
    await Notification.updateMany(
      { $or: [{ userId }, { userId: null }], read: false },
      { read: true }
    );
    res.json({ message: "All notifications marked as read" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
var clearNotifications = async (req, res) => {
  try {
    const userId = req.user?.id;
    await Notification.deleteMany({ $or: [{ userId }, { userId: null }] });
    res.json({ message: "Notifications cleared" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
var createNotification = async (data) => {
  try {
    const notification = new Notification(data);
    await notification.save();
    return notification;
  } catch (error) {
    console.error("Error creating notification:", error);
    return null;
  }
};

// backend/utils/emailUtils.ts
var import_nodemailer = __toESM(require("nodemailer"), 1);
var sendEmail = async (to, subject, html) => {
  console.log(`[Email] Attempting to send to ${to}: ${subject}`);
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;
  if (!user || !pass) {
    console.error("[Email Error] SMTP credentials missing in environment variables");
    return true;
  }
  const transporter = import_nodemailer.default.createTransport({
    service: "gmail",
    auth: {
      user,
      pass
    }
  });
  try {
    await transporter.verify();
    await transporter.sendMail({
      from: `"CafeDev Verification" <${user}>`,
      to,
      subject,
      html
    });
    console.log(`[Email Success] Message sent to ${to}`);
    return true;
  } catch (error) {
    console.error("[Email Error]", error);
    return false;
  }
};
var getOTPTemplate = (otp) => {
  return `
    <div style="font-family: 'Inter', sans-serif; max-width: 600px; margin: 0 auto; padding: 40px; border-radius: 24px; background-color: #ffffff; border: 1px solid #e5e7eb;">
      <div style="text-align: center; margin-bottom: 30px;">
        <h1 style="color: #111827; font-size: 24px; font-weight: 800; margin: 0;">CafeDev</h1>
        <p style="color: #6b7280; font-size: 14px;">Your verification code</p>
      </div>
      
      <div style="background-color: #f9fafb; border-radius: 16px; padding: 30px; text-align: center; margin-bottom: 30px;">
        <span style="display: block; font-size: 48px; font-weight: 800; letter-spacing: 12px; color: #111827; margin-bottom: 10px;">${otp}</span>
        <p style="color: #6b7280; font-size: 14px; margin: 0;">Valid for 5 minutes</p>
      </div>
      
      <div style="color: #4b5563; font-size: 14px; line-height: 24px; margin-bottom: 30px;">
        <p>Hello there,</p>
        <p>To complete your CafeDev registration and unlock all features (and a 50 bonus points!), please use the 6-digit code above.</p>
        <p>If you didn't request this code, you can safely ignore this email.</p>
      </div>
      
      <div style="border-top: 1px solid #e5e7eb; padding-top: 20px; text-align: center;">
        <p style="color: #9ca3af; font-size: 12px; margin: 0;">&copy; 2026 CafeDev. All rights reserved.</p>
      </div>
    </div>
  `;
};
var generateOTP = () => {
  return Math.floor(1e5 + Math.random() * 9e5).toString();
};

// backend/controllers/AuthController.ts
var import_otplib = require("otplib");
var import_qrcode = __toESM(require("qrcode"), 1);
var authenticator = new import_otplib.TOTP({
  crypto: new import_otplib.NobleCryptoPlugin(),
  base32: new import_otplib.ScureBase32Plugin()
});
var googleClient = new import_google_auth_library.OAuth2Client(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET
);
var DEMO_ACCOUNTS = {
  admin: "demo.admin@cafedev.com",
  barista: "demo.barista@cafedev.com",
  customer: "demo.customer@cafedev.com"
};
var DEMO_EMAILS = new Set(Object.values(DEMO_ACCOUNTS));
var isDemoModeEnabled = () => process.env.DEMO_MODE === "true";
var getDemoStatus = async (_req, res) => {
  const enabled = isDemoModeEnabled();
  res.json({
    enabled,
    roles: enabled ? ["admin", "barista", "customer"] : []
  });
};
var demoLogin = async (req, res) => {
  try {
    if (!isDemoModeEnabled()) {
      return res.status(403).json({ error: "Demo mode is disabled" });
    }
    const role = String(req.body.role || "").toLowerCase().trim();
    const email = DEMO_ACCOUNTS[role];
    if (!email) {
      return res.status(400).json({ error: "Invalid demo role. Use admin, barista, or customer." });
    }
    const user = await User.findOne({ email }).lean();
    if (!user) {
      return res.status(404).json({ error: `Demo ${role} account is not seeded yet.` });
    }
    const token = import_jsonwebtoken.default.sign({ id: user._id.toString() }, JWT_SECRET, {
      expiresIn: "7d"
    });
    await User.findByIdAndUpdate(user._id, { lastVisit: /* @__PURE__ */ new Date() });
    const { password: _, twoFactorSecret: __, backupCodes: ___, ...userWithoutSecrets } = user;
    res.json({
      user: {
        ...userWithoutSecrets,
        id: user._id.toString()
      },
      token
    });
  } catch (error) {
    console.error("[DemoLogin] Error:", error);
    res.status(500).json({ error: error.message });
  }
};
var requestEmailOTP = async (req, res) => {
  try {
    const email = req.body.email?.toLowerCase().trim();
    if (!email) return res.status(400).json({ error: "Email is required" });
    const recentVerification = await db.findOne("verifications", {
      email,
      type: "email",
      createdAt: { $gte: new Date(Date.now() - 6e4) }
    });
    if (recentVerification) {
      return res.status(429).json({ error: "Please wait 60 seconds before requesting a new code." });
    }
    const otp = generateOTP();
    const expiry = /* @__PURE__ */ new Date();
    expiry.setMinutes(expiry.getMinutes() + 5);
    await db.insert("verifications", {
      email,
      otp,
      type: "email",
      expiry,
      verified: false,
      createdAt: /* @__PURE__ */ new Date()
    });
    const success = await sendEmail(
      email,
      "CafeDev Verification Code",
      getOTPTemplate(otp)
    );
    if (success) {
      res.json({ message: "Verification code sent to your email", email });
    } else {
      res.status(500).json({ error: "Failed to send email. Please check your email address." });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
var requestPasswordResetOTP = async (req, res) => {
  try {
    const email = req.body.email?.toLowerCase().trim();
    if (!email) return res.status(400).json({ error: "Email is required" });
    const user = await db.findOne("users", { email });
    if (!user) {
      return res.status(404).json({ error: "Account with this email does not exist." });
    }
    const recentVerification = await db.findOne("verifications", {
      email,
      type: "password-reset",
      createdAt: { $gte: new Date(Date.now() - 6e4) }
    });
    if (recentVerification) {
      return res.status(429).json({ error: "Please wait 60 seconds before requesting a new code." });
    }
    const otp = generateOTP();
    const expiry = /* @__PURE__ */ new Date();
    expiry.setMinutes(expiry.getMinutes() + 10);
    await db.insert("verifications", {
      email,
      otp,
      type: "password-reset",
      expiry,
      verified: false,
      createdAt: /* @__PURE__ */ new Date()
    });
    const success = await sendEmail(
      email,
      "CafeDev Password Reset",
      `
        <div style="font-family: 'Inter', sans-serif; max-width: 600px; margin: 0 auto; padding: 40px; border-radius: 24px; background-color: #ffffff; border: 1px solid #e5e7eb;">
          <h2 style="color: #111827; margin-bottom: 20px;">Reset Your Password</h2>
          <p style="color: #4b5563; margin-bottom: 25px;">You requested a password reset. Use the code below to set a new password:</p>
          <div style="background-color: #f9fafb; border-radius: 16px; padding: 30px; text-align: center; margin-bottom: 25px;">
            <span style="font-size: 36px; font-weight: 800; letter-spacing: 8px; color: #111827;">${otp}</span>
          </div>
          <p style="color: #6b7280; font-size: 14px;">This code expires in 10 minutes. If you didn't request this, you can ignore this email.</p>
        </div>
      `
    );
    if (success) {
      res.json({ message: "Password reset code sent to your email", email });
    } else {
      res.status(500).json({ error: "Failed to send email. Please try again." });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
var verifyPasswordResetOTP = async (req, res) => {
  try {
    const { otp } = req.body;
    const email = req.body.email?.toLowerCase().trim();
    if (!email || !otp) {
      return res.status(400).json({ error: "Email and OTP are required" });
    }
    const verification = await db.findOne("verifications", {
      email,
      otp,
      type: "password-reset",
      verified: false
    });
    if (!verification) {
      return res.status(400).json({ error: "Invalid reset code" });
    }
    if (new Date(verification.expiry) < /* @__PURE__ */ new Date()) {
      return res.status(400).json({ error: "Reset code has expired" });
    }
    await db.update("verifications", verification.id, { verified: true });
    res.json({ message: "Code verified successfully! You can now reset your password." });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
var resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;
    if (!email || !otp || !newPassword) {
      return res.status(400).json({ error: "All fields are required" });
    }
    console.log(`[ResetPassword] Attempting to reset password for ${email}`);
    const verification = await db.findOne("verifications", {
      email: email.toLowerCase().trim(),
      otp,
      type: "password-reset",
      verified: true
    });
    if (!verification) {
      console.log(`[ResetPassword] No verified code found for ${email}`);
      return res.status(400).json({ error: "Please verify your code first" });
    }
    const user = await db.findOne("users", { email: email.toLowerCase().trim() });
    if (!user) {
      console.log(`[ResetPassword] User ${email} not found`);
      return res.status(404).json({ error: "User not found" });
    }
    const hashedPassword = await import_bcryptjs.default.hash(newPassword, 10);
    console.log(`[ResetPassword] Hashed new password for ${email}. Hash length: ${hashedPassword.length}`);
    const userModel = await User.findById(user.id);
    if (!userModel) {
      console.error(`[ResetPassword] User model not found for ID: ${user.id}`);
      return res.status(404).json({ error: "User not found" });
    }
    userModel.password = hashedPassword;
    userModel.isEmailVerified = true;
    await userModel.save();
    console.log(`[ResetPassword] Updated user ${user.id} password and verification status via save()`);
    await db.delete("verifications", verification.id);
    res.json({ message: "Password reset successful! You can now log in with your new password." });
  } catch (error) {
    console.error(`[ResetPassword] Error:`, error);
    res.status(500).json({ error: error.message });
  }
};
var verifyEmailOTP = async (req, res) => {
  try {
    const { otp } = req.body;
    const email = req.body.email?.toLowerCase().trim();
    if (!email || !otp) {
      return res.status(400).json({ error: "Email and OTP are required" });
    }
    const verification = await db.findOne("verifications", {
      email,
      otp,
      type: "email",
      verified: false
    });
    if (!verification) {
      return res.status(400).json({ error: "Invalid verification code" });
    }
    if (new Date(verification.expiry) < /* @__PURE__ */ new Date()) {
      return res.status(400).json({ error: "Verification code has expired" });
    }
    await db.update("verifications", verification.id, { verified: true });
    const user = await db.findOne("users", { email });
    if (user) {
      const userModel = await User.findById(user.id);
      if (userModel) {
        userModel.isEmailVerified = true;
        userModel.points = (userModel.points || 0) + 50;
        await userModel.save();
        await createNotification({
          title: "Email Verified!",
          message: "Welcome to CafeDev! You've earned 50 bonus points.",
          type: "success",
          category: "message",
          userId: user.id
        });
        const token = import_jsonwebtoken.default.sign({ id: user.id }, JWT_SECRET, { expiresIn: "7d" });
        const { password: _, ...userWithoutPassword } = userModel.toObject();
        return res.json({
          message: "Email verified successfully!",
          user: { ...userWithoutPassword, id: user.id },
          token
        });
      }
    }
    res.json({ message: "Email verified successfully!" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
var getGoogleAuthUrl = async (req, res) => {
  try {
    let baseUrl = process.env.APP_URL || `${req.protocol}://${req.get("host")}`;
    baseUrl = baseUrl.trim().replace(/\/$/, "");
    if (!baseUrl.startsWith("http://localhost") && baseUrl.startsWith("http://")) {
      baseUrl = baseUrl.replace("http://", "https://");
    }
    const redirectUri = `${baseUrl}/api/auth/google/callback`;
    console.log("[GoogleAuth] Generating URL. Base:", baseUrl, "Redirect:", redirectUri);
    const url = googleClient.generateAuthUrl({
      access_type: "offline",
      scope: [
        "https://www.googleapis.com/auth/userinfo.profile",
        "https://www.googleapis.com/auth/userinfo.email"
      ],
      redirect_uri: redirectUri,
      prompt: "consent"
    });
    res.json({ url });
  } catch (error) {
    console.error("[GoogleAuth] Error generating URL:", error);
    res.status(500).json({ error: error.message });
  }
};
var googleCallback = async (req, res) => {
  let baseUrl = process.env.APP_URL || `${req.protocol}://${req.get("host")}`;
  baseUrl = baseUrl.trim().replace(/\/$/, "");
  if (!baseUrl.startsWith("http://localhost") && baseUrl.startsWith("http://")) {
    baseUrl = baseUrl.replace("http://", "https://");
  }
  const redirectUri = `${baseUrl}/api/auth/google/callback`;
  try {
    const { code } = req.query;
    if (!code) {
      console.error("[GoogleAuth] Callback hit without code parameter");
      throw new Error("Missing required parameter: code");
    }
    console.log("[GoogleAuth] Processing callback with redirectUri:", redirectUri);
    const { tokens } = await googleClient.getToken({
      code,
      redirect_uri: redirectUri
    });
    const googleUserRes = await import_axios.default.get(
      "https://www.googleapis.com/oauth2/v3/userinfo",
      {
        headers: {
          Authorization: `Bearer ${tokens.access_token}`
        }
      }
    );
    const googleUser = googleUserRes.data;
    const email = googleUser.email?.toLowerCase().trim();
    let user = await db.findOne("users", { email });
    const ownerEmails = ["dketkhut@gmail.com", "admin@coffee.com"];
    const isOwner = ownerEmails.includes(email);
    if (!user) {
      user = await db.insert("users", {
        name: googleUser.name,
        email,
        password: await import_bcryptjs.default.hash(Math.random().toString(36), 10),
        role: isOwner ? "admin" : "customer",
        status: "Active",
        points: 0,
        totalSpent: 0,
        lastVisit: /* @__PURE__ */ new Date(),
        membershipLevel: "Bronze",
        image: googleUser.picture,
        isEmailVerified: true
      });
    } else {
      const userModel = await User.findById(user.id);
      if (userModel) {
        userModel.lastVisit = /* @__PURE__ */ new Date();
        if (isOwner && userModel.role !== "admin") {
          userModel.role = "admin";
        }
        userModel.isEmailVerified = true;
        if (googleUser.picture) userModel.image = googleUser.picture;
        await userModel.save();
        user = { ...userModel.toObject(), id: userModel._id.toString() };
      }
    }
    const token = import_jsonwebtoken.default.sign({ id: user.id }, JWT_SECRET, {
      expiresIn: "7d"
    });
    console.log(`[GoogleAuth] Successfully authenticated user: ${email}, Role: ${user.role}, ID: ${user.id}`);
    const userData = {
      user: {
        ...user,
        id: user.id || user._id
      },
      token
    };
    res.send(`
      <html>
        <body>
          <script>
            if (window.opener) {
              window.opener.postMessage({ 
                type: 'OAUTH_AUTH_SUCCESS', 
                payload: ${JSON.stringify(userData)} 
              }, '*');
              setTimeout(function() { window.close(); }, 500);
            } else {
              window.location.href = '/';
            }
          </script>
          <div style="font-family: sans-serif; text-align: center; padding-top: 50px;">
            <h2>Authentication successful!</h2>
            <p>This window will close automatically.</p>
          </div>
        </body>
      </html>
    `);
  } catch (error) {
    console.error("Google Auth Error:", error);
    const errorMessage = error.response?.data?.error_description || error.message;
    res.status(500).send(`
      <html>
        <body>
          <script>
            if (window.opener) {
              window.opener.postMessage({ 
                type: 'OAUTH_AUTH_ERROR', 
                error: ${JSON.stringify(errorMessage)} 
              }, '*');
              setTimeout(function() { window.close(); }, 3000);
            }
          </script>
          <div style="font-family: sans-serif; text-align: center; padding-top: 50px; color: #dc2626;">
            <h2>Authentication failed</h2>
            <p>${errorMessage}</p>
            <p>This window will close in 3 seconds.</p>
          </div>
        </body>
      </html>
    `);
  }
};
var signup = async (req, res) => {
  try {
    const { name, password, locationId } = req.body;
    const email = req.body.email?.toLowerCase().trim();
    const existingUser = await db.findOne("users", { email });
    if (existingUser) {
      return res.status(400).json({ error: "User already exists" });
    }
    const hashedPassword = await import_bcryptjs.default.hash(password, 10);
    const user = await db.insert("users", {
      name,
      email,
      password: hashedPassword,
      role: "customer",
      status: "Active",
      locationId: locationId || void 0,
      locationIds: locationId ? [locationId] : [],
      points: 0,
      totalSpent: 0,
      lastVisit: /* @__PURE__ */ new Date(),
      membershipLevel: "Bronze",
      isEmailVerified: false
    });
    const otp = generateOTP();
    const expiry = /* @__PURE__ */ new Date();
    expiry.setMinutes(expiry.getMinutes() + 5);
    await db.insert("verifications", {
      userId: user.id,
      email,
      otp,
      type: "email",
      expiry,
      verified: false,
      createdAt: /* @__PURE__ */ new Date()
    });
    await sendEmail(email, "CafeDev Verification Code", getOTPTemplate(otp));
    const { password: _, ...userWithoutPassword } = user;
    res.status(201).json({
      message: "Registration successful! Please check your email for the verification code.",
      requiresVerification: true,
      user: {
        ...userWithoutPassword,
        id: user.id || user._id
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
var login = async (req, res) => {
  try {
    const password = req.body.password;
    const email = req.body.email?.toLowerCase().trim();
    console.log(`[Login] Attempting login for ${email}`);
    const user = await User.findOne({ email }).select("+password +status +isEmailVerified").lean();
    if (!user) {
      console.log(`[Login] User not found: "${email}"`);
      return res.status(401).json({ error: "Invalid login credentials" });
    }
    console.log(`[Login] User found: ${user._id}, Verified: ${user.isEmailVerified}, Status: ${user.status}`);
    const isMatch = await import_bcryptjs.default.compare(password, user.password);
    console.log(`[Login] Password check for ${email}: ${isMatch ? "MATCH" : "MISMATCH"} (Password provided: ${password ? "Yes" : "No"}, Hash exists: ${user.password ? "Yes" : "No"})`);
    if (!isMatch) {
      return res.status(401).json({ error: "Invalid login credentials" });
    }
    if (!user.isEmailVerified) {
      console.log(`[Login] User email not verified: ${email}`);
      return res.status(403).json({
        error: "Email not verified",
        requiresVerification: true,
        email: user.email
      });
    }
    if (user.status && user.status.toLowerCase() === "inactive") {
      return res.status(403).json({ error: "Account is disabled" });
    }
    if (user.twoFactorEnabled) {
      const preAuthToken = import_jsonwebtoken.default.sign({ id: user._id.toString(), isPreAuth: true }, JWT_SECRET, {
        expiresIn: "10m"
      });
      return res.json({
        requires2FA: true,
        preAuthToken
      });
    }
    const token = import_jsonwebtoken.default.sign({ id: user._id.toString() }, JWT_SECRET, {
      expiresIn: "7d"
    });
    await User.findByIdAndUpdate(user._id, { lastVisit: /* @__PURE__ */ new Date() });
    const { password: _, ...userWithoutPassword } = user;
    res.json({
      user: {
        ...userWithoutPassword,
        id: user._id.toString()
      },
      token
    });
  } catch (error) {
    console.error("[Login] Error:", error);
    res.status(500).json({ error: error.message });
  }
};
var logout = async (req, res) => {
  res.json({ message: "Logged out successfully" });
};
var setup2FA = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ error: "User not found" });
    if (DEMO_EMAILS.has(user.email?.toLowerCase())) {
      return res.status(403).json({ error: "2FA cannot be enabled on demo accounts" });
    }
    const secret = authenticator.generateSecret();
    const uri = authenticator.toURI({ label: user.email, issuer: "CafeDev", secret });
    const qrCodeData = await import_qrcode.default.toDataURL(uri);
    res.json({
      secret,
      qrCode: qrCodeData,
      uri
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
var verifyAndEnable2FA = async (req, res) => {
  try {
    const { secret, token } = req.body;
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ error: "User not found" });
    const verifyResult = await authenticator.verify(token, { secret });
    const isValid = verifyResult.valid;
    if (!isValid) {
      return res.status(400).json({ error: "Invalid verification code" });
    }
    const backupCodes = Array.from({ length: 10 }, () => Math.random().toString(36).substring(2, 10).toUpperCase());
    const hashedBackupCodes = await Promise.all(backupCodes.map((code) => import_bcryptjs.default.hash(code, 10)));
    user.twoFactorEnabled = true;
    user.twoFactorSecret = secret;
    user.backupCodes = hashedBackupCodes;
    await user.save();
    res.json({
      message: "Two-factor authentication enabled successfully",
      backupCodes
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
var disable2FA = async (req, res) => {
  try {
    const { password } = req.body;
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ error: "User not found" });
    const isMatch = await import_bcryptjs.default.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: "Invalid password" });
    }
    user.twoFactorEnabled = false;
    user.twoFactorSecret = void 0;
    user.backupCodes = [];
    await user.save();
    res.json({ message: "Two-factor authentication disabled successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
var verifyLogin2FA = async (req, res) => {
  try {
    const { token, preAuthToken } = req.body;
    let decoded;
    try {
      decoded = import_jsonwebtoken.default.verify(preAuthToken, JWT_SECRET);
    } catch (err) {
      return res.status(401).json({ error: "Session expired, please login again" });
    }
    if (!decoded.isPreAuth) {
      return res.status(401).json({ error: "Invalid authentication attempt" });
    }
    const user = await User.findById(decoded.id).select("+twoFactorSecret +backupCodes");
    if (!user || !user.twoFactorEnabled) {
      return res.status(404).json({ error: "Verification failed" });
    }
    const verifyResult = await authenticator.verify(token, { secret: user.twoFactorSecret });
    const isValid = verifyResult.valid;
    let isBackupUsed = false;
    if (!isValid && user.backupCodes && user.backupCodes.length > 0) {
      for (let i = 0; i < user.backupCodes.length; i++) {
        const match = await import_bcryptjs.default.compare(token, user.backupCodes[i]);
        if (match) {
          user.backupCodes.splice(i, 1);
          await user.save();
          isBackupUsed = true;
          break;
        }
      }
    }
    if (!isValid && !isBackupUsed) {
      return res.status(400).json({ error: "Invalid verification code" });
    }
    const authToken = import_jsonwebtoken.default.sign({ id: user._id.toString() }, JWT_SECRET, {
      expiresIn: "7d"
    });
    const { password: _, twoFactorSecret: __, backupCodes: ___, ...userWithoutSecrets } = user.toObject();
    res.json({
      user: {
        ...userWithoutSecrets,
        id: user._id.toString()
      },
      token: authToken
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
var changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await db.findById("users", req.user.id);
    if (user && DEMO_EMAILS.has(user.email?.toLowerCase())) {
      return res.status(403).json({ error: "Password cannot be changed on demo accounts" });
    }
    if (!user || !await import_bcryptjs.default.compare(currentPassword, user.password)) {
      return res.status(400).json({ error: "Invalid current password" });
    }
    const salt = await import_bcryptjs.default.genSalt(10);
    const hashedPassword = await import_bcryptjs.default.hash(newPassword, salt);
    await db.update("users", user.id, { password: hashedPassword });
    res.json({ message: "Password changed successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
var getProfile = async (req, res) => {
  try {
    let user = await db.findById("users", req.user.id);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    if (user.role === "customer" && (user.points || 0) > 0 && (user.totalSpent || 0) <= 0) {
      const estimatedSpent = Number((user.points / 10).toFixed(2));
      user = await db.update("users", user.id, { totalSpent: estimatedSpent });
    }
    const { password: _, ...userWithoutPassword } = user;
    res.json(userWithoutPassword);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
var updateProfile = async (req, res) => {
  try {
    const { name, image, phone, bio, notificationPreferences } = req.body;
    const email = req.body.email?.toLowerCase().trim();
    const userId = req.user.id;
    if (email) {
      const existingUser = await db.findOne("users", { email });
      if (existingUser && existingUser.id !== userId) {
        return res.status(400).json({ error: "Email already in use" });
      }
    }
    const updateData = {};
    if (name !== void 0) updateData.name = name;
    if (email !== void 0) updateData.email = email;
    if (image !== void 0) updateData.image = image;
    if (phone !== void 0) updateData.phone = phone;
    if (bio !== void 0) updateData.bio = bio;
    if (notificationPreferences !== void 0) updateData.notificationPreferences = notificationPreferences;
    console.log("Updating profile for user:", userId, "with data:", updateData);
    const updatedUser = await db.update("users", userId, updateData);
    console.log("Updated user result:", updatedUser);
    if (!updatedUser) {
      return res.status(404).json({ error: "User not found" });
    }
    const { password: _, ...userWithoutPassword } = updatedUser;
    res.json({
      message: "Profile updated successfully",
      user: userWithoutPassword
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
var redeemPoints = async (req, res) => {
  try {
    const { cost, rewardName, locationId } = req.body;
    const userId = req.user.id;
    const user = await db.findById("users", userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    if ((user.points || 0) < cost) {
      return res.status(400).json({ error: "Insufficient points" });
    }
    const newPoints = user.points - cost;
    const updatedUser = await db.update("users", userId, { points: newPoints });
    await db.insert("redemptions", {
      userId,
      userName: user.name,
      rewardName,
      cost,
      locationId: locationId || user.locationId,
      status: "Pending",
      redeemedAt: /* @__PURE__ */ new Date()
    });
    await createNotification({
      title: "New Reward Redemption",
      message: `${user.name} redeemed ${rewardName}.`,
      type: "info",
      category: "order",
      // Redemptions are treated as order-related alerts for staff
      locationId: locationId || user.locationId,
      link: "/staff"
    });
    const { password: _, ...userWithoutPassword } = updatedUser;
    res.json({
      message: `Successfully redeemed ${rewardName}!`,
      user: userWithoutPassword
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// backend/controllers/UploadController.ts
var import_multer = __toESM(require("multer"), 1);
var storage = import_multer.default.memoryStorage();
var fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith("image/")) {
    cb(null, true);
  } else {
    cb(new Error("Only images are allowed!"), false);
  }
};
var upload = (0, import_multer.default)({
  storage,
  fileFilter,
  limits: { fileSize: 50 * 1024 * 1024 }
  // 50MB limit 
});
var uploadFile = (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }
    const b64 = Buffer.from(req.file.buffer).toString("base64");
    const dataUrl = `data:${req.file.mimetype};base64,${b64}`;
    console.log("File uploaded successfully as base64 string");
    res.json({ url: dataUrl });
  } catch (error) {
    console.error("Upload error:", error);
    res.status(500).json({ error: error.message });
  }
};

// backend/middleware/authMiddleware.ts
var import_jsonwebtoken2 = __toESM(require("jsonwebtoken"), 1);
var authenticate = async (req, res, next) => {
  try {
    const authHeader = req.header("Authorization");
    const token = authHeader?.replace("Bearer ", "");
    if (!token || token === "null" || token === "undefined") {
      console.warn(`[Auth] No valid token provided for path: ${req.path}. Header: ${authHeader}`);
      throw new Error("Authentication required");
    }
    try {
      const decoded = import_jsonwebtoken2.default.verify(token, JWT_SECRET);
      const user = await db.findById("users", decoded.id);
      if (!user) {
        console.warn(`[Auth] User not found for id: ${decoded.id} in collection 'users'`);
        throw new Error("User not found");
      }
      req.user = user;
      next();
    } catch (jwtError) {
      console.error(`[Auth] JWT Verification failed for token ${token.substring(0, 10)}...:`, jwtError.message);
      return res.status(401).json({ error: "Invalid or expired token" });
    }
  } catch (error) {
    if (res.headersSent) return;
    console.error("[Auth] Authentication error:", error.message);
    res.status(401).json({ error: error.message || "Please authenticate" });
  }
};
var optionalAuthenticate = async (req, res, next) => {
  try {
    const token = req.header("Authorization")?.replace("Bearer ", "");
    if (token) {
      const decoded = import_jsonwebtoken2.default.verify(token, JWT_SECRET);
      const user = await db.findById("users", decoded.id);
      if (user) {
        req.user = user;
      }
    }
    next();
  } catch (error) {
    next();
  }
};

// backend/routes/authRoutes.ts
var router = import_express.default.Router();
router.get("/demo-status", getDemoStatus);
router.post("/demo-login", demoLogin);
router.post("/signup", signup);
router.post("/login", login);
router.post("/logout", logout);
router.get("/google/url", getGoogleAuthUrl);
router.get("/google/callback", googleCallback);
router.get("/profile", authenticate, getProfile);
router.put("/profile", authenticate, updateProfile);
router.post("/redeem-points", authenticate, redeemPoints);
router.post("/change-password", authenticate, changePassword);
router.post("/upload", authenticate, upload.single("image"), uploadFile);
router.post("/request-email-otp", requestEmailOTP);
router.post("/verify-email-otp", verifyEmailOTP);
router.post("/forgot-password", requestPasswordResetOTP);
router.post("/verify-reset-otp", verifyPasswordResetOTP);
router.post("/reset-password", resetPassword);
router.get("/2fa/setup", authenticate, setup2FA);
router.post("/2fa/verify", authenticate, verifyAndEnable2FA);
router.post("/2fa/disable", authenticate, disable2FA);
router.post("/2fa/verify-login", verifyLogin2FA);
var authRoutes_default = router;

// backend/routes/userRoutes.ts
var import_express2 = __toESM(require("express"), 1);

// backend/controllers/UserController.ts
var import_bcryptjs2 = __toESM(require("bcryptjs"), 1);
var getUsers = async (req, res) => {
  try {
    const { locationId } = req.query;
    const query = locationId ? { locationId } : {};
    const users = await db.find("users", query);
    const usersWithoutPassword = users.map(({ password, ...user }) => user);
    res.json(usersWithoutPassword);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
var createUser = async (req, res) => {
  try {
    const { password, ...rest } = req.body;
    const email = rest.email?.toLowerCase().trim();
    if (email) rest.email = email;
    const salt = await import_bcryptjs2.default.genSalt(10);
    const hashedPassword = await import_bcryptjs2.default.hash(password, salt);
    const user = await db.insert("users", { ...rest, password: hashedPassword });
    const { password: _, ...userWithoutPassword } = user;
    res.status(201).json(userWithoutPassword);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};
var updateUser = async (req, res) => {
  try {
    const { password, id, _id, email, ...rest } = req.body;
    const updateData = { ...rest };
    console.log(`[UserController] updateData keys:`, Object.keys(updateData));
    if (email) {
      const normalizedEmail = email.toLowerCase().trim();
      console.log(`[UserController] Checking email uniqueness for: ${normalizedEmail} (excluding self: ${req.params.id})`);
      const existingUser = await User.findOne({
        email: normalizedEmail,
        _id: { $ne: req.params.id }
      });
      if (existingUser) {
        console.warn(`[UserController] Duplicate email found: ${normalizedEmail} belongs to ${existingUser._id}`);
        return res.status(400).json({ error: "Email already in use by another user" });
      }
      updateData.email = normalizedEmail;
    }
    if (password && password.trim() !== "") {
      const salt = await import_bcryptjs2.default.genSalt(10);
      updateData.password = await import_bcryptjs2.default.hash(password, salt);
      updateData.isEmailVerified = true;
      console.log(`[UserController] Hashed new password and verified email for user ${req.params.id}. Hash length: ${updateData.password.length}`);
    } else {
      console.log(`[UserController] No password update for user ${req.params.id}`);
    }
    const user = await db.update("users", req.params.id, updateData);
    if (!user) {
      console.error(`[UserController] User not found for update: ${req.params.id}`);
      return res.status(404).json({ error: "User not found" });
    }
    console.log(`[UserController] Successfully updated user ${req.params.id}`);
    const { password: _, ...userWithoutPassword } = user;
    res.json(userWithoutPassword);
  } catch (error) {
    console.error(`[UserController] Update error for ${req.params.id}:`, error);
    if (error.code === 11e3) {
      return res.status(400).json({ error: "Email address is already in use." });
    }
    res.status(500).json({ error: error.message });
  }
};
var deleteUser = async (req, res) => {
  try {
    const success = await db.delete("users", req.params.id);
    if (!success) return res.status(404).json({ error: "User not found" });
    res.json({ message: "User deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// backend/middleware/roleMiddleware.ts
var authorize = (roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required" });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: "Access denied: insufficient permissions" });
    }
    next();
  };
};
var checkPermission = (permissionKey) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required" });
    }
    if (req.user.role === "admin" /* ADMIN */) {
      return next();
    }
    const isStaff = ["manager" /* MANAGER */, "cashier" /* CASHIER */, "barista" /* BARISTA */].includes(req.user.role);
    const defaultPermissions = {
      manageOrders: isStaff,
      // Orders accessible by staff by default
      manageInventory: req.user.role === "manager" /* MANAGER */,
      manageEmployees: false,
      viewReports: req.user.role === "manager" /* MANAGER */,
      manageMenu: req.user.role === "manager" /* MANAGER */,
      manageTables: isStaff,
      manageSupport: req.user.role === "manager" /* MANAGER */
    };
    const permissions = req.user.permissions;
    let hasPermission;
    if (permissions) {
      if (typeof permissions.get === "function") {
        hasPermission = permissions.get(permissionKey);
      } else {
        hasPermission = permissions[permissionKey];
      }
    }
    if (hasPermission !== void 0) {
      if (hasPermission) return next();
    } else {
      if (defaultPermissions[permissionKey]) return next();
    }
    return res.status(403).json({ error: `Access denied: insufficient module permissions (${permissionKey})` });
  };
};

// backend/routes/userRoutes.ts
var router2 = import_express2.default.Router();
router2.use(authenticate);
router2.use(checkPermission("manageEmployees"));
router2.get("/", getUsers);
router2.post("/", createUser);
router2.put("/:id", updateUser);
router2.delete("/:id", deleteUser);
var userRoutes_default = router2;

// backend/routes/menuRoutes.ts
var import_express3 = __toESM(require("express"), 1);

// backend/controllers/MenuController.ts
var getCategories = async (req, res) => {
  try {
    const categories = await db.getCollection("categories");
    res.json(categories);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
var createCategory = async (req, res) => {
  try {
    const category = await db.insert("categories", req.body);
    res.status(201).json(category);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};
var DEFAULT_MODIFIERS = {
  "Coffee": [
    { id: "m1", name: "Extra Shot", price: 0.5 },
    { id: "m2", name: "Oat Milk", price: 0.75 },
    { id: "m3", name: "Vanilla Syrup", price: 0.5 },
    { id: "m4", name: "Caramel Drizzle", price: 0.5 },
    { id: "m5", name: "Whipped Cream", price: 0.5 }
  ],
  "Tea": [
    { id: "t1", name: "Honey", price: 0.5 },
    { id: "t2", name: "Lemon Slice", price: 0.25 },
    { id: "t3", name: "Chia Seeds", price: 0.75 },
    { id: "t4", name: "Oat Milk", price: 0.75 }
  ],
  "Smoothie": [
    { id: "s1", name: "Protein Powder", price: 1 },
    { id: "s2", name: "Chia Seeds", price: 0.75 },
    { id: "s3", name: "Extra Fruit", price: 1 },
    { id: "s4", name: "Honey", price: 0.5 }
  ],
  "Bakery": [
    { id: "b1", name: "Extra Butter", price: 0.25 },
    { id: "b2", name: "Jam", price: 0.5 },
    { id: "b3", name: "Cream Cheese", price: 0.75 },
    { id: "b4", name: "Warm Up", price: 0 }
  ]
};
var getMenuItems = async (req, res) => {
  try {
    const { locationId } = req.query;
    const query = locationId ? { locationId } : {};
    const items = await db.find("menuItems", query);
    const categories = await db.getCollection("categories");
    const itemsWithCategory = items.map((item) => {
      let categoryName = item.category;
      if (item.categoryId) {
        const categoryObj = categories.find((c) => c.id === item.categoryId || c._id?.toString() === item.categoryId.toString());
        if (categoryObj) {
          categoryName = categoryObj.name;
        }
      }
      const modifiers = item.modifiers && item.modifiers.length > 0 ? item.modifiers : DEFAULT_MODIFIERS[categoryName] || [];
      return {
        ...item,
        category: categoryName,
        modifiers: modifiers.map((m, idx) => ({
          ...m,
          id: m.id || `mod-${item.id}-${idx}`
        }))
      };
    });
    res.json(itemsWithCategory);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
var createMenuItem = async (req, res) => {
  try {
    const item = await db.insert("menuItems", req.body);
    res.status(201).json(item);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};
var updateMenuItem = async (req, res) => {
  try {
    const item = await db.update("menuItems", req.params.id, req.body);
    if (!item) return res.status(404).json({ error: "Menu item not found" });
    res.json(item);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};
var deleteMenuItem = async (req, res) => {
  try {
    const success = await db.delete("menuItems", req.params.id);
    if (!success) return res.status(404).json({ error: "Menu item not found" });
    res.json({ message: "Menu item deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// backend/routes/menuRoutes.ts
var router3 = import_express3.default.Router();
router3.get("/", getMenuItems);
router3.get("/categories", getCategories);
router3.use(authenticate);
router3.use(checkPermission("manageMenu"));
router3.post("/", createMenuItem);
router3.put("/:id", updateMenuItem);
router3.delete("/:id", deleteMenuItem);
router3.post("/categories", createCategory);
var menuRoutes_default = router3;

// backend/routes/orderRoutes.ts
var import_express4 = __toESM(require("express"), 1);

// backend/utils/inventoryUtils.ts
var deductInventoryFromOrder = async (orderId, userId, userName) => {
  try {
    const order = await db.findById("orders", orderId);
    if (!order) return;
    if (order.inventoryDeducted) return;
    const locationId = order.locationId?.toString();
    const inventory = await db.find("inventory", { locationId });
    const menuItems = await db.getCollection("menuItems");
    if (!order.items || order.items.length === 0) return;
    for (const item of order.items) {
      const menuItemId = item.menuItem?.toString();
      const menuItem = menuItems.find(
        (m) => m.id === menuItemId || m._id?.toString() === menuItemId
      );
      if (menuItem) {
        if (menuItem.ingredients && menuItem.ingredients.length > 0) {
          for (const ingredient of menuItem.ingredients) {
            const invId = ingredient.inventoryId?.toString();
            const inventoryItem = inventory.find(
              (i) => invId && (i.id === invId || i._id?.toString() === invId) || i.name.toLowerCase() === ingredient.name.toLowerCase()
            );
            if (inventoryItem) {
              const amount = Number(ingredient.quantity) * (Number(item.quantity) || 1);
              const previousQuantity = Number(inventoryItem.quantity) || 0;
              const newQuantity = Math.max(0, previousQuantity - amount);
              let newStatus = "In Stock";
              if (newQuantity <= 0) newStatus = "Out of Stock";
              else if (newQuantity <= (inventoryItem.threshold || 0)) newStatus = "Low Stock";
              await db.update("inventory", inventoryItem.id, {
                quantity: newQuantity,
                status: newStatus
              });
              if (newStatus === "Low Stock" || newStatus === "Out of Stock") {
                await createNotification({
                  title: newStatus === "Low Stock" ? "Low Stock Alert" : "Out of Stock Alert",
                  message: `${inventoryItem.name} is ${newStatus.toLowerCase()} (${newQuantity} ${inventoryItem.unit || "units"}).`,
                  type: newStatus === "Low Stock" ? "warning" : "error",
                  category: "inventory",
                  link: "/admin/inventory",
                  locationId
                });
              }
              await db.insert("inventoryLogs", {
                inventoryId: inventoryItem.id,
                itemName: inventoryItem.name,
                amount: -amount,
                previousQuantity,
                newQuantity,
                type: "out",
                reason: `Order #${order.orderNumber || order.id}`,
                locationId: order.locationId,
                orderId: order.id,
                userId,
                userName: userName || "System",
                createdAt: (/* @__PURE__ */ new Date()).toISOString()
              });
            }
          }
        }
      }
    }
    await db.update("orders", orderId, { inventoryDeducted: true });
  } catch (error) {
    console.error("Inventory deduction error:", error);
  }
};

// backend/socket.ts
var import_socket = require("socket.io");
var io;
var emitOrderUpdate = (order) => {
  if (!io) return;
  if (order.locationId) {
    io.to(`location_${order.locationId}`).emit("order-updated", order);
  }
  const customerId = order.customerId || order.userId;
  if (customerId) {
    io.to(`user_${customerId}`).emit("order-status-changed", order);
  }
  io.emit("any-order-updated", order);
};
var emitNewOrder = (order) => {
  if (!io) return;
  if (order.locationId) {
    io.to(`location_${order.locationId}`).emit("new-order", order);
  }
};

// backend/controllers/OrderController.ts
var getOrders = async (req, res) => {
  try {
    const { locationId } = req.query;
    const user = req.user;
    let query = {};
    if (locationId) {
      query.locationId = locationId;
    } else if (user && user.role !== "admin" && user.locationId) {
      query.locationId = user.locationId;
    }
    const orders = await db.find("orders", query);
    res.json(orders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
var createOrder = async (req, res) => {
  try {
    const orderNumber = `ORD-${Date.now()}`;
    const { locationId, items } = req.body;
    const now = /* @__PURE__ */ new Date();
    const day = now.getDay();
    const currentTime = `${now.getHours().toString().padStart(2, "0")}:${now.getMinutes().toString().padStart(2, "0")}`;
    const promotions = await db.find("promotions", {
      locationId,
      isActive: true
    });
    const activePromos = promotions.filter((p) => {
      const isCorrectDay = p.daysOfWeek.includes(day);
      const isCorrectTime = currentTime >= p.startTime && currentTime <= p.endTime;
      return isCorrectDay && isCorrectTime;
    });
    if (req.body.paymentMethod === "Gift Card") {
      const { giftCardNumber, giftCardPin } = req.body;
      const giftCard = await db.findOne("giftCards", { cardNumber: giftCardNumber, pin: giftCardPin });
      if (!giftCard) {
        return res.status(400).json({ error: "Invalid Gift Card number or PIN" });
      }
      if (giftCard.status !== "Active") {
        return res.status(400).json({ error: `Gift Card is ${giftCard.status.toLowerCase()}` });
      }
      if (giftCard.expiryDate && new Date(giftCard.expiryDate) < /* @__PURE__ */ new Date()) {
        return res.status(400).json({ error: "Gift Card has expired" });
      }
      if (giftCard.balance < req.body.total) {
        return res.status(400).json({ error: "Insufficient Gift Card balance" });
      }
      await db.update("giftCards", giftCard.id, { balance: giftCard.balance - req.body.total });
      req.body.paymentStatus = "Paid";
    }
    if (req.body.promoCode) {
      const coupon = await db.findOne("coupons", { code: req.body.promoCode.toUpperCase() });
      if (coupon) {
        await db.update("coupons", coupon.id, { usageCount: (coupon.usageCount || 0) + 1 });
      }
    }
    const order = await db.insert("orders", {
      ...req.body,
      orderNumber,
      cashierId: req.user?.id,
      userId: req.user?.id
    });
    if (req.body.type === "Dine-in" && req.body.table) {
      const tables = await db.find("tables", { number: req.body.table });
      if (tables.length > 0) {
        await db.update("tables", tables[0].id, {
          status: "Occupied",
          currentOrderId: order.id
        });
      }
    }
    await createNotification({
      locationId: req.body.locationId,
      title: "New Order Received",
      message: `Order ${orderNumber} has been placed.`,
      type: "info",
      category: "order",
      link: "/staff"
    });
    if (req.body.status === "Preparing" || req.body.status === "Ready" || req.body.status === "Completed") {
      await deductInventoryFromOrder(order.id, req.user?.id, req.user?.name);
    }
    emitNewOrder(order);
    res.status(201).json(order);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};
var updateOrderStatus = async (req, res) => {
  try {
    const { status, paymentStatus } = req.body;
    const updateData = { status };
    if (paymentStatus) updateData.paymentStatus = paymentStatus;
    const existingOrder = await db.findById("orders", req.params.id);
    if (!existingOrder) return res.status(404).json({ error: "Order not found" });
    if (status === "Preparing" || status === "preparing") {
      updateData.baristaId = req.user.id;
    }
    const deductStates = ["Preparing", "preparing", "Ready", "ready", "Completed", "completed"];
    if (deductStates.includes(status)) {
      await deductInventoryFromOrder(req.params.id, req.user?.id, req.user?.name);
    }
    if (status === "Completed" && existingOrder.status !== "Completed") {
      const customerId = existingOrder.customerId || existingOrder.userId;
      if (customerId) {
        const pointsEarned = Math.round(existingOrder.total * 10);
        const user = await db.findById("users", customerId);
        if (user) {
          const newPoints = (user.points || 0) + pointsEarned;
          const newTotalSpent = (user.totalSpent || 0) + existingOrder.total;
          let membershipLevel = user.membershipLevel || "Bronze";
          if (newPoints >= 5e3) membershipLevel = "Platinum";
          else if (newPoints >= 1500) membershipLevel = "Gold";
          else if (newPoints >= 500) membershipLevel = "Silver";
          else membershipLevel = "Bronze";
          const userUpdateData = {
            points: newPoints,
            totalSpent: newTotalSpent,
            lastVisit: /* @__PURE__ */ new Date(),
            membershipLevel
          };
          if (existingOrder.locationId) {
            userUpdateData.$addToSet = { locationIds: existingOrder.locationId };
          }
          await db.update("users", customerId, userUpdateData);
          updateData.pointsAwarded = pointsEarned;
        }
      }
      if (existingOrder.type === "Dine-in" && existingOrder.table) {
        const tables = await db.find("tables", { number: existingOrder.table });
        if (tables.length > 0) {
          await db.update("tables", tables[0].id, {
            status: "Cleaning",
            currentOrderId: null
          });
        }
      }
    }
    if (status === "Cancelled" && existingOrder.status !== "Cancelled" && existingOrder.type === "Dine-in" && existingOrder.table) {
      const tables = await db.find("tables", { number: existingOrder.table });
      if (tables.length > 0) {
        await db.update("tables", tables[0].id, {
          status: "Available",
          currentOrderId: null
        });
      }
    }
    if (status === "Ready" && existingOrder.status !== "Ready") {
      const customerId = existingOrder.customerId || existingOrder.userId;
      if (customerId) {
        await createNotification({
          userId: customerId.toString(),
          title: "Order Ready!",
          message: `Your order ${existingOrder.orderNumber} is ready for pickup.`,
          type: "success",
          category: "order",
          link: "/orders"
        });
      }
    }
    const updatedOrder = await db.update("orders", req.params.id, updateData);
    emitOrderUpdate(updatedOrder);
    res.json(updatedOrder);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};
var updatePaymentStatus = async (req, res) => {
  try {
    const { paymentStatus } = req.body;
    const updateData = { paymentStatus };
    const existingOrder = await db.findById("orders", req.params.id);
    if (!existingOrder) return res.status(404).json({ error: "Order not found" });
    const updatedOrder = await db.update("orders", req.params.id, updateData);
    emitOrderUpdate(updatedOrder);
    res.json(updatedOrder);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};
var getMyOrders = async (req, res) => {
  try {
    const { locationId } = req.query;
    const orders = await db.getCollection("orders");
    let myOrders = orders.filter((o) => o.customerId === req.user.id || o.userId === req.user.id);
    if (locationId) {
      myOrders = myOrders.filter((o) => o.locationId?.toString() === locationId.toString());
    }
    res.json(myOrders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
var getOrderById = async (req, res) => {
  try {
    const order = await db.findById("orders", req.params.id);
    if (!order) return res.status(404).json({ error: "Order not found" });
    res.json(order);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// backend/routes/orderRoutes.ts
var router4 = import_express4.default.Router();
router4.get("/", authenticate, checkPermission("manageOrders"), getOrders);
router4.get("/my-orders", authenticate, getMyOrders);
router4.get("/:id", optionalAuthenticate, getOrderById);
router4.post("/", optionalAuthenticate, createOrder);
router4.put("/:id/status", authenticate, checkPermission("manageOrders"), updateOrderStatus);
router4.put("/:id/payment", authenticate, checkPermission("manageOrders"), updatePaymentStatus);
var orderRoutes_default = router4;

// backend/routes/inventoryRoutes.ts
var import_express5 = __toESM(require("express"), 1);

// backend/controllers/InventoryController.ts
var getInventory = async (req, res) => {
  try {
    const { locationId } = req.query;
    const query = locationId ? { locationId } : {};
    const items = await db.find("inventory", query);
    res.json(items);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
var createInventoryItem = async (req, res) => {
  try {
    const itemData = req.body;
    if (itemData.quantity !== void 0 && itemData.threshold !== void 0) {
      if (itemData.quantity <= 0) itemData.status = "Out of Stock";
      else if (itemData.quantity <= itemData.threshold) itemData.status = "Low Stock";
      else itemData.status = "In Stock";
    }
    const item = await db.insert("inventory", itemData);
    res.status(201).json(item);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};
var updateInventoryItem = async (req, res) => {
  try {
    const itemData = req.body;
    const existing = await db.findById("inventory", req.params.id);
    if (existing && itemData.quantity !== void 0) {
      const q = itemData.quantity;
      const t = itemData.threshold !== void 0 ? itemData.threshold : existing.threshold;
      if (q <= 0) itemData.status = "Out of Stock";
      else if (q <= t) itemData.status = "Low Stock";
      else itemData.status = "In Stock";
    }
    const item = await db.update("inventory", req.params.id, itemData);
    if (!item) return res.status(404).json({ error: "Inventory item not found" });
    res.json(item);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};
var deleteInventoryItem = async (req, res) => {
  try {
    const success = await db.delete("inventory", req.params.id);
    if (!success) return res.status(404).json({ error: "Inventory item not found" });
    res.json({ message: "Inventory item deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
var adjustStock = async (req, res) => {
  try {
    const { id } = req.params;
    const { amount, type, reason, orderId } = req.body;
    const item = await db.findById("inventory", id);
    if (!item) return res.status(404).json({ error: "Inventory item not found" });
    const adjustment = type === "in" ? Number(amount) : -Number(amount);
    const newQuantity = Math.max(0, (item.quantity || 0) + adjustment);
    let newStatus = "In Stock";
    if (newQuantity <= 0) newStatus = "Out of Stock";
    else if (newQuantity <= (item.threshold || 0)) newStatus = "Low Stock";
    const updatedItem = await db.update("inventory", id, {
      quantity: newQuantity,
      status: newStatus
    });
    await db.insert("inventoryLogs", {
      inventoryId: id,
      itemName: item.name,
      amount: adjustment,
      previousQuantity: item.quantity || 0,
      newQuantity,
      type,
      reason,
      locationId: item.locationId,
      orderId,
      userId: req.user?.id,
      userName: req.user?.name || "System",
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    });
    res.json(updatedItem);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};
var getInventoryLogs = async (req, res) => {
  try {
    const { locationId } = req.query;
    const query = locationId ? { locationId } : {};
    const logs = await db.find("inventoryLogs", query);
    res.json(logs.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// backend/routes/inventoryRoutes.ts
var router5 = import_express5.default.Router();
router5.use(authenticate);
router5.use(checkPermission("manageInventory"));
router5.get("/", getInventory);
router5.get("/logs", getInventoryLogs);
router5.post("/", createInventoryItem);
router5.post("/:id/adjust", adjustStock);
router5.put("/:id", updateInventoryItem);
router5.delete("/:id", deleteInventoryItem);
var inventoryRoutes_default = router5;

// backend/routes/customerRoutes.ts
var import_express6 = __toESM(require("express"), 1);

// backend/controllers/CustomerController.ts
var import_bcryptjs3 = __toESM(require("bcryptjs"), 1);
var getCustomers = async (req, res) => {
  try {
    const { locationId } = req.query;
    const query = { role: "customer" };
    let customers = await db.find("users", query);
    for (let i = 0; i < customers.length; i++) {
      const c = customers[i];
      if ((c.points || 0) > 0 && (c.totalSpent || 0) <= 0) {
        const estimatedSpent = Number((c.points / 10).toFixed(2));
        const updated = await db.update("users", c.id, { totalSpent: estimatedSpent });
        if (updated) customers[i] = updated;
      }
    }
    if (locationId && locationId !== "all") {
      const filtered = customers.filter((c) => {
        const idStr = locationId.toString();
        const primaryMatch = c.locationId?.toString() === idStr;
        const historyMatch = c.locationIds?.some((id) => id.toString() === idStr);
        return primaryMatch || historyMatch;
      });
      return res.json(filtered);
    }
    res.json(customers);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
var createCustomer = async (req, res) => {
  try {
    const { password, email, ...rest } = req.body;
    if (email) {
      const normalizedEmail = email.toLowerCase().trim();
      const existingUser = await User.findOne({ email: normalizedEmail });
      if (existingUser) {
        return res.status(400).json({ error: "Email already in use" });
      }
    }
    let hashedPassword = password;
    if (password) {
      const salt = await import_bcryptjs3.default.genSalt(10);
      hashedPassword = await import_bcryptjs3.default.hash(password, salt);
    } else {
      const salt = await import_bcryptjs3.default.genSalt(10);
      hashedPassword = await import_bcryptjs3.default.hash("Password123!", salt);
    }
    const customer = await db.insert("users", {
      ...rest,
      password: hashedPassword,
      role: "customer",
      points: 0,
      membershipLevel: "Bronze"
    });
    res.status(201).json(customer);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};
var updateCustomer = async (req, res) => {
  try {
    const { password, email, ...rest } = req.body;
    const updateData = { ...rest };
    if (email) {
      const normalizedEmail = email.toLowerCase().trim();
      const existingUser = await User.findOne({
        email: normalizedEmail,
        _id: { $ne: req.params.id }
      });
      if (existingUser) {
        return res.status(400).json({ error: "Email already in use by another user" });
      }
      updateData.email = normalizedEmail;
    }
    if (password) {
      const salt = await import_bcryptjs3.default.genSalt(10);
      updateData.password = await import_bcryptjs3.default.hash(password, salt);
    }
    const customer = await db.update("users", req.params.id, updateData);
    if (!customer) return res.status(404).json({ error: "Customer not found" });
    res.json(customer);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};
var getCustomerById = async (req, res) => {
  try {
    let customer = await db.findById("users", req.params.id);
    if (!customer) return res.status(404).json({ error: "Customer not found" });
    if ((customer.points || 0) > 0 && (customer.totalSpent || 0) <= 0) {
      const estimatedSpent = Number((customer.points / 10).toFixed(2));
      customer = await db.update("users", customer.id, { totalSpent: estimatedSpent });
    }
    res.json(customer);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
var addPoints = async (req, res) => {
  try {
    const { points } = req.body;
    const customer = await db.findById("users", req.params.id);
    if (!customer) return res.status(404).json({ error: "Customer not found" });
    const newPoints = (customer.points || 0) + points;
    let membershipLevel = customer.membershipLevel;
    if (newPoints >= 5e3) membershipLevel = "Platinum";
    else if (newPoints >= 1500) membershipLevel = "Gold";
    else if (newPoints >= 500) membershipLevel = "Silver";
    else membershipLevel = "Bronze";
    const updatedCustomer = await db.update("users", req.params.id, {
      points: newPoints,
      membershipLevel
    });
    res.json(updatedCustomer);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// backend/routes/customerRoutes.ts
var router6 = import_express6.default.Router();
router6.get("/", authenticate, getCustomers);
router6.post("/", authenticate, createCustomer);
router6.get("/:id", authenticate, getCustomerById);
router6.put("/:id", authenticate, updateCustomer);
router6.post("/:id/add-points", authenticate, addPoints);
var customerRoutes_default = router6;

// backend/routes/reportRoutes.ts
var import_express7 = __toESM(require("express"), 1);

// backend/controllers/ReportController.ts
var filterOrders = (orders, query) => {
  const { locationId, timeRange, startDate, endDate } = query;
  let filtered = locationId ? orders.filter((o) => o.locationId?.toString() === locationId.toString()) : orders;
  const now = /* @__PURE__ */ new Date();
  if (timeRange === "thisMonth") {
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    filtered = filtered.filter((o) => new Date(o.createdAt) >= startOfMonth);
  } else if (timeRange === "lastMonth") {
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);
    filtered = filtered.filter((o) => {
      const d = new Date(o.createdAt);
      return d >= startOfLastMonth && d <= endOfLastMonth;
    });
  } else if (timeRange === "custom" && startDate && endDate) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);
    filtered = filtered.filter((o) => {
      const d = new Date(o.createdAt);
      return d >= start && d <= end;
    });
  } else if (timeRange === "last7Days" || !timeRange) {
    const last7DaysDate = /* @__PURE__ */ new Date();
    last7DaysDate.setDate(now.getDate() - 7);
    filtered = filtered.filter((o) => new Date(o.createdAt) >= last7DaysDate);
  }
  return filtered;
};
var clearAllData = async (req, res) => {
  try {
    console.log("CLEAR DATA: starting transactional data wipe...");
    const deleteResults = await Promise.all([
      Order.deleteMany({}),
      Feedback.deleteMany({}),
      SupportRequest.deleteMany({}),
      Notification.deleteMany({}),
      InventoryLog.deleteMany({}),
      Redemption.deleteMany({}),
      StockTransfer.deleteMany({})
    ]);
    console.log("CLEAR DATA: transactional collections deleted", {
      orders: deleteResults[0].deletedCount,
      feedback: deleteResults[1].deletedCount,
      support: deleteResults[2].deletedCount,
      notifications: deleteResults[3].deletedCount,
      inventoryLogs: deleteResults[4].deletedCount,
      redemptions: deleteResults[5].deletedCount,
      stockTransfers: deleteResults[6].deletedCount
    });
    const userReset = await User.updateMany({}, {
      $set: {
        points: 0,
        totalSpent: 0,
        lastVisit: null
      }
    });
    const customerReset = await Customer.updateMany({}, {
      $set: {
        points: 0,
        totalSpent: 0,
        lastVisit: null
      }
    });
    console.log("CLEAR DATA: user and customer stats reset", {
      usersUpdated: userReset.modifiedCount,
      customersUpdated: customerReset.modifiedCount
    });
    res.json({
      message: "All transactional data cleared and statistics reset successfully",
      summary: {
        ordersCleared: deleteResults[0].deletedCount,
        usersReset: userReset.modifiedCount
      }
    });
  } catch (error) {
    console.error("Clear Data Error:", error);
    res.status(500).json({
      error: error.message,
      stack: process.env.NODE_ENV === "development" ? error.stack : void 0
    });
  }
};
var getSalesReport = async (req, res) => {
  try {
    let orders = await db.getCollection("orders");
    const showDemo = req.query.showDemo === "true";
    if (!showDemo) {
      orders = orders.filter((o) => o.isDemo !== true);
    }
    const { timeRange, startDate: startQuery, endDate: endQuery, locationId } = req.query;
    const getStatsInRange = (rangeOrders) => {
      const completed = rangeOrders.filter((o) => o.status === "Completed");
      const revenue = completed.reduce((sum, o) => sum + (o.total || 0), 0);
      return {
        revenue,
        orders: completed.length,
        avgValue: completed.length > 0 ? revenue / completed.length : 0
      };
    };
    const filteredOrders = filterOrders(orders, req.query);
    const currentStats = getStatsInRange(filteredOrders);
    let prevPeriodOrders = [];
    const now = /* @__PURE__ */ new Date();
    if (timeRange === "thisMonth") {
      const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);
      prevPeriodOrders = orders.filter((o) => {
        const d = new Date(o.createdAt);
        return d >= startOfLastMonth && d <= endOfLastMonth;
      });
    } else if (timeRange === "lastMonth") {
      const startOfPeriod = new Date(now.getFullYear(), now.getMonth() - 2, 1);
      const endOfPeriod = new Date(now.getFullYear(), now.getMonth() - 1, 0);
      prevPeriodOrders = orders.filter((o) => {
        const d = new Date(o.createdAt);
        return d >= startOfPeriod && d <= endOfPeriod;
      });
    } else if (timeRange === "last7Days" || !timeRange) {
      const startOfPrev7 = /* @__PURE__ */ new Date();
      startOfPrev7.setDate(now.getDate() - 14);
      const endOfPrev7 = /* @__PURE__ */ new Date();
      endOfPrev7.setDate(now.getDate() - 7);
      prevPeriodOrders = orders.filter((o) => {
        const d = new Date(o.createdAt);
        return d >= startOfPrev7 && d <= endOfPrev7;
      });
    } else if (timeRange === "custom" && startQuery && endQuery) {
      const start = new Date(startQuery);
      const end = new Date(endQuery);
      const diff = end.getTime() - start.getTime();
      const prevStart = new Date(start.getTime() - diff - 1);
      const prevEnd = new Date(start.getTime() - 1);
      prevPeriodOrders = orders.filter((o) => {
        const d = new Date(o.createdAt);
        return d >= prevStart && d <= prevEnd;
      });
    }
    if (locationId) {
      prevPeriodOrders = prevPeriodOrders.filter((o) => o.locationId?.toString() === locationId.toString());
    }
    const prevStats = getStatsInRange(prevPeriodOrders);
    const toYYYYMMDD = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    let trendDays = 7;
    let startDateObj = /* @__PURE__ */ new Date();
    startDateObj.setDate(startDateObj.getDate() - 6);
    if (timeRange === "thisMonth") {
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      startDateObj = startOfMonth;
      trendDays = now.getDate();
    } else if (timeRange === "lastMonth") {
      const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);
      startDateObj = startOfLastMonth;
      trendDays = endOfLastMonth.getDate();
    } else if (timeRange === "custom" && startQuery && endQuery) {
      const start = new Date(startQuery);
      const end = new Date(endQuery);
      startDateObj = start;
      trendDays = Math.ceil((end.getTime() - start.getTime()) / (1e3 * 60 * 60 * 24)) + 1;
    }
    const completedOrdersCurrent = filteredOrders.filter((o) => o.status === "Completed");
    const activeOrders = filteredOrders.filter((o) => o.status !== "Completed" && o.status !== "Cancelled");
    const revenueTrends = [...Array(trendDays)].map((_, i) => {
      const d = new Date(startDateObj);
      d.setDate(d.getDate() + i);
      const dateStr = toYYYYMMDD(d);
      const dayOrders = completedOrdersCurrent.filter((o) => {
        try {
          const orderDate = toYYYYMMDD(new Date(o.createdAt));
          return orderDate === dateStr;
        } catch (e) {
          return false;
        }
      });
      const revenue = dayOrders.reduce((sum, o) => sum + (o.total || 0), 0);
      return {
        name: trendDays > 14 ? d.toLocaleDateString("en-US", { month: "short", day: "numeric" }) : d.toLocaleDateString("en-US", { weekday: "short" }).toUpperCase(),
        current: Math.round(revenue * 100) / 100
      };
    });
    const categoryCounts = {};
    let totalItems = 0;
    completedOrdersCurrent.forEach((order) => {
      if (order.items && Array.isArray(order.items)) {
        order.items.forEach((item) => {
          let cat = item.category;
          if (!cat) {
            const itemName = (item.name || "").toLowerCase();
            if (itemName.includes("coffee") || itemName.includes("latte") || itemName.includes("espresso")) cat = "Coffee";
            else if (itemName.includes("tea") || itemName.includes("matcha")) cat = "Tea";
            else if (itemName.includes("smoothie")) cat = "Smoothie";
            else if (itemName.includes("croissant") || itemName.includes("muffin") || itemName.includes("cake")) cat = "Bakery";
            else if (itemName.includes("sandwich") || itemName.includes("bagel") || itemName.includes("quiche") || itemName.includes("eggs")) cat = "Savory";
            else cat = "Other";
          }
          const qty = item.quantity || 1;
          categoryCounts[cat] = (categoryCounts[cat] || 0) + qty;
          totalItems += qty;
        });
      }
    });
    const colors = ["#C47C2B", "#E8A84C", "#F5E6C8", "#7A5C3A", "#9E7A55", "#B8A090"];
    const categoryData = totalItems > 0 ? Object.entries(categoryCounts).map(([name, count], index) => ({
      name,
      value: Math.round(count / totalItems * 100),
      color: colors[index % colors.length]
    })) : [];
    const peakHours = [...Array(15)].map((_, i) => {
      const hour = i + 8;
      const hourOrders = completedOrdersCurrent.filter((o) => {
        if (!o.createdAt) return false;
        try {
          const date = new Date(o.createdAt);
          const h = date.getHours();
          return h === hour;
        } catch (e) {
          return false;
        }
      });
      const percentage = currentStats.orders > 0 ? Math.round(hourOrders.length / currentStats.orders * 100) : 0;
      return {
        hour: hour > 12 ? `${hour - 12} PM` : hour === 12 ? "12 PM" : `${hour} AM`,
        value: percentage,
        count: hourOrders.length
      };
    });
    res.json({
      totalRevenue: currentStats.revenue,
      totalOrders: currentStats.orders,
      avgOrderValue: currentStats.avgValue,
      netProfit: currentStats.revenue * 0.35,
      activeOrders: activeOrders.length,
      revenueTrends,
      categorySales: categoryData,
      peakHours,
      previous: {
        totalRevenue: prevStats.revenue,
        totalOrders: prevStats.orders,
        avgOrderValue: prevStats.avgValue
      }
    });
  } catch (error) {
    console.error("Analytics Error:", error);
    res.status(500).json({ error: error.message });
  }
};
var getPopularItems = async (req, res) => {
  try {
    let orders = await db.getCollection("orders");
    const showDemo = req.query.showDemo === "true";
    if (!showDemo) {
      orders = orders.filter((o) => o.isDemo !== true);
    }
    const filteredOrders = filterOrders(orders, req.query);
    const completedOrders = filteredOrders.filter((o) => o.status === "Completed");
    const itemCounts = {};
    completedOrders.forEach((order) => {
      if (order.items && Array.isArray(order.items)) {
        order.items.forEach((item) => {
          const itemId = item.menuItem?.toString() || item.id?.toString() || item.name;
          if (!itemCounts[itemId]) {
            itemCounts[itemId] = { name: item.name, sold: 0, revenue: 0, image: item.image || "https://picsum.photos/seed/coffee/100/100" };
          }
          itemCounts[itemId].sold += item.quantity || 1;
          itemCounts[itemId].revenue += (item.price || 0) * (item.quantity || 1);
        });
      }
    });
    const popularItems = Object.values(itemCounts).sort((a, b) => b.sold - a.sold).slice(0, 5);
    res.json(popularItems);
  } catch (error) {
    console.error("Popular Items Error:", error);
    res.status(500).json({ error: error.message });
  }
};
var getInventoryUsage = async (req, res) => {
  try {
    const inventory = await db.getCollection("inventory");
    const usage = inventory.map((item) => ({
      name: item.name,
      usage: Math.floor(Math.random() * 50) + 10,
      // Mock usage for now
      remaining: item.quantity
    }));
    res.json(usage);
  } catch (error) {
    console.error("Inventory Usage Error:", error);
    res.status(500).json({ error: error.message });
  }
};
var getStaffPerformance = async (req, res) => {
  try {
    let orders = await db.getCollection("orders");
    const showDemo = req.query.showDemo === "true";
    if (!showDemo) {
      orders = orders.filter((o) => o.isDemo !== true);
    }
    const users = await db.getCollection("users");
    const filteredOrders = filterOrders(orders, req.query);
    const completedOrders = filteredOrders.filter((o) => o.status === "Completed");
    const staffStats = {};
    completedOrders.forEach((order) => {
      try {
        const staffId = order.cashierId?.toString();
        if (!staffId) return;
        const staff = users.find((u) => u.id === staffId || u._id?.toString() === staffId);
        if (staff) {
          if (!staffStats[staffId]) {
            staffStats[staffId] = { name: staff.name, orders: 0, revenue: 0, image: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(staff.name || "Staff")}` };
          }
          staffStats[staffId].orders += 1;
          staffStats[staffId].revenue += order.total || 0;
        }
      } catch (err) {
        console.warn("Error processing staff performance for order:", order._id, err);
      }
    });
    res.json(Object.values(staffStats).sort((a, b) => b.revenue - a.revenue));
  } catch (error) {
    console.error("Staff Performance Error:", error);
    res.status(500).json({ error: error.message });
  }
};
var seedSampleData = async (req, res) => {
  try {
    const { locationId } = req.query;
    const allMenuItems = await db.getCollection("menuItems");
    const allUsers = await db.getCollection("users");
    const staff = allUsers.find((u) => u.role === "cashier");
    const customer = allUsers.find((u) => u.role === "customer");
    if (!allMenuItems.length) {
      return res.status(400).json({ error: "Please seed menu items first using the seed script." });
    }
    const statuses = ["Completed"];
    const paymentMethods = ["Cash", "Card", "KHQR"];
    const now = /* @__PURE__ */ new Date();
    for (let i = 0; i < 30; i++) {
      const orderDate = /* @__PURE__ */ new Date();
      orderDate.setDate(now.getDate() - Math.floor(Math.random() * 7));
      orderDate.setHours(8 + Math.floor(Math.random() * 14));
      const orderItems = [];
      const numItems = Math.floor(Math.random() * 3) + 1;
      let total = 0;
      for (let j = 0; j < numItems; j++) {
        const item = allMenuItems[Math.floor(Math.random() * allMenuItems.length)];
        const quantity = Math.floor(Math.random() * 2) + 1;
        orderItems.push({
          menuItem: item.id,
          name: item.name,
          price: item.price,
          quantity,
          category: item.category,
          image: item.image
        });
        total += item.price * quantity;
      }
      await db.insert("orders", {
        items: orderItems,
        total,
        subtotal: total,
        tax: total * 0.07,
        status: "Completed",
        paymentMethod: paymentMethods[Math.floor(Math.random() * paymentMethods.length)],
        cashierId: staff?.id,
        customerId: customer?.id,
        locationId: locationId || void 0,
        createdAt: orderDate.toISOString(),
        orderNumber: `ORD-SEED-${Date.now()}-${i}`,
        type: "Dine-in",
        isDemo: true
      });
    }
    const inventory = await db.getCollection("inventory");
    const locations = await db.getCollection("locations");
    const essentialItems = [
      { name: "Paper Cups", category: "Supplies", quantity: 500, unit: "pcs", threshold: 50, supplier: "CupWorld Inc.", status: "In Stock" },
      { name: "Espresso Beans", category: "Coffee", quantity: 10, unit: "kg", threshold: 2, supplier: "Artisan Roasters", status: "In Stock" },
      { name: "Fresh Milk", category: "Dairy", quantity: 20, unit: "L", threshold: 5, supplier: "Local Dairy Farm", status: "In Stock" },
      { name: "Caramel Syrup", category: "Syrups", quantity: 5, unit: "bottles", threshold: 1, supplier: "Monin", status: "In Stock" },
      { name: "Vanilla Syrup", category: "Syrups", quantity: 5, unit: "bottles", threshold: 1, supplier: "Monin", status: "In Stock" }
    ];
    for (const loc of locations) {
      for (const essential of essentialItems) {
        const key = loc.id || loc._id?.toString();
        const exists = inventory.find(
          (i) => i.name === essential.name && i.locationId === key
        );
        if (!exists) {
          await db.insert("inventory", {
            ...essential,
            locationId: key
          });
        }
      }
    }
    res.json({ message: "Sample data seeded successfully" });
  } catch (error) {
    console.error("Seed Error:", error);
    res.status(500).json({ error: error.message });
  }
};

// backend/routes/reportRoutes.ts
var router7 = import_express7.default.Router();
router7.get("/sales", authenticate, checkPermission("viewReports"), getSalesReport);
router7.get("/popular-items", authenticate, checkPermission("viewReports"), getPopularItems);
router7.get("/staff-performance", authenticate, checkPermission("viewReports"), getStaffPerformance);
router7.get("/inventory-usage", authenticate, checkPermission("viewReports"), getInventoryUsage);
router7.post("/seed", authenticate, authorize(["admin" /* ADMIN */]), seedSampleData);
router7.delete("/clear", authenticate, authorize(["admin" /* ADMIN */]), clearAllData);
var reportRoutes_default = router7;

// backend/routes/tableRoutes.ts
var import_express8 = __toESM(require("express"), 1);

// backend/controllers/TableController.ts
var getTables = async (req, res) => {
  try {
    const { locationId } = req.query;
    const query = locationId ? { locationId } : {};
    const tables = await db.find("tables", query);
    const orders = await db.find("orders", query);
    const populatedTables = tables.map((table) => {
      if (table.currentOrderId) {
        const order = orders.find((o) => o.id === table.currentOrderId.toString() || o._id?.toString() === table.currentOrderId.toString());
        if (order) {
          return { ...table, currentOrderId: { id: order.id, orderNumber: order.orderNumber } };
        }
      }
      return table;
    });
    res.json(populatedTables.sort((a, b) => a.number.localeCompare(b.number)));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
var createTable = async (req, res) => {
  try {
    const table = await db.insert("tables", req.body);
    res.status(201).json(table);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};
var updateTable = async (req, res) => {
  try {
    const table = await db.update("tables", req.params.id, req.body);
    if (!table) return res.status(404).json({ error: "Table not found" });
    res.json(table);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};
var deleteTable = async (req, res) => {
  try {
    const success = await db.delete("tables", req.params.id);
    if (!success) return res.status(404).json({ error: "Table not found" });
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
var getTableById = async (req, res) => {
  try {
    const table = await db.findById("tables", req.params.id);
    if (!table) return res.status(404).json({ error: "Table not found" });
    res.json(table);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// backend/routes/tableRoutes.ts
var router8 = import_express8.default.Router();
router8.get("/", authenticate, getTables);
router8.get("/:id", getTableById);
router8.post("/", authenticate, checkPermission("manageTables"), createTable);
router8.put("/:id", authenticate, checkPermission("manageTables"), updateTable);
router8.delete("/:id", authenticate, checkPermission("manageTables"), deleteTable);
var tableRoutes_default = router8;

// backend/routes/settingsRoutes.ts
var import_express9 = __toESM(require("express"), 1);
var import_multer2 = __toESM(require("multer"), 1);
var router9 = import_express9.default.Router();
var storage2 = import_multer2.default.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});
var upload2 = (0, import_multer2.default)({ storage: storage2 });
router9.post("/upload", upload2.single("image"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "No file uploaded" });
  }
  const imageUrl = `/uploads/${req.file.filename}`;
  res.json({ imageUrl });
});
router9.get("/", async (req, res) => {
  try {
    const settings = await Settings.find();
    const settingsMap = settings.reduce((acc, curr) => {
      acc[curr.key] = curr.value;
      return acc;
    }, {});
    res.json(settingsMap);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
router9.get("/:key", async (req, res) => {
  try {
    const setting = await Settings.findOne({ key: req.params.key });
    if (!setting) {
      return res.status(404).json({ error: "Setting not found" });
    }
    res.json(setting.value);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
router9.post("/", async (req, res) => {
  const { key, value } = req.body;
  try {
    const setting = await Settings.findOneAndUpdate(
      { key },
      { value },
      { upsert: true, new: true }
    );
    res.json(setting);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
var settingsRoutes_default = router9;

// backend/routes/redemptionRoutes.ts
var import_express10 = __toESM(require("express"), 1);

// backend/controllers/RedemptionController.ts
var getRedemptions = async (req, res) => {
  try {
    const { locationId } = req.query;
    const query = locationId ? { $or: [{ locationId }, { locationId: null }] } : {};
    const redemptions = await db.find("redemptions", query);
    redemptions.sort((a, b) => new Date(b.redeemedAt).getTime() - new Date(a.redeemedAt).getTime());
    res.json(redemptions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
var updateRedemptionStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const { id } = req.params;
    const updateData = { status };
    if (status === "Claimed") {
      updateData.claimedAt = /* @__PURE__ */ new Date();
    }
    const updatedRedemption = await db.update("redemptions", id, updateData);
    if (!updatedRedemption) {
      return res.status(404).json({ error: "Redemption not found" });
    }
    res.json(updatedRedemption);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// backend/routes/redemptionRoutes.ts
var router10 = import_express10.default.Router();
router10.get("/", authenticate, getRedemptions);
router10.put("/:id", authenticate, updateRedemptionStatus);
var redemptionRoutes_default = router10;

// backend/routes/notificationRoutes.ts
var import_express11 = __toESM(require("express"), 1);
var router11 = import_express11.default.Router();
router11.get("/", authenticate, getNotifications);
router11.put("/read-all", authenticate, markAllAsRead);
router11.put("/:id/read", authenticate, markAsRead);
router11.delete("/clear", authenticate, clearNotifications);
var notificationRoutes_default = router11;

// backend/routes/giftCardRoutes.ts
var import_express12 = __toESM(require("express"), 1);

// backend/controllers/GiftCardController.ts
var getGiftCards = async (req, res) => {
  try {
    const giftCards = await db.getCollection("giftCards");
    res.json(giftCards);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
var checkGiftCardBalance = async (req, res) => {
  try {
    const { cardNumber, pin } = req.body;
    const giftCard = await db.findOne("giftCards", { cardNumber, pin });
    if (!giftCard) {
      return res.status(404).json({ error: "Invalid Gift Card number or PIN" });
    }
    if (giftCard.status !== "Active") {
      return res.status(400).json({ error: `Gift Card is ${giftCard.status.toLowerCase()}` });
    }
    if (giftCard.expiryDate && new Date(giftCard.expiryDate) < /* @__PURE__ */ new Date()) {
      return res.status(400).json({ error: "Gift Card has expired" });
    }
    res.json({ balance: giftCard.balance });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
var createGiftCard = async (req, res) => {
  try {
    const giftCard = await db.insert("giftCards", req.body);
    res.status(201).json(giftCard);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};
var updateGiftCard = async (req, res) => {
  try {
    const giftCard = await db.update("giftCards", req.params.id, req.body);
    if (!giftCard) return res.status(404).json({ error: "Gift Card not found" });
    res.json(giftCard);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};
var deleteGiftCard = async (req, res) => {
  try {
    const success = await db.delete("giftCards", req.params.id);
    if (!success) return res.status(404).json({ error: "Gift Card not found" });
    res.json({ message: "Gift Card deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// backend/routes/giftCardRoutes.ts
var router12 = import_express12.default.Router();
router12.post("/check-balance", checkGiftCardBalance);
router12.get("/", authenticate, checkPermission("manageOrders"), getGiftCards);
router12.post("/", authenticate, checkPermission("manageOrders"), createGiftCard);
router12.put("/:id", authenticate, checkPermission("manageOrders"), updateGiftCard);
router12.delete("/:id", authenticate, checkPermission("manageOrders"), deleteGiftCard);
var giftCardRoutes_default = router12;

// backend/routes/locationRoutes.ts
var import_express13 = __toESM(require("express"), 1);

// backend/controllers/LocationController.ts
var getLocations = async (req, res) => {
  try {
    const locations = await db.getCollection("locations");
    res.json(locations);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
var getLocationById = async (req, res) => {
  try {
    const location = await db.findById("locations", req.params.id);
    if (!location) return res.status(404).json({ error: "Location not found" });
    res.json(location);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
var createLocation = async (req, res) => {
  try {
    const location = await db.insert("locations", req.body);
    res.status(201).json(location);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};
var updateLocation = async (req, res) => {
  try {
    const location = await db.update("locations", req.params.id, req.body);
    if (!location) return res.status(404).json({ error: "Location not found" });
    res.json(location);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};
var deleteLocation = async (req, res) => {
  try {
    const success = await db.delete("locations", req.params.id);
    if (!success) return res.status(404).json({ error: "Location not found" });
    res.json({ message: "Location deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// backend/routes/locationRoutes.ts
var router13 = import_express13.default.Router();
router13.get("/", getLocations);
router13.get("/:id", getLocationById);
router13.post("/", authenticate, authorize(["admin" /* ADMIN */]), createLocation);
router13.put("/:id", authenticate, authorize(["admin" /* ADMIN */]), updateLocation);
router13.delete("/:id", authenticate, authorize(["admin" /* ADMIN */]), deleteLocation);
var locationRoutes_default = router13;

// backend/routes/supportRoutes.ts
var import_express14 = __toESM(require("express"), 1);

// backend/controllers/SupportController.ts
var createSupportRequest = async (req, res) => {
  try {
    const { name, email, subject, message, category, userId } = req.body;
    const newRequest = new SupportRequest({
      name,
      email,
      subject,
      message,
      category,
      userId
    });
    await newRequest.save();
    res.status(201).json(newRequest);
  } catch (error) {
    console.error("Error creating support request:", error);
    res.status(500).json({ error: error.message });
  }
};
var getSupportRequests = async (req, res) => {
  try {
    const requests = await SupportRequest.find().sort({ createdAt: -1 });
    res.json(requests);
  } catch (error) {
    console.error("Error fetching support requests:", error);
    res.status(500).json({ error: error.message });
  }
};
var updateSupportRequestStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const updated = await SupportRequest.findByIdAndUpdate(id, { status }, { new: true });
    if (!updated) {
      return res.status(404).json({ error: "Support request not found" });
    }
    res.json(updated);
  } catch (error) {
    console.error("Error updating support request status:", error);
    res.status(500).json({ error: error.message });
  }
};

// backend/routes/supportRoutes.ts
var router14 = import_express14.default.Router();
router14.post("/", createSupportRequest);
router14.get("/", authenticate, checkPermission("manageSupport"), getSupportRequests);
router14.put("/:id/status", authenticate, checkPermission("manageSupport"), updateSupportRequestStatus);
var supportRoutes_default = router14;

// backend/routes/feedbackRoutes.ts
var import_express15 = __toESM(require("express"), 1);

// backend/controllers/feedbackController.ts
var submitFeedback = async (req, res) => {
  try {
    const { orderId, rating, comment } = req.body;
    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }
    const feedback = new Feedback({
      orderId: order._id,
      orderNumber: order.orderNumber,
      customerId: req.user?._id || order.customerId,
      customerName: req.user?.name || order.customerName,
      locationId: order.locationId,
      rating,
      comment,
      status: "New"
    });
    await feedback.save();
    res.status(201).json({ message: "Feedback submitted successfully", feedback });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
var getAllFeedback = async (req, res) => {
  try {
    const { locationId } = req.query;
    const query = {};
    if (locationId) query.locationId = locationId;
    const feedback = await Feedback.find(query).sort({ createdAt: -1 });
    res.json(feedback);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
var updateFeedbackStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const feedback = await Feedback.findByIdAndUpdate(id, { status }, { new: true });
    if (!feedback) {
      return res.status(404).json({ error: "Feedback not found" });
    }
    res.json({ message: "Feedback updated successfully", feedback });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
var getFeedbackStats = async (req, res) => {
  try {
    const { locationId } = req.query;
    const query = {};
    if (locationId) query.locationId = locationId;
    const feedback = await Feedback.find(query);
    const total = feedback.length;
    const avgRating = total > 0 ? feedback.reduce((acc, curr) => acc + curr.rating, 0) / total : 0;
    const ratingDistribution = {
      1: feedback.filter((f) => f.rating === 1).length,
      2: feedback.filter((f) => f.rating === 2).length,
      3: feedback.filter((f) => f.rating === 3).length,
      4: feedback.filter((f) => f.rating === 4).length,
      5: feedback.filter((f) => f.rating === 5).length
    };
    res.json({
      total,
      avgRating: avgRating.toFixed(1),
      ratingDistribution
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// backend/routes/feedbackRoutes.ts
var router15 = import_express15.default.Router();
router15.post("/", submitFeedback);
router15.get("/", authenticate, checkPermission("manageSupport"), getAllFeedback);
router15.get("/stats", authenticate, checkPermission("manageSupport"), getFeedbackStats);
router15.patch("/:id", authenticate, checkPermission("manageSupport"), updateFeedbackStatus);
var feedbackRoutes_default = router15;

// backend/routes/stockTransferRoutes.ts
var import_express16 = __toESM(require("express"), 1);
var router16 = import_express16.default.Router();
router16.get("/", authenticate, checkPermission("manageInventory"), async (req, res) => {
  try {
    const { locationId } = req.query;
    let query = {};
    if (locationId) {
      query = {
        $or: [
          { fromLocationId: locationId },
          { toLocationId: locationId }
        ]
      };
    }
    const transfers = await StockTransfer.find(query).populate("fromLocationId", "name").populate("toLocationId", "name").populate("requestedBy", "name").sort({ createdAt: -1 });
    res.json(transfers);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch transfers" });
  }
});
router16.post("/", authenticate, async (req, res) => {
  try {
    const { fromLocationId, toLocationId, items, reason, notes } = req.body;
    const transfer = new StockTransfer({
      fromLocationId,
      toLocationId,
      items,
      reason,
      notes,
      requestedBy: req.user._id,
      status: "Requested"
    });
    await transfer.save();
    res.status(201).json(transfer);
  } catch (error) {
    res.status(500).json({ error: "Failed to create transfer request" });
  }
});
router16.patch("/:id/status", authenticate, async (req, res) => {
  try {
    const { status } = req.body;
    const transfer = await StockTransfer.findById(req.params.id);
    if (!transfer) {
      return res.status(404).json({ error: "Transfer not found" });
    }
    const oldStatus = transfer.status;
    transfer.status = status;
    if (status === "In Transit" && oldStatus !== "In Transit") {
      transfer.shippedAt = /* @__PURE__ */ new Date();
      transfer.approvedBy = req.user._id;
    } else if (status === "Completed" && oldStatus !== "Completed") {
      transfer.receivedAt = /* @__PURE__ */ new Date();
      for (const item of transfer.items) {
        let destItem = await Inventory.findOne({
          name: item.name,
          locationId: transfer.toLocationId
        });
        if (!destItem) {
          const sourceTemplate = await Inventory.findById(item.itemId);
          destItem = new Inventory({
            name: item.name,
            locationId: transfer.toLocationId,
            quantity: 0,
            unit: item.unit,
            category: sourceTemplate?.category,
            sku: sourceTemplate?.sku,
            threshold: sourceTemplate?.threshold || 10,
            maxQuantity: sourceTemplate?.maxQuantity || 100
          });
        }
        const prevDestQty = destItem.quantity;
        destItem.quantity += item.quantity;
        await destItem.save();
        await new InventoryLog({
          inventoryId: destItem._id,
          itemName: item.name,
          amount: item.quantity,
          previousQuantity: prevDestQty,
          newQuantity: destItem.quantity,
          type: "in",
          reason: `Stock Transfer Received from ${transfer.fromLocationId}`,
          locationId: transfer.toLocationId,
          userId: req.user._id,
          userName: req.user.name
        }).save();
        const sourceItem = await Inventory.findOne({
          name: item.name,
          locationId: transfer.fromLocationId
        });
        if (sourceItem) {
          const prevSourceQty = sourceItem.quantity;
          sourceItem.quantity -= item.quantity;
          await sourceItem.save();
          await new InventoryLog({
            inventoryId: sourceItem._id,
            itemName: item.name,
            amount: -item.quantity,
            previousQuantity: prevSourceQty,
            newQuantity: sourceItem.quantity,
            type: "out",
            reason: `Stock Transfer Shipped to ${transfer.toLocationId}`,
            locationId: transfer.fromLocationId,
            userId: req.user._id,
            userName: req.user.name
          }).save();
        }
      }
    }
    await transfer.save();
    res.json(transfer);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to update transfer status" });
  }
});
var stockTransferRoutes_default = router16;

// backend/routes/promotionRoutes.ts
var import_express17 = __toESM(require("express"), 1);

// backend/controllers/PromotionController.ts
var PromotionController = class {
  static async getAll(req, res) {
    try {
      const { locationId } = req.query;
      const query = {};
      if (locationId) query.locationId = locationId;
      const promotions = await db.find("promotions", query);
      res.json(promotions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch promotions" });
    }
  }
  static async create(req, res) {
    try {
      const promotion = await db.insert("promotions", { ...req.body });
      res.status(201).json(promotion);
    } catch (error) {
      res.status(500).json({ error: "Failed to create promotion" });
    }
  }
  static async update(req, res) {
    try {
      const promotion = await db.update("promotions", req.params.id, req.body);
      if (!promotion) return res.status(404).json({ error: "Promotion not found" });
      res.json(promotion);
    } catch (error) {
      res.status(500).json({ error: "Failed to update promotion" });
    }
  }
  static async delete(req, res) {
    try {
      const success = await db.delete("promotions", req.params.id);
      if (!success) return res.status(404).json({ error: "Promotion not found" });
      res.json({ message: "Promotion deleted" });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete promotion" });
    }
  }
};

// backend/routes/promotionRoutes.ts
var router17 = import_express17.default.Router();
router17.get("/", optionalAuthenticate, PromotionController.getAll);
router17.post("/", authenticate, checkPermission("manageMenu"), PromotionController.create);
router17.put("/:id", authenticate, checkPermission("manageMenu"), PromotionController.update);
router17.delete("/:id", authenticate, checkPermission("manageMenu"), PromotionController.delete);
var promotionRoutes_default = router17;

// backend/routes/couponRoutes.ts
var import_express18 = require("express");

// backend/controllers/CouponController.ts
var validateCoupon = async (req, res) => {
  try {
    const { code, amount, customerId, locationId, items } = req.body;
    if (!code) {
      return res.status(400).json({ error: "Coupon code is required" });
    }
    const coupon = await db.findOne("coupons", {
      code: code.toUpperCase(),
      active: true
    });
    if (!coupon) {
      return res.status(404).json({ error: "Invalid or expired coupon code" });
    }
    const now = /* @__PURE__ */ new Date();
    if (coupon.startDate && new Date(coupon.startDate) > now) {
      return res.status(400).json({ error: "Coupon is not yet active" });
    }
    if (coupon.endDate && new Date(coupon.endDate) < now) {
      return res.status(400).json({ error: "Coupon has expired" });
    }
    if (coupon.usageLimit && coupon.usageCount >= coupon.usageLimit) {
      return res.status(400).json({ error: "Coupon usage limit reached" });
    }
    if (coupon.minOrderAmount && amount < coupon.minOrderAmount) {
      return res.status(400).json({ error: `Minimum order amount for this coupon is $${coupon.minOrderAmount}` });
    }
    if (coupon.locationId && coupon.locationId.toString() !== locationId) {
      return res.status(400).json({ error: "Coupon is not valid for this location" });
    }
    let discount = 0;
    let message = "";
    switch (coupon.type) {
      case "percentage":
        discount = amount * coupon.value / 100;
        if (coupon.maxDiscount && discount > coupon.maxDiscount) {
          discount = coupon.maxDiscount;
        }
        break;
      case "fixed":
        discount = coupon.value;
        break;
      case "first_order":
        if (!customerId) {
          return res.status(400).json({ error: "Customer ID is required for first order discount" });
        }
        const previousOrders = await Order.countDocuments({ customerId });
        if (previousOrders > 0) {
          return res.status(400).json({ error: "This coupon is only for first-time customers" });
        }
        discount = amount * coupon.value / 100;
        if (coupon.maxDiscount && discount > coupon.maxDiscount) {
          discount = coupon.maxDiscount;
        }
        break;
      case "bogo":
        if (!items || items.length === 0) {
          return res.status(400).json({ error: "Cart is empty" });
        }
        const totalQuantity = items.reduce((sum, i) => sum + (i.quantity || 1), 0);
        if (totalQuantity < 2) {
          return res.status(400).json({ error: "Buy 1 Get 1 Free requires at least 2 items in cart" });
        }
        const prices = items.map((i) => i.price);
        discount = Math.min(...prices);
        break;
    }
    res.json({
      coupon,
      discount: parseFloat(discount.toFixed(2)),
      message: message || `Coupon "${code}" applied successfully`
    });
  } catch (error) {
    console.error("Error validating coupon:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};
var getCoupons = async (req, res) => {
  try {
    const { locationId } = req.query;
    const query = locationId ? { locationId } : {};
    const coupons = await db.find("coupons", query);
    res.json(coupons);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
var createCoupon = async (req, res) => {
  try {
    const data = { ...req.body, code: req.body.code.toUpperCase() };
    const coupon = await db.insert("coupons", data);
    res.status(201).json(coupon);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
var updateCoupon = async (req, res) => {
  try {
    const coupon = await db.update("coupons", req.params.id, req.body);
    res.json(coupon);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
var deleteCoupon = async (req, res) => {
  try {
    await db.delete("coupons", req.params.id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// backend/routes/couponRoutes.ts
var router18 = (0, import_express18.Router)();
router18.post("/validate", authenticate, validateCoupon);
router18.get("/", authenticate, checkPermission("manageMenu"), getCoupons);
router18.post("/", authenticate, checkPermission("manageMenu"), createCoupon);
router18.put("/:id", authenticate, checkPermission("manageMenu"), updateCoupon);
router18.delete("/:id", authenticate, checkPermission("manageMenu"), deleteCoupon);
var couponRoutes_default = router18;

// backend/app.ts
import_dotenv2.default.config();
function createApp() {
  const app2 = (0, import_express19.default)();
  app2.set("trust proxy", true);
  app2.use((0, import_cors.default)());
  app2.use(import_express19.default.json({ limit: "50mb" }));
  app2.use(import_express19.default.urlencoded({ limit: "50mb", extended: true }));
  if (!process.env.VERCEL) {
    const uploadsDir = import_path.default.join(process.cwd(), "uploads");
    if (!import_fs.default.existsSync(uploadsDir)) {
      import_fs.default.mkdirSync(uploadsDir, { recursive: true });
    }
    app2.use("/uploads", import_express19.default.static(uploadsDir));
  }
  app2.get("/api/health", (_req, res) => {
    res.json({ status: "ok", env: process.env.VERCEL ? "vercel" : process.env.NODE_ENV || "development" });
  });
  app2.use("/api", async (_req, res, next) => {
    try {
      await connectDB();
      next();
    } catch (err) {
      res.status(500).json({ error: "Database connection failed", details: err?.message });
    }
  });
  app2.use("/api/auth", authRoutes_default);
  app2.use("/api/users", userRoutes_default);
  app2.use("/api/menu-items", menuRoutes_default);
  app2.use("/api/orders", orderRoutes_default);
  app2.use("/api/inventory", inventoryRoutes_default);
  app2.use("/api/customers", customerRoutes_default);
  app2.use("/api/reports", reportRoutes_default);
  app2.use("/api/tables", tableRoutes_default);
  app2.use("/api/settings", settingsRoutes_default);
  app2.use("/api/redemptions", redemptionRoutes_default);
  app2.use("/api/notifications", notificationRoutes_default);
  app2.use("/api/gift-cards", giftCardRoutes_default);
  app2.use("/api/locations", locationRoutes_default);
  app2.use("/api/support", supportRoutes_default);
  app2.use("/api/feedback", feedbackRoutes_default);
  app2.use("/api/stock-transfers", stockTransferRoutes_default);
  app2.use("/api/promotions", promotionRoutes_default);
  app2.use("/api/coupons", couponRoutes_default);
  return app2;
}
var app = createApp();
var app_default = app;
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  app,
  createApp
});
module.exports = module.exports.default || module.exports;
