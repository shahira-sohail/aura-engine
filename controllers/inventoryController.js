
import Product from "../models/Product.js";
import { createProductSchema } from "../validators/productValidator.js";

// Escape special regex characters in user search input.
const escapeRegex = (value) => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

const ALLOWED_SORT_FIELDS = [
  "productName",
  "sku",
  "category",
  "price",
  "cost",
  "stockQuantity",
  "reorderLevel",
  "lastUpdated",
];

export const getInventory = async (req, res) => {
  try {
    const {
      page = "1",
      limit = "50",
      search = "",
      category,
      sort = "-lastUpdated",
    } = req.query;

    // Validate pagination
    const currentPage = Number(page);
    const pageLimit = Number(limit);

    if (
      !Number.isSafeInteger(currentPage) ||
      currentPage < 1 ||
      !Number.isSafeInteger(pageLimit) ||
      pageLimit < 1 ||
      pageLimit > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid pagination parameters. Page must be positive and limit must be between 1 and 100.",
      });
    }

    // Validate search
    if (
      typeof search !== "string" ||
      search.trim().length > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Search must be a string with a maximum of 100 characters.",
      });
    }

    // Validate category
    if (
      category !== undefined &&
      (typeof category !== "string" ||
        category.trim().length === 0 ||
        category.trim().length > 100)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid category parameter.",
      });
    }

    // Validate sorting
    if (typeof sort !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid sort parameter.",
      });
    }

    const sortField = sort.startsWith("-")
      ? sort.slice(1)
      : sort;

    if (!ALLOWED_SORT_FIELDS.includes(sortField)) {
      return res.status(400).json({
        success: false,
        message: "Unsupported sort field.",
      });
    }

    const sortOrder = sort.startsWith("-") ? -1 : 1;

    const sortOptions = {
      [sortField]: sortOrder,
    };

    // Build database filters
    const filter = {};

    if (search.trim()) {
      const searchRegex = new RegExp(
        escapeRegex(search.trim()),
        "i"
      );

      filter.$or = [
        { productName: searchRegex },
        { sku: searchRegex },
      ];
    }

    if (category) {
      filter.category = category.trim();
    }

    const skip = (currentPage - 1) * pageLimit;

    // Fetch products and total count concurrently
    const inventoryQuery = Product.find(filter)
      .select("-__v")
      .sort(sortOptions)
      .skip(skip)
      .limit(pageLimit)
      .lean();

    const countQuery = Product.countDocuments(filter);

    if (category) {
      const categoryCollation = {
        locale: "en",
        strength: 2,
      };

      inventoryQuery.collation(categoryCollation);
      countQuery.collation(categoryCollation);
    }

    const [products, totalRecords] = await Promise.all([
      inventoryQuery,
      countQuery,
    ]);

    const totalPages = Math.ceil(totalRecords / pageLimit);

    return res.status(200).json({
      success: true,
      data: products,
      totalRecords,
      totalPages,
      currentPage,
      hasNextPage: currentPage < totalPages,
    });

  } catch (error) {
    console.error("Inventory retrieval error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve inventory.",
    });
  }
};


export const createProduct = async (req, res) => {
  try {
    const product = new Product(req.body);

    await product.save();

    return res.status(201).json({
      success: true,
      message: "Product created successfully.",
      data: product,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A product with this SKU already exists.",
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: "Product validation failed.",
        errors: Object.values(error.errors).map((item) => ({
          field: item.path,
          message: item.message,
        })),
      });
    }

    console.error("Product creation error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to create product.",
    });
  }
};

export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;

    if (!/^[a-f\d]{24}$/i.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID.",
      });
    }

    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    // Validate the final product, including unchanged fields.
    const updatedData = {
      productName: req.body.productName ?? product.productName,
      sku: req.body.sku ?? product.sku,
      category: req.body.category ?? product.category,
      price: req.body.price ?? product.price,
      cost: req.body.cost ?? product.cost,
      stockQuantity: req.body.stockQuantity ?? product.stockQuantity,
      reorderLevel: req.body.reorderLevel ?? product.reorderLevel,
    };

    const validation = createProductSchema.safeParse(updatedData);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Product validation failed.",
        errors: validation.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      });
    }

    Object.assign(product, validation.data);
    product.lastUpdated = new Date();

    await product.save();

    return res.status(200).json({
      success: true,
      message: "Product updated successfully.",
      data: product,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A product with this SKU already exists.",
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: "Product validation failed.",
      });
    }

    console.error("Product update error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to update product.",
    });
  }
};

