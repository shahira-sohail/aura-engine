
import "dotenv/config";
import mongoose from "mongoose";
import Product from "../models/Product.js";

const printPlan = async (label, filter, sort = {}, collation) => {
  let query = Product.find(filter)
    .sort(sort)
    .limit(50);

  if (collation) {
    query = query.collation(collation);
  }

  const result = await query.explain("executionStats");

  console.log(`\n========== ${label} ==========`);

  console.log(
    "Winning plan:",
    JSON.stringify(result.queryPlanner.winningPlan, null, 2)
  );

  console.log("Execution stats:", {
    nReturned: result.executionStats.nReturned,
    totalKeysExamined: result.executionStats.totalKeysExamined,
    totalDocsExamined: result.executionStats.totalDocsExamined,
    executionTimeMillis: result.executionStats.executionTimeMillis,
  });
};

const run = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    const sample = await Product.findOne()
      .select("sku productName category")
      .lean();

    if (!sample) {
      throw new Error("No products found in the database.");
    }

    await printPlan("SKU exact match", {
      sku: sample.sku,
    });

    await printPlan("Product name exact match", {
      productName: sample.productName,
    });

    await printPlan(
      "Category - current API filter",
      {
        category: sample.category,
      },
      {},
      {
        locale: "en",
        strength: 2,
      }
    );

    await printPlan(
      "Search - current API filter",
      {
        $or: [
          { productName: new RegExp(sample.productName, "i") },
          { sku: new RegExp(sample.sku, "i") },
        ],
      },
      { lastUpdated: -1 }
    );

    await printPlan("Default inventory listing", {}, {
      lastUpdated: -1,
    });

  } catch (error) {
    console.error("Query-plan check failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

run();
