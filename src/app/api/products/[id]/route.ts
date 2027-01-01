import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getProductById } from "@/lib/catalog";
import { connectDB, isValidObjectId } from "@/lib/mongodb";
import { isSafeImageUrl } from "@/lib/validators";
import Product from "@/models/Product";
import Store from "@/models/Store";
import User from "@/models/User";

export async function GET(
  _request: Request,
  context: { params: { id: string } }
) {
  const data = await getProductById(context.params.id);
  if (!data.product) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }
  return NextResponse.json(data);
}

async function authorizeProductOwner(productId: string) {
  const session = getSession();
  if (!session) {
    return { error: "Authentication required.", status: 401 as const };
  }
  if (!isValidObjectId(productId)) {
    return { error: "Invalid product ID.", status: 400 as const };
  }
  await connectDB();
  const [product, user, store] = await Promise.all([
    Product.findById(productId),
    User.findById(session.userId).select("role").lean(),
    Store.findOne({ userId: session.userId }).select("_id").lean(),
  ]);
  if (!product) {
    return { error: "Product not found.", status: 404 as const };
  }
  const isAdmin = (user as { role?: string } | null)?.role === "admin";
  const ownsStore =
    store &&
    product.storeId &&
    String(product.storeId) === String((store as { _id: unknown })._id);

  if (!isAdmin && !ownsStore) {
    return { error: "Forbidden.", status: 403 as const };
  }
  return { product };
}

export async function PATCH(
  request: Request,
  context: { params: { id: string } }
) {
  try {
    const check = await authorizeProductOwner(context.params.id);
    if ("error" in check) {
      return NextResponse.json({ error: check.error }, { status: check.status });
    }
    const { product } = check;
    const body = await request.json();

    if (typeof body.name === "string" && body.name.trim().length >= 2) {
      product.name = body.name.trim();
    }
    if (typeof body.description === "string" && body.description.trim().length >= 5) {
      product.description = body.description.trim();
    }
    if (typeof body.category === "string" && body.category.trim()) {
      product.category = body.category.trim();
    }
    if (typeof body.image === "string" && isSafeImageUrl(body.image)) {
      product.image = body.image.trim();
      if (!product.images.includes(product.image)) {
        product.images.unshift(product.image);
      }
    }
    if (body.price !== undefined) {
      const price = Number(body.price);
      if (Number.isFinite(price) && price > 0) product.price = Math.round(price);
    }
    if (body.mrp !== undefined) {
      const mrp = Number(body.mrp);
      if (Number.isFinite(mrp) && mrp >= product.price) product.mrp = Math.round(mrp);
    }
    if (body.stock !== undefined) {
      const stock = Math.max(0, Math.floor(Number(body.stock)));
      if (Number.isFinite(stock)) {
        product.stock = stock;
        product.inStock = stock > 0;
      }
    }
    if (typeof body.inStock === "boolean") {
      product.inStock = body.inStock;
      if (body.inStock && product.stock <= 0) product.stock = 1;
    }
    if (typeof body.featured === "boolean") {
      product.featured = body.featured;
    }
    if (typeof body.bestSeller === "boolean") {
      product.bestSeller = body.bestSeller;
    }

    await product.save();
    return NextResponse.json(product);
  } catch (error) {
    console.error("Update product error:", error);
    return NextResponse.json({ error: "Unable to update product." }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: { id: string } }
) {
  try {
    const check = await authorizeProductOwner(context.params.id);
    if ("error" in check) {
      return NextResponse.json({ error: check.error }, { status: check.status });
    }
    await check.product.deleteOne();
    return NextResponse.json({ message: "Product deleted." });
  } catch (error) {
    console.error("Delete product error:", error);
    return NextResponse.json({ error: "Unable to delete product." }, { status: 500 });
  }
}
