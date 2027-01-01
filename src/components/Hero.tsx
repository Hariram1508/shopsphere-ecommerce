import Link from "next/link";
import { ArrowRight, ChevronRight } from "lucide-react";
import CategoriesMarquee from "@/components/CategoriesMarquee";

export default function Hero() {
  return (
    <section className="container-shell mt-6 sm:mt-8">
      <div className="grid gap-5 xl:grid-cols-[1fr_360px]">
        {/* Primary Green Hero Banner */}
        <div className="relative flex min-h-[360px] flex-col justify-between overflow-hidden rounded-3xl bg-green-200 sm:min-h-[420px]">
          <img
            src="/images/hero-main.jpg"
            alt="Minimalist wireless headphones, smartwatch and earbuds on mint green background"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-right opacity-95"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-green-200 via-green-200/90 to-green-200/15 sm:via-green-200/80" />

          <div className="relative z-10 max-w-lg p-6 sm:p-12 lg:p-14">
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 rounded-full bg-green-300/90 py-1 pl-1 pr-3 text-xs text-green-800 backdrop-blur transition hover:bg-green-300 sm:text-sm"
            >
              <span className="rounded-full bg-green-600 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                NEWS
              </span>
              Free Shipping on Orders Above ₹499!
              <ChevronRight size={14} className="transition group-hover:translate-x-0.5" />
            </Link>

            <h1 className="mt-5 text-3xl font-semibold leading-[1.12] tracking-tight text-slate-800 sm:text-5xl">
              <span className="bg-gradient-to-r from-slate-700 via-slate-600 to-green-700 bg-clip-text text-transparent">
                Gadgets you&apos;ll love.
              </span>
              <br />
              <span className="bg-gradient-to-r from-slate-700 to-emerald-600 bg-clip-text text-transparent">
                Prices you&apos;ll trust.
              </span>
            </h1>

            <div className="mt-6 text-slate-800 sm:mt-8">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-600">
                Starts from
              </p>
              <p className="text-2xl font-semibold sm:text-3xl">₹1,299</p>
            </div>

            <Link
              href="/shop"
              className="mt-6 inline-flex items-center gap-2 rounded-md bg-slate-800 px-7 py-3 text-xs font-semibold uppercase tracking-wide text-white transition hover:scale-[1.02] hover:bg-slate-900 active:scale-[0.98] sm:mt-8 sm:px-9 sm:py-3.5 sm:text-sm"
            >
              Shop Now
            </Link>
          </div>
        </div>

        {/* Side Promo Cards (Peach & Sky Blue matching GoCart) */}
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-1">
          <Link
            href="/shop?sort=best-selling"
            className="group relative flex min-h-[195px] items-center justify-between overflow-hidden rounded-3xl bg-orange-200 p-6 transition hover:-translate-y-0.5 sm:p-7"
          >
            <div className="relative z-10 max-w-[55%]">
              <p className="bg-gradient-to-r from-slate-800 to-[#b45309] bg-clip-text text-2xl font-semibold leading-tight text-transparent sm:text-3xl">
                Best
                <br />
                products
              </p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-slate-700">
                View more
                <ArrowRight size={16} className="transition group-hover:translate-x-1" />
              </span>
            </div>
            <img
              src="/images/hero-promo-top.jpg"
              alt="Wireless earbuds promo"
              className="h-36 w-36 shrink-0 rounded-2xl object-cover transition duration-300 group-hover:scale-105 sm:h-40 sm:w-40"
            />
          </Link>

          <Link
            href="/shop?category=Watch"
            className="group relative flex min-h-[195px] items-center justify-between overflow-hidden rounded-3xl bg-blue-200 p-6 transition hover:-translate-y-0.5 sm:p-7"
          >
            <div className="relative z-10 max-w-[55%]">
              <p className="bg-gradient-to-r from-slate-800 to-[#1d4ed8] bg-clip-text text-2xl font-semibold leading-tight text-transparent sm:text-3xl">
                20%
                <br />
                discounts
              </p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-slate-700">
                View more
                <ArrowRight size={16} className="transition group-hover:translate-x-1" />
              </span>
            </div>
            <img
              src="/images/hero-promo-bottom.jpg"
              alt="Minimalist smartwatch promo"
              className="h-36 w-36 shrink-0 rounded-2xl object-cover transition duration-300 group-hover:scale-105 sm:h-40 sm:w-40"
            />
          </Link>
        </div>
      </div>

      <CategoriesMarquee />
    </section>
  );
}
