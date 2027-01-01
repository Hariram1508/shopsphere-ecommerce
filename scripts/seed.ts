import fs from "fs";
import path from "path";
import mongoose from "mongoose";
import { hashPassword } from "../src/lib/auth";
import { DEMO_COUPONS, DEMO_PRODUCTS, DEMO_STORES } from "../src/lib/demo-data";
import Coupon from "../src/models/Coupon";
import Order from "../src/models/Order";
import Product from "../src/models/Product";
import Review from "../src/models/Review";
import Store from "../src/models/Store";
import User from "../src/models/User";

function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq <= 0) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim();
    if (!process.env[key]) process.env[key] = val;
  }
}

loadEnvLocal();

const uri = process.env.MONGODB_URI;
if (!uri) {
  throw new Error("MONGODB_URI is missing. Add it to .env.local before seeding.");
}

async function main() {
  await mongoose.connect(uri!);
  console.log("Connected to MongoDB. Seeding ShopSphere marketplace...");

  await Promise.all([
    User.deleteMany({}),
    Store.deleteMany({}),
    Product.deleteMany({}),
    Coupon.deleteMany({}),
    Review.deleteMany({}),
    Order.deleteMany({}),
  ]);

  const adminUser = await User.create({
    name: "Admin User",
    email: "admin@shopsphere.local",
    passwordHash: hashPassword("Admin@1234"),
    role: "admin",
    isPlusMember: true,
  });

  const sellerTech = await User.create({
    name: "TechNest Owner",
    email: "seller@shopsphere.local",
    passwordHash: hashPassword("Seller@1234"),
    role: "seller",
    isPlusMember: false,
  });

  const sellerSound = await User.create({
    name: "SoundCraft Owner",
    email: "soundcraft@shopsphere.local",
    passwordHash: hashPassword("Seller@1234"),
    role: "seller",
    isPlusMember: false,
  });

  const sellerDesk = await User.create({
    name: "DeskLine Owner",
    email: "deskline@shopsphere.local",
    passwordHash: hashPassword("Seller@1234"),
    role: "seller",
    isPlusMember: false,
  });

  const customer = await User.create({
    name: "Demo Shopper",
    email: "shopper@shopsphere.local",
    passwordHash: hashPassword("Shopper@1234"),
    role: "customer",
    isPlusMember: false,
    addresses: [
      {
        label: "Home",
        name: "Demo Shopper",
        email: "shopper@shopsphere.local",
        phone: "9876543210",
        street: "12 Anna Salai, Teynampet",
        city: "Chennai",
        state: "Tamil Nadu",
        zip: "600018",
        country: "India",
      },
    ],
  });

  const ownerMap = new Map<string, mongoose.Types.ObjectId>([
    ["technest", sellerTech._id],
    ["soundcraft", sellerSound._id],
    ["deskline", sellerDesk._id],
  ]);

  const storeDocs = await Store.insertMany(
    DEMO_STORES.map((s) => ({
      userId: ownerMap.get(s.username) ?? adminUser._id,
      name: s.name,
      username: s.username,
      description: s.description,
      email: s.email,
      contact: s.contact,
      address: s.address,
      logo: s.logo,
      status: "approved",
      isActive: true,
    }))
  );

  const storeByUsername = new Map(storeDocs.map((s) => [s.username, s]));

  const createdProducts = await Product.insertMany(
    DEMO_PRODUCTS.map((p) => {
      const st = storeByUsername.get(p.storeUsername || "technest");
      return {
        name: p.name,
        description: p.description,
        price: p.price,
        mrp: p.mrp,
        category: p.category,
        image: p.image,
        images: p.images ?? [p.image],
        stock: p.stock,
        inStock: p.stock > 0,
        featured: Boolean(p.featured),
        bestSeller: Boolean(p.bestSeller),
        storeId: st?._id,
        storeName: st?.name ?? "ShopSphere Official",
        storeUsername: st?.username ?? "technest",
        storeLogo: st?.logo ?? "/images/prod-speaker.jpg",
        ratingAvg: p.ratingAvg ?? 4.7,
        ratingCount: p.ratingCount ?? 0,
        soldCount: p.soldCount ?? 0,
      };
    })
  );

  await Coupon.insertMany(
    DEMO_COUPONS.map((c) => ({
      code: c.code,
      description: c.description,
      discount: c.discount,
      forNewUser: c.forNewUser,
      forMember: c.forMember,
      isPublic: c.isPublic,
      expiresAt: new Date(c.expiresAt),
    }))
  );

  if (createdProducts.length > 0) {
    await Review.create({
      productId: createdProducts[0]._id,
      userId: customer._id,
      userName: customer.name,
      rating: 5,
      comment: "Crisp audio quality and super clean build. Fast delivery too!",
    });

    const daysAgo = (d: number) => new Date(Date.now() - d * 86400000);
    const sampleItems = [
      { prod: createdProducts[0], qty: 1, d: 5, status: "DELIVERED" },
      { prod: createdProducts[2], qty: 1, d: 4, status: "DELIVERED" },
      { prod: createdProducts[3], qty: 1, d: 2, status: "SHIPPED" },
      { prod: createdProducts[4], qty: 2, d: 1, status: "PROCESSING" },
      { prod: createdProducts[5], qty: 1, d: 0, status: "ORDER_PLACED" },
    ];

    for (let i = 0; i < sampleItems.length; i += 1) {
      const { prod, qty, d, status } = sampleItems[i];
      const subtotal = prod.price * qty;
      await Order.create({
        orderNumber: `SS-DEMO-0${i + 1}`,
        userId: customer._id,
        storeId: prod.storeId,
        storeName: prod.storeName,
        customer: {
          name: customer.name,
          email: customer.email,
          phone: "9876543210",
          address: "12 Anna Salai, Chennai, Tamil Nadu 600018, India",
        },
        items: [
          {
            productId: prod._id,
            name: prod.name,
            category: prod.category,
            image: prod.image,
            price: prod.price,
            mrp: prod.mrp,
            quantity: qty,
            storeId: prod.storeId,
            storeName: prod.storeName,
            storeUsername: prod.storeUsername,
          },
        ],
        subtotal,
        discount: 0,
        shipping: 0,
        total: subtotal,
        paymentMethod: i % 2 === 0 ? "ONLINE_DEMO" : "COD",
        isPaid: i % 2 === 0 || status === "DELIVERED",
        status,
        createdAt: daysAgo(d),
        updatedAt: daysAgo(d),
      });
    }
  }

  console.log("Seed complete!");
  console.log("Accounts created:");
  console.log("  Admin  : admin@shopsphere.local / Admin@1234");
  console.log("  Seller : seller@shopsphere.local / Seller@1234 (TechNest Studio)");
  console.log("  Shopper: shopper@shopsphere.local / Shopper@1234");
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
