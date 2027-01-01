import { Schema, model, models } from "mongoose";

const OrderItemSchema = new Schema(
  {
    productId: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    name: { type: String, required: true },
    category: { type: String, default: "Accessories" },
    image: { type: String, default: "/images/prod-headphones.png" },
    price: { type: Number, required: true, min: 0 },
    mrp: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    storeId: { type: Schema.Types.ObjectId, ref: "Store" },
    storeName: { type: String, default: "ShopSphere Official" },
    storeUsername: { type: String, default: "shopsphere-official" },
  },
  { _id: false }
);

const OrderSchema = new Schema(
  {
    orderNumber: { type: String, required: true, unique: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", default: null, index: true },
    storeId: { type: Schema.Types.ObjectId, ref: "Store", index: true },
    storeName: { type: String, default: "ShopSphere Official" },
    customer: {
      name: { type: String, required: true },
      email: { type: String, required: true, lowercase: true, trim: true },
      phone: { type: String, default: "" },
      address: { type: String, required: true },
    },
    address: {
      label: String,
      name: String,
      email: String,
      phone: String,
      street: String,
      city: String,
      state: String,
      zip: String,
      country: String,
    },
    items: { type: [OrderItemSchema], required: true },
    subtotal: { type: Number, required: true, min: 0 },
    discount: { type: Number, default: 0, min: 0 },
    shipping: { type: Number, default: 0, min: 0 },
    couponCode: { type: String, uppercase: true, trim: true },
    total: { type: Number, required: true, min: 0 },
    paymentMethod: {
      type: String,
      enum: ["COD", "ONLINE_DEMO"],
      default: "COD",
    },
    isPaid: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ["ORDER_PLACED", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"],
      default: "ORDER_PLACED",
    },
  },
  { timestamps: true }
);

OrderSchema.index({ createdAt: -1 });

export default models.Order || model("Order", OrderSchema);
