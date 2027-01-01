import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getAllProducts } from "@/lib/catalog";
import { connectDB } from "@/lib/mongodb";
import { isSafeImageUrl } from "@/lib/validators";
import Product from "@/models/Product";
import Store from "@/models/Store";
import User from "@/models/User";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q")?.trim() || undefined;
  const category = searchParams.get("category")?.trim() || undefined;
  const sort = searchParams.get("sort")?.trim() || undefined;
  const storeUsername = searchParams.get("store")?.trim() || undefined;

  const { products, usingDemo } = await getAllProducts({
    query,
    category,
    sort,
    storeUsername,
  });
  return NextResponse.json({ products, usingDemo });
}

export async function POST(request: Request) {
  const session = getSession();
  if (!session) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  try {
    await connectDB();
    const user = await User.findById(session.userId).select("role name").lean();
    if (!user) {
      return NextResponse.json({ error: "Account not found." }, { status: 401 });
    }
    const role = (user as unknown as { role: string }).role;
    const store = await Store.findOne({ userId: session.userId }).lean();
    const typedStore = store as unknown as {
      _id: unknown;
      name: string;
      username: string;
      logo: string;
      status: string;
      isActive: boolean;
    } | null;

    if (role !== "admin" && (!typedStore || typedStore.status !== "approved" || !typedStore.isActive)) {
      return NextResponse.json(
        { error: "An approved active seller store is required to add products." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const name = String(body?.name ?? "").trim();
    const description = String(body?.description ?? "").trim();
    const category = String(body?.category ?? "").trim();
    const image = String(body?.image ?? "").trim();
    const price = Number(body?.price);
    const mrp = Number(body?.mrp ?? price);
    const stock = Number(body?.stock ?? 10);

    if (
      name.length < 2 ||
      description.length < 5 ||
      !category ||
      !isSafeImageUrl(image) ||
      !Number.isFinite(price) ||
      price <= 0 ||
      !Number.isFinite(mrp) ||
      mrp < price ||
      !Number.isFinite(stock) ||
      stock < 0
    ) {
      return NextResponse.json(
        { error: "Please provide valid product details, image URL, price, MRP (>= price), and stock." },
        { status: 400 }
      );
    }

    const extraImages = Array.isArray(body?.images)
      ? body.images.map(String).filter((u: string) => isSafeImageUrl(u))
      : [];
    const images = Array.from(new Set([image, ...extraImages]));

    const product = await Product.create({
      name,
      description,
      category,
      image,
      images,
      price: Math.round(price),
      mrp: Math.round(mrp),
      stock: Math.floor(stock),
      inStock: Math.floor(stock) > 0,
      featured: Boolean(body?.featured),
      bestSeller: Boolean(body?.bestSeller),
      storeId: typedStore?._id ?? undefined,
      storeName: typedStore?.name ?? "ShopSphere Official",
      storeUsername: typedStore?.username ?? "shopsphere-official",
      storeLogo: typedStore?.logo ?? "/images/prod-speaker.jpg",
    });

    return NextResponse.json(product, { status: 201 });
  } catch (error) {
    console.error("Create product error:", error);
    return NextResponse.json(
      { error: "Unable to create product." },
      { status: 500 }
    );
  }
}
