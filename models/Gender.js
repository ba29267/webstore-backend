import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

const Gender = sequelize.define("Gender", {
  name: { type: DataTypes.STRING, unique: true } // Men, Women, Children
});

export default Gender;
