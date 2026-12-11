
import "dotenv/config";

import mongoose from "mongoose";
import connectDB from "../config/db.js";
import Product from "../models/Product.js";

const createIndexes = async () => {
  try {
    await connectDB();

    const existingIndexes = await Product.collection.indexes();

    const categoryIndex = existingIndexes.find(
      (index) => index.name === "category_1"
    );

    const hasDesiredCollation =
      categoryIndex?.collation?.locale === "en" &&
      categoryIndex?.collation?.strength === 2;

    if (categoryIndex && !hasDesiredCollation) {
      await Product.collection.dropIndex("category_1");
      console.log("Old category index removed.");
    }

    await Product.createIndexes();

    const indexes = await Product.collection.indexes();

    console.log("\nProduct collection indexes:");

    indexes.forEach((index) => {
      console.log(index.name, index.key);
    });

  } catch (error) {
    console.error("Index creation failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

createIndexes();
