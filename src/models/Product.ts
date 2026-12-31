import { Schema, models, model } from "mongoose";

const ProductSchema = new Schema(
  {
    storeId: { type: Schema.Types.ObjectId, ref: "Store" },
    // Extended reference keeps storefront listing queries single-collection (no $lookup).
    storeSnapshot: {
      name: { type: String, default: "ShopSphere Official" },
      username: { type: String, default: "shopsphere-official" },
      logo: { type: String, default: "" },
    },
    name: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    mrp: { type: Number, required: true, min: 0 },
    price: { type: Number, required: true, min: 0 },
    category: { type: String, required: true, trim: true },
    images: { type: [String], default: [] },
    image: { type: String, default: "" },
    stock: { type: Number, default: 0, min: 0 },
    inStock: { type: Boolean, default: true },
    featured: { type: Boolean, default: false },
    // Computed pattern: updated on review write / order placement.
    ratingAvg: { type: Number, default: 4.5, min: 0, max: 5 },
    ratingCount: { type: Number, default: 0, min: 0 },
    soldCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

ProductSchema.index({ category: 1, createdAt: -1 });
ProductSchema.index({ storeId: 1, createdAt: -1 });
ProductSchema.index({ soldCount: -1 });
ProductSchema.index({ name: "text", description: "text", category: "text" });

export default models.Product || model("Product", ProductSchema);
