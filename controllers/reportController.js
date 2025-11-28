import Order from "../models/Order.js";
import OrderItem from "../models/OrderItem.js";
import Product from "../models/Product.js";
import sequelize from "../config/db.js";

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
    const result = await OrderItem.findAll({
      attributes: ["productId", [sequelize.fn("SUM", sequelize.col("quantity")), "sold"]],
      group: ["productId"],
      order: [[sequelize.fn("SUM", sequelize.col("quantity")), "DESC"]],
      limit: 10,
      include: [{ model: Product, attributes: ["name"] }]
    });
    res.json(result);
  } catch (err) { res.status(500).json({ error: err.message }); }
};
