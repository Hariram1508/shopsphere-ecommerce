import mongoose, { Schema, models, model } from "mongoose";

const OrderSchema = new Schema({
  customer: {
    name: { type: String, required: true },
    email: { type: String, required: true },
    address: { type: String, required: true }
  },
  items: [{
    productId: { type: Schema.Types.ObjectId, ref: "Product" },
    name: String, price: Number, quantity: Number
  }],
  total: { type: Number, required: true },
  status: { type: String, enum: ["placed", "processing", "shipped", "delivered"], default: "placed" }
}, { timestamps: true });

export default models.Order || model("Order", OrderSchema);
