import Link from "next/link";
import { BadgeCheck, ArrowRight } from "lucide-react";
import Hero from "@/components/Hero";
import Newsletter from "@/components/Newsletter";
import OurSpecs from "@/components/OurSpecs";
import ProductCard from "@/components/ProductCard";
import Title from "@/components/Title";
import { getAllProducts, getPublicStores } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [{ products }, stores] = await Promise.all([
    getAllProducts(),
    getPublicStores(),
  ]);

  const latestProducts = products.slice(0, 4);
  const bestSelling = [...products]
    .sort((a, b) => (b.soldCount ?? 0) - (a.soldCount ?? 0))
    .slice(0, 4);

  return (
    <main>
      <Hero />

      {/* Latest Products */}
      <section className="container-shell my-20">
        <Title
          title="Latest Products"
          description={`Showing ${latestProducts.length} of ${products.length} products`}
          href="/shop"
        />
        <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-9 lg:grid-cols-4 lg:gap-x-6">
          {latestProducts.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </section>

      {/* Best Selling */}
      <section className="container-shell my-20">
        <Title
          title="Best Selling"
          description={`Top customer favorites across ${stores.length} verified stores`}
          href="/shop?sort=best-selling"
        />
        <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-9 lg:grid-cols-4 lg:gap-x-6">
          {bestSelling.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </section>

      {/* Verified Multi-Vendor Stores */}
      {stores.length > 0 && (
        <section className="container-shell my-20">
          <Title
            title="Verified Sellers"
            description="Shop directly from curated independent stores on ShopSphere"
            href="/create-store"
            visibleButton={false}
          />
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {stores.slice(0, 3).map((store) => (
              <Link
                key={store._id}
                href={`/seller/${store.username}`}
                className="group flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-green-300 hover:shadow-card"
              >
                <img
                  src={store.logo}
                  alt={store.name}
                  className="h-14 w-14 shrink-0 rounded-xl bg-surface object-cover"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <h3 className="truncate font-semibold text-slate-800 group-hover:text-green-600">
                      {store.name}
                    </h3>
                    <BadgeCheck size={16} className="shrink-0 text-green-600" />
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-500">
                    {store.description}
                  </p>
                  <span className="mt-2.5 inline-flex items-center gap-1 text-xs font-medium text-green-600">
                    Visit store <ArrowRight size={12} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <OurSpecs />
      <Newsletter />
    </main>
  );
}
