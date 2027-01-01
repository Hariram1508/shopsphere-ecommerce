import crypto from "crypto";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { DEMO_COUPONS, DEMO_PRODUCTS } from "@/lib/demo-data";
import { connectDB, isValidObjectId } from "@/lib/mongodb";
import { calculateShipping, isValidEmail } from "@/lib/validators";
import Coupon from "@/models/Coupon";
import Order from "@/models/Order";
import Product from "@/models/Product";
import User from "@/models/User";

export const dynamic = "force-dynamic";

function generateOrderNumber(): string {
  const stamp = Date.now().toString(36).toUpperCase().slice(-5);
  const rand = crypto.randomBytes(2).toString("hex").toUpperCase();
  return `SS-${stamp}-${rand}`;
}

export async function GET() {
  const session = getSession();
  if (!session) {
    return NextResponse.json(
      { error: "Please sign in to view your orders." },
      { status: 401 }
    );
  }

  try {
    await connectDB();
    const orders = await Order.find({
      $or: [{ userId: session.userId }, { "customer.email": session.email }],
    })
      .sort({ createdAt: -1 })
      .lean();
    return NextResponse.json({ orders });
  } catch (error) {
    console.error("Fetch orders error:", error);
    return NextResponse.json(
      { error: "Unable to load orders right now." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const customerInput = body?.customer ?? {};
    const addressInput = body?.address ?? {};
    const itemsInput = Array.isArray(body?.items) ? body.items : [];
    const couponCode = String(body?.couponCode ?? "").trim().toUpperCase();
    const paymentMethod =
      body?.paymentMethod === "ONLINE_DEMO" ? "ONLINE_DEMO" : "COD";

    const name = String(customerInput.name ?? addressInput.name ?? "").trim();
    const email = String(customerInput.email ?? addressInput.email ?? "")
      .trim()
      .toLowerCase();
    const phone = String(customerInput.phone ?? addressInput.phone ?? "").trim();
    const addressText = String(
      customerInput.address ??
        [
          addressInput.street,
          addressInput.city,
          addressInput.state,
          addressInput.zip,
          addressInput.country,
        ]
          .filter(Boolean)
          .join(", ")
    ).trim();

    if (name.length < 2 || !isValidEmail(email) || addressText.length < 8) {
      return NextResponse.json(
        { error: "Please provide valid name, email, and delivery address." },
        { status: 400 }
      );
    }
    if (itemsInput.length === 0) {
      return NextResponse.json(
        { error: "Your cart is empty." },
        { status: 400 }
      );
    }

    const session = getSession();
    const hasOnlyDemoItems = itemsInput.every(
      (i: { productId?: string }) => !isValidObjectId(String(i?.productId ?? ""))
    );

    if (hasOnlyDemoItems) {
      let subtotal = 0;
      const verifiedItems = [];
      for (const raw of itemsInput) {
        const pid = String(raw?.productId ?? "");
        const qty = Math.max(1, Math.min(20, Math.floor(Number(raw?.quantity ?? 1))));
        const prod = DEMO_PRODUCTS.find((p) => p._id === pid);
        if (!prod) continue;
        subtotal += prod.price * qty;
        verifiedItems.push({
          productId: prod._id,
          name: prod.name,
          category: prod.category,
          image: prod.image,
          price: prod.price,
          mrp: prod.mrp,
          quantity: qty,
          storeName: prod.storeName,
          storeUsername: prod.storeUsername,
        });
      }
      if (verifiedItems.length === 0) {
        return NextResponse.json({ error: "No valid products in cart." }, { status: 400 });
      }
      let discount = 0;
      let appliedCode: string | undefined;
      if (couponCode) {
        const c = DEMO_COUPONS.find((cpn) => cpn.code === couponCode);
        if (c && !c.forMember) {
          discount = Math.round((subtotal * c.discount) / 100);
          appliedCode = c.code;
        }
      }
      const shipping = calculateShipping(subtotal - discount, false);
      const total = Math.max(0, subtotal - discount + shipping);
      const demoOrderNumber = generateOrderNumber();
      return NextResponse.json(
        {
          message: "Demo order placed! Connect & seed MongoDB to persist real orders.",
          orderId: demoOrderNumber,
          orderIds: [demoOrderNumber],
          total,
          discount,
          shipping,
          couponCode: appliedCode,
          demo: true,
        },
        { status: 201 }
      );
    }

    await connectDB();

    let isPlusMember = false;
    let priorOrderCount = 0;
    if (session) {
      const [user, count] = await Promise.all([
        User.findById(session.userId).select("isPlusMember").lean(),
        Order.countDocuments({ userId: session.userId }),
      ]);
      isPlusMember = Boolean((user as { isPlusMember?: boolean } | null)?.isPlusMember);
      priorOrderCount = count;
    }

    // Group verified line items by storeId for multi-vendor order creation
    const groupedByStore = new Map<
      string,
      {
        storeId?: string;
        storeName: string;
        items: Array<{
          productId: unknown;
          name: string;
          category: string;
          image: string;
          price: number;
          mrp: number;
          quantity: number;
          storeId?: unknown;
          storeName: string;
          storeUsername: string;
        }>;
        subtotal: number;
      }
    >();

    let grandSubtotal = 0;
    const stockUpdates: Array<{ productId: string; quantity: number }> = [];

    for (const raw of itemsInput) {
      const productId = String(raw?.productId ?? "");
      const quantity = Math.floor(Number(raw?.quantity ?? 0));
      if (!isValidObjectId(productId) || quantity < 1 || quantity > 50) {
        return NextResponse.json(
          { error: "Invalid product or quantity in cart." },
          { status: 400 }
        );
      }

      const prod = await Product.findById(productId).lean();
      if (!prod) {
        return NextResponse.json(
          { error: "One of the products in your cart is no longer available." },
          { status: 404 }
        );
      }
      const typed = prod as unknown as {
        _id: unknown;
        name: string;
        category: string;
        image: string;
        price: number;
        mrp: number;
        stock: number;
        inStock: boolean;
        storeId?: unknown;
        storeName?: string;
        storeUsername?: string;
      };
      if (!typed.inStock || typed.stock < quantity) {
        return NextResponse.json(
          { error: `Insufficient stock for ${typed.name} (${typed.stock} left).` },
          { status: 400 }
        );
      }

      const key = typed.storeId ? String(typed.storeId) : "official";
      const bucket = groupedByStore.get(key) ?? {
        storeId: typed.storeId ? String(typed.storeId) : undefined,
        storeName: typed.storeName || "ShopSphere Official",
        items: [],
        subtotal: 0,
      };
      const lineTotal = Number(typed.price) * quantity;
      bucket.items.push({
        productId: typed._id,
        name: typed.name,
        category: typed.category,
        image: typed.image,
        price: Number(typed.price),
        mrp: Number(typed.mrp ?? typed.price),
        quantity,
        storeId: typed.storeId,
        storeName: typed.storeName || "ShopSphere Official",
        storeUsername: typed.storeUsername || "shopsphere-official",
      });
      bucket.subtotal += lineTotal;
      grandSubtotal += lineTotal;
      groupedByStore.set(key, bucket);
      stockUpdates.push({ productId, quantity });
    }

    // Validate coupon strictly on server
    let discountPercent = 0;
    let appliedCode: string | undefined;
    if (couponCode) {
      const coupon = await Coupon.findOne({ code: couponCode }).lean() as {
        code: string;
        discount: number;
        forNewUser: boolean;
        forMember: boolean;
        expiresAt: Date;
      } | null;
      if (!coupon) {
        return NextResponse.json({ error: "Invalid coupon code." }, { status: 400 });
      }
      if (new Date(coupon.expiresAt).getTime() < Date.now()) {
        return NextResponse.json({ error: "Coupon has expired." }, { status: 400 });
      }
      if (coupon.forMember && !isPlusMember) {
        return NextResponse.json(
          { error: "Coupon requires ShopSphere Plus membership." },
          { status: 403 }
        );
      }
      if (coupon.forNewUser && priorOrderCount > 0) {
        return NextResponse.json(
          { error: "Coupon is only valid on your first order." },
          { status: 400 }
        );
      }
      discountPercent = coupon.discount;
      appliedCode = coupon.code;
    }

    // Atomically decrement inventory for each item
    const decremented: Array<{ productId: string; quantity: number }> = [];
    for (const upd of stockUpdates) {
      const res = await Product.findOneAndUpdate(
        { _id: upd.productId, stock: { $gte: upd.quantity } },
        {
          $inc: { stock: -upd.quantity, soldCount: upd.quantity },
        },
        { new: true }
      );
      if (!res) {
        // Roll back prior decrements on conflict
        for (const prev of decremented) {
          await Product.findByIdAndUpdate(prev.productId, {
            $inc: { stock: prev.quantity, soldCount: -prev.quantity },
          });
        }
        return NextResponse.json(
          { error: "Product stock changed during checkout. Please try again." },
          { status: 409 }
        );
      }
      if (res.stock <= 0) {
        res.inStock = false;
        await res.save();
      }
      decremented.push(upd);
    }

    const totalDiscount =
      discountPercent > 0 ? Math.round((grandSubtotal * discountPercent) / 100) : 0;
    const totalShipping = calculateShipping(grandSubtotal - totalDiscount, isPlusMember);
    const createdIds: string[] = [];
    let isFirstGroup = true;
    let allocatedDiscount = 0;

    const groups = Array.from(groupedByStore.values());
    for (let idx = 0; idx < groups.length; idx += 1) {
      const group = groups[idx];
      const isLast = idx === groups.length - 1;
      const groupDiscount = isLast
        ? totalDiscount - allocatedDiscount
        : Math.round((group.subtotal / grandSubtotal) * totalDiscount);
      allocatedDiscount += groupDiscount;

      const groupShipping = isFirstGroup ? totalShipping : 0;
      isFirstGroup = false;

      const groupTotal = Math.max(0, group.subtotal - groupDiscount + groupShipping);
      const order = await Order.create({
        orderNumber: generateOrderNumber(),
        userId: session?.userId ?? null,
        storeId: group.storeId,
        storeName: group.storeName,
        customer: { name, email, phone, address: addressText },
        address: {
          label: String(addressInput.label ?? "Home"),
          name,
          email,
          phone,
          street: String(addressInput.street ?? addressText),
          city: String(addressInput.city ?? ""),
          state: String(addressInput.state ?? ""),
          zip: String(addressInput.zip ?? ""),
          country: String(addressInput.country ?? "India"),
        },
        items: group.items,
        subtotal: group.subtotal,
        discount: groupDiscount,
        shipping: groupShipping,
        couponCode: appliedCode,
        total: groupTotal,
        paymentMethod,
        isPaid: paymentMethod === "ONLINE_DEMO",
        status: "ORDER_PLACED",
      });
      createdIds.push(order.orderNumber);
    }

    return NextResponse.json(
      {
        message: "Order placed successfully!",
        orderId: createdIds[0],
        orderIds: createdIds,
        subtotal: grandSubtotal,
        discount: totalDiscount,
        shipping: totalShipping,
        total: Math.max(0, grandSubtotal - totalDiscount + totalShipping),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Order placement error:", error);
    return NextResponse.json(
      { error: "Unable to place order right now." },
      { status: 500 }
    );
  }
}
