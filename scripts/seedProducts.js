
import "dotenv/config";

import mongoose from "mongoose";
import { faker } from "@faker-js/faker";

import connectDB from "../config/db.js";
import Product from "../models/Product.js";

const TOTAL_PRODUCTS = 50000;
const BATCH_SIZE = 1000;

// Fixed seed makes generated mock data reproducible.
faker.seed(20261206);

const generateProduct = (index) => {
  const cost = Number(
    faker.number.float({
      min: 5,
      max: 500,
      fractionDigits: 2,
    }).toFixed(2)
  );

  const markup = Number(
    faker.number.float({
      min: 1,
      max: Math.max(2, cost * 0.8),
      fractionDigits: 2,
    }).toFixed(2)
  );

  return {
    productName: faker.commerce.productName(),
    sku: `AUR-${String(index + 1).padStart(6, "0")}`,
    category: faker.commerce.department(),
    price: Number((cost + markup).toFixed(2)),
    cost,
    stockQuantity: faker.number.int({
      min: 0,
      max: 1000,
    }),
    reorderLevel: faker.number.int({
      min: 5,
      max: 100,
    }),
    lastUpdated: faker.date.past({ years: 1 }),
  };
};

const seedProducts = async () => {
  try {
    await connectDB();

    console.log("Starting Aura Engine product seeding...");

    let totalInserted = 0;

    for (
      let start = 0;
      start < TOTAL_PRODUCTS;
      start += BATCH_SIZE
    ) {
      const end = Math.min(
        start + BATCH_SIZE,
        TOTAL_PRODUCTS
      );

      const operations = [];

      for (let index = start; index < end; index++) {
        const product = generateProduct(index);

        operations.push({
          updateOne: {
            filter: { sku: product.sku },
            update: {
              $setOnInsert: product,
            },
            upsert: true,
          },
        });
      }

      const result = await Product.bulkWrite(operations, {
        ordered: false,
      });

      totalInserted += result.upsertedCount;

      console.log(
        `Processed ${end}/${TOTAL_PRODUCTS} products | Inserted: ${totalInserted}`
      );
    }

    const finalCount = await Product.countDocuments();

    console.log("\nSeeding completed successfully!");
    console.log(`New products inserted: ${totalInserted}`);
    console.log(`Total products in database: ${finalCount}`);

  } catch (error) {
    console.error("Seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedProducts();
