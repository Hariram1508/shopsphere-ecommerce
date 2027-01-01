"use client";

import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/context/ToastContext";
import { formatPrice, getDiscountPercent } from "@/lib/format";
import RatingStars from "@/components/RatingStars";
import type { Product } from "@/types";

export default function ProductCard({ product }: { product: Product }) {
  const { addToCart } = useCart();
  const { showToast } = useToast();
  const discount = getDiscountPercent(product.price, product.mrp);
  const available = product.inStock !== false && product.stock > 0;

  const handleQuickAdd = (event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    if (!available) return;
    addToCart(product, 1);
    showToast(`${product.name} added to cart.`, "success");
  };

  return (
    <Link href={`/product/${product._id}`} className="group block">
      <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-xl bg-surface">
        <img
          src={product.image}
          alt={product.name}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />
        {discount > 0 && (
          <span className="absolute left-3 top-3 rounded-full bg-green-600 px-2.5 py-0.5 text-[11px] font-semibold text-white">
            -{discount}%
          </span>
        )}
        {!available && (
          <span className="absolute right-3 top-3 rounded-full bg-slate-800 px-2.5 py-0.5 text-[11px] font-semibold text-white">
            Sold out
          </span>
        )}
        {available && (
          <button
            type="button"
            onClick={handleQuickAdd}
            aria-label={`Add ${product.name} to cart`}
            className="absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-white text-slate-800 shadow-md transition hover:bg-green-600 hover:text-white active:scale-95 sm:translate-y-2 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100"
          >
            <ShoppingCart size={16} />
          </button>
        )}
      </div>

      <div className="mt-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-slate-800 transition group-hover:text-green-600">
            {product.name}
          </p>
          <div className="mt-1 flex items-center gap-1.5">
            <RatingStars value={product.ratingAvg ?? 4.7} size={12} />
            {(product.ratingCount ?? 0) > 0 && (
              <span className="text-[11px] text-slate-400">
                ({product.ratingCount})
              </span>
            )}
          </div>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-sm font-semibold text-slate-800">
            {formatPrice(product.price)}
          </p>
          {discount > 0 && (
            <p className="text-[11px] text-slate-400 line-through">
              {formatPrice(product.mrp)}
            </p>
          )}
        </div>
      </div>
    </Link>
  );
}
