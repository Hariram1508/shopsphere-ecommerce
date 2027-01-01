import { notFound } from "next/navigation";
import ProductDetailClient from "@/components/ProductDetailClient";
import { getProductById } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export default async function ProductPage({
  params,
}: {
  params: { id: string };
}) {
  const { product, reviews, related } = await getProductById(params.id);
  if (!product) notFound();

  return (
    <ProductDetailClient
      product={product}
      initialReviews={reviews}
      related={related}
    />
  );
}
