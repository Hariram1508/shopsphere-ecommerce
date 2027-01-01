import { NextResponse } from "next/server";
import { getStoreByUsername } from "@/lib/catalog";

export async function GET(
  _request: Request,
  context: { params: { username: string } }
) {
  const data = await getStoreByUsername(context.params.username);
  if (!data.store) {
    return NextResponse.json({ error: "Store not found." }, { status: 404 });
  }
  return NextResponse.json(data);
}
