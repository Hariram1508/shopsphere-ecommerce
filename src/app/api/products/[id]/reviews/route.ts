import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import Product from "@/models/Product";
import Review from "@/models/Review";
import { isValidObjectId } from "@/lib/format";
import { reviewCreateSchema } from "@/lib/validators";

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json(
      { error: "Please sign in to post a review." },
      { status: 401 }
    );
  }
  if (!isValidObjectId(params.id)) {
    return NextResponse.json(
      { error: "Connect MongoDB and seed products to submit reviews." },
      { status: 400 }
    );
  }

  try {
    const raw = await request.json();
    const parsed = reviewCreateSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid review" },
        { status: 400 }
      );
    }

    await connectDB();
    const product = await Product.findById(params.id).select("_id").lean();
    if (!product) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    const review = await Review.findOneAndUpdate(
      { productId: params.id, userId: session.userId },
      {
        $set: {
          userName: session.name,
          rating: parsed.data.rating,
          comment: parsed.data.comment,
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    const stats = await Review.aggregate([
      { $match: { productId: review.productId } },
      {
        $group: {
          _id: "$productId",
          avg: { $avg: "$rating" },
          count: { $sum: 1 },
        },
      },
    ]);

    const ratingAvg = stats[0] ? Math.round(stats[0].avg * 10) / 10 : parsed.data.rating;
    const ratingCount = stats[0]?.count ?? 1;
    await Product.findByIdAndUpdate(params.id, { ratingAvg, ratingCount });

    return NextResponse.json(
      {
        review: JSON.parse(JSON.stringify(review)),
        ratingAvg,
        ratingCount,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Review error:", error);
    return NextResponse.json(
      { error: "Unable to submit review." },
      { status: 500 }
    );
  }
}
