
import { z } from "zod";

// Define fields separately so partial updates can reuse them.
const productFields = {
  productName: z
    .string()
    .trim()
    .min(2, "Product name must contain at least 2 characters")
    .max(100, "Product name cannot exceed 100 characters"),

  sku: z
    .string()
    .trim()
    .min(1, "SKU is required")
    .max(50, "SKU cannot exceed 50 characters")
    .transform((value) => value.toUpperCase()),

  category: z
    .string()
    .trim()
    .min(1, "Category is required")
    .max(100, "Category cannot exceed 100 characters"),

  price: z
    .number()
    .finite("Price must be a valid number")
    .min(0, "Price cannot be negative"),

  cost: z
    .number()
    .finite("Cost must be a valid number")
    .min(0, "Cost cannot be negative"),

  stockQuantity: z
    .number()
    .int("Stock quantity must be a whole number")
    .min(0, "Stock quantity cannot be negative"),

  reorderLevel: z
    .number()
    .int("Reorder level must be a whole number")
    .min(0, "Reorder level cannot be negative"),
};

// Complete product validation
export const createProductSchema = z
  .object(productFields)
  .strict()
  .refine((data) => data.price >= data.cost, {
    message: "Price must be greater than or equal to cost",
    path: ["price"],
  });

// Partial product validation for updates
export const updateProductSchema = z
  .object(productFields)
  .partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required for update.",
  })
  .refine(
    (data) =>
      data.price === undefined ||
      data.cost === undefined ||
      data.price >= data.cost,
    {
      message: "Price must be greater than or equal to cost",
      path: ["price"],
    }
  );
