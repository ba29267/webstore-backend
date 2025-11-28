import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

const Order = sequelize.define("Order", {
  status: { type: DataTypes.STRING, defaultValue: "pending" },
  total_price: DataTypes.FLOAT,
});

export default Order;
