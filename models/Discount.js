import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

const Discount = sequelize.define("Discount", {
  percent: DataTypes.FLOAT, // 10 => 10%
  startDate: DataTypes.DATE,
  endDate: DataTypes.DATE,
});

export default Discount;
