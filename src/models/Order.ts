import { Schema, models, model } from "mongoose";

const OrderItemSchema = new Schema(
  {
    productId: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    name: { type: String, required: true },
    image: { type: String, default: "" },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false }
);

const OrderSchema = new Schema(
  {
    checkoutGroupId: { type: String, required: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", default: null },
    storeId: { type: Schema.Types.ObjectId, ref: "Store", default: null },
    storeName: { type: String, default: "ShopSphere Official" },
    customer: {
      name: { type: String, required: true, trim: true },
      email: { type: String, required: true, lowercase: true, trim: true },
      phone: { type: String, default: "" },
      address: { type: String, required: true, trim: true },
    },
    items: { type: [OrderItemSchema], required: true },
    subtotal: { type: Number, required: true, min: 0 },
    discount: { type: Number, default: 0, min: 0 },
    shippingFee: { type: Number, default: 0, min: 0 },
    total: { type: Number, required: true, min: 0 },
    couponCode: { type: String, default: null },
    paymentMethod: {
      type: String,
      enum: ["COD", "CARD_DEMO"],
      default: "COD",
    },
    isPaid: { type: Boolean, default: false },
    status: {
      type: String,
      enum: [
        "ORDER_PLACED",
        "PROCESSING",
        "SHIPPED",
        "DELIVERED",
        "CANCELLED",
      ],
      default: "ORDER_PLACED",
    },
  },
  { timestamps: true }
);

OrderSchema.index({ userId: 1, createdAt: -1 });
OrderSchema.index({ storeId: 1, createdAt: -1 });
OrderSchema.index({ checkoutGroupId: 1 });
OrderSchema.index({ "customer.email": 1, createdAt: -1 });

export default models.Order || model("Order", OrderSchema);
