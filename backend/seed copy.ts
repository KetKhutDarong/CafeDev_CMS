import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import dotenv from "dotenv";
import {
  connectMobileDB,
  MobileLocation,
  MobileUser,
  MobileCategory,
  MobileMenuItem,
  MobileInventory,
  MobileTable,
  MobilePromotion,
  MobileReward,
} from "./models/index.js";

dotenv.config();

const MONGODB_URI =
  process.env.MONGODB_URI ||
  "mongodb+srv://dketkhut_db_user:rwiB9lwGAHv4nC1c@cafedevmobileapps.xtrjcun.mongodb.net/cafedevmobileapps?retryWrites=true&w=majority";

const seedDatabase = async () => {
  await connectMobileDB(MONGODB_URI);

  try {
    // 1. Wipe old configurations
    console.log("Cleaning old mobile data...");
    await MobileLocation.deleteMany({});
    await MobileUser.deleteMany({});
    await MobileCategory.deleteMany({});
    await MobileMenuItem.deleteMany({});
    await MobileInventory.deleteMany({});
    await MobileTable.deleteMany({});
    await MobilePromotion.deleteMany({});
    await MobileReward.deleteMany({});

    console.log("Seeding Cafe Locations...");
    const location = new MobileLocation({
      name: "CafeDev - HQ",
      address: "123 Innovation Boulevard, Phnom Penh, Cambodia",
      addressUrl: "https://maps.google.com/?q=Phnom+Penh",
      phone: "+855 (99) 111-222",
      hours: "07:00 AM - 08:00 PM",
      image: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=800",
      status: "Active",
    });
    const savedLocation = await location.save();

    console.log("Seeding Inventory...");
    const inventoryItems = [
      {
        name: "Espresso Coffee Beans (kg)",
        quantity: 45,
        threshold: 10,
        status: "In Stock",
        category: "Coffee Beans",
        supplierName: "Phnom Penh Roastery Co.",
        supplierContact: "012-333-444",
        locationId: savedLocation._id,
      },
      {
        name: "Oat Milk (Litres)",
        quantity: 18,
        threshold: 10,
        status: "In Stock",
        category: "Milk",
        supplierName: "Otsu Dairy Supplier",
        supplierContact: "023-888-999",
        locationId: savedLocation._id,
      },
      {
        name: "Fresh Milk (Litres)",
        quantity: 8,
        threshold: 10,
        status: "Low Stock",
        category: "Milk",
        supplierName: "Phnom Penh Dairy Farm",
        supplierContact: "015-777-666",
        locationId: savedLocation._id,
      },
      {
        name: "Vanilla Syrup (Bottles)",
        quantity: 12,
        threshold: 5,
        status: "In Stock",
        category: "Syrup",
        supplierName: "Monin Imports Cambodia",
        supplierContact: "099-222-111",
        locationId: savedLocation._id,
      },
      {
        name: "Caramel Sauce (Squeeze Bottles)",
        quantity: 0,
        threshold: 5,
        status: "Out of Stock",
        category: "Syrup",
        supplierName: "Monin Imports Cambodia",
        supplierContact: "099-222-111",
        locationId: savedLocation._id,
      },
      {
        name: "Ceramic Mugs (Units)",
        quantity: 120,
        threshold: 20,
        status: "In Stock",
        category: "Cups",
        supplierName: "Siem Reap Ceramics Supply",
        supplierContact: "063-444-555",
        locationId: savedLocation._id,
      },
      {
        name: "Takeaway Paper Cups",
        quantity: 350,
        threshold: 50,
        status: "In Stock",
        category: "Cups",
        supplierName: "GreenChoice Cups Ltd.",
        supplierContact: "017-555-123",
        locationId: savedLocation._id,
      },
      {
        name: "Paper Straws (Packs)",
        quantity: 4,
        threshold: 5,
        status: "Low Stock",
        category: "Cups",
        supplierName: "GreenChoice Cups Ltd.",
        supplierContact: "017-555-123",
        locationId: savedLocation._id,
      },
    ];
    await MobileInventory.insertMany(inventoryItems);

    console.log("Seeding Users...");
    const hashedPassword = await bcrypt.hash("password", 10);

    const admin = new MobileUser({
      name: "Channara Sim",
      email: "admin@cafedev.com",
      password: hashedPassword,
      role: "admin",
      phone: "+855 (12) 345-678",
      bio: "Lead System Administrator & CEO",
      locationId: savedLocation._id,
    });

    const manager = new MobileUser({
      name: "Sophea Sok",
      email: "manager@cafedev.com",
      password: hashedPassword,
      role: "manager",
      phone: "+855 (10) 999-888",
      bio: "Phnom Penh Branch General Manager",
      locationId: savedLocation._id,
    });

    const barista = new MobileUser({
      name: "Dara Kong",
      email: "barista@cafedev.com",
      password: hashedPassword,
      role: "barista",
      phone: "+855 (11) 222-333",
      bio: "Expert Barista & Latte Artist",
      locationId: savedLocation._id,
    });

    const customer = new MobileUser({
      name: "Ketkhut Darong",
      email: "customer@cafedev.com",
      password: hashedPassword,
      role: "customer",
      phone: "+855 (55) 000-0000",
      bio: "Coffee Addict & Coffee Lover",
      locationId: savedLocation._id,
      points: 450,
      totalSpent: 125.5,
    });

    await admin.save();
    await manager.save();
    await barista.save();
    await customer.save();

    console.log("Seeding Menu categories...");
    const categories = [
      { name: "Coffee", icon: "Coffee" },
      { name: "Tea", icon: "Cup" },
      { name: "Bakery", icon: "Cookie" },
      { name: "Smoothie", icon: "Glass" },
      { name: "Savory", icon: "Food" },
    ];
    await MobileCategory.insertMany(categories);

    console.log("Seeding Menu Items...");
    const items = [
      // --- COFFEE CATEGORY (10 items) ---
      {
        name: "Caramel Macchiato",
        nameKm: "ការ៉ាមែល ម៉ាគីយ៉ាតូ",
        description:
          "Freshly steamed milk with vanilla-flavored syrup, marked with espresso and drizzled with caramel.",
        descriptionKm:
          "ទឹកដោះគោចំហុយស្រស់ជាមួយស៊ីរ៉ូរសជាតិវ៉ានីឡា លាយកាហ្វេអេសប្រេសសូ និងស្រោចទឹកការ៉ាមែលពីលើ។",
        price: 3.5,
        category: "Coffee",
        image:
          "https://images.unsplash.com/photo-1572442388796-11668a67e53f?w=600",
        variants: [
          { name: "Regular", price: 0.0 },
          { name: "Large", price: 0.6 },
        ],
        modifiers: [
          { name: "Extra Espresso Shot", price: 0.5 },
          { name: "Oat Milk Substitution", price: 0.4 },
        ],
      },
      {
        name: "Iced Latte",
        nameKm: "ឡាតេទឹកកក",
        description:
          "Rich, full-bodied espresso combined with milk and served over ice.",
        descriptionKm:
          "កាហ្វេអេសប្រេសសូឈ្ងុយឆ្ងាញ់ផ្សំជាមួយទឹកដោះគោស្រស់ និងបន្ថែមទឹកកក។",
        price: 3.0,
        category: "Coffee",
        image:
          "https://images.unsplash.com/photo-1517701604599-bb29b565090c?w=600",
        variants: [
          { name: "Regular", price: 0.0 },
          { name: "Large", price: 0.5 },
        ],
        modifiers: [
          { name: "Caramel Drizzle", price: 0.3 },
          { name: "Vanilla Flavor", price: 0.3 },
        ],
      },
      {
        name: "Classic Americano",
        nameKm: "អាមេរីកាណូ បែបបុរាណ",
        description:
          "Espresso shots topped with hot water, producing a light layer of crema.",
        descriptionKm:
          "កាហ្វេអេសប្រេសសូ លាយជាមួយទឹកក្តៅ បង្កើតបានជាពពុះក្រែមស្តើងៗដ៏ឈ្ងុយឆ្ងាញ់។",
        price: 2.25,
        category: "Coffee",
        image:
          "https://images.unsplash.com/photo-1551046713-2d2c20a6e036?w=600",
        variants: [
          { name: "Regular", price: 0.0 },
          { name: "Large", price: 0.45 },
        ],
        modifiers: [{ name: "Extra Shot", price: 0.5 }],
      },
      {
        name: "Espresso Shot",
        nameKm: "អេសប្រេសសូ",
        description:
          "Rich and bold signature espresso shot, extracted under perfect temperature and pressure.",
        descriptionKm:
          "កាហ្វេអេសប្រេសសូឈ្ងុយខ្លាំង ច្រោះក្រោមសីតុណ្ហភាព និងសម្ពាធដ៏ល្អឥតខ្ចោះ។",
        price: 1.75,
        category: "Coffee",
        image:
          "https://images.unsplash.com/photo-1510707513156-46c4f5ca6e43?w=600",
        variants: [
          { name: "Single Shot", price: 0.0 },
          { name: "Double Shot", price: 0.5 },
        ],
        modifiers: [],
      },
      {
        name: "Cappuccino",
        nameKm: "កាពូឈីណូ",
        description:
          "Classic espresso combined with a rich layer of thick milk foam and a sprinkle of cocoa powder.",
        descriptionKm:
          "កាហ្វេអេសប្រេសសូបែបបុរាណ ផ្សំជាមួយពពុះទឹកដោះគោក្រាស់ៗ និងរោយម្សៅកាកាវពីលើ។",
        price: 2.75,
        category: "Coffee",
        image:
          "https://images.unsplash.com/photo-1534778101976-62847782c213?w=600",
        variants: [
          { name: "Regular", price: 0.0 },
          { name: "Large", price: 0.5 },
        ],
        modifiers: [
          { name: "Extra Espresso Shot", price: 0.5 },
          { name: "Oat Milk Substitution", price: 0.4 },
        ],
      },
      {
        name: "Spanish Latte",
        nameKm: "ស្ប៉ានីស ឡាតេ",
        description:
          "A sweet espresso-based beverage made with steamed fresh milk and condensed milk.",
        descriptionKm:
          "ភេសជ្ជៈកាហ្វេអេសប្រេសសូផ្អែមឈ្ងុយ ផ្សំឡើងពីទឹកដោះគោស្រស់ចំហុយ និងទឹកដោះគោខាប់។",
        price: 3.25,
        category: "Coffee",
        image:
          "https://images.unsplash.com/photo-1541167760496-1628856ab772?w=600",
        variants: [
          { name: "Regular", price: 0.0 },
          { name: "Large", price: 0.5 },
        ],
        modifiers: [
          { name: "Extra Espresso Shot", price: 0.5 },
          { name: "Oat Milk Substitution", price: 0.4 },
        ],
      },
      {
        name: "Cold Brew Coffee",
        nameKm: "កាហ្វេត្រជាក់ Cold Brew",
        description:
          "Smooth, slow-steeped cold brew served over ice for a crisp and refreshing finish.",
        descriptionKm:
          "កាហ្វេត្រជាក់ឆុងយឺតៗរសជាតិទន់ល្មើយ បន្ថែមទឹកកកដើម្បីភាពស្រស់ស្រាយ។",
        price: 3.4,
        category: "Coffee",
        image:
          "https://images.unsplash.com/photo-1517701604599-bb29b565090c?w=600",
        variants: [
          { name: "Regular", price: 0.0 },
          { name: "Large", price: 0.5 },
        ],
        modifiers: [{ name: "Sweet Cream", price: 0.4 }],
      },
      {
        name: "Vanilla Sweet Cream Cold Brew",
        nameKm: "កាហ្វេត្រជាក់វ៉ានីឡាគ្រីម",
        description:
          "Our signature slow-steeped Cold Brew topped with a delicate layer of custom vanilla sweet cream.",
        descriptionKm:
          "កាហ្វេត្រជាក់ដែលឆុងយ៉ាងសម្រិតសម្រាំងបំផុត ស្រោបដោយឡេវ៉ានីឡាផ្អែមក្រអូបឈ្ងុយឆ្ងាញ់។",
        price: 3.8,
        category: "Coffee",
        image:
          "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600",
        variants: [
          { name: "Regular", price: 0.0 },
          { name: "Large", price: 0.5 },
        ],
        modifiers: [{ name: "Extra Cream", price: 0.3 }],
      },
      {
        name: "Flat White",
        nameKm: "ហ្វ្លាតវ៉ាយ",
        description:
          "Bold espresso shots blended with steamed whole milk to create a smooth, velvety texture.",
        descriptionKm:
          "កាហ្វេអេសប្រេសសូឈ្ងុយឆ្ងាញ់លាយជាមួយទឹកដោះគោចំហុយស្រស់ បង្កើតបានជាល្បាយដ៏ទន់ល្មើយ។",
        price: 3.0,
        category: "Coffee",
        image:
          "https://images.unsplash.com/photo-1577968897966-3d4325b36b61?w=600",
        variants: [
          { name: "Regular", price: 0.0 },
          { name: "Large", price: 0.4 },
        ],
        modifiers: [{ name: "Oat Milk Substitution", price: 0.4 }],
      },
      {
        name: "Café Mocha",
        nameKm: "កាហ្វេ ម៉ូកា",
        description:
          "Espresso combined with bittersweet chocolate sauce and steamed milk, topped with rich whipped cream.",
        descriptionKm:
          "កាហ្វេអេសប្រេសសូលាយជាមួយទឹកជ្រលក់សូកូឡាផ្អែមល្មម និងទឹកដោះគោចំហុយ ថែមទាំងមានក្រែមពីលើ។",
        price: 3.5,
        category: "Coffee",
        image:
          "https://images.unsplash.com/photo-1541167760496-1628856ab772?w=600",
        variants: [
          { name: "Regular", price: 0.0 },
          { name: "Large", price: 0.6 },
        ],
        modifiers: [
          { name: "Whipped Cream", price: 0.3 },
          { name: "Extra Chocolate Drizzle", price: 0.3 },
        ],
      },

      // --- TEA CATEGORY (10 items) ---
      {
        name: "Matcha Latte",
        nameKm: "ម៉ាត់ឆា ឡាតេ",
        description:
          "Pure Japanese matcha green tea whisked with creamy steamed milk.",
        descriptionKm:
          "តែបៃតងម៉ាត់ឆាជប៉ុនសុទ្ធលាយជាមួយទឹកដោះគោចំហុយដ៏ឈ្ងុយឆ្ងាញ់។",
        price: 3.25,
        category: "Tea",
        image:
          "https://images.unsplash.com/photo-1536256263959-770b48d82b0a?w=600",
        variants: [
          { name: "Regular", price: 0.0 },
          { name: "Large", price: 0.5 },
        ],
        modifiers: [
          { name: "Extra Sweet", price: 0.0 },
          { name: "Soy Milk", price: 0.3 },
        ],
      },
      {
        name: "Iced Peach Green Tea",
        nameKm: "តែបៃតងផ្លែប៉េសទឹកកក",
        description:
          "Refreshing green tea shaken with sweet peach syrup and ice.",
        descriptionKm:
          "តែបៃតងស្រស់ស្រាយ ក្រឡុកជាមួយស៊ីរ៉ូផ្លែប៉េសទឹកឃ្មុំដ៏ឈ្ងុយផ្អែម និងទឹកកក។",
        price: 2.5,
        category: "Tea",
        image:
          "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=600",
        variants: [
          { name: "Regular", price: 0.0 },
          { name: "Large", price: 0.5 },
        ],
        modifiers: [{ name: "Extra Peach Slices", price: 0.5 }],
      },
      {
        name: "Thai Milk Tea",
        nameKm: "តែទឹកដោះគោថៃ",
        description:
          "Traditional sweetened Thai tea brewed with aromatic spices and topped with creamy evaporated milk.",
        descriptionKm:
          "តែទឹកដោះគោថៃបែបប្រពៃណី ឆុងជាមួយគ្រឿងទេសក្រអូបឈ្ងុយឆ្ងាញ់ និងបន្ថែមទឹកដោះគោខាប់យូអារ។",
        price: 2.8,
        category: "Tea",
        image:
          "https://images.unsplash.com/photo-1541658016709-82535e94bc69?w=600",
        variants: [
          { name: "Regular", price: 0.0 },
          { name: "Large", price: 0.5 },
        ],
        modifiers: [{ name: "Boba Pearls", price: 0.4 }],
      },
      {
        name: "Iced Lemon Tea",
        nameKm: "តែក្រូចឆ្មារទឹកកក",
        description:
          "Splendidly brewed black tea flavored with fresh lemon juice and a hint of honey sweetness.",
        descriptionKm:
          "តែខ្មៅឆុងយ៉ាងប្រណីត លាយជាមួយទឹកក្រូចឆ្មារស្រស់ និងបន្ថែមភាពផ្អែមពីទឹកឃ្មុំ។",
        price: 2.2,
        category: "Tea",
        image:
          "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=600",
        variants: [
          { name: "Regular", price: 0.0 },
          { name: "Large", price: 0.4 },
        ],
        modifiers: [{ name: "Extra Lemon Slice", price: 0.2 }],
      },
      {
        name: "Jasmine Green Tea",
        nameKm: "តែបៃតងផ្កាម្លិះ",
        description:
          "Fragrant organic jasmine blossoms brewed with light and smooth green tea leaves.",
        descriptionKm:
          "តែបៃតងក្លិនផ្កាម្លិះក្រអូបប្រណីត ឆុងយ៉ាងសម្រិតសម្រាំងបំផុត។",
        price: 2.0,
        category: "Tea",
        image:
          "https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=600",
        variants: [
          { name: "Regular", price: 0.0 },
          { name: "Large", price: 0.3 },
        ],
        modifiers: [],
      },
      {
        name: "Earl Grey Tea",
        nameKm: "តែអ៊ឺលក្រេយ៍",
        description:
          "A traditional British blend of premium black tea scented with oils of bergamot citrus.",
        descriptionKm:
          "តែខ្មៅលំដាប់ខ្ពស់ លាយជាមួយប្រេងសំបកក្រូចឆ្មារប៊ឺហ្គាម៉ុតដ៏ក្រអូបប្រណីត។",
        price: 2.25,
        category: "Tea",
        image:
          "https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=600",
        variants: [
          { name: "Regular", price: 0.0 },
          { name: "Large", price: 0.45 },
        ],
        modifiers: [{ name: "Honey", price: 0.25 }],
      },
      {
        name: "Hibiscus Herbal Tea",
        nameKm: "តែផ្កាហ៊ីប៊ីសស្កឹស",
        description:
          "An iced, tart-sweet vibrant caffeine-free infusion of rich hibiscus flowers and rosehips.",
        descriptionKm:
          "តែឱសថបុរាណផ្កាហ៊ីប៊ីសស្កឹសពណ៌ក្រហមឆ្អៅ ជួយកាត់បន្ថយកម្ដៅ និងផ្តល់កម្លាំង។",
        price: 2.4,
        category: "Tea",
        image:
          "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=600",
        variants: [
          { name: "Regular", price: 0.0 },
          { name: "Large", price: 0.5 },
        ],
        modifiers: [],
      },
      {
        name: "Chamomile Honey Tea",
        nameKm: "តែផ្កាចំម៉ាម៉ាលទឹកឃ្មុំ",
        description:
          "Calming camomile herbal floral tea served hot with a healthy dollop of organic Cambodian wild honey.",
        descriptionKm:
          "តែផ្កាចំម៉ាម៉ាលជួយសម្រួលអារម្មណ៍ បម្រើក្តៅៗជាមួយទឹកឃ្មុំព្រៃសរីរាង្គ។",
        price: 2.3,
        category: "Tea",
        image:
          "https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=600",
        variants: [
          { name: "Regular", price: 0.0 },
          { name: "Large", price: 0.4 },
        ],
        modifiers: [],
      },
      {
        name: "Iced Passionfruit Green Tea",
        nameKm: "តែបៃតងផាសិនទឹកកក",
        description:
          "Freshly brewed iced green tea hand-shaken with sweet, tart natural passionfruit pulp.",
        descriptionKm:
          "តែបៃតងក្រឡុកដោយដៃជាមួយទឹកផាសិនជូផ្អែមស្រស់ស្រាយ និងទឹកកក។",
        price: 2.6,
        category: "Tea",
        image:
          "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=600",
        variants: [
          { name: "Regular", price: 0.0 },
          { name: "Large", price: 0.5 },
        ],
        modifiers: [{ name: "Extra Passionfruit Meat", price: 0.5 }],
      },
      {
        name: "Premium Oolong Tea",
        nameKm: "តែអ៊ូឡុងពិសេស",
        description:
          "Semi-oxidized smooth traditional Oolong tea leaves served hot in a classic clay teapot.",
        descriptionKm:
          "តែអ៊ូឡុងបែបប្រពៃណីទំនើប រសជាតិឈ្ងុយ ច្រោះក្តៅៗនៅក្នុងកំសៀវដីឥដ្ឋ។",
        price: 2.5,
        category: "Tea",
        image:
          "https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=600",
        variants: [
          { name: "Regular", price: 0.0 },
          { name: "Large", price: 0.5 },
        ],
        modifiers: [],
      },

      // --- BAKERY CATEGORY (10 items) ---
      {
        name: "Chocolate Croissant",
        nameKm: "ខ្សេ croissant សូកូឡា",
        description:
          "Flaky, buttery French puff pastry loaded with premium sweet chocolate strips.",
        descriptionKm:
          "នំប៉័ងបារាំងស្រួយស្រោបដោយប៊ឺស្រស់ និងលាយសូកូឡាផ្អែមឆ្ងាញ់។",
        price: 2.75,
        category: "Bakery",
        image:
          "https://images.unsplash.com/photo-1549590143-d5855148a9d5?w=600",
        variants: [],
        modifiers: [],
      },
      {
        name: "Almond Croissant",
        nameKm: "ខ្សេ croissant អាល់ម៉ុន",
        description:
          "Twice-baked French croissant filled with sweet frangipane almond cream and topped with sliced roasted almonds.",
        descriptionKm:
          "នំប៉័ងប្រ៊ុយហ្សឺរបារាំង ដុតពីរដង បំពេញដោយក្រែមអាល់ម៉ុន និងរោយអាល់ម៉ុនបន្ទះពីលើ។",
        price: 3.25,
        category: "Bakery",
        image:
          "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600",
        variants: [],
        modifiers: [],
      },
      {
        name: "Blueberry Muffin",
        nameKm: "នំម៉ាហ្វិន ប៊្លូប៊ឺរី",
        description:
          "Moist and tender golden muffin bursting with fresh wild blueberries and a sweet sugar-dusting topping.",
        descriptionKm:
          "នំម៉ាហ្វិនវ៉ានីឡាទន់ល្មើយ លាយឡំដោយផ្លែប៊្លូប៊ឺរីស្រស់ៗ និងស្រោបដោយម្សៅនំដុតផ្អែមពីលើ។",
        price: 2.5,
        category: "Bakery",
        image:
          "https://images.unsplash.com/photo-1607958996333-41aef7caefaa?w=600",
        variants: [],
        modifiers: [],
      },
      {
        name: "Strawberry Cheesecake",
        nameKm: "នំឈីសខេក ស្ត្រប៊ឺរី",
        description:
          "Rich and creamy New York style cheesecake on a graham cracker crust, topped with authentic sweet strawberry compote.",
        descriptionKm:
          "នំខេកឈីសឈ្ងុយឆ្ងាញ់បែបញូវយ៉ក លើស្រទាប់នំស្រួយ និងស្រោបដោយទឹកជ្រលក់ស្ត្រប៊ឺរីផ្អែម។",
        price: 3.5,
        category: "Bakery",
        image:
          "https://images.unsplash.com/photo-1524351199679-46cddf530c04?w=600",
        variants: [],
        modifiers: [],
      },
      {
        name: "Classic Butter Croissant",
        nameKm: "ប័រ ក្រូសង់ បែបបុរាណ",
        description:
          "Super flaky traditional French croissant laminated with 100% pure butter and baked until golden brown.",
        descriptionKm:
          "នំប៉័ងក្រ្សង់ប៊ឺរស្រួយស្រោបដោយប៊ឺរមកពីប្រទេសបារាំង ដុតថ្មីៗរៀងរាល់ព្រឹក។",
        price: 2.2,
        category: "Bakery",
        image:
          "https://images.unsplash.com/photo-1549590143-d5855148a9d5?w=600",
        variants: [],
        modifiers: [],
      },
      {
        name: "Glazed Cinnamon Roll",
        nameKm: "នំស៊ីណាម៉ុនរ៉ូល",
        description:
          "Fresh warm pastry dough swirled with aromatic brown sugar cinnamon and frosted with a rich cream cheese glaze.",
        descriptionKm:
          "នំសឺណាម៉ុនទន់ក្តៅៗ មូរជាមួយស្ករត្នោត និងគ្រឿងទេស ដុតថ្មីៗរោយក្រែមឈីសពីលើ។",
        price: 2.8,
        category: "Bakery",
        image:
          "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600",
        variants: [],
        modifiers: [],
      },
      {
        name: "Chocolate Fudge Brownie",
        nameKm: "សូកូឡាហ្វាត់ ប្រោននី",
        description:
          "Rich, deeply fudgy chocolate brownie loaded inside with chocolate chunks and dusted with cocoa powder.",
        descriptionKm:
          "នំប្រោននីសូកូឡាខាប់ផ្អែមឆ្ងាញ់ លាយជាមួយដុំសូកូឡាពិតៗនៅខាងក្នុង។",
        price: 2.5,
        category: "Bakery",
        image:
          "https://images.unsplash.com/photo-1607958996333-41aef7caefaa?w=600",
        variants: [],
        modifiers: [],
      },
      {
        name: "Banana Walnut Bread",
        nameKm: "នំបុ័ងចេក គ្រាប់វាល់ណាត់",
        description:
          "Comforting moist banana cake slice packed with fresh ripe bananas and crunchy toasted walnuts.",
        descriptionKm:
          "នំប៉័ងចេកណាត់ទន់ល្មើយ ដុតជាមួយចេកស្រស់ និងគ្រាប់វាល់ណាត់លីងឆ្ងាញ់ពិសា។",
        price: 2.4,
        category: "Bakery",
        image:
          "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600",
        variants: [],
        modifiers: [],
      },
      {
        name: "Red Velvet Cookie",
        nameKm: "ឃុកឃី រ៉េតវលវីត",
        description:
          "Indulgent chewy cookies colored crimson, loaded with Belgian white chocolate chips and cocoa undertones.",
        descriptionKm:
          "នំប៉័ងឃុកឃីពណ៌ក្រហមឆ្អៅ ទន់ស្វិតឆ្ងាញ់ ផ្សំជាមួយគ្រាប់សូកូឡាពណ៌ស។",
        price: 1.8,
        category: "Bakery",
        image:
          "https://images.unsplash.com/photo-1607958996333-41aef7caefaa?w=600",
        variants: [],
        modifiers: [],
      },
      {
        name: "Apple Turnovers",
        nameKm: "នំអេបផល ថឺនអូវើ",
        description:
          "Crispy folded puff pastry enveloping a flavorful spiced sweet apple compote filing.",
        descriptionKm:
          "នំប៉័ងដានីសស្រួយៗ កម្រាលឈីសផ្អែម និងលាយដុំផ្លែប៉ោមឆ្អិនយ៉ាងក្រអូប។",
        price: 3.0,
        category: "Bakery",
        image:
          "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600",
        variants: [],
        modifiers: [],
      },

      // --- SMOOTHIE CATEGORY (10 items) ---
      {
        name: "Oreo Cookie Frappuccino",
        nameKm: "អូរីអូ ហ្វ្រេបពូឈីណូ",
        description:
          "Creamy blend of rich chocolate sauce, milk, coffee, chocolate chips, and crushed Oreo cookies, topped with whipped cream.",
        descriptionKm:
          "ការក្រឡុកដ៏ឈ្ងុយឆ្ងាញ់រវាងទឹកជ្រលក់សូកូឡា ទឹកដោះគោ កាហ្វេ និងនំអូរីអូ កិនពីរលាយជាមួយក្រែមពីលើ។",
        price: 3.9,
        category: "Smoothie",
        image:
          "https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=600",
        variants: [
          { name: "Regular", price: 0.0 },
          { name: "Large", price: 0.6 },
        ],
        modifiers: [
          { name: "Whipped Cream", price: 0.3 },
          { name: "Extra Oreo", price: 0.3 },
        ],
      },
      {
        name: "Mango Passionfruit Smoothie",
        nameKm: "ស្វាយផាសិន ស្មូទី",
        description:
          "An icy tropical blend of fresh mango chunks, tangy passionfruit pulp, and organic Greek yogurt.",
        descriptionKm:
          "ភេសជ្ជៈក្រឡុកបែបត្រូពិចរវាងស្វាយទុំស្រស់ៗ ផ្លែផាសិន និងយ៉ាអួសរីរាង្គ។",
        price: 3.75,
        category: "Smoothie",
        image:
          "https://images.unsplash.com/photo-1553530666-ba11a7da3888?w=600",
        variants: [
          { name: "Regular", price: 0.0 },
          { name: "Large", price: 0.5 },
        ],
        modifiers: [{ name: "Chia Seeds", price: 0.4 }],
      },
      {
        name: "Matcha Green Tea Frappe",
        nameKm: "ម៉ាត់ឆាហ្វ្រេបផេ",
        description:
          "Ceremonial green matcha powder blended with creamy sweetened milk, vanilla base and served with whipped cream.",
        descriptionKm:
          "ម្សៅតែបៃតងម៉ាត់ឆាល្អបំផុត ក្រឡុកជាមួយទឹកដោះគោចំហុយ និងវ៉ានីឡា និងបន្ថែមក្រែមពីលើ។",
        price: 3.8,
        category: "Smoothie",
        image:
          "https://images.unsplash.com/photo-1579954115545-a95591f28bfc?w=600",
        variants: [
          { name: "Regular", price: 0.0 },
          { name: "Large", price: 0.6 },
        ],
        modifiers: [{ name: "Red Bean Topping", price: 0.5 }],
      },
      {
        name: "Mixed Berry Yogurt Smoothie",
        nameKm: "យ៉ាអួស្មូទី ផ្លែប៊ឺរីចំរុះ",
        description:
          "Refreshing cold blend of strawberries, blueberries, blackberries, and organic probiotic Greek yogurt.",
        descriptionKm:
          "ទឹកផ្លែឈើក្រឡុកស្រស់ស្រាយ ផ្សំពីស្ត្រប៊ឺរី ប៊្លូប៊ឺរី រ៉ាសប៊ឺរី និងយ៉ាអួក្រិក។",
        price: 3.9,
        category: "Smoothie",
        image:
          "https://images.unsplash.com/photo-1553530666-ba11a7da3888?w=600",
        variants: [
          { name: "Regular", price: 0.0 },
          { name: "Large", price: 0.5 },
        ],
        modifiers: [],
      },
      {
        name: "Avocado Honey Smoothie",
        nameKm: "ផ្លែបឺរក្រឡុក ទឹកឃ្មុំ",
        description:
          "Rich and creamy local organic Kampot avocado blended with milk, fresh cream, and honey.",
        descriptionKm:
          "ផ្លែបឺរកម្ពុជាស្រស់ៗក្រឡុកជាមួយទឹកដោះគោជូរ និងទឹកឃ្មុំធម្មជាតិ ឈ្ងុយផ្អែមពិសា។",
        price: 4.0,
        category: "Smoothie",
        image:
          "https://images.unsplash.com/photo-1553530666-ba11a7da3888?w=600",
        variants: [
          { name: "Regular", price: 0.0 },
          { name: "Large", price: 0.5 },
        ],
        modifiers: [],
      },
      {
        name: "Fresh Coconut Shake",
        nameKm: "ដូងក្រឡុក ពិសេស",
        description:
          "Silky blended tender young coconut flesh, fresh coconut water, and a touch of condensed milk.",
        descriptionKm:
          "ដូងខ្ចីក្រឡុកជាមួយទឹកដូង និងទឹកដោះគោខាប់ ផ្អែមត្រជាក់និងខ្ទិះឈ្ងុយឆ្ងាញ់។",
        price: 3.5,
        category: "Smoothie",
        image:
          "https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=600",
        variants: [
          { name: "Regular", price: 0.0 },
          { name: "Large", price: 0.5 },
        ],
        modifiers: [],
      },
      {
        name: "Pineapple Mint Frappe",
        nameKm: "ម្នាស់ក្រឡុក ជីអង្កាម",
        description:
          "An incredibly hydrating blend of ripe golden pineapples, fresh crushed mint leaves, and lime juice.",
        descriptionKm:
          "ផ្លែជូរលាយជីអង្កាមក្រឡុកទឹកកក ជួយកាត់កម្ដៅថ្ងៃ និងផ្តល់ភាពស្រស់ស្រាយ។",
        price: 3.2,
        category: "Smoothie",
        image:
          "https://images.unsplash.com/photo-1553530666-ba11a7da3888?w=600",
        variants: [
          { name: "Regular", price: 0.0 },
          { name: "Large", price: 0.4 },
        ],
        modifiers: [],
      },
      {
        name: "Strawberry Banana Protein Shake",
        nameKm: "ស្ត្រប៊ឺរីចេក ស្មូទី",
        description:
          "Classic high-energy blend of fresh sweet strawberries, ripe bananas, milk, and protein powder.",
        descriptionKm:
          "ការក្រឡុកផ្ដល់ថាមពលខ្ពស់ បណ្ដុំដោយស្ត្រប៊ឺរី ចេកស្រស់ និងទឹកដោះគោ។",
        price: 3.8,
        category: "Smoothie",
        image:
          "https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=600",
        variants: [
          { name: "Regular", price: 0.0 },
          { name: "Large", price: 0.5 },
        ],
        modifiers: [],
      },
      {
        name: "Chocolate Peanut Butter Shake",
        nameKm: "សូកូឡាក្រឡុក ប៊ឺសណ្ដែកដី",
        description:
          "Rich blended shake combining creamy peanut butter, premium dark cocoa, milk, and chocolate chips.",
        descriptionKm:
          "ការក្រឡុកដ៏សម្បូរបែបរវាងសូកូឡាខ្មៅ ប៊ឺរសណ្ដែកដីសរីរាង្គ ទឹកដោះគោ និងគ្រាប់សូកូឡា។",
        price: 4.2,
        category: "Smoothie",
        image:
          "https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=600",
        variants: [
          { name: "Regular", price: 0.0 },
          { name: "Large", price: 0.6 },
        ],
        modifiers: [{ name: "Whipped Cream", price: 0.3 }],
      },
      {
        name: "Green Detox Smoothie",
        nameKm: "ហ្គ្រីន ឌីថក ស្មូទី",
        description:
          "A pure boost of health, with organic baby spinach, crisp green apple, cucumbers, lemon, and real ginger.",
        descriptionKm:
          "ទឹកបន្លែផ្លែឈើបំប៉នសុខភាព ផ្សំពីស្ពៃពុយឡេង ផ្លែប៉ោមបៃតង ត្រសក់ ក្រូចឆ្មារ និងខ្ញី។",
        price: 4.5,
        category: "Smoothie",
        image:
          "https://images.unsplash.com/photo-1553530666-ba11a7da3888?w=600",
        variants: [
          { name: "Regular", price: 0.0 },
          { name: "Large", price: 0.5 },
        ],
        modifiers: [],
      },

      // --- SAVORY CATEGORY (10 items) ---
      {
        name: "Croissant Ham & Cheese",
        nameKm: "ក្រូសង់ ហ្សំប៊ុង ឈីស",
        description:
          "Warm, buttery French croissant filled with premium smoked turkey ham and melted cheddar cheese.",
        descriptionKm:
          "នំក្រ្សង់ក្តៅៗក្រអូបប៊ឺ បំពេញដោយសាច់ហ្សំប៊ុងជក់បារី និងឈីសឆេដដាររលាយ។",
        price: 3.8,
        category: "Savory",
        image:
          "https://images.unsplash.com/photo-1549590143-d5855148a9d5?w=600",
        variants: [],
        modifiers: [],
      },
      {
        name: "Classic Club Sandwich",
        nameKm: "ក្លឹប សាំងវិច បែបបុរាណ",
        description:
          "Triple-decker bread sandwich stacked with grilled chicken breast, beef bacon, crispy lettuce, tomato slices, and rich mayonnaise.",
        descriptionKm:
          "នំប៉័ងសាំងវិចបីជាន់ កៀបជាមួយសាច់ទ្រូងមាន់អាំង សាច់អាល់ផាកា ឡាត់ឡឺប៉ាត ប៉េងប៉ោះ និងម៉ាយូណែស។",
        price: 3.5,
        category: "Savory",
        image:
          "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600",
        variants: [],
        modifiers: [],
      },
      {
        name: "Sourdough Avocado Toast",
        nameKm: "អាវ៉ូកាដូ ថូស",
        description:
          "Artesian roasted sourdough toast topped with creamy crushed avocado, heirloom tomatoes, olive oil, and a soft-poached farm egg.",
        descriptionKm:
          "នំប៉័ងដុតពិសេស ស្រោបដោយផ្លែបឺរកិនស្រស់ ប៉េងប៉ោះតូចៗ និងស៊ុតចំហុយទន់ល្មើយ។",
        price: 3.9,
        category: "Savory",
        image:
          "https://images.unsplash.com/photo-1524351199679-46cddf530c04?w=600",
        variants: [],
        modifiers: [],
      },
      {
        name: "Bacon & Egg Breakfast Muffin",
        nameKm: "ម៉ាហ្វិន សាច់ជ្រូកបីជាន់ និងស៊ុត",
        description:
          "Toasted English muffin layered with a fluffy pan-fried egg, crispy salted beef bacon, and a slice of delicious cheddar cheese.",
        descriptionKm:
          "នំប៉័ងម៉ាហ្វិនអង់គ្លេស កៀបជាមួយស៊ុតអាំងឆ្អិនល្អ សាច់ជ្រូកបីជាន់ស្រួយ និងឈីសអាមេរិក។",
        price: 2.95,
        category: "Savory",
        image:
          "https://images.unsplash.com/photo-1607958996333-41aef7caefaa?w=600",
        variants: [],
        modifiers: [],
      },
      {
        name: "Chicken Curry puff",
        nameKm: "នំផាហ្វ ការីមាន់",
        description:
          "Signature golden flaky Khmer puff pastry stuffed internally with mildly spiced minced chicken, potatoes, and local spices.",
        descriptionKm:
          "នំដុតពណ៌មាសស្រួយៗ បំពេញដោយសាច់មាន់ចិញ្រ្ចាំ ដំឡូងបារាំង និងគ្រឿងការីខ្មែរឈ្ងុយៗ។",
        price: 1.8,
        category: "Savory",
        image:
          "https://images.unsplash.com/photo-1549590143-d5855148a9d5?w=600",
        variants: [],
        modifiers: [],
      },
      {
        name: "Smoked Salmon Cream Cheese Bagel",
        nameKm: "បេហ្គល សាលម៉ុន ជក់បារី",
        description:
          "Toasted bagel spread with premium garlic-and-herb cream cheese, topped with authentic cold-smoked wild salmon, capers, and red onion.",
        descriptionKm:
          "នំប៉័ងបេហ្គលដុត លាបឈីសក្រែម ស្លាយសាច់ត្រីសាលម៉ុនជក់បារី គ្រាប់កាពែរ និងខ្ទឹមក្រហម។",
        price: 4.5,
        category: "Savory",
        image:
          "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600",
        variants: [],
        modifiers: [],
      },
      {
        name: "BBQ Beef Quesadilla",
        nameKm: "កេសាឌីយ៉ា សាច់គោអាំង",
        description:
          "Toasted flour tortilla folded and stuffed with sweet shredded BBQ beef, green bell peppers, and melted Monterey Jack cheese.",
        descriptionKm:
          "នំប៉័ង Tortilla អាំង បំពេញដោយសាច់គោអាំងទឹកជ្រលក់ BBQ, ឈីសរលាយ និងម្ទេសប្លោក។",
        price: 4.2,
        category: "Savory",
        image:
          "https://images.unsplash.com/photo-1524351199679-46cddf530c04?w=600",
        variants: [],
        modifiers: [],
      },
      {
        name: "Spinach & Feta Butter Quiche",
        nameKm: "នំគីស ស្ពៃពុយឡេង និងឈីស",
        description:
          "Luxurious open pastry crust loaded with organic spinach, seasoned scrambled egg custard, and crumbled Greek feta cheese.",
        descriptionKm:
          "នំដុតរសជាតិប្រៃ ផ្សំឡើងពីស៊ុត ស្ពៃពុយឡេងស្រស់ និងឈីសហ្វេតាណាត់ឈ្ងុយឆ្ងាញ់។",
        price: 3.25,
        category: "Savory",
        image:
          "https://images.unsplash.com/photo-1549590143-d5855148a9d5?w=600",
        variants: [],
        modifiers: [],
      },
      {
        name: "Garlic Butter Baguette",
        nameKm: "នំប៉័ងបារាំង ប៊ឺខ្ទឹមស",
        description:
          "Freshly baked baguette generously embedded inside with pure salted butter, roasted minced garlic, and parsley.",
        descriptionKm:
          "នំប៉័ងសិប្បកម្មដុត លាបប៊ឺរខ្ទឹមសស្រស់ៗ និងស្លឹកជីវ៉ាន់ស៊ុយបៃតងក្រអូបឈ្ងុយឆ្ងាញ់។",
        price: 1.5,
        category: "Savory",
        image:
          "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600",
        variants: [],
        modifiers: [],
      },
      {
        name: "Savory Sausage Roll",
        nameKm: "សាច់ក្រក ក្រឡុកស្រួយ",
        description:
          "Well-seasoned premium minced chicken and sausage filler wrapped inside a golden flaky French puff pastry sheet.",
        descriptionKm:
          "សាច់ក្រកសាច់មាន់ចិញ្រ្ចាំយ៉ាងមានរសជាតិ ខ្ចប់ក្នុងនំផាហ្វដុតពណ៌មាសស្រួយ។",
        price: 2.5,
        category: "Savory",
        image:
          "https://images.unsplash.com/photo-1549590143-d5855148a9d5?w=600",
        variants: [],
        modifiers: [],
      },
    ];

    await MobileMenuItem.insertMany(items);

    console.log("Seeding Tables...");
    const tables = [
      {
        number: "Table 1",
        seats: 2,
        status: "Available",
        locationId: savedLocation._id,
      },
      {
        number: "Table 2",
        seats: 4,
        status: "Available",
        locationId: savedLocation._id,
      },
      {
        number: "Table 3",
        seats: 2,
        status: "Occupied",
        locationId: savedLocation._id,
      },
      {
        number: "Table 4",
        seats: 6,
        status: "Available",
        locationId: savedLocation._id,
      },
      {
        number: "Table 5",
        seats: 4,
        status: "Reserved",
        locationId: savedLocation._id,
      },
      {
        number: "Bar Seat 1",
        seats: 1,
        status: "Available",
        locationId: savedLocation._id,
      },
      {
        number: "Bar Seat 2",
        seats: 1,
        status: "Occupied",
        locationId: savedLocation._id,
      },
    ];
    await MobileTable.insertMany(tables);

    console.log("Seeding Promotions...");
    const expiryDate = new Date();
    expiryDate.setFullYear(expiryDate.getFullYear() + 1); // Expiry in 1 year
    const promotions = [
      {
        title: "Coffee Lovers Discount",
        code: "COFFEE20",
        description: "Get 20% off all freshly brewed specialty coffee drinks!",
        discountType: "percentage",
        discountValue: 20,
        status: "Active",
        expiry: expiryDate,
        imageUrl:
          "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600",
      },
      {
        title: "$1.50 Off Sweet Pastries",
        code: "SWEETPAST",
        description:
          "Save big on your favorite morning pastries and croissants.",
        discountType: "fixed",
        discountValue: 1.5,
        status: "Active",
        expiry: expiryDate,
        imageUrl:
          "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600",
      },
    ];
    await MobilePromotion.insertMany(promotions);

    console.log("Seeding Redeemable Rewards Catalog...");
    const rewards = [
      {
        title: "Free Extra Espresso Shot",
        description:
          "Inject raw energy! Add a premium single-origin espresso shot.",
        pointsCost: 50,
        status: "Active",
        imageUrl:
          "https://images.unsplash.com/photo-1510707513156-46c4f5ca6e43?w=600",
      },
      {
        title: "Any Fresh Pastry",
        description:
          "Redeem any freshly baked melt-in-your-mouth pastry from our display case.",
        pointsCost: 120,
        status: "Active",
        imageUrl:
          "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600",
      },
      {
        title: "Signature Latte (Large)",
        description:
          "Enjoy a large cup of our signature hot or iced caffe latte with beautiful foam art.",
        pointsCost: 150,
        status: "Active",
        imageUrl:
          "https://images.unsplash.com/photo-1572442388796-11668a67e53f?w=600",
      },
      {
        title: "Eco-Friendly Travel Tumbler",
        description:
          "A gorgeous, insulated premium stainless steel travel mug with CafeDev branding.",
        pointsCost: 500,
        status: "Active",
        imageUrl:
          "https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=600",
      },
    ];
    await MobileReward.insertMany(rewards);

    console.log("Seeding Mobile DB Complete! 🌱");
    console.log("Preset Profiles Created:");
    console.log(" - Admin: admin@cafedev.com / password");
    console.log(" - Manager: manager@cafedev.com / password");
    console.log(" - Barista: barista@cafedev.com / password");
    console.log(" - Customer: customer@cafedev.com / password");

    mongoose.disconnect();
  } catch (error) {
    console.error("Failed to seed mobile database:", error);
    process.exit(1);
  }
};

seedDatabase();
