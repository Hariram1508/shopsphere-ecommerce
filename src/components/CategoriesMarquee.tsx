import Link from "next/link";

const CATEGORIES = [
  "Headphones",
  "Speakers",
  "Watch",
  "Earbuds",
  "Keyboard",
  "Mouse",
  "Lighting",
  "Accessories",
];

export default function CategoriesMarquee() {
  return (
    <div className="relative mx-auto mt-10 w-full overflow-hidden select-none sm:mt-14">
      <div className="pointer-events-none absolute left-0 top-0 z-10 h-full w-16 bg-gradient-to-r from-white to-transparent sm:w-28" />
      <div className="marquee-track flex w-max animate-marquee gap-4 py-2">
        {[...CATEGORIES, ...CATEGORIES, ...CATEGORIES, ...CATEGORIES].map(
          (cat, index) => (
            <Link
              key={`${cat}-${index}`}
              href={`/shop?category=${encodeURIComponent(cat)}`}
              className="rounded-lg bg-slate-100 px-5 py-2.5 text-xs font-medium text-slate-600 transition hover:bg-slate-700 hover:text-white active:scale-95 sm:text-sm"
            >
              {cat}
            </Link>
          )
        )}
      </div>
      <div className="pointer-events-none absolute right-0 top-0 z-10 h-full w-16 bg-gradient-to-l from-white to-transparent sm:w-28" />
    </div>
  );
}
