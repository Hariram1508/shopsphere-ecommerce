import { NextResponse } from "next/server";
import { getProductByIdWithMeta } from "@/lib/queries";

export async function GET(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const data = await getProductByIdWithMeta(params.id);
  if (!data.product) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }
  return NextResponse.json(data);
}
