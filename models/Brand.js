import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

const Brand = sequelize.define("Brand", {
  name: { type: DataTypes.STRING, unique: true }
});

export default Brand;
