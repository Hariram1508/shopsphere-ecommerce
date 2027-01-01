import ShopClient from "@/components/ShopClient";
import { getAllProducts } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export default async function ShopPage({
  searchParams,
}: {
  searchParams?: {
    q?: string | string[];
    category?: string | string[];
    sort?: string | string[];
  };
}) {
  const { products } = await getAllProducts();
  const q = typeof searchParams?.q === "string" ? searchParams.q : "";
  const category =
    typeof searchParams?.category === "string" ? searchParams.category : "All";
  const sort =
    typeof searchParams?.sort === "string" ? searchParams.sort : "newest";

  return (
    <ShopClient
      products={products}
      initialQuery={q}
      initialCategory={category}
      initialSort={sort}
    />
  );
}
