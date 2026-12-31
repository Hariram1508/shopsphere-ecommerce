import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import Product from "@/models/Product";
import Store from "@/models/Store";
import { isValidObjectId } from "@/lib/format";
import { productUpdateSchema } from "@/lib/validators";
import { normalizeProduct } from "@/lib/queries";

async function canMutateProduct(productId: string, userId: string, role: string) {
  if (!isValidObjectId(productId)) return { ok: false, status: 400, error: "Invalid product ID." };
  const product = await Product.findById(productId);
  if (!product) return { ok: false, status: 404, error: "Product not found." };
  if (role === "admin") return { ok: true, product };
  const store = await Store.findOne({ userId, status: "approved" }).select("_id").lean();
  if (!store || String(product.storeId) !== String((store as { _id: unknown })._id)) {
    return { ok: false, status: 403, error: "You do not own this product." };
  }
  return { ok: true, product };
}

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  const session = await getSession();
  if (!session || (session.role !== "vendor" && session.role !== "admin")) {
    return NextResponse.json({ error: "Vendor access required." }, { status: 403 });
  }
  try {
    const raw = await request.json();
    const parsed = productUpdateSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid updates." },
        { status: 400 }
      );
    }
    await connectDB();
    const check = await canMutateProduct(params.id, session.userId, session.role);
    if (!check.ok || !check.product) {
      return NextResponse.json({ error: check.error }, { status: check.status });
    }

    const updates = parsed.data;
    Object.assign(check.product, updates);
    if (updates.images?.length) {
      check.product.image = updates.images[0];
    }
    if (typeof updates.stock === "number" && updates.inStock === undefined) {
      check.product.inStock = updates.stock > 0;
    }
    await check.product.save();

    return NextResponse.json({
      product: normalizeProduct(
        JSON.parse(JSON.stringify(check.product)) as Record<string, unknown>
      ),
    });
  } catch (error) {
    console.error("PATCH /api/store/products/[id] error:", error);
    return NextResponse.json(
      { error: "Unable to update product." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const session = await getSession();
  if (!session || (session.role !== "vendor" && session.role !== "admin")) {
    return NextResponse.json({ error: "Vendor access required." }, { status: 403 });
  }
  try {
    await connectDB();
    const check = await canMutateProduct(params.id, session.userId, session.role);
    if (!check.ok || !check.product) {
      return NextResponse.json({ error: check.error }, { status: check.status });
    }
    await check.product.deleteOne();
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/store/products/[id] error:", error);
    return NextResponse.json(
      { error: "Unable to delete product." },
      { status: 500 }
    );
  }
}
