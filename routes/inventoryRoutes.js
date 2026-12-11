
import express from "express";

import {
  getInventory,
  createProduct,
  updateProduct,
} from "../controllers/inventoryController.js";

import validateRequest from "../middleware/validateRequest.js";

import {
  createProductSchema,
  updateProductSchema,
} from "../validators/productValidator.js";

const router = express.Router();

// GET: Retrieve inventory
router.get("/", getInventory);

// POST: Create a product
router.post(
  "/",
  validateRequest(createProductSchema),
  createProduct
);

// PUT: Update an existing product
router.put(
  "/:id",
  validateRequest(updateProductSchema),
  updateProduct
);

export default router;
