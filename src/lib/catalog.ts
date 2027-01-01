import { connectDB, isValidObjectId } from "@/lib/mongodb";
import ProductModel from "@/models/Product";
import ReviewModel from "@/models/Review";
import StoreModel from "@/models/Store";
import CouponModel from "@/models/Coupon";
import {
  DEMO_COUPONS,
  DEMO_PRODUCTS,
  DEMO_REVIEWS,
  DEMO_STORES,
} from "@/lib/demo-data";
import type { Coupon, Product, ReviewItem, StoreInfo } from "@/types";

function serialize<T>(doc: unknown): T {
  return JSON.parse(JSON.stringify(doc)) as T;
}

function normalizeProduct(raw: Record<string, unknown>): Product {
  const price = Number(raw.price ?? 0);
  const mrp = Number(raw.mrp ?? Math.round(price * 1.25));
  const stock = Number(raw.stock ?? 0);
  const image = String(raw.image ?? "/images/prod-headphones.png");
  const images =
    Array.isArray(raw.images) && raw.images.length > 0
      ? raw.images.map(String)
      : [image];
  return {
    _id: String(raw._id),
    name: String(raw.name ?? ""),
    description: String(raw.description ?? ""),
    price,
    mrp: mrp >= price ? mrp : price,
    category: String(raw.category ?? "Accessories"),
    image,
    images,
    stock,
    inStock: typeof raw.inStock === "boolean" ? raw.inStock && stock > 0 : stock > 0,
    featured: Boolean(raw.featured),
    bestSeller: Boolean(raw.bestSeller),
    storeId: raw.storeId ? String(raw.storeId) : undefined,
    storeName: String(raw.storeName ?? "ShopSphere Official"),
    storeUsername: String(raw.storeUsername ?? "shopsphere-official"),
    storeLogo: String(raw.storeLogo ?? "/images/prod-headphones.png"),
    ratingAvg: Number(raw.ratingAvg ?? 4.7),
    ratingCount: Number(raw.ratingCount ?? 0),
    soldCount: Number(raw.soldCount ?? 0),
    createdAt: raw.createdAt ? String(raw.createdAt) : undefined,
  };
}

export async function getAllProducts(options?: {
  query?: string;
  category?: string;
  sort?: string;
  storeUsername?: string;
}): Promise<{ products: Product[]; usingDemo: boolean }> {
  try {
    await connectDB();
    const filter: Record<string, unknown> = {};
    if (options?.category && options.category !== "All") {
      filter.category = options.category;
    }
    if (options?.storeUsername) {
      filter.storeUsername = options.storeUsername.toLowerCase();
    }
    if (options?.query) {
      const escaped = options.query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(escaped, "i");
      filter.$or = [{ name: regex }, { description: regex }, { category: regex }];
    }

    let sortObj: Record<string, 1 | -1> = { createdAt: -1 };
    if (options?.sort === "best-selling") sortObj = { soldCount: -1, ratingAvg: -1 };
    else if (options?.sort === "price-asc") sortObj = { price: 1 };
    else if (options?.sort === "price-desc") sortObj = { price: -1 };
    else if (options?.sort === "rating") sortObj = { ratingAvg: -1, ratingCount: -1 };

    const docs = await ProductModel.find(filter).sort(sortObj).lean();
    if (docs.length > 0 || options?.query || options?.category || options?.storeUsername) {
      return {
        products: serialize<Record<string, unknown>[]>(docs).map(normalizeProduct),
        usingDemo: false,
      };
    }
    return { products: DEMO_PRODUCTS, usingDemo: true };
  } catch {
    let list = [...DEMO_PRODUCTS];
    if (options?.category && options.category !== "All") {
      list = list.filter((p) => p.category === options.category);
    }
    if (options?.storeUsername) {
      list = list.filter(
        (p) => p.storeUsername?.toLowerCase() === options.storeUsername?.toLowerCase()
      );
    }
    if (options?.query) {
      const q = options.query.toLowerCase();
      list = list.filter((p) =>
        `${p.name} ${p.description} ${p.category}`.toLowerCase().includes(q)
      );
    }
    if (options?.sort === "best-selling") {
      list.sort((a, b) => (b.soldCount ?? 0) - (a.soldCount ?? 0));
    } else if (options?.sort === "price-asc") {
      list.sort((a, b) => a.price - b.price);
    } else if (options?.sort === "price-desc") {
      list.sort((a, b) => b.price - a.price);
    } else if (options?.sort === "rating") {
      list.sort((a, b) => (b.ratingAvg ?? 0) - (a.ratingAvg ?? 0));
    }
    return { products: list, usingDemo: true };
  }
}

export async function getProductById(id: string): Promise<{
  product: Product | null;
  reviews: ReviewItem[];
  related: Product[];
  usingDemo: boolean;
}> {
  if (!isValidObjectId(id)) {
    const demo = DEMO_PRODUCTS.find((p) => p._id === id) ?? null;
    const related = demo
      ? DEMO_PRODUCTS.filter((p) => p._id !== demo._id).slice(0, 4)
      : [];
    return {
      product: demo,
      reviews: demo ? DEMO_REVIEWS[demo._id] ?? [] : [],
      related,
      usingDemo: true,
    };
  }

  try {
    await connectDB();
    const doc = await ProductModel.findById(id).lean();
    if (!doc) {
      return { product: null, reviews: [], related: [], usingDemo: false };
    }
    const product = normalizeProduct(serialize<Record<string, unknown>>(doc));
    const [reviewDocs, relatedDocs] = await Promise.all([
      ReviewModel.find({ productId: id }).sort({ createdAt: -1 }).lean(),
      ProductModel.find({ _id: { $ne: id }, category: product.category })
        .limit(4)
        .lean(),
    ]);
    return {
      product,
      reviews: serialize<ReviewItem[]>(reviewDocs),
      related: serialize<Record<string, unknown>[]>(relatedDocs).map(normalizeProduct),
      usingDemo: false,
    };
  } catch {
    return { product: null, reviews: [], related: [], usingDemo: true };
  }
}

export async function getPublicStores(): Promise<StoreInfo[]> {
  try {
    await connectDB();
    const docs = await StoreModel.find({ status: "approved", isActive: true })
      .sort({ createdAt: -1 })
      .lean();
    return docs.length > 0 ? serialize<StoreInfo[]>(docs) : DEMO_STORES;
  } catch {
    return DEMO_STORES;
  }
}

export async function getStoreByUsername(username: string): Promise<{
  store: StoreInfo | null;
  products: Product[];
}> {
  const normalized = username.toLowerCase();
  try {
    await connectDB();
    const doc = await StoreModel.findOne({
      username: normalized,
      status: "approved",
      isActive: true,
    }).lean();
    if (doc) {
      const store = serialize<StoreInfo>(doc);
      const prodDocs = await ProductModel.find({ storeUsername: normalized })
        .sort({ createdAt: -1 })
        .lean();
      return {
        store,
        products: serialize<Record<string, unknown>[]>(prodDocs).map(normalizeProduct),
      };
    }
  } catch {
    // Fallback below
  }

  const demoStore =
    DEMO_STORES.find((s) => s.username.toLowerCase() === normalized) ?? null;
  if (!demoStore) return { store: null, products: [] };
  const products = DEMO_PRODUCTS.filter(
    (p) => p.storeUsername?.toLowerCase() === normalized
  );
  return { store: demoStore, products };
}

export async function getPublicCoupons(): Promise<Coupon[]> {
  try {
    await connectDB();
    const docs = await CouponModel.find({
      isPublic: true,
      expiresAt: { $gt: new Date() },
    })
      .sort({ discount: -1 })
      .lean();
    return docs.length > 0 ? serialize<Coupon[]>(docs) : DEMO_COUPONS;
  } catch {
    return DEMO_COUPONS;
  }
}
