import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import Store from "@/models/Store";
import Product from "@/models/Product";
import { normalizeProduct } from "@/lib/queries";
import { productCreateSchema } from "@/lib/validators";

async function resolveVendorStore(userId: string, role: string) {
  if (role === "admin") {
    return Store.findOne({ status: "approved" }).lean();
  }
  return Store.findOne({ userId, status: "approved", isActive: true }).lean();
}

export async function GET() {
  const session = await getSession();
  if (!session || (session.role !== "vendor" && session.role !== "admin")) {
    return NextResponse.json({ error: "Vendor access required." }, { status: 403 });
  }
  try {
    await connectDB();
    const store = await resolveVendorStore(session.userId, session.role);
    if (!store) {
      return NextResponse.json({ products: [] });
    }
    const storeId = (store as unknown as { _id: string })._id;
    const docs = await Product.find({ storeId }).sort({ createdAt: -1 }).lean();
    return NextResponse.json({
      products: docs.map((d) =>
        normalizeProduct(JSON.parse(JSON.stringify(d)) as Record<string, unknown>)
      ),
    });
  } catch (error) {
    console.error("GET /api/store/products error:", error);
    return NextResponse.json(
      { error: "Unable to load store products." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session || (session.role !== "vendor" && session.role !== "admin")) {
    return NextResponse.json({ error: "Vendor access required." }, { status: 403 });
  }
  try {
    const raw = await request.json();
    const parsed = productCreateSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid product details." },
        { status: 400 }
      );
    }

    await connectDB();
    const store = await resolveVendorStore(session.userId, session.role);
    if (!store) {
      return NextResponse.json(
        { error: "Your store must be approved before adding products." },
        { status: 403 }
      );
    }
    const s = store as unknown as {
      _id: string;
      name: string;
      username: string;
      logo?: string;
    };

    const created = await Product.create({
      ...parsed.data,
      storeId: s._id,
      storeSnapshot: {
        name: s.name,
        username: s.username,
        logo: s.logo || "",
      },
      image: parsed.data.images[0],
      inStock: parsed.data.stock > 0,
      ratingAvg: 4.5,
      ratingCount: 0,
      soldCount: 0,
    });

    return NextResponse.json(
      {
        product: normalizeProduct(
          JSON.parse(JSON.stringify(created)) as Record<string, unknown>
        ),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/store/products error:", error);
    return NextResponse.json(
      { error: "Unable to create product." },
      { status: 500 }
    );
  }
}
