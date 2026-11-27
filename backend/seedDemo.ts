import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import { connectDB, User, Location } from "./db";

dotenv.config();

const DEMO_USERS = [
  {
    name: "Demo Admin",
    email: "demo.admin@cafedev.com",
    role: "admin",
    status: "Active",
    isEmailVerified: true,
    twoFactorEnabled: false,
    permissions: {
      manageOrders: true,
      manageInventory: true,
      manageEmployees: true,
      viewReports: true,
      manageMenu: true,
      manageTables: true,
      manageSupport: true,
    },
  },
  {
    name: "Demo Barista",
    email: "demo.barista@cafedev.com",
    role: "barista",
    status: "Active",
    isEmailVerified: true,
    twoFactorEnabled: false,
    permissions: {
      manageOrders: true,
      manageInventory: false,
      manageEmployees: false,
      viewReports: false,
      manageMenu: false,
      manageTables: true,
      manageSupport: false,
    },
  },
  {
    name: "Demo Customer",
    email: "demo.customer@cafedev.com",
    role: "customer",
    status: "Active",
    isEmailVerified: true,
    twoFactorEnabled: false,
    points: 250,
    totalSpent: 75.5,
    membershipLevel: "Silver",
  },
];

async function run() {
  await connectDB();

  if (process.argv.includes("--remove")) {
    const emails = DEMO_USERS.map((u) => u.email);
    const res = await User.deleteMany({ email: { $in: emails } });
    console.log(`Removed ${res.deletedCount} demo account(s).`);
    await User.db.close();
    process.exit(0);
  }

  const mainLocation = await Location.findOne({ status: "Active" }).lean();
  const locationId = mainLocation?._id;
  const hashedPassword = await bcrypt.hash("DemoPassword123!", 10);

  for (const demo of DEMO_USERS) {
    await User.findOneAndUpdate(
      { email: demo.email },
      {
        $set: {
          ...demo,
          password: hashedPassword,
          ...(locationId ? { locationId, locationIds: [locationId] } : {}),
          lastVisit: new Date(),
        },
      },
      { upsert: true, new: true }
    );
    console.log(`Upserted ${demo.role}: ${demo.email}`);
  }

  console.log("Demo accounts ready.");
  await User.db.close();
  process.exit(0);
}

run().catch((err) => {
  console.error("Error managing demo accounts:", err);
  process.exit(1);
});
