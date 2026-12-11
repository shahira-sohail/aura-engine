
import { getInventoryAnalytics } from "../services/analyticsService.js";

export const getAnalytics = async (req, res) => {
  try {
    const analytics = await getInventoryAnalytics();

    return res.status(200).json({
      success: true,
      totalCategories: analytics.length,
      data: analytics,
    });
  } catch (error) {
    console.error("Analytics retrieval error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve inventory analytics.",
    });
  }
};
