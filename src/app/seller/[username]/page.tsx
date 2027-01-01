import { notFound } from "next/navigation";
import { BadgeCheck, Mail, MapPin, Phone } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import { getStoreByUsername } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export default async function SellerStorefrontPage({
  params,
}: {
  params: { username: string };
}) {
  const { store, products } = await getStoreByUsername(params.username);
  if (!store) notFound();

  return (
    <main className="container-shell min-h-[70vh] py-10">
      <section className="flex flex-col gap-6 rounded-3xl border border-slate-200 bg-gradient-to-br from-slate-50 to-green-50/50 p-6 sm:flex-row sm:items-center sm:p-10">
        <img
          src={store.logo}
          alt={store.name}
          className="h-24 w-24 shrink-0 rounded-2xl border border-slate-200 bg-white object-cover shadow-sm"
        />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-semibold text-slate-800 sm:text-3xl">
              {store.name}
            </h1>
            <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-semibold text-green-700">
              <BadgeCheck size={14} /> Verified Seller
            </span>
          </div>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
            {store.description}
          </p>
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-xs text-slate-500">
            <span className="flex items-center gap-1.5">
              <MapPin size={14} /> {store.address}
            </span>
            <span className="flex items-center gap-1.5">
              <Mail size={14} /> {store.email}
            </span>
            <span className="flex items-center gap-1.5">
              <Phone size={14} /> {store.contact}
            </span>
          </div>
        </div>
      </section>

      <section className="mt-12">
        <h2 className="text-xl font-semibold text-slate-800">
          Store Products ({products.length})
        </h2>
        {products.length > 0 ? (
          <div className="mt-7 grid grid-cols-2 gap-x-5 gap-y-9 sm:grid-cols-3 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        ) : (
          <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-12 text-center text-sm text-slate-500">
            This store hasn&apos;t listed products yet.
          </div>
        )}
      </section>
    </main>
  );
}
