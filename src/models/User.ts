import { Schema, models, model } from "mongoose";

const SavedAddressSchema = new Schema(
  {
    label: { type: String, default: "Home" },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, required: true, trim: true },
    street: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    zip: { type: String, required: true, trim: true },
  },
  { _id: true }
);

const UserSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: ["customer", "vendor", "admin"],
      default: "customer",
    },
    isPlusMember: { type: Boolean, default: false },
    avatar: { type: String, default: "" },
    addresses: {
      type: [SavedAddressSchema],
      default: [],
      validate: [
        (arr: unknown[]) => arr.length <= 10,
        "Maximum of 10 saved addresses allowed",
      ],
    },
  },
  { timestamps: true }
);

export default models.User || model("User", UserSchema);
