import { Schema, models, model } from "mongoose";

const CouponSchema = new Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    description: { type: String, required: true, trim: true },
    discountPercent: { type: Number, required: true, min: 1, max: 90 },
    forNewUser: { type: Boolean, default: false },
    forMember: { type: Boolean, default: false },
    isPublic: { type: Boolean, default: true },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true }
);

export default models.Coupon || model("Coupon", CouponSchema);
