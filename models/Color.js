import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

const Color = sequelize.define("Color", {
  name: { type: DataTypes.STRING, unique: true }
});

export default Color;
