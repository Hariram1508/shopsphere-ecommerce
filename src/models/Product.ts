import { Schema, model, models } from "mongoose";

const ProductSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    mrp: { type: Number, required: true, min: 0 },
    category: { type: String, required: true, trim: true, index: true },
    image: { type: String, required: true },
    images: { type: [String], default: [] },
    stock: { type: Number, default: 10, min: 0 },
    inStock: { type: Boolean, default: true },
    featured: { type: Boolean, default: false },
    bestSeller: { type: Boolean, default: false },
    storeId: { type: Schema.Types.ObjectId, ref: "Store", index: true },
    storeName: { type: String, default: "ShopSphere Official" },
    storeUsername: { type: String, default: "shopsphere-official" },
    storeLogo: { type: String, default: "/images/prod-headphones.png" },
    ratingAvg: { type: Number, default: 4.7, min: 0, max: 5 },
    ratingCount: { type: Number, default: 0, min: 0 },
    soldCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

ProductSchema.index({ createdAt: -1 });
ProductSchema.index({ soldCount: -1 });

export default models.Product || model("Product", ProductSchema);
