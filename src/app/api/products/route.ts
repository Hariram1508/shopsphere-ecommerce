import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Product from "@/models/Product";
import Store from "@/models/Store";
import { getSession } from "@/lib/auth";
import { normalizeProduct } from "@/lib/queries";
import { productCreateSchema } from "@/lib/validators";
import { FALLBACK_PRODUCTS } from "@/lib/catalog";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim() || "";
  const category = searchParams.get("category")?.trim() || "";
  const sort = searchParams.get("sort")?.trim() || "latest";

  try {
    await connectDB();
    const filter: Record<string, unknown> = {};
    if (category && category !== "All") {
      filter.category = category;
    }
    if (q) {
      filter.$or = [
        { name: { $regex: q, $options: "i" } },
        { description: { $regex: q, $options: "i" } },
        { category: { $regex: q, $options: "i" } },
      ];
    }

    let sortSpec: Record<string, 1 | -1> = { createdAt: -1 };
    if (sort === "best-selling") sortSpec = { soldCount: -1, ratingAvg: -1 };
    if (sort === "price-asc") sortSpec = { price: 1 };
    if (sort === "price-desc") sortSpec = { price: -1 };
    if (sort === "rating") sortSpec = { ratingAvg: -1, ratingCount: -1 };

    const docs = await Product.find(filter).sort(sortSpec).lean();
    if (!docs.length && !q && !category) {
      return NextResponse.json(FALLBACK_PRODUCTS);
    }
    return NextResponse.json(
      docs.map((d) =>
        normalizeProduct(JSON.parse(JSON.stringify(d)) as Record<string, unknown>)
      )
    );
  } catch (error) {
    console.error("GET /api/products error:", error);
    return NextResponse.json(FALLBACK_PRODUCTS);
  }
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session || (session.role !== "vendor" && session.role !== "admin")) {
    return NextResponse.json(
      { error: "Only approved vendors or admins can add products." },
      { status: 403 }
    );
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
    const store = await Store.findOne({
      userId: session.userId,
      status: "approved",
      isActive: true,
    }).lean();

    if (!store && session.role !== "admin") {
      return NextResponse.json(
        { error: "Your store must be approved before listing products." },
        { status: 403 }
      );
    }

    const s = store as {
      _id: string;
      name: string;
      username: string;
      logo?: string;
    } | null;

    const created = await Product.create({
      ...parsed.data,
      image: parsed.data.images[0],
      inStock: parsed.data.stock > 0,
      storeId: s ? s._id : undefined,
      storeSnapshot: s
        ? { name: s.name, username: s.username, logo: s.logo || "" }
        : { name: "ShopSphere Official", username: "techpulse", logo: "" },
    });

    return NextResponse.json(
      normalizeProduct(
        JSON.parse(JSON.stringify(created)) as Record<string, unknown>
      ),
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/products error:", error);
    return NextResponse.json(
      { error: "Unable to create product." },
      { status: 500 }
    );
  }
}
