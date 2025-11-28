import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

const Size = sequelize.define("Size", {
  name: { type: DataTypes.STRING, unique: true } // S, M, L, XL etc.
});

export default Size;
