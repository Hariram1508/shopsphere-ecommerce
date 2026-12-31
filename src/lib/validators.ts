import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  email: z.string().trim().email("Enter a valid email address").max(120),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters")
    .max(100),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export const storeApplicationSchema = z.object({
  name: z.string().trim().min(3, "Store name is too short").max(60),
  username: z
    .string()
    .trim()
    .toLowerCase()
    .min(3, "Username must be at least 3 characters")
    .max(30)
    .regex(
      /^[a-z0-9-]+$/,
      "Username can only contain lowercase letters, numbers, and hyphens"
    ),
  description: z
    .string()
    .trim()
    .min(10, "Add a short description of your store")
    .max(400),
  email: z.string().trim().email("Enter a valid store email"),
  contact: z.string().trim().min(7, "Enter a valid contact number").max(20),
  address: z.string().trim().min(8, "Enter your store address").max(240),
  logo: z.string().trim().max(500).optional().default(""),
});

export const imageUrlSchema = z
  .string()
  .trim()
  .refine(
    (value) =>
      value.startsWith("/") ||
      value.startsWith("https://") ||
      value.startsWith("http://"),
    "Image must be a valid URL or local path"
  );

export const productCreateSchema = z
  .object({
    name: z.string().trim().min(2).max(120),
    description: z.string().trim().min(10).max(2000),
    mrp: z.coerce.number().finite().positive().max(10_000_000),
    price: z.coerce.number().finite().positive().max(10_000_000),
    category: z.string().trim().min(2).max(40),
    images: z.array(imageUrlSchema).min(1, "Add at least one product image").max(5),
    stock: z.coerce.number().int().min(0).max(100_000).default(10),
    featured: z.boolean().optional().default(false),
  })
  .refine((data) => data.price <= data.mrp, {
    message: "Offer price cannot exceed MRP",
    path: ["price"],
  });

export const productUpdateSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  description: z.string().trim().min(10).max(2000).optional(),
  mrp: z.coerce.number().finite().positive().max(10_000_000).optional(),
  price: z.coerce.number().finite().positive().max(10_000_000).optional(),
  category: z.string().trim().min(2).max(40).optional(),
  images: z.array(imageUrlSchema).min(1).max(5).optional(),
  stock: z.coerce.number().int().min(0).max(100_000).optional(),
  inStock: z.boolean().optional(),
  featured: z.boolean().optional(),
});

export const orderCreateSchema = z.object({
  customer: z.object({
    name: z.string().trim().min(2, "Full name is required").max(80),
    email: z.string().trim().email("Valid email is required").max(120),
    phone: z.string().trim().min(7, "Phone number is required").max(20),
    address: z.string().trim().min(8, "Full delivery address is required").max(300),
  }),
  items: z
    .array(
      z.object({
        productId: z.string().trim().min(1),
        quantity: z.coerce.number().int().min(1).max(50),
      })
    )
    .min(1, "Your cart is empty")
    .max(50),
  couponCode: z.string().trim().max(30).optional().nullable(),
  paymentMethod: z.enum(["COD", "CARD_DEMO"]).default("COD"),
});

export const orderStatusSchema = z.object({
  status: z.enum([
    "ORDER_PLACED",
    "PROCESSING",
    "SHIPPED",
    "DELIVERED",
    "CANCELLED",
  ]),
});

export const couponCreateSchema = z.object({
  code: z
    .string()
    .trim()
    .toUpperCase()
    .min(3)
    .max(24)
    .regex(/^[A-Z0-9]+$/, "Coupon code must be alphanumeric"),
  description: z.string().trim().min(4).max(160),
  discountPercent: z.coerce.number().int().min(1).max(90),
  forNewUser: z.boolean().default(false),
  forMember: z.boolean().default(false),
  isPublic: z.boolean().default(true),
  expiresAt: z.string().refine((val) => !Number.isNaN(Date.parse(val)), {
    message: "Enter a valid expiry date",
  }),
});

export const reviewCreateSchema = z.object({
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().min(5, "Write at least a few words").max(1000),
});

export const addressSchema = z.object({
  label: z.string().trim().max(30).optional().default("Home"),
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(120),
  phone: z.string().trim().min(7).max(20),
  street: z.string().trim().min(5).max(160),
  city: z.string().trim().min(2).max(60),
  state: z.string().trim().min(2).max(60),
  zip: z.string().trim().min(4).max(12),
});

export const newsletterSchema = z.object({
  email: z.string().trim().email("Enter a valid email address").max(120),
});
