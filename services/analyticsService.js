
import Product from "../models/Product.js";

export const getInventoryAnalytics = async () => {
  const pipeline = [
    // Stage 1: Select inventory records
    {
      $match: {},
    },

    // Stage 2: Group products by category
    {
      $group: {
        _id: "$category",

        totalProducts: {
          $sum: 1,
        },

        totalUnits: {
          $sum: "$stockQuantity",
        },

        inventoryValue: {
          $sum: {
            $multiply: ["$price", "$stockQuantity"],
          },
        },

        costValue: {
          $sum: {
            $multiply: ["$cost", "$stockQuantity"],
          },
        },

        lowStockProducts: {
          $sum: {
            $cond: [
              { $lte: ["$stockQuantity", "$reorderLevel"] },
              1,
              0,
            ],
          },
        },
      },
    },

    // Stage 3: Format the output
    {
      $project: {
        _id: 0,
        category: "$_id",
        totalProducts: 1,
        totalUnits: 1,
        inventoryValue: { $round: ["$inventoryValue", 2] },
        costValue: { $round: ["$costValue", 2] },
        potentialProfit: {
          $round: [
            { $subtract: ["$inventoryValue", "$costValue"] },
            2,
          ],
        },
        lowStockProducts: 1,
      },
    },

    // Stage 4: Highest inventory value first
    {
      $sort: {
        inventoryValue: -1,
      },
    },
  ];

  return Product.aggregate(pipeline);
};
