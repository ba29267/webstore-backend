import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

const Order = sequelize.define("Order", {
  status: { type: DataTypes.STRING, defaultValue: "pending" },
  total_price: DataTypes.FLOAT,
  userId: { type: DataTypes.INTEGER, allowNull: true },
  clientId: { type: DataTypes.INTEGER, allowNull: true },
});

export default Order;
