import { connectDB } from "@/lib/mongodb";
import Product from "@/models/Product";
import Store from "@/models/Store";
import Review from "@/models/Review";
import { FALLBACK_PRODUCTS, FALLBACK_REVIEWS, FALLBACK_STORES } from "@/lib/catalog";
import { isValidObjectId } from "@/lib/format";
import type { Product as ProductType, Review as ReviewType, StoreInfo } from "@/types";

export function normalizeProduct(raw: Record<string, unknown>): ProductType {
  const images = Array.isArray(raw.images)
    ? raw.images.filter((i): i is string => typeof i === "string" && i.length > 0)
    : [];
  const legacyImage = typeof raw.image === "string" ? raw.image : "";
  const finalImages = images.length ? images : legacyImage ? [legacyImage] : ["/images/hero-main.jpg"];
  const price = Number(raw.price ?? 0);
  const mrp = Number(raw.mrp ?? price);
  const stock = Number(raw.stock ?? 0);
  const snapshot = raw.storeSnapshot as
    | { name?: string; username?: string; logo?: string }
    | undefined;

  return {
    _id: String(raw._id),
    storeId: raw.storeId ? String(raw.storeId) : undefined,
    storeSnapshot: {
      name: snapshot?.name || "ShopSphere Official",
      username: snapshot?.username || "techpulse",
      logo: snapshot?.logo || "",
    },
    name: String(raw.name ?? "Product"),
    description: String(raw.description ?? ""),
    mrp: mrp >= price ? mrp : price,
    price,
    category: String(raw.category ?? "Accessories"),
    images: finalImages,
    image: finalImages[0],
    stock,
    inStock: typeof raw.inStock === "boolean" ? raw.inStock && stock > 0 : stock > 0,
    featured: Boolean(raw.featured),
    ratingAvg: Number(raw.ratingAvg ?? 4.6),
    ratingCount: Number(raw.ratingCount ?? 0),
    soldCount: Number(raw.soldCount ?? 0),
    createdAt: raw.createdAt ? String(raw.createdAt) : undefined,
  };
}

export async function getAllProducts(): Promise<ProductType[]> {
  try {
    await connectDB();
    const docs = await Product.find().sort({ createdAt: -1 }).lean();
    if (!docs.length) return FALLBACK_PRODUCTS;
    return docs.map((d) =>
      normalizeProduct(JSON.parse(JSON.stringify(d)) as Record<string, unknown>)
    );
  } catch {
    return FALLBACK_PRODUCTS;
  }
}

export async function getProductByIdWithMeta(id: string): Promise<{
  product: ProductType | null;
  reviews: ReviewType[];
  related: ProductType[];
}> {
  if (!isValidObjectId(id)) {
    const demo = FALLBACK_PRODUCTS.find((p) => p._id === id) ?? null;
    if (!demo) return { product: null, reviews: [], related: [] };
    return {
      product: demo,
      reviews: FALLBACK_REVIEWS.filter((r) => r.productId === id),
      related: FALLBACK_PRODUCTS.filter(
        (p) => p._id !== demo._id && p.category === demo.category
      ).slice(0, 4),
    };
  }

  try {
    await connectDB();
    const doc = await Product.findById(id).lean();
    if (!doc) return { product: null, reviews: [], related: [] };
    const product = normalizeProduct(
      JSON.parse(JSON.stringify(doc)) as Record<string, unknown>
    );
    const [reviewDocs, relatedDocs] = await Promise.all([
      Review.find({ productId: id }).sort({ createdAt: -1 }).limit(30).lean(),
      Product.find({ _id: { $ne: id }, category: product.category })
        .sort({ soldCount: -1 })
        .limit(4)
        .lean(),
    ]);
    return {
      product,
      reviews: JSON.parse(JSON.stringify(reviewDocs)) as ReviewType[],
      related: relatedDocs.map((d) =>
        normalizeProduct(JSON.parse(JSON.stringify(d)) as Record<string, unknown>)
      ),
    };
  } catch {
    return { product: null, reviews: [], related: [] };
  }
}

export async function getStoreWithProducts(username: string): Promise<{
  store: StoreInfo | null;
  products: ProductType[];
}> {
  const clean = username.toLowerCase().trim();
  try {
    await connectDB();
    const storeDoc = await Store.findOne({
      username: clean,
      status: "approved",
      isActive: true,
    }).lean();
    if (storeDoc) {
      const store = JSON.parse(JSON.stringify(storeDoc)) as StoreInfo;
      const productDocs = await Product.find({ storeId: store._id })
        .sort({ createdAt: -1 })
        .lean();
      return {
        store,
        products: productDocs.map((d) =>
          normalizeProduct(JSON.parse(JSON.stringify(d)) as Record<string, unknown>)
        ),
      };
    }
  } catch {
    // Fall through to demo storefront preview below when DB is unavailable
  }

  const demoStore = FALLBACK_STORES.find((s) => s.username === clean) ?? null;
  if (!demoStore) return { store: null, products: [] };
  return {
    store: demoStore,
    products: FALLBACK_PRODUCTS.filter(
      (p) => p.storeSnapshot?.username === clean
    ),
  };
}

export async function getApprovedStores(): Promise<StoreInfo[]> {
  try {
    await connectDB();
    const docs = await Store.find({ status: "approved", isActive: true })
      .sort({ createdAt: -1 })
      .lean();
    if (docs.length) return JSON.parse(JSON.stringify(docs)) as StoreInfo[];
  } catch {
    // Fallback below
  }
  return FALLBACK_STORES;
}
