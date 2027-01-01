"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import {
  BadgeCheck,
  CreditCard,
  Globe,
  Heart,
  Minus,
  Plus,
  ShoppingCart,
  Star,
  Store,
  Tag,
  Truck,
} from "lucide-react";
import ProductCard from "@/components/ProductCard";
import RatingStars from "@/components/RatingStars";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/context/ToastContext";
import { useWishlist } from "@/context/WishlistContext";
import { formatDate, formatPrice, getDiscountPercent } from "@/lib/format";
import type { Product, ReviewItem } from "@/types";

export default function ProductDetailClient({
  product,
  initialReviews,
  related,
}: {
  product: Product;
  initialReviews: ReviewItem[];
  related: Product[];
}) {
  const router = useRouter();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const { has, toggle } = useWishlist();
  const { showToast } = useToast();
  const saved = has(product._id);

  const gallery =
    product.images && product.images.length > 0 ? product.images : [product.image];
  const [selectedImage, setSelectedImage] = useState(gallery[0]);
  const [qty, setQty] = useState(1);
  const [reviews, setReviews] = useState<ReviewItem[]>(initialReviews);
  const [ratingAvg, setRatingAvg] = useState(product.ratingAvg ?? 4.7);
  const [ratingCount, setRatingCount] = useState(
    product.ratingCount || initialReviews.length
  );
  const [tab, setTab] = useState<"description" | "reviews">("description");
  const [myRating, setMyRating] = useState(5);
  const [myComment, setMyComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  const discount = getDiscountPercent(product.price, product.mrp);
  const available = product.inStock !== false && product.stock > 0;

  const handleAdd = () => {
    if (!available) return;
    addToCart(product, qty);
    showToast(`Added ${qty} × ${product.name} to cart.`, "success");
  };

  const handleBuyNow = () => {
    if (!available) return;
    addToCart(product, qty);
    router.push("/cart");
  };

  const submitReview = async (event: FormEvent) => {
    event.preventDefault();
    if (!user) {
      router.push(`/login?next=/product/${product._id}`);
      return;
    }
    setSubmittingReview(true);
    try {
      const res = await fetch(`/api/products/${product._id}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating: myRating, comment: myComment }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not submit review.");
      setReviews((prev) => [
        data.review,
        ...prev.filter((r) => r._id !== data.review._id),
      ]);
      setRatingAvg(data.ratingAvg);
      setRatingCount(data.ratingCount);
      setMyComment("");
      showToast("Thanks for your review!", "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not save review.", "error");
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <main className="container-shell py-8 sm:py-10">
      {/* Breadcrumb */}
      <nav className="mb-6 flex flex-wrap items-center gap-2 text-xs text-slate-500 sm:text-sm">
        <Link href="/" className="hover:text-slate-800">
          Home
        </Link>
        <span>/</span>
        <Link href="/shop" className="hover:text-slate-800">
          Products
        </Link>
        <span>/</span>
        <Link
          href={`/shop?category=${encodeURIComponent(product.category)}`}
          className="hover:text-slate-800"
        >
          {product.category}
        </Link>
        <span>/</span>
        <span className="truncate font-medium text-slate-700">{product.name}</span>
      </nav>

      {/* Main Split Section */}
      <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr]">
        {/* Gallery */}
        <div className="flex flex-col-reverse gap-3 sm:flex-row">
          {gallery.length > 1 && (
            <div className="flex gap-3 sm:flex-col">
              {gallery.map((img) => (
                <button
                  key={img}
                  type="button"
                  onClick={() => setSelectedImage(img)}
                  className={`h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 bg-surface transition ${
                    selectedImage === img
                      ? "border-green-500"
                      : "border-transparent hover:border-slate-300"
                  }`}
                >
                  <img
                    src={img}
                    alt={`${product.name} thumbnail`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
          <div className="relative flex-1 overflow-hidden rounded-2xl bg-surface">
            <img
              src={selectedImage}
              alt={product.name}
              className="aspect-square w-full object-cover"
            />
            {discount > 0 && (
              <span className="absolute left-4 top-4 rounded-full bg-green-600 px-3 py-1 text-xs font-semibold text-white">
                Save {discount}%
              </span>
            )}
          </div>
        </div>

        {/* Info */}
        <div className="flex flex-col">
          <span className="text-xs font-semibold uppercase tracking-widest text-green-600">
            {product.category}
          </span>
          <h1 className="mt-2 text-2xl font-semibold text-slate-800 sm:text-3xl">
            {product.name}
          </h1>

          <div className="mt-3 flex items-center gap-3 text-sm text-slate-500">
            <RatingStars value={ratingAvg} size={15} />
            <span className="font-medium text-slate-700">{ratingAvg.toFixed(1)}</span>
            <span>({ratingCount} reviews)</span>
          </div>

          <div className="mt-6 flex items-baseline gap-3">
            <span className="text-3xl font-semibold text-slate-800">
              {formatPrice(product.price)}
            </span>
            {discount > 0 && (
              <>
                <span className="text-lg text-slate-400 line-through">
                  {formatPrice(product.mrp)}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2.5 py-0.5 text-xs font-semibold text-green-700">
                  <Tag size={12} /> {discount}% OFF
                </span>
              </>
            )}
          </div>

          <p className="mt-2 text-xs font-medium">
            {available ? (
              <span className="text-green-600">
                In stock ({product.stock} available)
              </span>
            ) : (
              <span className="text-red-600">Currently out of stock</span>
            )}
          </p>

          <p className="mt-5 text-sm leading-6 text-slate-600">
            {product.description}
          </p>

          {/* Quantity & Actions */}
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <div className="flex items-center rounded-lg border border-slate-200 bg-white">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="px-3 py-2.5 text-slate-600 hover:bg-slate-50"
              >
                <Minus size={15} />
              </button>
              <span className="w-10 text-center text-sm font-semibold">{qty}</span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() =>
                  setQty((q) => Math.min(Math.max(1, product.stock), q + 1))
                }
                className="px-3 py-2.5 text-slate-600 hover:bg-slate-50"
              >
                <Plus size={15} />
              </button>
            </div>

            <button
              type="button"
              onClick={handleAdd}
              disabled={!available}
              className="btn-dark flex-1 py-3"
            >
              <ShoppingCart size={17} /> Add to Cart
            </button>

            <button
              type="button"
              onClick={handleBuyNow}
              disabled={!available}
              className="btn-green flex-1 py-3"
            >
              Buy Now
            </button>

            <button
              type="button"
              onClick={() => {
                const added = toggle(product);
                showToast(
                  added ? "Saved to wishlist." : "Removed from wishlist.",
                  added ? "success" : "info"
                );
              }}
              aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
              className={`grid h-11 w-11 shrink-0 place-items-center rounded-lg border transition active:scale-95 ${
                saved
                  ? "border-rose-200 bg-rose-50 text-rose-500"
                  : "border-slate-200 bg-white text-slate-500 hover:border-rose-200 hover:text-rose-500"
              }`}
            >
              <Heart size={18} className={saved ? "fill-rose-500" : ""} />
            </button>
          </div>

          {/* Trust notes */}
          <div className="mt-7 space-y-2.5 border-t border-slate-200 pt-5 text-sm text-slate-600">
            <p className="flex items-center gap-2.5">
              <Globe size={16} className="text-slate-400" />
              Free shipping across India on orders above ₹499
            </p>
            <p className="flex items-center gap-2.5">
              <CreditCard size={16} className="text-slate-400" />
              100% secure checkout · Cash on Delivery available
            </p>
            <p className="flex items-center gap-2.5">
              <Truck size={16} className="text-slate-400" />
              Dispatched within 24–48 hours with 7-day easy returns
            </p>
          </div>

          {/* Store Card */}
          <Link
            href={`/seller/${product.storeUsername || "technest"}`}
            className="mt-6 flex items-center gap-3.5 rounded-xl border border-slate-200 bg-slate-50 p-4 transition hover:border-green-300 hover:bg-green-50/40"
          >
            <img
              src={product.storeLogo || "/images/prod-speaker.jpg"}
              alt={product.storeName || "Seller store"}
              className="h-11 w-11 rounded-full border border-slate-200 bg-white object-cover"
            />
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-1.5 text-sm font-semibold text-slate-800">
                <Store size={14} className="text-green-600" />
                {product.storeName || "ShopSphere Official"}
                <BadgeCheck size={14} className="text-green-600" />
              </p>
              <p className="text-xs text-slate-500">
                View seller storefront &amp; more products →
              </p>
            </div>
          </Link>
        </div>
      </div>

      {/* Tabs: Description & Reviews */}
      <section className="mt-16">
        <div className="flex gap-6 border-b border-slate-200 text-sm font-medium">
          <button
            type="button"
            onClick={() => setTab("description")}
            className={`border-b-2 pb-3 transition ${
              tab === "description"
                ? "border-slate-800 text-slate-900"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            Description
          </button>
          <button
            type="button"
            onClick={() => setTab("reviews")}
            className={`border-b-2 pb-3 transition ${
              tab === "reviews"
                ? "border-slate-800 text-slate-900"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            Reviews ({reviews.length})
          </button>
        </div>

        {tab === "description" ? (
          <div className="mt-6 max-w-3xl space-y-3 text-sm leading-7 text-slate-600">
            <p>{product.description}</p>
            <p>
              Sold and fulfilled by{" "}
              <span className="font-medium text-slate-800">
                {product.storeName || "ShopSphere Official"}
              </span>
              . Backed by ShopSphere buyer protection and 7-day hassle-free returns.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_360px]">
            <div className="space-y-5">
              {reviews.length === 0 ? (
                <p className="text-sm text-slate-500">
                  No reviews yet. Be the first to share your thoughts!
                </p>
              ) : (
                reviews.map((rev) => (
                  <div
                    key={rev._id}
                    className="rounded-xl border border-slate-200 bg-white p-5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <span className="grid h-9 w-9 place-items-center rounded-full bg-green-100 text-xs font-semibold text-green-700">
                          {rev.userName.slice(0, 1).toUpperCase()}
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-slate-800">
                            {rev.userName}
                          </p>
                          <p className="text-xs text-slate-400">
                            {formatDate(rev.createdAt)}
                          </p>
                        </div>
                      </div>
                      <RatingStars value={rev.rating} size={13} />
                    </div>
                    <p className="mt-3 text-sm leading-6 text-slate-600">
                      {rev.comment}
                    </p>
                  </div>
                ))
              )}
            </div>

            <form
              onSubmit={submitReview}
              className="h-fit rounded-2xl border border-slate-200 bg-slate-50 p-5"
            >
              <h3 className="text-base font-semibold text-slate-800">
                Write a review
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                {user
                  ? "Share your experience with other shoppers."
                  : "Sign in to submit a verified review."}
              </p>

              <div className="mt-4 flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    aria-label={`Rate ${star} stars`}
                    onClick={() => setMyRating(star)}
                    className="p-0.5"
                  >
                    <Star
                      size={22}
                      className={
                        star <= myRating
                          ? "fill-green-500 text-green-500"
                          : "fill-slate-200 text-slate-200"
                      }
                    />
                  </button>
                ))}
              </div>

              <textarea
                required
                rows={4}
                value={myComment}
                onChange={(e) => setMyComment(e.target.value)}
                placeholder="What did you love about this product?"
                className="field mt-4"
              />

              <button
                type="submit"
                disabled={submittingReview}
                className="btn-green mt-4 w-full"
              >
                {submittingReview
                  ? "Posting..."
                  : user
                  ? "Submit Review"
                  : "Sign In to Review"}
              </button>
            </form>
          </div>
        )}
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-20">
          <h2 className="text-2xl font-semibold text-slate-800">
            Related Products
          </h2>
          <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-9 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item._id} product={item} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
