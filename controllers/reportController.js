import Order from "../models/Order.js";
import OrderItem from "../models/OrderItem.js";
import Product from "../models/Product.js";
import sequelize from "../config/db.js";
import { Op } from "sequelize";

// daily earnings: group by date
export const dailyEarnings = async (req, res) => {
  try {
    const result = await Order.findAll({
      attributes: [
        [sequelize.fn("DATE", sequelize.col("createdAt")), "date"],
        [sequelize.fn("SUM", sequelize.col("total_price")), "earnings"]
      ],
      group: [sequelize.fn("DATE", sequelize.col("createdAt"))],
      order: [[sequelize.fn("DATE", sequelize.col("createdAt")), "DESC"]]
    });
    res.json(result);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

// monthly earnings
export const monthlyEarnings = async (req, res) => {
  try {
    const result = await Order.findAll({
      attributes: [
        [sequelize.fn("DATE_FORMAT", sequelize.col("createdAt"), "%Y-%m"), "month"],
        [sequelize.fn("SUM", sequelize.col("total_price")), "earnings"]
      ],
      group: [sequelize.fn("DATE_FORMAT", sequelize.col("createdAt"), "%Y-%m")],
      order: [[sequelize.fn("DATE_FORMAT", sequelize.col("createdAt"), "%Y-%m"), "DESC"]]
    });
    res.json(result);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

// top selling products
export const topProducts = async (req, res) => {
  try {
    // Get query parameters for filtering
    const limit = parseInt(req.query.limit) || 10;
    const status = req.query.status || "confirmed";
    
    // Only count items from orders with the specified status (default: confirmed)
    // Exclude cancelled and rejected orders unless explicitly requested
    const orderStatusFilter = status === "all" 
      ? { [Op.notIn]: ["cancelled", "rejected"] }
      : status;
    
    // Get order IDs with the specified status
    const validOrders = await Order.findAll({
      where: { status: orderStatusFilter },
      attributes: ["id"],
      raw: true
    });
    const orderIds = validOrders.map(o => o.id);
    
    if (orderIds.length === 0) {
      return res.json([]);
    }
    
    // Get top products from valid orders
    const result = await OrderItem.findAll({
      attributes: [
        "productId",
        [sequelize.fn("SUM", sequelize.col("quantity")), "totalSold"],
        [sequelize.fn("SUM", sequelize.literal("quantity * price")), "totalRevenue"],
        [sequelize.fn("COUNT", sequelize.col("id")), "orderCount"]
      ],
      where: {
        orderId: { [Op.in]: orderIds }
      },
      include: [
        {
          model: Product,
          attributes: ["id", "name", "price", "description", "quantity"],
          required: true
        }
      ],
      group: ["productId", "Product.id"],
      order: [[sequelize.fn("SUM", sequelize.col("quantity")), "DESC"]],
      limit: limit
    });
    
    // Format the response for better readability
    const formattedResult = result.map(item => {
      const itemJson = item.toJSON();
      return {
        productId: itemJson.productId,
        product: {
          id: itemJson.Product?.id,
          name: itemJson.Product?.name,
          price: itemJson.Product?.price,
          description: itemJson.Product?.description,
          stock: itemJson.Product?.quantity
        },
        totalSold: parseInt(itemJson.totalSold) || 0,
        totalRevenue: parseFloat(itemJson.totalRevenue) || 0,
        orderCount: parseInt(itemJson.orderCount) || 0
      };
    });
    
    res.json(formattedResult);
  } catch (err) { 
    res.status(500).json({ error: err.message }); 
  }
};
