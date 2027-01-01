import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { connectDB, isValidObjectId } from "@/lib/mongodb";
import Product from "@/models/Product";
import Review from "@/models/Review";

export async function GET(
  _request: Request,
  context: { params: { id: string } }
) {
  if (!isValidObjectId(context.params.id)) {
    return NextResponse.json({ reviews: [] });
  }
  try {
    await connectDB();
    const reviews = await Review.find({ productId: context.params.id })
      .sort({ createdAt: -1 })
      .lean();
    return NextResponse.json({ reviews });
  } catch {
    return NextResponse.json({ reviews: [] });
  }
}

export async function POST(
  request: Request,
  context: { params: { id: string } }
) {
  const session = getSession();
  if (!session) {
    return NextResponse.json(
      { error: "Please sign in to submit a review." },
      { status: 401 }
    );
  }
  if (!isValidObjectId(context.params.id)) {
    return NextResponse.json(
      { error: "Reviews can only be saved for database-backed products." },
      { status: 400 }
    );
  }

  try {
    const body = await request.json();
    const rating = Math.round(Number(body?.rating));
    const comment = String(body?.comment ?? "").trim();

    if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: "Please select a rating between 1 and 5 stars." },
        { status: 400 }
      );
    }
    if (comment.length < 3 || comment.length > 1000) {
      return NextResponse.json(
        { error: "Please write a short review (3–1000 characters)." },
        { status: 400 }
      );
    }

    await connectDB();
    const product = await Product.findById(context.params.id);
    if (!product) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    const review = await Review.findOneAndUpdate(
      { productId: product._id, userId: session.userId },
      {
        userName: session.name,
        rating,
        comment,
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    const stats = await Review.aggregate([
      { $match: { productId: product._id } },
      {
        $group: {
          _id: null,
          avg: { $avg: "$rating" },
          count: { $sum: 1 },
        },
      },
    ]);

    if (stats.length > 0) {
      product.ratingAvg = Math.round(stats[0].avg * 10) / 10;
      product.ratingCount = stats[0].count;
      await product.save();
    }

    return NextResponse.json(
      {
        review,
        ratingAvg: product.ratingAvg,
        ratingCount: product.ratingCount,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Review error:", error);
    return NextResponse.json(
      { error: "Unable to save review right now." },
      { status: 500 }
    );
  }
}
