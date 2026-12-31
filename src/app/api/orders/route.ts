import crypto from "crypto";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Order from "@/models/Order";
import Product from "@/models/Product";
import Coupon from "@/models/Coupon";
import { getSession } from "@/lib/auth";
import { calcShippingFee, isValidObjectId } from "@/lib/format";
import { orderCreateSchema } from "@/lib/validators";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const lookupOrderId = searchParams.get("orderId")?.trim();
  const lookupEmail = searchParams.get("email")?.trim().toLowerCase();

  try {
    const session = await getSession();
    await connectDB();

    if (lookupOrderId && lookupEmail) {
      if (!isValidObjectId(lookupOrderId)) {
        return NextResponse.json(
          { error: "Enter a valid Order ID." },
          { status: 400 }
        );
      }
      const doc = await Order.findOne({
        _id: lookupOrderId,
        "customer.email": lookupEmail,
      }).lean();
      if (!doc) {
        return NextResponse.json(
          { error: "No order matched that ID and email." },
          { status: 404 }
        );
      }
      return NextResponse.json({ orders: JSON.parse(JSON.stringify([doc])) });
    }

    if (!session) {
      return NextResponse.json({ orders: [], requiresAuth: true });
    }

    const docs = await Order.find({
      $or: [{ userId: session.userId }, { "customer.email": session.email }],
    })
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ orders: JSON.parse(JSON.stringify(docs)) });
  } catch (error) {
    console.error("GET /api/orders error:", error);
    return NextResponse.json(
      { error: "Unable to fetch orders right now." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const raw = await request.json();
    const parsed = orderCreateSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid order details." },
        { status: 400 }
      );
    }

    const { customer, items, couponCode, paymentMethod } = parsed.data;
    const session = await getSession();

    const invalidIds = items.filter((item) => !isValidObjectId(item.productId));
    if (invalidIds.length > 0) {
      return NextResponse.json(
        {
          error:
            "These are preview demo items. Connect MongoDB and run `npm run seed` to place real orders.",
        },
        { status: 400 }
      );
    }

    await connectDB();

    // Aggregate duplicate productId entries before checking stock.
    const qtyById = new Map<string, number>();
    for (const item of items) {
      qtyById.set(
        item.productId,
        (qtyById.get(item.productId) ?? 0) + item.quantity
      );
    }

    const productIds = Array.from(qtyById.keys());
    const dbProducts = await Product.find({ _id: { $in: productIds } }).lean();
    if (dbProducts.length !== productIds.length) {
      return NextResponse.json(
        { error: "One or more items in your bag are no longer available." },
        { status: 404 }
      );
    }

    type StoreGroup = {
      storeId: string | null;
      storeName: string;
      subtotal: number;
      items: Array<{
        productId: string;
        name: string;
        image: string;
        price: number;
        quantity: number;
      }>;
    };

    const groups = new Map<string, StoreGroup>();
    let grandSubtotal = 0;

    for (const rawProd of dbProducts) {
      const p = rawProd as unknown as {
        _id: string;
        storeId?: string;
        storeSnapshot?: { name?: string };
        name: string;
        images?: string[];
        image?: string;
        price: number;
        stock: number;
        inStock?: boolean;
      };
      const id = String(p._id);
      const quantity = qtyById.get(id) ?? 0;

      if (!p.inStock || p.stock < quantity) {
        return NextResponse.json(
          {
            error: `Insufficient stock for "${p.name}". Only ${p.stock} left.`,
          },
          { status: 409 }
        );
      }

      // Compute price strictly from database records, never client payload.
      const unitPrice = Number(p.price);
      const lineTotal = unitPrice * quantity;
      grandSubtotal += lineTotal;

      const storeKey = p.storeId ? String(p.storeId) : "official";
      const storeName = p.storeSnapshot?.name || "ShopSphere Official";
      const image = p.images?.[0] || p.image || "/images/hero-main.jpg";

      if (!groups.has(storeKey)) {
        groups.set(storeKey, {
          storeId: p.storeId ? String(p.storeId) : null,
          storeName,
          subtotal: 0,
          items: [],
        });
      }
      const group = groups.get(storeKey)!;
      group.subtotal += lineTotal;
      group.items.push({
        productId: id,
        name: p.name,
        image,
        price: unitPrice,
        quantity,
      });
    }

    // Validate coupon strictly server-side if supplied.
    let appliedCoupon: { code: string; discountPercent: number } | null = null;
    if (couponCode) {
      const cleanCode = couponCode.trim().toUpperCase();
      const couponDoc = await Coupon.findOne({ code: cleanCode }).lean();
      if (!couponDoc) {
        return NextResponse.json(
          { error: `Coupon "${cleanCode}" is invalid.` },
          { status: 400 }
        );
      }
      const c = couponDoc as unknown as {
        code: string;
        discountPercent: number;
        forNewUser: boolean;
        forMember: boolean;
        expiresAt: string | Date;
      };
      if (new Date(c.expiresAt).getTime() < Date.now()) {
        return NextResponse.json(
          { error: `Coupon "${cleanCode}" has expired.` },
          { status: 400 }
        );
      }
      if (c.forMember && !session?.isPlusMember) {
        return NextResponse.json(
          { error: `Coupon "${cleanCode}" requires ShopSphere Plus.` },
          { status: 403 }
        );
      }
      if (c.forNewUser && session) {
        const priorOrders = await Order.countDocuments({ userId: session.userId });
        if (priorOrders > 0) {
          return NextResponse.json(
            { error: `Coupon "${cleanCode}" is only for first orders.` },
            { status: 403 }
          );
        }
      }
      appliedCoupon = { code: c.code, discountPercent: c.discountPercent };
    }

    const totalDiscount = appliedCoupon
      ? Math.round((grandSubtotal * appliedCoupon.discountPercent) / 100)
      : 0;
    const totalShipping = calcShippingFee(
      grandSubtotal - totalDiscount,
      Boolean(session?.isPlusMember)
    );

    // Atomically decrement stock and increment soldCount.
    const decremented: Array<{ productId: string; quantity: number }> = [];
    for (const [productId, quantity] of Array.from(qtyById.entries())) {
      const updated = await Product.findOneAndUpdate(
        { _id: productId, stock: { $gte: quantity } },
        { $inc: { stock: -quantity, soldCount: quantity } },
        { new: true }
      );
      if (!updated) {
        // Roll back previously decremented items to prevent drift.
        for (const prev of decremented) {
          await Product.findByIdAndUpdate(prev.productId, {
            $inc: { stock: prev.quantity, soldCount: -prev.quantity },
          });
        }
        return NextResponse.json(
          { error: "An item just went out of stock. Please review your bag." },
          { status: 409 }
        );
      }
      if (updated.stock <= 0 && updated.inStock) {
        updated.inStock = false;
        await updated.save();
      }
      decremented.push({ productId, quantity });
    }

    const checkoutGroupId = crypto.randomUUID();
    const createdOrderIds: string[] = [];
    const groupList = Array.from(groups.values());
    let allocatedDiscount = 0;

    for (let i = 0; i < groupList.length; i++) {
      const g = groupList[i];
      const isLast = i === groupList.length - 1;
      const discount = appliedCoupon
        ? isLast
          ? Math.max(0, totalDiscount - allocatedDiscount)
          : Math.round((g.subtotal / grandSubtotal) * totalDiscount)
        : 0;
      allocatedDiscount += discount;
      const shippingFee = i === 0 ? totalShipping : 0;
      const total = Math.max(0, g.subtotal - discount + shippingFee);

      const created = await Order.create({
        checkoutGroupId,
        userId: session?.userId ?? null,
        storeId: g.storeId,
        storeName: g.storeName,
        customer,
        items: g.items,
        subtotal: g.subtotal,
        discount,
        shippingFee,
        total,
        couponCode: appliedCoupon?.code ?? null,
        paymentMethod,
        isPaid: paymentMethod === "CARD_DEMO",
        status: "ORDER_PLACED",
      });
      createdOrderIds.push(String(created._id));
    }

    return NextResponse.json(
      {
        message: "Order placed successfully!",
        checkoutGroupId,
        orderIds: createdOrderIds,
        orderId: createdOrderIds[0],
        summary: {
          subtotal: grandSubtotal,
          discount: totalDiscount,
          shippingFee: totalShipping,
          total: Math.max(0, grandSubtotal - totalDiscount + totalShipping),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/orders error:", error);
    return NextResponse.json(
      { error: "Unable to place order right now." },
      { status: 500 }
    );
  }
}
