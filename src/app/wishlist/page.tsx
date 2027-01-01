"use client";

import Link from "next/link";
import { Heart, ShoppingCart, Trash2 } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/context/ToastContext";
import { useWishlist } from "@/context/WishlistContext";
import { formatPrice, getDiscountPercent } from "@/lib/format";
import RatingStars from "@/components/RatingStars";
import type { Product } from "@/types";

export default function WishlistPage() {
  const { items, remove, clear } = useWishlist();
  const { addToCart } = useCart();
  const { showToast } = useToast();

  const moveToCart = (product: Product) => {
    addToCart(product, 1);
    remove(product._id);
    showToast(`${product.name} moved to cart.`, "success");
  };

  return (
    <main className="container-shell min-h-[70vh] py-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl font-medium text-slate-600 sm:text-3xl">
            My <span className="font-semibold text-slate-800">Wishlist</span>
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {items.length} saved {items.length === 1 ? "item" : "items"}
          </p>
        </div>
        {items.length > 0 && (
          <button
            type="button"
            onClick={() => {
              clear();
              showToast("Wishlist cleared.", "info");
            }}
            className="btn-outline text-xs text-red-600 hover:bg-red-50"
          >
            <Trash2 size={14} /> Clear All
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="mx-auto flex max-w-md flex-col items-center rounded-3xl border border-dashed border-slate-300 bg-slate-50 px-6 py-16 text-center">
          <div className="grid h-14 w-14 place-items-center rounded-2xl bg-rose-50 text-rose-500">
            <Heart size={26} />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-slate-800">
            Your wishlist is empty
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Tap the heart icon on any product to save your favorites here for later.
          </p>
          <Link href="/shop" className="btn-dark mt-6">
            Explore Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((product) => {
            const discount = getDiscountPercent(product.price, product.mrp);
            const available = product.inStock !== false && product.stock > 0;
            return (
              <div
                key={product._id}
                className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:shadow-card"
              >
                <div className="relative aspect-square bg-surface">
                  <Link href={`/product/${product._id}`} className="block h-full w-full">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="h-full w-full object-cover"
                    />
                  </Link>
                  {discount > 0 && (
                    <span className="absolute left-3 top-3 rounded-full bg-green-600 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                      -{discount}%
                    </span>
                  )}
                  <button
                    type="button"
                    aria-label={`Remove ${product.name} from wishlist`}
                    onClick={() => {
                      remove(product._id);
                      showToast("Removed from wishlist.", "info");
                    }}
                    className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full bg-white text-slate-500 shadow transition hover:bg-red-50 hover:text-red-500"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>

                <div className="flex flex-1 flex-col p-4">
                  <Link
                    href={`/product/${product._id}`}
                    className="line-clamp-1 text-sm font-semibold text-slate-800 hover:text-green-600"
                  >
                    {product.name}
                  </Link>
                  <div className="mt-1">
                    <RatingStars value={product.ratingAvg ?? 4.7} size={12} />
                  </div>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="text-base font-semibold text-slate-800">
                      {formatPrice(product.price)}
                    </span>
                    {discount > 0 && (
                      <span className="text-xs text-slate-400 line-through">
                        {formatPrice(product.mrp)}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    disabled={!available}
                    onClick={() => moveToCart(product)}
                    className="btn-green mt-4 w-full py-2 text-xs"
                  >
                    <ShoppingCart size={14} />
                    {available ? "Move to Cart" : "Out of Stock"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
}
